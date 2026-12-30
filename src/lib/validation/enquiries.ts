import { z } from "zod";

export const enquirySchema = z.object({
  vendorId: z.string().uuid("Invalid vendor."),
  contactName: z.string().trim().min(2, "Enter your full name.").max(120),
  contactEmail: z.string().trim().email("Enter a valid email address."),
  contactPhone: z.string().trim().min(7, "Enter a valid phone number.").max(30),
  contactConsent: z.literal(true, {
    message: "Please agree to share your contact details with this vendor.",
  }),
  eventType: z.string().trim().max(80).optional(),
  eventDate: z.string().trim().optional(),
  guestCount: z.coerce.number().int().min(1).max(50000).optional(),
  budgetMax: z.coerce.number().min(1).max(100000000).optional(),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least a short message (10+ characters).")
    .max(2000),
});

export const visitRequestSchema = z.object({
  vendorId: z.string().uuid("Invalid vendor."),
  contactName: z.string().trim().min(2, "Enter your full name.").max(120),
  contactEmail: z.string().trim().email("Enter a valid email address."),
  contactPhone: z.string().trim().min(7, "Enter a valid phone number.").max(30),
  contactConsent: z.literal(true, {
    message: "Please agree to share your contact details with this vendor.",
  }),
  visitType: z.enum(["site_visit", "consultation"]),
  scheduledAt: z.string().trim().min(1, "Select a preferred date and time."),
  notes: z.string().trim().max(1000).optional(),
});

export const enquiryStatusSchema = z.object({
  enquiryId: z.string().uuid(),
  status: z.enum(["new", "replied", "closed"]),
  vendorNotes: z.string().trim().max(500).optional(),
});

export const visitStatusSchema = z.object({
  visitId: z.string().uuid(),
  status: z.enum(["requested", "confirmed", "completed", "cancelled"]),
  vendorNotes: z.string().trim().max(500).optional(),
});
