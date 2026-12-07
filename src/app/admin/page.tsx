import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminSetupNotice } from "@/components/admin/AdminSetupNotice";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { getAdminDashboardBundle } from "@/lib/data/admin";
import { getAdminSession } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getAdminSession();

  if (session.status === "unconfigured") {
    return <AdminSetupNotice />;
  }

  if (session.status === "unauthenticated" || session.status === "forbidden") {
    redirect("/admin/login");
  }

  const bundle = await getAdminDashboardBundle(session.supabase);

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      <AdminTopBar adminEmail={session.adminRecord.email} />
      <AdminDashboardClient
        initialProperties={bundle.properties}
        initialEnquiries={bundle.enquiries}
        initialAdmissions={bundle.admissions}
        initialContacts={bundle.contacts}
        initialSettings={bundle.settings}
        stats={bundle.stats}
      />
    </div>
  );
}
