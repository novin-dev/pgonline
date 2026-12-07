import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { enquiryInputSchema } from "@/lib/validation";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const parsed = enquiryInputSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message || "Please check your enquiry details.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Live enquiry storage is not connected yet because Supabase credentials are not configured. Please add your Supabase environment variables in .env.local or use the WhatsApp enquiry option.",
        code: "SUPABASE_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database client unavailable.", code: "SUPABASE_NOT_CONFIGURED" },
      { status: 503 }
    );
  }

  const input = parsed.data;
  const { data, error } = await supabase.rpc("submit_student_enquiry", {
    p_student_name: input.student_name,
    p_phone: input.phone,
    p_email: input.email || "",
    p_university: input.university,
    p_preferred_room_type: input.preferred_room_type,
    p_property_id: input.property_id,
    p_property_name_snapshot: input.property_name_snapshot,
    p_message: input.message || "",
  });

  if (error) {
    return NextResponse.json(
      {
        error:
          error.message || "Could not submit your enquiry. Please try again.",
      },
      { status: 400 }
    );
  }

  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.enquiry_code) {
    return NextResponse.json(
      { error: "Enquiry was not recorded properly. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      enquiry_id: row.enquiry_id,
      enquiry_code: row.enquiry_code,
      created_at: row.created_at,
      message:
        "Enquiry received! Save your Enquiry ID for reference. Our team will reach out shortly to share details and coordinate a visit.",
    },
    { status: 201 }
  );
}
