import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { revalidatePublicCatalog } from "@/lib/api/revalidate";
import { OWNER_PLAN_META } from "@/lib/constants";
import { getAdminPropertyById } from "@/lib/data/admin";
import { adminPropertyPayloadSchema } from "@/lib/validation";

const quickToggleSchema = z.object({
  is_published: z.boolean().optional(),
  is_featured: z.boolean().optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const property = await getAdminPropertyById(guard.supabase, id);
  if (!property) {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }

  return NextResponse.json({ property });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const { supabase } = guard;

  const existing = await getAdminPropertyById(supabase, id);
  if (!existing) {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  // Support lightweight publish/feature toggles directly from the properties table
  if (
    !("name" in body) &&
    ("is_published" in body || "is_featured" in body)
  ) {
    const quickParsed = quickToggleSchema.safeParse(body);
    if (!quickParsed.success) {
      return NextResponse.json(
        { error: "Invalid toggle update." },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("properties")
      .update(quickParsed.data)
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidatePublicCatalog(existing.slug);
    const updated = await getAdminPropertyById(supabase, id);
    return NextResponse.json({ property: updated });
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
  const { error: updateError } = await supabase
    .from("properties")
    .update({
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
    .eq("id", id);

  if (updateError) {
    const isDuplicateSlug = updateError.code === "23505";
    return NextResponse.json(
      {
        error: isDuplicateSlug
          ? "Another property already uses this URL slug."
          : updateError.message,
      },
      { status: isDuplicateSlug ? 409 : 400 }
    );
  }

  // Replace room types cleanly so add/edit/delete/reorder is atomic per save
  await supabase.from("property_room_types").delete().eq("property_id", id);
  if (input.room_types.length > 0) {
    const { error: roomError } = await supabase
      .from("property_room_types")
      .insert(
        input.room_types.map((room, index) => ({
          property_id: id,
          room_type: room.room_type,
          available_seats: room.available_seats,
          total_capacity: room.total_capacity ?? null,
          description: room.description ?? "",
          sort_order: index,
        }))
      );

    if (roomError) {
      return NextResponse.json(
        { error: `Saved property, but room types failed: ${roomError.message}` },
        { status: 400 }
      );
    }
  }

  // Delete removed storage objects safely if an image with storage_path was removed
  const keptPaths = new Set(
    input.images.map((img) => img.storage_path).filter(Boolean)
  );
  const removedPaths = existing.images
    .map((img) => img.storage_path)
    .filter((p) => Boolean(p) && !keptPaths.has(p));

  if (removedPaths.length > 0) {
    await supabase.storage.from("property-images").remove(removedPaths);
  }

  await supabase.from("property_images").delete().eq("property_id", id);
  if (input.images.length > 0) {
    const hasCover = input.images.some((img) => img.is_cover);
    const { error: imgError } = await supabase
      .from("property_images")
      .insert(
        input.images.map((img, index) => ({
          property_id: id,
          storage_path: img.storage_path || "",
          image_url: img.image_url,
          alt_text: img.alt_text || `${input.name} photo ${index + 1}`,
          is_cover: hasCover ? img.is_cover : index === 0,
          sort_order: index,
        }))
      );

    if (imgError) {
      return NextResponse.json(
        { error: `Saved property, but images failed: ${imgError.message}` },
        { status: 400 }
      );
    }
  }

  if (input.owner_details) {
    const ownerInput = input.owner_details;
    const planMeta = OWNER_PLAN_META[ownerInput.plan_type];

    await supabase.from("property_owner_details").upsert({
      property_id: id,
      owner_name: ownerInput.owner_name,
      owner_phone: ownerInput.owner_phone,
      owner_email: ownerInput.owner_email,
      plan_type: ownerInput.plan_type,
      plan_status: ownerInput.plan_status,
      plan_start_date: ownerInput.plan_start_date || null,
      plan_end_date: ownerInput.plan_end_date || null,
      annual_fee_inr: planMeta.annualFeeInr,
      admission_fee_inr: planMeta.admissionFeeInr,
      annual_fee_paid: ownerInput.annual_fee_paid,
      internal_notes: ownerInput.internal_notes,
    });
  }

  revalidatePublicCatalog(existing.slug);
  if (input.slug !== existing.slug) {
    revalidatePublicCatalog(input.slug);
  }

  const updated = await getAdminPropertyById(supabase, id);
  return NextResponse.json({ property: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const { supabase } = guard;

  const existing = await getAdminPropertyById(supabase, id);
  if (!existing) {
    return NextResponse.json({ error: "Property not found." }, { status: 404 });
  }

  const storagePaths = existing.images
    .map((img) => img.storage_path)
    .filter(Boolean);

  if (storagePaths.length > 0) {
    await supabase.storage.from("property-images").remove(storagePaths);
  }

  const { error } = await supabase.from("properties").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidatePublicCatalog(existing.slug);
  return NextResponse.json({ deleted: true });
}
