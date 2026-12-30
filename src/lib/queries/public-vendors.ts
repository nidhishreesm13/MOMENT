import "server-only";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const VENDORS_PAGE_SIZE = 12;

export type PublicVendorFilterParams = {
  q?: string;
  category?: string;
  locality?: string;
  budget?: string;
  capacity?: string;
  page?: string;
};

export type PublicCategory = {
  id: string;
  name: string;
  slug: string;
};

export type PublicLocation = {
  id: string;
  name: string;
  slug: string;
  level: string;
  parent_id: string | null;
};

export type PublicVendorSummary = {
  id: string;
  slug: string;
  business_name: string;
  category_id: string;
  location_id: string | null;
  address: string | null;
  description: string | null;
  venue_types: string[];
  guest_capacity_min: number | null;
  guest_capacity_max: number | null;
  veg_price_per_plate: number | null;
  nonveg_price_per_plate: number | null;
  starting_price: number | null;
  rooms_count: number | null;
  is_featured: boolean;
  verified_at: string | null;
  category_name: string | null;
  location_name: string | null;
  cover_image_path: string | null;
  cover_image_alt: string | null;
};

export type PublicVendorImage = {
  id: string;
  vendor_id: string;
  storage_path: string;
  alt_text: string | null;
  sort_order: number;
  is_cover: boolean;
};

export type PublicVendorDetail = PublicVendorSummary & {
  images: PublicVendorImage[];
};

const SAFE_VENDOR_COLUMNS =
  "id, slug, business_name, category_id, location_id, address, description, venue_types, guest_capacity_min, guest_capacity_max, veg_price_per_plate, nonveg_price_per_plate, starting_price, rooms_count, is_featured, verified_at";

function sanitizeSearchQuery(raw: string | undefined): string {
  if (!raw) return "";
  return raw.replace(/[,%()]/g, " ").trim().slice(0, 80);
}

function parsePositiveInt(raw: string | undefined): number | null {
  if (!raw) return null;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

function collectDescendantIds(rootId: string, allLocations: PublicLocation[]): string[] {
  const result = new Set<string>([rootId]);
  let added = true;
  while (added) {
    added = false;
    for (const loc of allLocations) {
      if (loc.parent_id && result.has(loc.parent_id) && !result.has(loc.id)) {
        result.add(loc.id);
        added = true;
      }
    }
  }
  return Array.from(result);
}

export async function getPublicTaxonomy(): Promise<{
  categories: PublicCategory[];
  locations: PublicLocation[];
  configured: boolean;
}> {
  if (!isSupabaseConfigured()) {
    console.warn("MOMENT public query warning: Supabase environment variables are not configured.");
    return { categories: [], locations: [], configured: false };
  }

  const supabase = await createSupabaseServerClient();
  const [{ data: categories }, { data: locations }] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("locations")
      .select("id, name, slug, level, parent_id")
      .eq("is_active", true)
      .order("name", { ascending: true }),
  ]);

  return {
    categories: (categories ?? []) as PublicCategory[],
    locations: (locations ?? []) as PublicLocation[],
    configured: true,
  };
}

/**
 * Reads STRICTLY from the safe `public.public_vendors` and `public.public_vendor_images` views.
 * Never queries `public.vendors` directly and never exposes imported/unverified records.
 */
