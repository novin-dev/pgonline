"use client";

import { AlertCircle, Loader2, Lock, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface AdminLoginFormProps {
  forbiddenUser?: { id: string; email?: string } | null;
  nextPath?: string;
}

export function AdminLoginForm({
  forbiddenUser = null,
  nextPath = "/admin",
}: AdminLoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSignIn(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setErrorMsg("Supabase client is not configured.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg(error.message);
        return;
      }

      router.push(nextPath.startsWith("/admin") ? nextPath : "/admin");
      router.refresh();
    } catch {
      setErrorMsg("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    router.refresh();
  }

  if (forbiddenUser) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-[#F6B8B3] bg-[#FDECEC] p-4 text-xs text-[#9E2A1F] space-y-2">
          <p className="font-bold text-sm">Admin Access Not Granted</p>
          <p>
            You are signed in as{" "}
            <strong className="font-mono">{forbiddenUser.email}</strong>, which
            is not listed in <code className="font-mono">public.admin_users</code>.
          </p>
          <p className="text-[11px] bg-white/80 rounded p-2 font-mono text-[#172B4D] break-all">
            INSERT INTO public.admin_users (user_id, email) VALUES (&apos;
            {forbiddenUser.id}&apos;, &apos;{forbiddenUser.email || ""}&apos;);
          </p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#172B4D] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0F1D36]"
        >
          <LogOut className="h-4 w-4" />
          Sign Out and Switch Account
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSignIn} className="space-y-4">
      {errorMsg && (
        <div
          role="alert"
          className="rounded-lg border border-[#F6B8B3] bg-[#FDECEC] p-3 text-xs text-[#9E2A1F] flex items-start gap-2"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="admin-email"
          className="block text-xs font-semibold text-[#172B4D] mb-1"
        >
          Admin Email
        </label>
        <input
          id="admin-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@pgonline.in"
          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#172B4D] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
        />
      </div>

      <div>
        <label
          htmlFor="admin-password"
          className="block text-xs font-semibold text-[#172B4D] mb-1"
        >
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••••••"
          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 text-sm text-[#172B4D] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FFB547] px-4 py-2.5 text-sm font-bold text-[#172B4D] hover:bg-[#F5A32B] disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Signing in...
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" />
            Sign In to Admin Dashboard
          </>
        )}
      </button>
    </form>
  );
}
