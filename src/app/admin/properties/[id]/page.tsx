import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AdminSetupNotice } from "@/components/admin/AdminSetupNotice";
import { AdminTopBar } from "@/components/admin/AdminTopBar";
import { PropertyEditorForm } from "@/components/admin/PropertyEditorForm";
import { getAdminPropertyById } from "@/lib/data/admin";
import { getAdminSession } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Edit PG Property | Admin",
  robots: { index: false, follow: false },
};

export default async function AdminEditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getAdminSession();

  if (session.status === "unconfigured") {
    return <AdminSetupNotice />;
  }

  if (session.status === "unauthenticated" || session.status === "forbidden") {
    redirect("/admin/login");
  }

  const { id } = await params;
  const property = await getAdminPropertyById(session.supabase, id);
  if (!property) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#F4F7FB]">
      <AdminTopBar adminEmail={session.adminRecord.email} />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <PropertyEditorForm initialProperty={property} />
      </main>
    </div>
  );
}
