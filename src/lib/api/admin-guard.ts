import { NextResponse } from "next/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { getAdminSession, type AdminUserRecord } from "@/lib/supabase/server";

export type AdminApiGuardResult =
  | {
      ok: true;
      supabase: SupabaseClient;
      user: User;
      adminRecord: AdminUserRecord;
    }
  | { ok: false; response: NextResponse };

export async function requireAdminApi(): Promise<AdminApiGuardResult> {
  const session = await getAdminSession();

  if (session.status === "unconfigured") {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            "Supabase credentials are not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
          code: "SUPABASE_NOT_CONFIGURED",
        },
        { status: 503 }
      ),
    };
  }

  if (session.status === "unauthenticated") {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required.", code: "UNAUTHENTICATED" },
        { status: 401 }
      ),
    };
  }

  if (session.status === "forbidden") {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: "Access denied. This account is not authorized as a pgonline admin.",
          code: "FORBIDDEN",
        },
        { status: 403 }
      ),
    };
  }

  return {
    ok: true,
    supabase: session.supabase,
    user: session.user,
    adminRecord: session.adminRecord,
  };
}
