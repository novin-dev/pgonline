export function getSupabaseEnv(): {
  url: string | null;
  anonKey: string | null;
} {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || null;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || null;

  if (
    !url ||
    !anonKey ||
    url.includes("your-project-ref") ||
    anonKey.includes("your-supabase-anon")
  ) {
    return { url: null, anonKey: null };
  }

  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return { url: null, anonKey: null };
    }
  } catch {
    return { url: null, anonKey: null };
  }

  return { url, anonKey };
}

export function isSupabaseConfigured(): boolean {
  const { url, anonKey } = getSupabaseEnv();
  return Boolean(url && anonKey);
}

export function isDevSampleMode(): boolean {
  return process.env.NODE_ENV === "development" && !isSupabaseConfigured();
}
