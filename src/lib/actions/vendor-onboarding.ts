"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_UPLOAD_BYTES,
  claimRequestSchema,
  vendorApplicationSchema,
} from "@/lib/validation/phase3";

export type ActionResult = {
  error?: string;
  success?: string;
  vendorId?: string;
};

function parseOptionalNumber(val: FormDataEntryValue | null): number | undefined {
  if (typeof val !== "string" || val.trim() === "") return undefined;
  const num = Number(val);
  return Number.isFinite(num) ? num : undefined;
}

export async function createVendorApplicationAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const parsed = vendorApplicationSchema.safeParse({
    businessName: formData.get("businessName"),
    categoryId: formData.get("categoryId"),
    locationId: formData.get("locationId"),
    address: formData.get("address") || undefined,
    phone: formData.get("phone") || undefined,
    email: formData.get("email") || "",
    websiteUrl: formData.get("websiteUrl") || "",
    description: formData.get("description") || undefined,
    guestCapacityMin: parseOptionalNumber(formData.get("guestCapacityMin")),
    guestCapacityMax: parseOptionalNumber(formData.get("guestCapacityMax")),
    vegPricePerPlate: parseOptionalNumber(formData.get("vegPricePerPlate")),
    nonvegPricePerPlate: parseOptionalNumber(formData.get("nonvegPricePerPlate")),
    startingPrice: parseOptionalNumber(formData.get("startingPrice")),
    roomsCount: parseOptionalNumber(formData.get("roomsCount")),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid business details." };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.rpc("create_vendor_application", {
    _business_name: parsed.data.businessName,
    _category_id: parsed.data.categoryId,
    _location_id: parsed.data.locationId,
    _address: parsed.data.address ?? null,
    _phone: parsed.data.phone ?? null,
    _email: parsed.data.email || null,
    _website_url: parsed.data.websiteUrl || null,
    _description: parsed.data.description ?? null,
    _guest_capacity_min: parsed.data.guestCapacityMin ?? null,
    _guest_capacity_max: parsed.data.guestCapacityMax ?? null,
    _veg_price_per_plate: parsed.data.vegPricePerPlate ?? null,
    _nonveg_price_per_plate: parsed.data.nonvegPricePerPlate ?? null,
    _starting_price: parsed.data.startingPrice ?? null,
    _rooms_count: parsed.data.roomsCount ?? null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/vendor");
  revalidatePath("/vendor/onboarding");
  return {
    success: "Business draft saved. You now hold owner membership for this draft listing.",
    vendorId: data as string,
  };
}

export async function submitVendorForApprovalAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const vendorId = String(formData.get("vendorId") ?? "");
  const permission = formData.get("permissionToPublish") === "on";

  if (!vendorId) {
    return { error: "Missing vendor ID." };
  }
  if (!permission) {
    return { error: "You must grant permission to publish before submitting." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("submit_vendor_for_approval", {
    _vendor_id: vendorId,
    _permission_to_publish: true,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/vendor");
  revalidatePath("/admin");
  return {
    success: "Submitted for admin verification and approval. It will remain private until approved.",
  };
}

export async function uploadVendorPhotoAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const vendorId = String(formData.get("vendorId") ?? "");
  const file = formData.get("photo");
  const altText = String(formData.get("altText") ?? "").trim();

  if (!vendorId) {
    return { error: "Save your business draft before uploading photos." };
  }
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose an image file to upload." };
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    return { error: "Only JPEG, PNG, and WebP images are allowed." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { error: "Image must be 5 MB or smaller." };
  }

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  const path = `${vendorId}/${crypto.randomUUID()}.${ext}`;

  const supabase = await createSupabaseServerClient();
  const { error: uploadError } = await supabase.storage
    .from("vendor-media")
    .upload(path, file, { contentType: file.type, upsert: false });

  if (uploadError) {
    return { error: uploadError.message };
  }

  const { error: dbError } = await supabase.from("vendor_images").insert({
    vendor_id: vendorId,
    storage_path: path,
    alt_text: altText || null,
    file_size_bytes: file.size,
    mime_type: file.type,
  });

  if (dbError) {
    return { error: dbError.message };
  }

  revalidatePath("/vendor/onboarding");
  return { success: "Photo uploaded securely." };
}

export async function submitClaimRequestAction(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const parsed = claimRequestSchema.safeParse({
    vendorId: formData.get("vendorId"),
    businessEmail: formData.get("businessEmail"),
    businessPhone: formData.get("businessPhone"),
    proofNotes: formData.get("proofNotes"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid claim details." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("submit_vendor_claim", {
    _vendor_id: parsed.data.vendorId,
    _business_email: parsed.data.businessEmail,
    _business_phone: parsed.data.businessPhone,
    _proof_notes: parsed.data.proofNotes,
    _proof_document_path: null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/vendor/claim");
  revalidatePath("/admin");
  return {
    success: "Claim submitted. An admin must verify ownership and approve before access is granted.",
  };
}
