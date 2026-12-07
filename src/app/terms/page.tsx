import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getSiteSettings } from "@/lib/data/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms governing the use of pgonline student accommodation discovery and enquiry services.",
  alternates: {
    canonical: "/terms",
  },
};

export default async function TermsPage() {
  const settings = await getSiteSettings();

  return (
    <>
      <SiteHeader />

      <main className="flex-1 bg-[#F4F7FB] py-10 sm:py-16">
        <article className="mx-auto max-w-4xl rounded-2xl border border-[#DCE4EE] bg-white p-6 sm:p-10 space-y-6 text-sm leading-relaxed text-[#4A5D7A]">
          <header className="border-b border-[#DCE4EE] pb-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#29B887]">
              Platform Terms
            </p>
            <h1 className="font-heading text-3xl font-extrabold text-[#172B4D]">
              Terms of Service
            </h1>
            <p className="text-xs text-[#5C6F8C]">
              Operated by{" "}
              <strong className="text-[#172B4D]">
                {settings.business_legal_name}
              </strong>{" "}
              · {settings.business_address}
            </p>
          </header>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-[#172B4D]">
              1. Nature of Platform
            </h2>
            <p>
              {settings.brand_name} is a student accommodation discovery and
              enquiry platform connecting students with paying guest (PG) and
              hostel accommodation providers around Guwahati, Assam. We do not
              own or directly operate listed residential properties unless
              explicitly stated.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-[#172B4D]">
              2. Enquiries Are Not Confirmed Bookings
            </h2>
            <p>
              Submitting an enquiry form on {settings.brand_name} generates a
              reference Enquiry ID for follow-up and visit scheduling. An
              enquiry does <strong>not</strong> constitute a confirmed bed
              reservation, lease, or tenancy agreement. Admissions are finalized
              directly after verification of availability, house rules, and
              applicable property terms during or after an in-person review.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-[#172B4D]">
              3. Seat Availability &amp; Property Details
            </h2>
            <p>
              Seat counts and last-updated dates are maintained manually by the{" "}
              {settings.brand_name} desk based on owner updates. Because student
              move-ins happen continuously, seats marked as Available or Limited
              seats remain subject to final confirmation at the time of
              admission.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-[#172B4D]">
              4. Student Responsibilities
            </h2>
            <p>
              Students and guardians are encouraged to visit the property in
              person, review house rules, meal timings, and fee terms directly
              with the PG operator, and verify identity documentation prior to
              completing any move-in payment directly with the property.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-[#172B4D]">
              5. Contact Information
            </h2>
            <p>
              Questions regarding these terms may be sent to{" "}
              <a
                href={`mailto:${settings.contact_email}`}
                className="font-semibold text-[#172B4D] underline"
              >
                {settings.contact_email}
              </a>{" "}
              or {settings.support_phone}.
            </p>
          </section>
        </article>
      </main>

      <SiteFooter settings={settings} />
    </>
  );
}
