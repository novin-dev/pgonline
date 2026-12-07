import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/api/admin-guard";

const admissionPatchSchema = z.object({
  commission_status: z.enum(["not_applicable", "pending", "paid", "waived"]),
  notes: z.string().trim().max(1000).optional().default(""),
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

  const parsed = admissionPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid admission update." },
      { status: 400 }
    );
  }

  const { data, error } = await guard.supabase
    .from("admission_records")
    .update(parsed.data)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ admission: data });
}
