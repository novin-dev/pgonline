import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
let customSupabaseHost: string | null = null;

if (supabaseUrl) {
  try {
    customSupabaseHost = new URL(supabaseUrl).hostname;
  } catch {
    customSupabaseHost = null;
  }
}

const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  {
    protocol: "https",
    hostname: "**.supabase.co",
    pathname: "/storage/v1/object/public/**",
  },
  {
    protocol: "https",
    hostname: "**.supabase.in",
    pathname: "/storage/v1/object/public/**",
  },
];

if (customSupabaseHost) {
  remotePatterns.push({
    protocol: "https",
    hostname: customSupabaseHost,
    pathname: "/storage/v1/object/public/**",
  });
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns,
  },
  poweredByHeader: false,
};

export default nextConfig;
