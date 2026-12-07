import { DEFAULT_SITE_SETTINGS } from "@/lib/constants";
import { DEV_SAMPLE_PROPERTIES } from "@/lib/dev-demo-data";
import { isDevSampleMode, isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  PropertyCategory,
  PublicProperty,
  PublicPropertyImage,
  PublicRoomType,
  SiteSettings,
} from "@/types/pg";

type RawPropertyRow = Omit<PublicProperty, "room_types" | "images"> & {
  property_room_types?: PublicRoomType[] | null;
  property_images?: PublicPropertyImage[] | null;
};

function normalizePublicProperty(row: RawPropertyRow): PublicProperty {
  const roomTypes = [...(row.property_room_types ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order
  );
  const images = [...(row.property_images ?? [])].sort((a, b) => {
    if (a.is_cover && !b.is_cover) return -1;
    if (!a.is_cover && b.is_cover) return 1;
    return a.sort_order - b.sort_order;
  });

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
    is_sample_demo: false,
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) {
    return DEFAULT_SITE_SETTINGS;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return DEFAULT_SITE_SETTINGS;
  }

  const { data, error } = await supabase
    .from("site_settings")
    .select(
      "id, brand_name, tagline, whatsapp_number, contact_email, support_phone, business_legal_name, business_address, office_hours, updated_at"
    )
    .eq("id", "default")
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_SITE_SETTINGS;
  }

  return data as SiteSettings;
}

export interface PublicPropertiesResult {
  properties: PublicProperty[];
  isSampleMode: boolean;
  isConfigured: boolean;
}

export async function getPublicProperties(options?: {
  category?: PropertyCategory;
  featuredOnly?: boolean;
}): Promise<PublicPropertiesResult> {
  const configured = isSupabaseConfigured();

  if (!configured) {
    if (isDevSampleMode()) {
      let filtered = [...DEV_SAMPLE_PROPERTIES];
      if (options?.category) {
        filtered = filtered.filter((p) => p.category === options.category);
      }
      if (options?.featuredOnly) {
        filtered = filtered.filter((p) => p.is_featured);
      }
      return {
        properties: filtered,
        isSampleMode: true,
        isConfigured: false,
      };
    }

    return {
      properties: [],
      isSampleMode: false,
      isConfigured: false,
    };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { properties: [], isSampleMode: false, isConfigured: false };
  }

  let query = supabase
    .from("properties")
    .select(
      `
      id, name, slug, category, description, address, locality,
      nearby_university, distance_from_university, secondary_university, distance_from_secondary,
      google_maps_url, latitude, longitude, amenities, rules, facilities_notes,
      is_featured, is_published, availability_updated_at, created_at, updated_at,
      property_room_types (id, property_id, room_type, available_seats, total_capacity, description, sort_order, updated_at),
      property_images (id, property_id, storage_path, image_url, alt_text, is_cover, sort_order)
    `
    )
    .eq("is_published", true)
    .order("is_featured", { ascending: false })
    .order("updated_at", { ascending: false });

  if (options?.category) {
    query = query.eq("category", options.category);
  }
  if (options?.featuredOnly) {
    query = query.eq("is_featured", true);
  }

  const { data, error } = await query;

  if (error || !data) {
    return {
      properties: [],
      isSampleMode: false,
      isConfigured: true,
    };
  }

  return {
    properties: (data as unknown as RawPropertyRow[]).map(normalizePublicProperty),
    isSampleMode: false,
    isConfigured: true,
  };
}

export async function getPublicPropertyBySlug(slug: string): Promise<{
  property: PublicProperty | null;
  isSampleMode: boolean;
}> {
  if (!isSupabaseConfigured()) {
    if (isDevSampleMode()) {
      const found = DEV_SAMPLE_PROPERTIES.find((p) => p.slug === slug) ?? null;
      return { property: found, isSampleMode: true };
    }
    return { property: null, isSampleMode: false };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { property: null, isSampleMode: false };
  }

  const { data, error } = await supabase
    .from("properties")
    .select(
      `
      id, name, slug, category, description, address, locality,
      nearby_university, distance_from_university, secondary_university, distance_from_secondary,
      google_maps_url, latitude, longitude, amenities, rules, facilities_notes,
      is_featured, is_published, availability_updated_at, created_at, updated_at,
      property_room_types (id, property_id, room_type, available_seats, total_capacity, description, sort_order, updated_at),
      property_images (id, property_id, storage_path, image_url, alt_text, is_cover, sort_order)
    `
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();

  if (error || !data) {
    return { property: null, isSampleMode: false };
  }

  return {
    property: normalizePublicProperty(data as unknown as RawPropertyRow),
    isSampleMode: false,
  };
}

export async function getCategoryCounts(): Promise<{
  boys: number;
  girls: number;
  isSampleMode: boolean;
}> {
  const { properties, isSampleMode } = await getPublicProperties();
  return {
    boys: properties.filter((p) => p.category === "boys").length,
    girls: properties.filter((p) => p.category === "girls").length,
    isSampleMode,
  };
}
