import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getSiteSettings } from "@/lib/data/public";
import { buildBreadcrumbSchema } from "@/lib/seo-schema";
import { buildWhatsAppEnquiryUrl, getSiteBaseUrl } from "@/lib/slug";
import type { ContactTopic } from "@/types/pg";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact pgonline — Student Help & PG Onboarding",
  description:
    "Contact pgonline for student PG accommodation help near GCU Guwahati and ADBU Azara, or to onboard your Boys PG or Girls PG property.",
  alternates: {
    canonical: "/contact",
  },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string }>;
}) {
  const params = await searchParams;
  const settings = await getSiteSettings();
  const initialTopic: ContactTopic =
    params.topic === "owner_listing" || params.topic === "student_help"
      ? params.topic
      : "general";

  const whatsappHref = buildWhatsAppEnquiryUrl({
    whatsappNumber: settings.whatsapp_number,
  });
  const breadcrumbLd = buildBreadcrumbSchema(getSiteBaseUrl(), [
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <SiteHeader />

      <main className="flex-1 bg-[#F4F7FB] py-10 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#29B887]">
              Get in Touch
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172B4D]">
              Contact pgonline
            </h1>
            <p className="text-sm sm:text-base text-[#4A5D7A]">
              Need guidance finding a Boys PG or Girls PG near GCU Guwahati or
              ADBU Azara, or want to list your PG property on pgonline? Reach out
              using the form or our contact channels below.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-[#DCE4EE] bg-white p-6 sm:p-8 shadow-2xs">
              <h2 className="font-heading text-xl font-bold text-[#172B4D] mb-4">
                Send Us a Message
              </h2>
              <ContactForm
                whatsappNumber={settings.whatsapp_number}
                initialTopic={initialTopic}
              />
            </div>

            <aside className="lg:col-span-5 space-y-5">
              <div className="rounded-2xl border border-[#DCE4EE] bg-white p-6 space-y-5">
                <h2 className="font-heading text-lg font-bold text-[#172B4D]">
                  Business Contact Information
                </h2>

                <ul className="space-y-4 text-sm text-[#4A5D7A]">
                  <li className="flex items-start gap-3">
                    <Mail className="h-5 w-5 shrink-0 text-[#172B4D] mt-0.5" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#5C6F8C]">
                        Email
                      </p>
                      <a
                        href={`mailto:${settings.contact_email}`}
                        className="font-semibold text-[#172B4D] hover:underline"
                      >
                        {settings.contact_email}
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <MessageCircle className="h-5 w-5 shrink-0 text-[#29B887] mt-0.5" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#5C6F8C]">
                        WhatsApp Desk
                      </p>
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[#126E4F] hover:underline"
                      >
                        +{settings.whatsapp_number} (Message on WhatsApp)
                      </a>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <Phone className="h-5 w-5 shrink-0 text-[#172B4D] mt-0.5" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#5C6F8C]">
                        Phone Support
                      </p>
                      <p className="font-semibold text-[#172B4D]">
                        {settings.support_phone}
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <MapPin className="h-5 w-5 shrink-0 text-[#FFB547] mt-0.5" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#5C6F8C]">
                        Service Area &amp; Office
                      </p>
                      <p className="font-medium text-[#172B4D]">
                        {settings.business_address}
                      </p>
                    </div>
                  </li>

                  <li className="flex items-start gap-3">
                    <Clock className="h-5 w-5 shrink-0 text-[#172B4D] mt-0.5" />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#5C6F8C]">
                        Support Hours
                      </p>
                      <p className="font-medium text-[#172B4D]">
                        {settings.office_hours}
                      </p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-[#DCE4EE] bg-white p-5 text-xs text-[#5C6F8C] leading-relaxed">
                <strong className="text-[#172B4D]">PG Owners:</strong> Interested
                in onboarding your property near GCU Guwahati or ADBU Azara?
                Select &ldquo;PG Owner — List My Property&rdquo; in the form and
                our team will explain our onboarding plans in person or over a
                call.
              </div>
            </aside>
          </div>
        </div>
      </main>

      <SiteFooter settings={settings} />
    </>
  );
}
