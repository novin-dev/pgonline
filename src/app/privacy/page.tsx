import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getSiteSettings } from "@/lib/data/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How pgonline collects, uses, and protects student enquiry information and contact details.",
  alternates: {
    canonical: "/privacy",
  },
};

export default async function PrivacyPage() {
  const settings = await getSiteSettings();

  return (
    <>
      <SiteHeader />

      <main className="flex-1 bg-[#F4F7FB] py-10 sm:py-16">
        <article className="mx-auto max-w-4xl rounded-2xl border border-[#DCE4EE] bg-white p-6 sm:p-10 space-y-6 text-sm leading-relaxed text-[#4A5D7A]">
          <header className="border-b border-[#DCE4EE] pb-5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#29B887]">
              Legal &amp; Data Protection
            </p>
            <h1 className="font-heading text-3xl font-extrabold text-[#172B4D]">
              Privacy Policy
            </h1>
            <p className="text-xs text-[#5C6F8C]">
              Operator: <strong className="text-[#172B4D]">{settings.business_legal_name}</strong>{" "}
              · Address: {settings.business_address}
            </p>
          </header>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-[#172B4D]">
              1. Information We Collect
            </h2>
            <p>
              Students can browse pgonline listings without creating an account.
              When you submit a property enquiry or contact message, we collect
              only the information you provide: your name, phone number,
              optional email address, university or college name, preferred room
              sharing type, preferred PG property, and any message you include.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-[#172B4D]">
              2. How We Use Enquiry Data
            </h2>
            <p>
              Your enquiry details are used solely to respond to your request,
              share accurate seat availability, coordinate property visits, and
              assist with student admission follow-up alongside the relevant PG
              property owner or caretaker. We do not sell student contact
              information to unrelated third-party marketers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-[#172B4D]">
              3. Data Storage &amp; Access Controls
            </h2>
            <p>
              Enquiries and contact messages are stored in an access-controlled
              database protected by Row Level Security. Only authorized{" "}
              {settings.brand_name} administrators can review submitted student
              enquiries and update enquiry status.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-[#172B4D]">
              4. WhatsApp &amp; External Links
            </h2>
            <p>
              Clicking a WhatsApp enquiry button or Google Maps link directs you
              to third-party services governed by their respective privacy
              policies.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-heading text-lg font-bold text-[#172B4D]">
              5. Deletion Requests &amp; Contact
            </h2>
            <p>
              To update or request deletion of your enquiry details, please
              email{" "}
              <a
                href={`mailto:${settings.contact_email}`}
                className="font-semibold text-[#172B4D] underline"
              >
                {settings.contact_email}
              </a>{" "}
              or contact {settings.support_phone} with your Enquiry ID.
            </p>
          </section>
        </article>
      </main>

      <SiteFooter settings={settings} />
    </>
  );
}
