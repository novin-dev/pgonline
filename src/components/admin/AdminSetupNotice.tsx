import { Database, ExternalLink, Terminal } from "lucide-react";
import Link from "next/link";

export function AdminSetupNotice() {
  return (
    <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-2xl rounded-2xl border border-[#DCE4EE] bg-white p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#172B4D] text-[#FFB547]">
            <Database className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#29B887]">
              Backend Configuration Required
            </p>
            <h1 className="mt-1 font-heading text-2xl font-extrabold text-[#172B4D]">
              Connect Supabase to Enable Admin Dashboard
            </h1>
            <p className="mt-1.5 text-sm text-[#4A5D7A]">
              pgonline Admin requires Supabase Auth, PostgreSQL, and Storage to
              authenticate administrators and store real properties, room seats,
              images, and enquiries.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#DCE4EE] bg-[#F4F7FB] p-4 space-y-3 text-xs text-[#172B4D]">
          <p className="font-bold flex items-center gap-1.5">
            <Terminal className="h-4 w-4 text-[#29B887]" />
            Required Steps
          </p>
          <ol className="list-decimal pl-5 space-y-2 text-[#4A5D7A]">
            <li>
              Copy <code className="font-mono font-semibold text-[#172B4D]">.env.example</code>{" "}
              to <code className="font-mono font-semibold text-[#172B4D]">.env.local</code>{" "}
              and set{" "}
              <code className="font-mono text-[#172B4D]">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
              and{" "}
              <code className="font-mono text-[#172B4D]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.
            </li>
            <li>
              Run{" "}
              <code className="font-mono font-semibold text-[#172B4D]">
                supabase/migrations/001_initial_schema.sql
              </code>{" "}
              in your Supabase SQL Editor.
            </li>
            <li>
              Create an admin user in Supabase Authentication, then register their
              UUID in <code className="font-mono text-[#172B4D]">public.admin_users</code>.
            </li>
            <li>Restart the Next.js server and reload this page.</li>
          </ol>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#172B4D] bg-white px-4 py-2 text-xs font-bold text-[#172B4D] hover:bg-[#F4F7FB]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Return to Public Site
          </Link>
        </div>
      </div>
    </div>
  );
}
