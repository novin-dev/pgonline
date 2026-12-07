export type PropertyCategory = "boys" | "girls";

export type AvailabilityStatus = "available" | "limited" | "full" | "unknown";

export type EnquiryStatus =
  | "new"
  | "contacted"
  | "visit_scheduled"
  | "admission_confirmed"
  | "closed";

export type OwnerPlanType = "unassigned" | "plan_a_annual" | "plan_b_admission";

export type OwnerPlanStatus = "pending" | "active" | "expired" | "paused";

export type ContactTopic = "student_help" | "owner_listing" | "general";

export type ContactMessageStatus = "new" | "reviewed" | "resolved";

export interface PublicRoomType {
  id: string;
  property_id: string;
  room_type: string;
  available_seats: number | null;
  total_capacity: number | null;
  description: string;
  sort_order: number;
  updated_at: string;
}

export interface PublicPropertyImage {
  id: string;
  property_id: string;
  storage_path: string;
  image_url: string;
  alt_text: string;
  is_cover: boolean;
  sort_order: number;
}

export interface PublicProperty {
  id: string;
  name: string;
  slug: string;
  category: PropertyCategory;
  description: string;
  address: string;
  locality: string;
  nearby_university: string;
  distance_from_university: string | null;
  secondary_university: string | null;
  distance_from_secondary: string | null;
  google_maps_url: string | null;
  latitude: number | null;
  longitude: number | null;
  amenities: string[];
  rules: string[];
  facilities_notes: string;
  is_featured: boolean;
  is_published: boolean;
  availability_updated_at: string;
  created_at: string;
  updated_at: string;
  room_types: PublicRoomType[];
  images: PublicPropertyImage[];
  is_sample_demo?: boolean;
}

export interface SiteSettings {
  id: string;
  brand_name: string;
  tagline: string;
  whatsapp_number: string;
  contact_email: string;
  support_phone: string;
  business_legal_name: string;
  business_address: string;
  office_hours: string;
  updated_at?: string;
}

export interface PropertyOwnerDetails {
  property_id: string;
  owner_name: string;
  owner_phone: string;
  owner_email: string;
  plan_type: OwnerPlanType;
  plan_status: OwnerPlanStatus;
  plan_start_date: string | null;
  plan_end_date: string | null;
  annual_fee_inr: number;
  admission_fee_inr: number;
  annual_fee_paid: boolean;
  internal_notes: string;
  updated_at?: string;
}

export interface AdminProperty extends PublicProperty {
  owner_details: PropertyOwnerDetails | null;
}

export interface EnquiryRecord {
  id: string;
  enquiry_code: string;
  property_id: string | null;
  property_name_snapshot: string;
  student_name: string;
  phone: string;
  email: string;
  university: string;
  preferred_room_type: string;
  message: string;
  status: EnquiryStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface AdmissionRecord {
  id: string;
  enquiry_id: string | null;
  property_id: string;
  property_name?: string;
  student_name: string;
  student_phone: string;
  room_type: string;
  owner_plan_at_admission: OwnerPlanType;
  commission_applicable_inr: number;
  commission_status: "not_applicable" | "pending" | "paid" | "waived";
  confirmed_at: string;
  notes: string;
  created_at: string;
}

export interface ContactMessageRecord {
  id: string;
  reference_code: string;
  name: string;
  phone: string;
  email: string;
  topic: ContactTopic;
  message: string;
  status: ContactMessageStatus;
  admin_notes: string;
  created_at: string;
}

export interface DashboardStats {
  totalProperties: number;
  publishedProperties: number;
  boysPgCount: number;
  girlsPgCount: number;
  totalEnquiries: number;
  newEnquiries: number;
  confirmedAdmissions: number;
  planAProperties: number;
  planBProperties: number;
  planBAdmissionsCount: number;
  unreviewedContacts: number;
}
