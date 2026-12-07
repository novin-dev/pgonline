import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { AdminSetupNotice } from "@/components/admin/AdminSetupNotice";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { getAdminSession } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  const session = await getAdminSession();

  if (session.status === "unconfigured") {
    return <AdminSetupNotice />;
  }

  if (session.status === "authorized") {
    redirect("/admin");
  }

  return (
    <div className="min-h-screen bg-[#172B4D] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#DCE4EE] bg-white p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-4">
          <BrandLogo />
          <span className="rounded-md bg-[#F4F7FB] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#172B4D]">
            Admin Portal
          </span>
        </div>

        <div className="space-y-1">
          <h1 className="font-heading text-xl font-extrabold text-[#172B4D]">
            Administrator Sign In
          </h1>
          <p className="text-xs text-[#5C6F8C]">
            Private access for managing pgonline properties, seat availability,
            and student enquiries.
          </p>
        </div>

        <AdminLoginForm
          forbiddenUser={
            session.status === "forbidden"
              ? { id: session.user.id, email: session.user.email }
              : null
          }
          nextPath={params.next}
        />

        <div className="border-t border-[#EDF2F7] pt-4 text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-[#5C6F8C] hover:text-[#172B4D]"
          >
            ← Back to pgonline Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
