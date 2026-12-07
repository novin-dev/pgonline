import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_SITE_SETTINGS } from "@/lib/constants";
import type {
  AdminProperty,
  AdmissionRecord,
  ContactMessageRecord,
  DashboardStats,
  EnquiryRecord,
  PropertyOwnerDetails,
  PublicPropertyImage,
  PublicRoomType,
  SiteSettings,
} from "@/types/pg";

type RawAdminPropertyRow = Omit<
  AdminProperty,
  "room_types" | "images" | "owner_details"
> & {
  property_room_types?: PublicRoomType[] | null;
  property_images?: PublicPropertyImage[] | null;
  property_owner_details?: PropertyOwnerDetails | PropertyOwnerDetails[] | null;
};

function normalizeAdminProperty(row: RawAdminPropertyRow): AdminProperty {
  const roomTypes = [...(row.property_room_types ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  );
  const images = [...(row.property_images ?? [])].sort((a, b) => {
    if (a.is_cover && !b.is_cover) return -1;
    if (!a.is_cover && b.is_cover) return 1;
    return a.sort_order - b.sort_order;
  });

  const ownerRaw = Array.isArray(row.property_owner_details)
    ? row.property_owner_details[0] ?? null
    : row.property_owner_details ?? null;

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    category: row.category,
    description: row.description,
    address: row.address,
    locality: row.locality,
    nearby_university: row.nearby_university,
    distance_from_university: row.distance_from_university,
    secondary_university: row.secondary_university,
    distance_from_secondary: row.distance_from_secondary,
    google_maps_url: row.google_maps_url,
    latitude: row.latitude,
    longitude: row.longitude,
    amenities: row.amenities ?? [],
    rules: row.rules ?? [],
    facilities_notes: row.facilities_notes ?? "",
    is_featured: Boolean(row.is_featured),
    is_published: Boolean(row.is_published),
    availability_updated_at: row.availability_updated_at,
    created_at: row.created_at,
    updated_at: row.updated_at,
    room_types: roomTypes,
    images,
    owner_details: ownerRaw,
  };
}

export async function getAdminProperties(
  supabase: SupabaseClient
): Promise<AdminProperty[]> {
  const { data, error } = await supabase
    .from("properties")
    .select(
      `
      id, name, slug, category, description, address, locality,
      nearby_university, distance_from_university, secondary_university, distance_from_secondary,
      google_maps_url, latitude, longitude, amenities, rules, facilities_notes,
      is_featured, is_published, availability_updated_at, created_at, updated_at,
      property_room_types (id, property_id, room_type, available_seats, total_capacity, description, sort_order, updated_at),
      property_images (id, property_id, storage_path, image_url, alt_text, is_cover, sort_order),
      property_owner_details (property_id, owner_name, owner_phone, owner_email, plan_type, plan_status, plan_start_date, plan_end_date, annual_fee_inr, admission_fee_inr, annual_fee_paid, internal_notes, updated_at)
    `
    )
    .order("updated_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return (data as unknown as RawAdminPropertyRow[]).map(normalizeAdminProperty);
}

export async function getAdminPropertyById(
  supabase: SupabaseClient,
  propertyId: string
): Promise<AdminProperty | null> {
  const { data, error } = await supabase
    .from("properties")
    .select(
      `
      id, name, slug, category, description, address, locality,
      nearby_university, distance_from_university, secondary_university, distance_from_secondary,
      google_maps_url, latitude, longitude, amenities, rules, facilities_notes,
      is_featured, is_published, availability_updated_at, created_at, updated_at,
      property_room_types (id, property_id, room_type, available_seats, total_capacity, description, sort_order, updated_at),
      property_images (id, property_id, storage_path, image_url, alt_text, is_cover, sort_order),
      property_owner_details (property_id, owner_name, owner_phone, owner_email, plan_type, plan_status, plan_start_date, plan_end_date, annual_fee_inr, admission_fee_inr, annual_fee_paid, internal_notes, updated_at)
    `
    )
    .eq("id", propertyId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return normalizeAdminProperty(data as unknown as RawAdminPropertyRow);
}

export async function getAdminEnquiries(
  supabase: SupabaseClient
): Promise<EnquiryRecord[]> {
  const { data, error } = await supabase
    .from("enquiries")
    .select(
      "id, enquiry_code, property_id, property_name_snapshot, student_name, phone, email, university, preferred_room_type, message, status, admin_notes, created_at, updated_at"
    )
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as EnquiryRecord[];
}

export async function getAdminAdmissions(
  supabase: SupabaseClient
): Promise<AdmissionRecord[]> {
  const { data, error } = await supabase
    .from("admission_records")
    .select(
      `
      id, enquiry_id, property_id, student_name, student_phone, room_type,
      owner_plan_at_admission, commission_applicable_inr, commission_status,
      confirmed_at, notes, created_at,
      properties (name)
    `
    )
    .order("confirmed_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row) => {
    const prop = row.properties as unknown as { name?: string } | null;
    return {
      id: row.id,
      enquiry_id: row.enquiry_id,
      property_id: row.property_id,
      property_name: prop?.name ?? "PG Property",
      student_name: row.student_name,
      student_phone: row.student_phone,
      room_type: row.room_type,
      owner_plan_at_admission: row.owner_plan_at_admission,
      commission_applicable_inr: row.commission_applicable_inr,
      commission_status: row.commission_status,
      confirmed_at: row.confirmed_at,
      notes: row.notes,
      created_at: row.created_at,
    } as AdmissionRecord;
  });
}

export async function getAdminContactMessages(
  supabase: SupabaseClient
): Promise<ContactMessageRecord[]> {
  const { data, error } = await supabase
    .from("contact_messages")
    .select(
      "id, reference_code, name, phone, email, topic, message, status, admin_notes, created_at"
    )
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data as ContactMessageRecord[];
}

export async function getAdminDashboardBundle(supabase: SupabaseClient): Promise<{
  properties: AdminProperty[];
  enquiries: EnquiryRecord[];
  admissions: AdmissionRecord[];
  contacts: ContactMessageRecord[];
  settings: SiteSettings;
  stats: DashboardStats;
}> {
  const [properties, enquiries, admissions, contacts, settingsRes] =
    await Promise.all([
      getAdminProperties(supabase),
      getAdminEnquiries(supabase),
      getAdminAdmissions(supabase),
      getAdminContactMessages(supabase),
      supabase
        .from("site_settings")
        .select("*")
        .eq("id", "default")
        .maybeSingle(),
    ]);

  const settings = (settingsRes.data as SiteSettings | null) ?? DEFAULT_SITE_SETTINGS;

  const stats: DashboardStats = {
    totalProperties: properties.length,
    publishedProperties: properties.filter((p) => p.is_published).length,
    boysPgCount: properties.filter((p) => p.category === "boys").length,
    girlsPgCount: properties.filter((p) => p.category === "girls").length,
    totalEnquiries: enquiries.length,
    newEnquiries: enquiries.filter((e) => e.status === "new").length,
    confirmedAdmissions: enquiries.filter(
      (e) => e.status === "admission_confirmed"
    ).length,
    planAProperties: properties.filter(
      (p) => p.owner_details?.plan_type === "plan_a_annual"
    ).length,
    planBProperties: properties.filter(
      (p) => p.owner_details?.plan_type === "plan_b_admission"
    ).length,
    planBAdmissionsCount: admissions.filter(
      (a) => a.owner_plan_at_admission === "plan_b_admission"
    ).length,
    unreviewedContacts: contacts.filter((c) => c.status === "new").length,
  };

  return { properties, enquiries, admissions, contacts, settings, stats };
}
