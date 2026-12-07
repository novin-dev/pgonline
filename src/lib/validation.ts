import { z } from "zod";

const phoneInputSchema = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone number.")
  .max(25, "Phone number is too long.")
  .refine(
    (val) => {
      const digits = val.replace(/\D/g, "");
      return digits.length >= 10 && digits.length <= 15;
    },
    { message: "Please enter a valid 10-digit mobile number." }
  );

export const enquiryInputSchema = z.object({
  student_name: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(120, "Name is too long."),
  phone: phoneInputSchema,
  email: z
    .string()
    .trim()
    .max(160, "Email is too long.")
    .refine(
      (val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      { message: "Please enter a valid email address." }
    )
    .optional()
    .default(""),
  university: z
    .string()
    .trim()
    .min(2, "Please select or enter your university.")
    .max(160, "University name is too long."),
  preferred_room_type: z
    .string()
    .trim()
    .min(1, "Please select a preferred room type.")
    .max(80)
    .default("Any Sharing"),
  property_id: z.string().uuid().nullable().optional().default(null),
  property_name_snapshot: z
    .string()
    .trim()
    .max(180)
    .optional()
    .default("General / Help Me Choose"),
  message: z
    .string()
    .trim()
    .max(1500, "Message must be under 1500 characters.")
    .optional()
    .default(""),
});

export type EnquiryInput = z.infer<typeof enquiryInputSchema>;

export const contactInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name.")
    .max(120, "Name is too long."),
  phone: phoneInputSchema,
  email: z
    .string()
    .trim()
    .max(160)
    .refine(
      (val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      { message: "Please enter a valid email address." }
    )
    .optional()
    .default(""),
  topic: z.enum(["student_help", "owner_listing", "general"]).default("general"),
  message: z
    .string()
    .trim()
    .min(5, "Please share a brief message (at least 5 characters).")
    .max(2000, "Message must be under 2000 characters."),
});

export type ContactInput = z.infer<typeof contactInputSchema>;

export const visitorLeadInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(120, "Name is too long."),
  phone: phoneInputSchema,
  pgLocation: z
    .string()
    .trim()
    .min(2, "Please enter or select your preferred PG location.")
    .max(160, "PG location is too long."),
});

export type VisitorLeadInput = z.infer<typeof visitorLeadInputSchema>;

export const roomTypeInputSchema = z.object({
  id: z.string().uuid().optional(),
  room_type: z.string().trim().min(1, "Room type name is required.").max(80),
  available_seats: z
    .number()
    .int()
    .min(0, "Seats cannot be negative.")
    .max(500)
    .nullable(),
  total_capacity: z
    .number()
    .int()
    .min(0, "Capacity cannot be negative.")
    .max(500)
    .nullable()
    .optional()
    .default(null),
  description: z.string().trim().max(300).optional().default(""),
  sort_order: z.number().int().min(0).optional().default(0),
});

export const propertyImageInputSchema = z.object({
  id: z.string().uuid().optional(),
  storage_path: z.string().trim().max(500).optional().default(""),
  image_url: z.string().trim().min(1, "Image URL is required.").max(1000),
  alt_text: z.string().trim().max(240).optional().default(""),
  is_cover: z.boolean().default(false),
  sort_order: z.number().int().min(0).default(0),
});

export const ownerDetailsInputSchema = z.object({
  owner_name: z.string().trim().max(140).optional().default(""),
  owner_phone: z.string().trim().max(40).optional().default(""),
  owner_email: z.string().trim().max(160).optional().default(""),
  plan_type: z
    .enum(["unassigned", "plan_a_annual", "plan_b_admission"])
    .default("unassigned"),
  plan_status: z
    .enum(["pending", "active", "expired", "paused"])
    .default("pending"),
  plan_start_date: z.string().trim().nullable().optional().default(null),
  plan_end_date: z.string().trim().nullable().optional().default(null),
  annual_fee_paid: z.boolean().optional().default(false),
  internal_notes: z.string().trim().max(2000).optional().default(""),
});

export const adminPropertyPayloadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Property name is required.")
    .max(160, "Property name is too long."),
  slug: z
    .string()
    .trim()
    .min(2, "URL slug is required.")
    .max(180)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug may only contain lowercase letters, numbers, and hyphens."
    ),
  category: z.enum(["boys", "girls"]),
  description: z.string().trim().max(5000).optional().default(""),
  address: z
    .string()
    .trim()
    .min(4, "Full address is required.")
    .max(400),
  locality: z.string().trim().max(160).optional().default("Azara, Guwahati"),
  nearby_university: z
    .string()
    .trim()
    .min(2, "Nearby university is required.")
    .max(200),
  distance_from_university: z.string().trim().max(100).nullable().optional().default(null),
  secondary_university: z.string().trim().max(200).nullable().optional().default(null),
  distance_from_secondary: z.string().trim().max(100).nullable().optional().default(null),
  google_maps_url: z
    .string()
    .trim()
    .max(1000)
    .refine(
      (val) => {
        if (!val) return true;
        try {
          const u = new URL(val);
          return u.protocol === "http:" || u.protocol === "https:";
        } catch {
          return false;
        }
      },
      { message: "Please provide a valid http/https Google Maps URL." }
    )
    .nullable()
    .optional()
    .default(null),
  latitude: z.number().min(-90).max(90).nullable().optional().default(null),
  longitude: z.number().min(-180).max(180).nullable().optional().default(null),
  amenities: z.array(z.string().trim().min(1).max(80)).default([]),
  rules: z.array(z.string().trim().min(1).max(300)).default([]),
  facilities_notes: z.string().trim().max(2000).optional().default(""),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(false),
  room_types: z.array(roomTypeInputSchema).default([]),
  images: z.array(propertyImageInputSchema).default([]),
  owner_details: ownerDetailsInputSchema.optional(),
});

export type AdminPropertyPayload = z.infer<typeof adminPropertyPayloadSchema>;

export const adminEnquiryUpdateSchema = z.object({
  status: z.enum([
    "new",
    "contacted",
    "visit_scheduled",
    "admission_confirmed",
    "closed",
  ]),
  admin_notes: z.string().trim().max(2500).optional().default(""),
  confirm_admission: z
    .object({
      room_type: z.string().trim().min(1).max(80),
      commission_status: z
        .enum(["not_applicable", "pending", "paid", "waived"])
        .optional(),
      notes: z.string().trim().max(1000).optional().default(""),
    })
    .optional(),
});

export const siteSettingsPayloadSchema = z.object({
  brand_name: z.string().trim().min(2).max(80),
  tagline: z.string().trim().min(2).max(180),
  whatsapp_number: z
    .string()
    .trim()
    .min(10, "Enter a valid WhatsApp number including country code.")
    .max(20),
  contact_email: z.string().trim().email("Enter a valid email address."),
  support_phone: z.string().trim().min(7).max(30),
  business_legal_name: z.string().trim().min(2).max(180),
  business_address: z.string().trim().min(4).max(300),
  office_hours: z.string().trim().min(2).max(120),
});
