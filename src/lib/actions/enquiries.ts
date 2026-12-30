"use server";

import { revalidatePath } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  enquirySchema,
  enquiryStatusSchema,
  visitRequestSchema,
  visitStatusSchema,
} from "@/lib/validation/enquiries";

export type EnquiryActionState = {
  error?: string;
  success?: string;
};

function optNumber(val: FormDataEntryValue | null): number | undefined {
  if (typeof val !== "string" || val.trim() === "") return undefined;
  const n = Number(val);
  return Number.isFinite(n) ? n : undefined;
}

export async function submitEnquiryAction(
  _prev: EnquiryActionState,
  formData: FormData
): Promise<EnquiryActionState> {
  if (!isSupabaseConfigured()) {
    console.warn("MOMENT enquiry warning: Supabase not configured.");
    return { error: "Enquiries are temporarily unavailable." };
  }

  const parsed = enquirySchema.safeParse({
    vendorId: formData.get("vendorId"),
    contactName: formData.get("contactName"),
    contactEmail: formData.get("contactEmail"),
    contactPhone: formData.get("contactPhone"),
    contactConsent: formData.get("contactConsent") === "on" ? true : false,
    eventType: formData.get("eventType") || undefined,
    eventDate: formData.get("eventDate") || undefined,
    guestCount: optNumber(formData.get("guestCount")),
    budgetMax: optNumber(formData.get("budgetMax")),
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid enquiry details." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("submit_enquiry", {
    _vendor_id: parsed.data.vendorId,
    _contact_name: parsed.data.contactName,
    _contact_email: parsed.data.contactEmail,
    _contact_phone: parsed.data.contactPhone,
    _contact_consent_given: true,
    _message: parsed.data.message,
    _event_type: parsed.data.eventType ?? null,
    _event_date: parsed.data.eventDate || null,
    _guest_count: parsed.data.guestCount ?? null,
    _budget_max: parsed.data.budgetMax ?? null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/vendor");
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { success: "Your enquiry has been sent privately to this vendor." };
}

export async function submitVisitRequestAction(
  _prev: EnquiryActionState,
  formData: FormData
): Promise<EnquiryActionState> {
  if (!isSupabaseConfigured()) {
    console.warn("MOMENT visit warning: Supabase not configured.");
    return { error: "Visit requests are temporarily unavailable." };
  }

  const parsed = visitRequestSchema.safeParse({
    vendorId: formData.get("vendorId"),
    contactName: formData.get("contactName"),
    contactEmail: formData.get("contactEmail"),
    contactPhone: formData.get("contactPhone"),
    contactConsent: formData.get("contactConsent") === "on" ? true : false,
    visitType: formData.get("visitType") || "site_visit",
    scheduledAt: formData.get("scheduledAt"),
    notes: formData.get("notes") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid visit details." };
  }

  const parsedDate = new Date(parsed.data.scheduledAt);
  if (Number.isNaN(parsedDate.getTime())) {
    return { error: "Select a valid date and time." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("submit_visit_request", {
    _vendor_id: parsed.data.vendorId,
    _contact_name: parsed.data.contactName,
    _contact_email: parsed.data.contactEmail,
    _contact_phone: parsed.data.contactPhone,
    _contact_consent_given: true,
    _scheduled_at: parsedDate.toISOString(),
    _visit_type: parsed.data.visitType,
    _notes: parsed.data.notes ?? null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/vendor");
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  return { success: "Your visit request has been sent privately to this vendor." };
}

export async function updateEnquiryStatusAction(
  _prev: EnquiryActionState,
  formData: FormData
): Promise<EnquiryActionState> {
  const parsed = enquiryStatusSchema.safeParse({
    enquiryId: formData.get("enquiryId"),
    status: formData.get("status"),
    vendorNotes: formData.get("vendorNotes") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid status update." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("update_enquiry_status", {
    _enquiry_id: parsed.data.enquiryId,
    _status: parsed.data.status,
    _vendor_notes: parsed.data.vendorNotes ?? null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/vendor");
  revalidatePath("/admin");
  return { success: "Enquiry status updated." };
}

export async function updateVisitStatusAction(
  _prev: EnquiryActionState,
  formData: FormData
): Promise<EnquiryActionState> {
  const parsed = visitStatusSchema.safeParse({
    visitId: formData.get("visitId"),
    status: formData.get("status"),
    vendorNotes: formData.get("vendorNotes") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid status update." };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("update_visit_status", {
    _visit_id: parsed.data.visitId,
    _status: parsed.data.status,
    _vendor_notes: parsed.data.vendorNotes ?? null,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/vendor");
  revalidatePath("/admin");
  return { success: "Visit status updated." };
}
