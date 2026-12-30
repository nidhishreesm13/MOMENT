"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth/guards";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  adminClaimSchema,
  adminReviewVendorSchema,
  categorySchema,
  locationSchema,
} from "@/lib/validation/phase3";

export type AdminActionResult = {
  error?: string;
  success?: string;
};

export async function adminReviewVendorAction(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  await requireRole("admin", "/admin");

  const parsed = adminReviewVendorSchema.safeParse({
    vendorId: formData.get("vendorId"),
    action: formData.get("action"),
    reason: formData.get("reason") || undefined,
    permissionToPublish: formData.get("permissionToPublish") === "true",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid review input." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("admin_review_vendor", {
    _vendor_id: parsed.data.vendorId,
    _action: parsed.data.action,
    _reason: parsed.data.reason ?? null,
    _permission_to_publish:
      parsed.data.action === "verify" || parsed.data.action === "set_permission"
        ? parsed.data.permissionToPublish ?? null
        : null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: `Vendor action "${parsed.data.action}" completed and logged.` };
}

export async function adminReviewClaimAction(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  await requireRole("admin", "/admin");

  const parsed = adminClaimSchema.safeParse({
    claimId: formData.get("claimId"),
    action: formData.get("action"),
    adminNotes: formData.get("adminNotes") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid claim action." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("admin_review_claim_request", {
    _claim_id: parsed.data.claimId,
    _action: parsed.data.action,
    _admin_notes: parsed.data.adminNotes ?? null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: `Claim ${parsed.data.action}d and logged.` };
}

export async function adminCreateCategoryAction(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  await requireRole("admin", "/admin");

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || undefined,
    sortOrder: formData.get("sortOrder") || 0,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid category data." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("categories").insert({
    name: parsed.data.name,
    slug: parsed.data.slug,
    description: parsed.data.description ?? null,
    sort_order: parsed.data.sortOrder,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: "Category added and audited." };
}

export async function adminCreateLocationAction(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  await requireRole("admin", "/admin");

  const parsed = locationSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    level: formData.get("level"),
    parentId: formData.get("parentId") || "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid location data." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("locations").insert({
    name: parsed.data.name,
    slug: parsed.data.slug,
    level: parsed.data.level,
    parent_id: parsed.data.parentId || null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: "Location added and audited." };
}
