import { z } from "zod";

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export const vendorApplicationSchema = z
  .object({
    businessName: z
      .string()
      .trim()
      .min(2, "Business name must be at least 2 characters.")
      .max(120, "Business name is too long."),
    categoryId: z.string().uuid("Select a valid category."),
    locationId: z.string().uuid("Select a valid city or locality."),
    address: z.string().trim().max(300).optional(),
    phone: z.string().trim().max(30).optional(),
    email: z.string().trim().email("Enter a valid business email.").optional().or(z.literal("")),
    websiteUrl: z
      .string()
      .trim()
      .url("Enter a valid URL starting with https://")
      .optional()
      .or(z.literal("")),
    description: z.string().trim().max(2000).optional(),
    guestCapacityMin: z.coerce.number().int().min(0).optional(),
    guestCapacityMax: z.coerce.number().int().min(0).optional(),
    vegPricePerPlate: z.coerce.number().min(0).optional(),
    nonvegPricePerPlate: z.coerce.number().min(0).optional(),
    startingPrice: z.coerce.number().min(0).optional(),
    roomsCount: z.coerce.number().int().min(0).optional(),
  })
  .refine(
    (d) =>
      d.guestCapacityMin == null ||
      d.guestCapacityMax == null ||
      d.guestCapacityMax >= d.guestCapacityMin,
    {
      message: "Maximum guest capacity must be greater than or equal to minimum.",
      path: ["guestCapacityMax"],
    }
  );

export const claimRequestSchema = z.object({
  vendorId: z.string().uuid("Select a valid imported listing."),
  businessEmail: z.string().trim().email("Enter a valid business email."),
  businessPhone: z.string().trim().min(7, "Enter a valid phone number.").max(30),
  proofNotes: z
    .string()
    .trim()
    .min(10, "Provide at least 10 characters explaining how you can verify ownership.")
    .max(1500),
});

export const adminReviewVendorSchema = z.object({
  vendorId: z.string().uuid(),
  action: z.enum(["verify", "set_permission", "approve", "reject", "suspend"]),
  reason: z.string().trim().max(500).optional(),
  permissionToPublish: z.boolean().optional(),
});

export const adminClaimSchema = z.object({
  claimId: z.string().uuid(),
  action: z.enum(["approve", "reject"]),
  adminNotes: z.string().trim().max(500).optional(),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only."),
  description: z.string().trim().max(300).optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const locationSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens only."),
  level: z.enum(["country", "state", "city", "zone", "locality"]),
  parentId: z.string().uuid().optional().or(z.literal("")),
});
