import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { revalidatePublicCatalog } from "@/lib/api/revalidate";
import { OWNER_PLAN_META } from "@/lib/constants";
import { getAdminProperties, getAdminPropertyById } from "@/lib/data/admin";
import { adminPropertyPayloadSchema } from "@/lib/validation";

export async function GET() {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const properties = await getAdminProperties(guard.supabase);
  return NextResponse.json({ properties });
}

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = adminPropertyPayloadSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message || "Invalid property fields.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const { supabase } = guard;

  const { data: insertedProperty, error: insertError } = await supabase
    .from("properties")
    .insert({
      name: input.name,
      slug: input.slug,
      category: input.category,
      description: input.description,
      address: input.address,
      locality: input.locality,
      nearby_university: input.nearby_university,
      distance_from_university: input.distance_from_university,
      secondary_university: input.secondary_university,
      distance_from_secondary: input.distance_from_secondary,
      google_maps_url: input.google_maps_url,
      latitude: input.latitude,
      longitude: input.longitude,
      amenities: input.amenities,
      rules: input.rules,
      facilities_notes: input.facilities_notes,
      is_featured: input.is_featured,
      is_published: input.is_published,
      availability_updated_at: new Date().toISOString(),
    })
    .select("id, slug")
    .single();

  if (insertError || !insertedProperty) {
    const isDuplicateSlug = insertError?.code === "23505";
    return NextResponse.json(
      {
        error: isDuplicateSlug
          ? "A property with this URL slug already exists. Please use a unique slug."
          : insertError?.message || "Failed to create property.",
      },
      { status: isDuplicateSlug ? 409 : 400 }
    );
  }

  const propertyId = insertedProperty.id;

  if (input.room_types.length > 0) {
    const { error: roomError } = await supabase
      .from("property_room_types")
      .insert(
        input.room_types.map((room, index) => ({
          property_id: propertyId,
          room_type: room.room_type,
          available_seats: room.available_seats,
          total_capacity: room.total_capacity ?? null,
          description: room.description ?? "",
          sort_order: index,
        }))
      );

    if (roomError) {
      await supabase.from("properties").delete().eq("id", propertyId);
      return NextResponse.json(
        { error: `Failed to save room types: ${roomError.message}` },
        { status: 400 }
      );
    }
  }

  if (input.images.length > 0) {
    const hasCover = input.images.some((img) => img.is_cover);
    const { error: imgError } = await supabase
      .from("property_images")
      .insert(
        input.images.map((img, index) => ({
          property_id: propertyId,
          storage_path: img.storage_path || "",
          image_url: img.image_url,
          alt_text: img.alt_text || `${input.name} photo ${index + 1}`,
          is_cover: hasCover ? img.is_cover : index === 0,
          sort_order: index,
        }))
      );

    if (imgError) {
      await supabase.from("properties").delete().eq("id", propertyId);
      return NextResponse.json(
        { error: `Failed to save property images: ${imgError.message}` },
        { status: 400 }
      );
    }
  }

  const ownerInput = input.owner_details;
  const planType = ownerInput?.plan_type ?? "unassigned";
  const planMeta = OWNER_PLAN_META[planType];

  await supabase.from("property_owner_details").upsert({
    property_id: propertyId,
    owner_name: ownerInput?.owner_name ?? "",
    owner_phone: ownerInput?.owner_phone ?? "",
    owner_email: ownerInput?.owner_email ?? "",
    plan_type: planType,
    plan_status: ownerInput?.plan_status ?? "pending",
    plan_start_date: ownerInput?.plan_start_date || null,
    plan_end_date: ownerInput?.plan_end_date || null,
    annual_fee_inr: planMeta.annualFeeInr,
    admission_fee_inr: planMeta.admissionFeeInr,
    annual_fee_paid: ownerInput?.annual_fee_paid ?? false,
    internal_notes: ownerInput?.internal_notes ?? "",
  });

  revalidatePublicCatalog(insertedProperty.slug);
  const created = await getAdminPropertyById(supabase, propertyId);

  return NextResponse.json({ property: created }, { status: 201 });
}
