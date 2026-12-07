import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { contactInputSchema } from "@/lib/validation";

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

  const parsed = contactInputSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message || "Please check your contact form fields.",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Contact message storage is not connected yet because Supabase credentials are not configured.",
        code: "SUPABASE_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database client unavailable." },
      { status: 503 }
    );
  }

  const input = parsed.data;
  const { data, error } = await supabase.rpc("submit_contact_message", {
    p_name: input.name,
    p_phone: input.phone,
    p_email: input.email || "",
    p_topic: input.topic,
    p_message: input.message,
  });

  if (error) {
    return NextResponse.json(
      { error: error.message || "Could not submit your message." },
      { status: 400 }
    );
  }

  const row = Array.isArray(data) ? data[0] : data;

  return NextResponse.json(
    {
      message_id: row?.message_id,
      reference_code: row?.reference_code,
      created_at: row?.created_at,
      message: "Message sent! Our team will respond as soon as possible.",
    },
    { status: 201 }
  );
}
