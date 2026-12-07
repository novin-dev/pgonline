import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { revalidatePublicCatalog } from "@/lib/api/revalidate";
import { getAdminPropertyById } from "@/lib/data/admin";
import { roomTypeInputSchema } from "@/lib/validation";

const availabilityUpdateSchema = z.object({
  room_types: z.array(roomTypeInputSchema),
});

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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = availabilityUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid room availability values." },
      { status: 400 }
    );
  }

  await supabase.from("property_room_types").delete().eq("property_id", id);

  if (parsed.data.room_types.length > 0) {
    const { error: insertErr } = await supabase
      .from("property_room_types")
      .insert(
        parsed.data.room_types.map((room, index) => ({
          property_id: id,
          room_type: room.room_type,
          available_seats: room.available_seats,
          total_capacity: room.total_capacity ?? null,
          description: room.description ?? "",
          sort_order: index,
        }))
      );

    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 400 });
    }
  } else {
    await supabase
      .from("properties")
      .update({ availability_updated_at: new Date().toISOString() })
      .eq("id", id);
  }

  revalidatePublicCatalog(existing.slug);
  const updated = await getAdminPropertyById(supabase, id);
  return NextResponse.json({ property: updated });
}
