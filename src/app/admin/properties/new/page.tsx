import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminSetupNotice } from "@/components/admin/AdminSetupNotice";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { PropertyEditorForm } from "@/components/admin/PropertyEditorForm";
import { getAdminSession } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Add New PG Property | Admin",
  robots: { index: false, follow: false },
};

export default async function AdminNewPropertyPage() {
  const session = await getAdminSession();

  if (session.status === "unconfigured") {
    return <AdminSetupNotice />;
  }

  if (session.status === "unauthenticated" || session.status === "forbidden") {
    redirect("/admin/login");
  }

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      <AdminTopBar adminEmail={session.adminRecord.email} />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <PropertyEditorForm />
      </main>
    </div>
  );
}
