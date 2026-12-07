import { ArrowRight, Building2, CheckCircle2, Compass, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getSiteSettings } from "@/lib/data/public";
import { buildBreadcrumbSchema } from "@/lib/seo-schema";
import { getSiteBaseUrl } from "@/lib/slug";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About pgonline — Student Accommodation Platform in Guwahati",
  description:
    "Learn about pgonline — Find your space. Start your journey. Connecting college students around GCU Guwahati and ADBU Azara with Boys PG and Girls PG homes.",
  alternates: {
    canonical: "/about",
  },
};

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const breadcrumbLd = buildBreadcrumbSchema(getSiteBaseUrl(), [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <SiteHeader />

      <main className="flex-1 bg-[#F4F7FB] py-10 sm:py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Header */}
          <section className="rounded-2xl border border-[#DCE4EE] bg-white p-6 sm:p-10 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#29B887]">
              About pgonline
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172B4D]">
              Find your space. Start your journey.
            </h1>
            <p className="text-base leading-relaxed text-[#4A5D7A]">
              Moving to a new campus city is exciting—but hunting for a clean,
              dependable PG or hostel by walking down unfamiliar lanes often
              feels exhausting. pgonline was built to simplify student housing
              discovery around{" "}
              <strong className="font-semibold text-[#172B4D]">
                Girijananda Chowdhury University (GCU), Guwahati
              </strong>{" "}
              and{" "}
              <strong className="font-semibold text-[#172B4D]">
                Assam Don Bosco University (ADBU), Azara
              </strong>
              .
            </p>
          </section>

          {/* How pgonline Helps Students */}
          <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-[#DCE4EE] bg-white p-6 space-y-3">
              <Compass className="h-6 w-6 text-[#29B887]" />
              <h2 className="font-heading text-lg font-bold text-[#172B4D]">
                Focused Local Coverage
              </h2>
              <p className="text-sm leading-relaxed text-[#4A5D7A]">
                Instead of scattering listings across an entire state, we start
                focused on the Azara and Hathkhowapara student corridors serving
                GCU and ADBU students.
              </p>
            </div>

            <div className="rounded-xl border border-[#DCE4EE] bg-white p-6 space-y-3">
              <Users className="h-6 w-6 text-[#172B4D]" />
              <h2 className="font-heading text-lg font-bold text-[#172B4D]">
                Two Clear Categories
              </h2>
              <p className="text-sm leading-relaxed text-[#4A5D7A]">
                All student stays—whether traditional paying guest homes or
                student hostels—are clearly grouped into{" "}
                <Link href="/boys-pg" className="font-bold underline">
                  Boys PG
                </Link>{" "}
                and{" "}
                <Link href="/girls-pg" className="font-bold underline">
                  Girls PG
                </Link>
                .
              </p>
            </div>

            <div className="rounded-xl border border-[#DCE4EE] bg-white p-6 space-y-3">
              <Building2 className="h-6 w-6 text-[#FFB547]" />
              <h2 className="font-heading text-lg font-bold text-[#172B4D]">
                Honest Seat Tracking
              </h2>
              <p className="text-sm leading-relaxed text-[#4A5D7A]">
                Seat counts for Single, Double, and Triple sharing rooms are
                managed directly with property owners and marked clearly as
                Available, Limited seats, Full, or Availability to be confirmed.
              </p>
            </div>
          </section>

          {/* How Enquiries Work */}
          <section className="rounded-2xl border border-[#DCE4EE] bg-white p-6 sm:p-10 space-y-5">
            <h2 className="font-heading text-2xl font-extrabold text-[#172B4D]">
              How pgonline supports students &amp; PG owners
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#DCE4EE] bg-[#F4F7FB] p-5 space-y-2.5">
                <h3 className="font-heading text-base font-bold text-[#172B4D]">
                  For Students &amp; Parents
                </h3>
                <ul className="space-y-2 text-sm text-[#4A5D7A]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#29B887] mt-0.5" />
                    Browse real photos, campus distances, amenities, and rules
                    without creating an account.
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#29B887] mt-0.5" />
                    Submit an enquiry online to receive a trackable Enquiry ID,
                    or message via WhatsApp.
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#29B887] mt-0.5" />
                    Schedule an in-person room visit before confirming your
                    stay.
                  </li>
                </ul>
              </div>

              <div className="rounded-xl border border-[#DCE4EE] bg-[#F4F7FB] p-5 space-y-2.5">
                <h3 className="font-heading text-base font-bold text-[#172B4D]">
                  For PG &amp; Hostel Owners
                </h3>
                <ul className="space-y-2 text-sm text-[#4A5D7A]">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#29B887] mt-0.5" />
                    Present your property cleanly to incoming GCU and ADBU
                    students searching online.
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#29B887] mt-0.5" />
                    Receive genuine student enquiries without having to manage a
                    complex dashboard yourself.
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#29B887] mt-0.5" />
                    Simple onboarding options managed directly by the pgonline
                    team.
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/boys-pg"
                className="inline-flex items-center gap-2 rounded-lg bg-[#FFB547] px-5 py-2.5 text-sm font-bold text-[#172B4D] hover:bg-[#F5A32B]"
              >
                Explore Boys PG
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/girls-pg"
                className="inline-flex items-center gap-2 rounded-lg border border-[#172B4D] bg-white px-5 py-2.5 text-sm font-bold text-[#172B4D] hover:bg-[#F4F7FB]"
              >
                Explore Girls PG
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact?topic=owner_listing"
                className="inline-flex items-center gap-2 rounded-lg border border-[#DCE4EE] bg-[#F4F7FB] px-5 py-2.5 text-sm font-bold text-[#172B4D] hover:bg-[#E7EEF7]"
              >
                List Your PG With Us
              </Link>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter settings={settings} />
    </>
  );
}
