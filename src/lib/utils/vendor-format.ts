export function formatInr(amount: number | null | undefined): string | null {
  if (amount == null || !Number.isFinite(Number(amount))) return null;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

export function formatVendorPriceSummary(vendor: {
  starting_price: number | null;
  veg_price_per_plate: number | null;
  nonveg_price_per_plate: number | null;
}): string {
  const starting = formatInr(vendor.starting_price);
  if (starting) return `From ${starting}`;

  const veg = formatInr(vendor.veg_price_per_plate);
  if (veg) return `${veg} / plate (Veg)`;

  const nonveg = formatInr(vendor.nonveg_price_per_plate);
  if (nonveg) return `${nonveg} / plate (Non-Veg)`;

  return "Price on request";
}

export function formatGuestCapacity(
  min: number | null | undefined,
  max: number | null | undefined
): string | null {
  if (min != null && max != null) {
    return `${min.toLocaleString("en-IN")} – ${max.toLocaleString("en-IN")} guests`;
  }
  if (max != null) {
    return `Up to ${max.toLocaleString("en-IN")} guests`;
  }
  if (min != null) {
    return `From ${min.toLocaleString("en-IN")} guests`;
  }
  return null;
}

export function getPublicVendorMediaUrl(storagePath: string | null | undefined): string {
  if (!storagePath) return "";
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!baseUrl) return "";
  return `${baseUrl.replace(/\/$/, "")}/storage/v1/object/public/vendor-media/${storagePath}`;
}
