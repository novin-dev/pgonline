import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/api/admin-guard";

const contactPatchSchema = z.object({
  status: z.enum(["new", "reviewed", "resolved"]),
  admin_notes: z.string().trim().max(1500).optional().default(""),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = contactPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid contact update." },
      { status: 400 }
    );
  }

  const { data, error } = await guard.supabase
    .from("contact_messages")
    .update(parsed.data)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ contact: data });
}
