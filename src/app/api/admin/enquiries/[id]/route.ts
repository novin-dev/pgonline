import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { adminEnquiryUpdateSchema } from "@/lib/validation";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  const { id } = await context.params;
  const { supabase } = guard;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = adminEnquiryUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid enquiry update." },
      { status: 400 }
    );
  }

  const { data: existingEnquiry, error: fetchError } = await supabase
    .from("enquiries")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (fetchError || !existingEnquiry) {
    return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
  }

  const { status, admin_notes, confirm_admission } = parsed.data;

  const { data: updatedEnquiry, error: updateError } = await supabase
    .from("enquiries")
    .update({ status, admin_notes })
    .eq("id", id)
    .select("*")
    .single();

  if (updateError || !updatedEnquiry) {
    return NextResponse.json(
      { error: updateError?.message || "Failed to update enquiry." },
      { status: 400 }
    );
  }

  let admissionRecord = null;
  if (
    status === "admission_confirmed" &&
    confirm_admission &&
    existingEnquiry.property_id
  ) {
    const { data: ownerDetails } = await supabase
      .from("property_owner_details")
      .select("plan_type")
      .eq("property_id", existingEnquiry.property_id)
      .maybeSingle();

    const planType = ownerDetails?.plan_type ?? "unassigned";
    const isPlanB = planType === "plan_b_admission";
    const commissionInr = isPlanB ? 1000 : 0;
    const defaultCommissionStatus = isPlanB ? "pending" : "not_applicable";

    const { data: upsertedAdmission, error: admissionErr } = await supabase
      .from("admission_records")
      .upsert(
        {
          enquiry_id: existingEnquiry.id,
          property_id: existingEnquiry.property_id,
          student_name: existingEnquiry.student_name,
          student_phone: existingEnquiry.phone,
          room_type: confirm_admission.room_type,
          owner_plan_at_admission: planType,
          commission_applicable_inr: commissionInr,
          commission_status:
            confirm_admission.commission_status ?? defaultCommissionStatus,
          notes: confirm_admission.notes || "",
        },
        { onConflict: "enquiry_id" }
      )
      .select("*")
      .single();

    if (!admissionErr) {
      admissionRecord = upsertedAdmission;
    }
  }

  return NextResponse.json({
    enquiry: updatedEnquiry,
    admission_record: admissionRecord,
  });
}
