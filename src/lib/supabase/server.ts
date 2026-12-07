import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "./config";

export async function createSupabaseServerClient(): Promise<SupabaseClient | null> {
  const { url, anonKey } = getSupabaseEnv();
  if (!url || !anonKey) return null;

  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server Component renders cannot mutate cookies; proxy refreshes sessions.
        }
      },
    },
  });
}

export interface AdminUserRecord {
  user_id: string;
  email: string;
  full_name: string;
}

export type AdminSessionResult =
  | { status: "unconfigured"; supabase: null; user: null; adminRecord: null }
  | {
      status: "unauthenticated";
      supabase: SupabaseClient;
      user: null;
      adminRecord: null;
    }
  | {
      status: "forbidden";
      supabase: SupabaseClient;
      user: User;
      adminRecord: null;
    }
  | {
      status: "authorized";
      supabase: SupabaseClient;
      user: User;
      adminRecord: AdminUserRecord;
    };

export async function getAdminSession(): Promise<AdminSessionResult> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      status: "unconfigured",
      supabase: null,
      user: null,
      adminRecord: null,
    };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      status: "unauthenticated",
      supabase,
      user: null,
      adminRecord: null,
    };
  }

  const { data: adminRecord, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id, email, full_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !adminRecord) {
    return {
      status: "forbidden",
      supabase,
      user,
      adminRecord: null,
    };
  }

  return {
    status: "authorized",
    supabase,
    user,
    adminRecord: adminRecord as AdminUserRecord,
  };
}
