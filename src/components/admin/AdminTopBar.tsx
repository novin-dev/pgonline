"use client";

import { ExternalLink, LogOut, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AdminTopBarProps {
  adminEmail: string;
}

export function AdminTopBar({ adminEmail }: AdminTopBarProps) {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 bg-[#172B4D] text-white border-b border-[#0F1D36]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <BrandLogo inverted href="/admin" />
          <span className="hidden sm:inline-flex items-center rounded-md bg-white/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FFB547]">
            Admin Console
          </span>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <span className="hidden md:inline text-xs text-slate-300">
            {adminEmail}
          </span>

          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">View Site</span>
          </Link>

          <Link
            href="/admin/properties/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFB547] px-3 py-1.5 text-xs font-bold text-[#172B4D] hover:bg-[#F5A32B]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add PG
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
            title="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
