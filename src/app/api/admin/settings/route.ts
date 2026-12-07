import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/api/admin-guard";
import { revalidateAllSiteSettings } from "@/lib/api/revalidate";
import { normalizeWhatsAppNumber } from "@/lib/slug";
import { siteSettingsPayloadSchema } from "@/lib/validation";

export async function PUT(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid payload." }, { status: 400 });
  }

  const parsed = siteSettingsPayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings values." },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const { data, error } = await guard.supabase
    .from("site_settings")
    .upsert({
      id: "default",
      brand_name: input.brand_name,
      tagline: input.tagline,
      whatsapp_number: normalizeWhatsAppNumber(input.whatsapp_number),
      contact_email: input.contact_email,
      support_phone: input.support_phone,
      business_legal_name: input.business_legal_name,
      business_address: input.business_address,
      office_hours: input.office_hours,
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  revalidateAllSiteSettings();
  return NextResponse.json({ settings: data });
}