export async function searchPublicVendors(params: PublicVendorFilterParams): Promise<{
  vendors: PublicVendorSummary[];
  totalCount: number;
  page: number;
  totalPages: number;
  categories: PublicCategory[];
  locations: PublicLocation[];
  error: string | null;
}> {
  const { categories, locations, configured } = await getPublicTaxonomy();
  const page = parsePositiveInt(params.page) ?? 1;

  if (!configured) {
    return {
      vendors: [],
      totalCount: 0,
      page,
      totalPages: 1,
      categories,
      locations,
      error: "Listings are temporarily unavailable.",
    };
  }

  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("public_vendors")
    .select(SAFE_VENDOR_COLUMNS, { count: "exact" });

  const search = sanitizeSearchQuery(params.q);
  if (search) {
    query = query.or(`business_name.ilike.%${search}%,description.ilike.%${search}%`);
  }

  if (params.category) {
    const matchedCategory = categories.find((c) => c.slug === params.category);
    if (!matchedCategory) {
      return { vendors: [], totalCount: 0, page, totalPages: 1, categories, locations, error: null };
    }
    query = query.eq("category_id", matchedCategory.id);
  }

  if (params.locality) {
    const matchedLoc = locations.find((l) => l.slug === params.locality);
    if (!matchedLoc) {
      return { vendors: [], totalCount: 0, page, totalPages: 1, categories, locations, error: null };
    }
    const locIds = collectDescendantIds(matchedLoc.id, locations);
    query = query.in("location_id", locIds);
  }

  const budgetMax = parsePositiveInt(params.budget);
  if (budgetMax != null) {
    query = query.or(
      `starting_price.lte.${budgetMax},veg_price_per_plate.lte.${budgetMax},nonveg_price_per_plate.lte.${budgetMax}`
    );
  }

  const capacityMin = parsePositiveInt(params.capacity);
  if (capacityMin != null) {
    query = query.gte("guest_capacity_max", capacityMin);
  }

  const from = (page - 1) * VENDORS_PAGE_SIZE;
  const to = from + VENDORS_PAGE_SIZE - 1;

  const { data: rows, count, error } = await query
    .order("is_featured", { ascending: false })
    .order("verified_at", { ascending: false, nullsFirst: false })
    .order("business_name", { ascending: true })
    .range(from, to);

  if (error) {
    console.warn("MOMENT public_vendors query failed:", error.message);
    return {
      vendors: [],
      totalCount: 0,
      page,
      totalPages: 1,
      categories,
      locations,
      error: "Could not load vendor listings right now. Please try again shortly.",
    };
  }

  const vendorRows = (rows ?? []) as Omit<
    PublicVendorSummary,
    "category_name" | "location_name" | "cover_image_path" | "cover_image_alt"
  >[];

  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
  const locationMap = new Map(locations.map((l) => [l.id, l.name]));

  const coverMap = new Map<string, { storage_path: string; alt_text: string | null }>();
  if (vendorRows.length > 0) {
    const ids = vendorRows.map((v) => v.id);
    const { data: images } = await supabase
      .from("public_vendor_images")
      .select("vendor_id, storage_path, alt_text, is_cover, sort_order")
      .in("vendor_id", ids)
      .order("is_cover", { ascending: false })
      .order("sort_order", { ascending: true });

    for (const img of images ?? []) {
      if (!coverMap.has(img.vendor_id)) {
        coverMap.set(img.vendor_id, {
          storage_path: img.storage_path,
          alt_text: img.alt_text,
        });
      }
    }
  }

  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / VENDORS_PAGE_SIZE));

  const vendors: PublicVendorSummary[] = vendorRows.map((v) => {
    const cover = coverMap.get(v.id);
    return {
      ...v,
      category_name: categoryMap.get(v.category_id) ?? null,
      location_name: v.location_id ? locationMap.get(v.location_id) ?? null : null,
      cover_image_path: cover?.storage_path ?? null,
      cover_image_alt: cover?.alt_text ?? null,
    };
  });

  return { vendors, totalCount, page, totalPages, categories, locations, error: null };
}

export async function getPublicVendorBySlug(
  slug: string
): Promise<PublicVendorDetail | null> {
  if (!isSupabaseConfigured()) {
    console.warn("MOMENT public vendor detail warning: Supabase environment variables are not configured.");
    return null;
  }

  const supabase = await createSupabaseServerClient();
  const { data: vendor, error } = await supabase
    .from("public_vendors")
    .select(SAFE_VENDOR_COLUMNS)
    .eq("slug", slug)
    .maybeSingle();

  if (error || !vendor) {
    return null;
  }

  const [{ data: images }, { data: category }, { data: location }] = await Promise.all([
    supabase
      .from("public_vendor_images")
      .select("id, vendor_id, storage_path, alt_text, sort_order, is_cover")
      .eq("vendor_id", vendor.id)
      .order("is_cover", { ascending: false })
      .order("sort_order", { ascending: true }),
    supabase
      .from("categories")
      .select("name")
      .eq("id", vendor.category_id)
      .maybeSingle(),
    vendor.location_id
      ? supabase
          .from("locations")
          .select("name")
          .eq("id", vendor.location_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const typedImages = (images ?? []) as PublicVendorImage[];
  const cover = typedImages[0] ?? null;

  return {
    ...(vendor as Omit<
      PublicVendorSummary,
      "category_name" | "location_name" | "cover_image_path" | "cover_image_alt"
    >),
    category_name: category?.name ?? null,
    location_name: location?.name ?? null,
    cover_image_path: cover?.storage_path ?? null,
    cover_image_alt: cover?.alt_text ?? null,
    images: typedImages,
  };
}
