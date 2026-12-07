import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CheckCircle2,
  Compass,
  GraduationCap,
  MapPin,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HeroSearchForm } from "@/components/home/HeroSearchForm";
import { FeaturedPropertiesSection } from "@/components/home/FeaturedPropertiesSection";
import { DevSampleBanner } from "@/components/layout/DevSampleBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { UNIVERSITIES } from "@/lib/constants";
import {
  getCategoryCounts,
  getPublicProperties,
  getSiteSettings,
} from "@/lib/data/public";
import { HOME_FAQS, SEO_LANDING_PAGES } from "@/lib/seo-pages";
import { buildFaqSchema, buildWebsiteSchema } from "@/lib/seo-schema";
import { buildWhatsAppEnquiryUrl, getSiteBaseUrl } from "@/lib/slug";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "pgonline — Student PG Accommodation Near GCU & ADBU Guwahati",
  description:
    "Find your space. Start your journey. Browse Boys PG and Girls PG stays near Girijananda Chowdhury University (GCU) Guwahati and Assam Don Bosco University (ADBU), Azara.",
  alternates: {
    canonical: "/",
  },
};

const WHY_CHOOSE_ITEMS = [
  {
    icon: GraduationCap,
    title: "Built Around GCU & ADBU",
    description:
      "Focused specifically on student residential lanes around Girijananda Chowdhury University and Assam Don Bosco University, Azara.",
  },
  {
    icon: CheckCircle2,
    title: "Transparent Seat Updates",
    description:
      "See Single, Double, and Triple sharing availability clearly labelled as Available, Limited seats, Full, or To be confirmed.",
  },
  {
    icon: ShieldCheck,
    title: "Zero Account Friction",
    description:
      "Browse Boys PG and Girls PG options freely and submit direct enquiries or message on WhatsApp without creating an account.",
  },
  {
    icon: MapPin,
    title: "Clear Campus Distances",
    description:
      "Every listing includes locality context, walking or commute distance from nearby campuses, house rules, and Google Maps directions.",
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    icon: Compass,
    title: "Discover",
    description:
      "Pick your university area (GCU Guwahati or ADBU Azara) and choose Boys PG or Girls PG.",
  },
  {
    step: "02",
    icon: Search,
    title: "Explore",
    description:
      "Review real property photos, room-sharing types, amenities, house rules, and current seat status.",
  },
  {
    step: "03",
    icon: MessageSquareText,
    title: "Enquire",
    description:
      "Send an enquiry with your preferred room type and receive a unique Enquiry ID — or connect on WhatsApp.",
  },
  {
    step: "04",
    icon: CalendarCheck,
    title: "Move in",
    description:
      "Visit the PG, verify facilities in person, confirm admission directly, and settle into semester life.",
  },
];

export default async function HomePage() {
  const [featuredResult, counts, settings] = await Promise.all([
    getPublicProperties({ featuredOnly: true }),
    getCategoryCounts(),
    getSiteSettings(),
  ]);

  const fallbackAll =
    featuredResult.properties.length > 0
      ? featuredResult
      : await getPublicProperties();

  const siteUrl = getSiteBaseUrl();
  const whatsappUrl = buildWhatsAppEnquiryUrl({
    whatsappNumber: settings.whatsapp_number,
  });

  const structuredData = [
    buildWebsiteSchema(siteUrl, settings),
    buildFaqSchema(HOME_FAQS),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <DevSampleBanner visible={fallbackAll.isSampleMode} />
      <SiteHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-[#F4F7FB] pt-8 pb-12 sm:pt-12 sm:pb-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="min-w-0 lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#DCE4EE] bg-white px-3.5 py-1.5 text-xs font-bold text-[#172B4D]">
                  <span className="h-2 w-2 rounded-full bg-[#29B887]" />
                  Student Accommodation in Azara, Guwahati
                </div>

                <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#172B4D] leading-[1.12]">
                  Your next home is closer than you think.
                </h1>

                <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[#4A5D7A]">
                  Discover available Boys PG and Girls PG accommodation near{" "}
                  <strong className="font-semibold text-[#172B4D]">
                    Girijananda Chowdhury University (GCU)
                  </strong>{" "}
                  and{" "}
                  <strong className="font-semibold text-[#172B4D]">
                    Assam Don Bosco University (ADBU), Azara
                  </strong>
                  . Check room-sharing options, real seat updates, and enquire
                  directly.
                </p>

                <div className="pt-1">
                  <HeroSearchForm />
                </div>

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs font-semibold text-[#4A5D7A]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#29B887]" />
                    Boys PG &amp; Girls PG categories
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#29B887]" />
                    Updated seat availability
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#29B887]" />
                    No student account required
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative overflow-hidden rounded-2xl border border-[#DCE4EE] bg-white p-2 shadow-sm">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#E2E8F0]">
                    <Image
                      src="/images/sample/hero-student-home.jpg"
                      alt="Bright sunlit student study room in Guwahati PG accommodation"
                      fill
                      priority
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 px-2 pt-3 pb-1.5">
                    <div>
                      <p className="font-heading text-sm font-bold text-[#172B4D]">
                        {settings.tagline}
                      </p>
                      <p className="text-xs text-[#5C6F8C]">
                        Serving GCU Guwahati &amp; ADBU Azara
                      </p>
                    </div>
                    <Link
                      href="/contact"
                      className="shrink-0 rounded-lg bg-[#F4F7FB] border border-[#DCE4EE] px-3 py-1.5 text-xs font-bold text-[#172B4D] hover:bg-[#E7EEF7]"
                    >
                      Need help?
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured PG Properties */}
        <FeaturedPropertiesSection
          properties={fallbackAll.properties}
          whatsappNumber={settings.whatsapp_number}
          isConfigured={fallbackAll.isConfigured}
          isSampleMode={fallbackAll.isSampleMode}
        />

        {/* Browse by Category (Strictly 2 categories: Boys PG and Girls PG) */}
        <section className="py-14 sm:py-16 bg-[#F4F7FB]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#29B887]">
                Browse by Category
              </p>
              <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold text-[#172B4D] tracking-tight">
                Choose your accommodation category
              </h2>
              <p className="mt-2 text-sm text-[#4A5D7A]">
                Hostels and paying guest homes are organized clearly under two
                dedicated categories so you only browse spaces suited for you.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              <Link
                href="/boys-pg"
                className="group flex flex-col justify-between rounded-2xl border border-[#DCE4EE] bg-white p-6 sm:p-8 transition-shadow hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2FF] px-3 py-1 text-xs font-bold text-[#172B4D]">
                      <Users className="h-3.5 w-3.5" />
                      {counts.boys} {counts.boys === 1 ? "Listing" : "Listings"}
                      {counts.isSampleMode ? " (Sample)" : ""}
                    </span>
                    <h3 className="font-heading text-2xl font-extrabold text-[#172B4D]">
                      Boys PG
                    </h3>
                    <p className="text-sm leading-relaxed text-[#4A5D7A]">
                      Single, double, and triple-sharing rooms and boys hostels
                      around GCU Hathkhowapara and ADBU Azara.
                    </p>
                  </div>
                  <div className="relative hidden sm:block h-24 w-28 shrink-0 overflow-hidden rounded-xl border border-[#DCE4EE]">
                    <Image
                      src="/images/sample/boys-pg-exterior.jpg"
                      alt="Boys PG accommodation building"
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                </div>
                <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#172B4D] group-hover:text-[#0F1D36]">
                  Explore Boys PG Listings
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>

              <Link
                href="/girls-pg"
                className="group flex flex-col justify-between rounded-2xl border border-[#DCE4EE] bg-white p-6 sm:p-8 transition-shadow hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E9F8F2] px-3 py-1 text-xs font-bold text-[#126E4F]">
                      <Users className="h-3.5 w-3.5" />
                      {counts.girls} {counts.girls === 1 ? "Listing" : "Listings"}
                      {counts.isSampleMode ? " (Sample)" : ""}
                    </span>
                    <h3 className="font-heading text-2xl font-extrabold text-[#172B4D]">
                      Girls PG
                    </h3>
                    <p className="text-sm leading-relaxed text-[#4A5D7A]">
                      Gated residential Girls PGs and women&apos;s student
                      hostels near Assam Don Bosco University and GCU Guwahati.
                    </p>
                  </div>
                  <div className="relative hidden sm:block h-24 w-28 shrink-0 overflow-hidden rounded-xl border border-[#DCE4EE]">
                    <Image
                      src="/images/sample/girls-pg-exterior.jpg"
                      alt="Girls PG accommodation building"
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                </div>
                <div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#172B4D] group-hover:text-[#0F1D36]">
                  Explore Girls PG Listings
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* Why Choose pgonline */}
        <section className="py-14 sm:py-16 bg-white border-y border-[#DCE4EE]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#29B887]">
                Why Choose pgonline
              </p>
              <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold text-[#172B4D] tracking-tight">
                Designed for students relocating to Guwahati
              </h2>
              <p className="mt-2 text-sm text-[#4A5D7A]">
                Skip endless street walks and guesswork. Compare clear room
                options and house rules before visiting in person.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_CHOOSE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-[#DCE4EE] bg-[#F4F7FB] p-5 space-y-3"
                  >
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-[#DCE4EE] text-[#172B4D]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading text-base font-bold text-[#172B4D]">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#4A5D7A]">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-14 sm:py-16 bg-[#F4F7FB]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#29B887]">
                How It Works
              </p>
              <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold text-[#172B4D] tracking-tight">
                From campus search to move-in day in four steps
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {HOW_IT_WORKS_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.step}
                    className="rounded-xl border border-[#DCE4EE] bg-white p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-heading text-xs font-extrabold tracking-widest text-[#29B887]">
                        STEP {step.step}
                      </span>
                      <Icon className="h-4 w-4 text-[#172B4D]" />
                    </div>
                    <h3 className="font-heading text-lg font-bold text-[#172B4D]">
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#4A5D7A]">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* University / Location Discovery (Local SEO Focus) */}
        <section className="py-14 sm:py-16 bg-white border-t border-[#DCE4EE]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#29B887]">
                Campus Corridor Discovery
              </p>
              <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold text-[#172B4D] tracking-tight">
                Find PG accommodation near your university
              </h2>
              <p className="mt-2 text-sm text-[#4A5D7A]">
                Jump directly into listings near Guwahati&apos;s Azara university
                hubs.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {UNIVERSITIES.map((uni) => (
                <div
                  key={uni.id}
                  className="flex flex-col justify-between rounded-xl border border-[#DCE4EE] bg-[#F4F7FB] p-6"
                >
                  <div className="space-y-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5C6F8C]">
                      <Building2 className="h-3.5 w-3.5 text-[#29B887]" />
                      {uni.area}
                    </span>
                    <h3 className="font-heading text-lg font-bold text-[#172B4D]">
                      {uni.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#4A5D7A]">
                      {uni.description}
                    </p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link
                      href={`/boys-pg-near-${uni.id}`}
                      className="rounded-lg border border-[#172B4D] bg-white px-3 py-1.5 text-xs font-bold text-[#172B4D] hover:bg-[#172B4D] hover:text-white transition-colors"
                    >
                      Boys PG near {uni.shortName}
                    </Link>
                    <Link
                      href={`/girls-pg-near-${uni.id}`}
                      className="rounded-lg border border-[#172B4D] bg-white px-3 py-1.5 text-xs font-bold text-[#172B4D] hover:bg-[#172B4D] hover:text-white transition-colors"
                    >
                      Girls PG near {uni.shortName}
                    </Link>
                  </div>
                </div>
              ))}

              <div className="flex flex-col justify-between rounded-xl border border-[#DCE4EE] bg-[#F4F7FB] p-6">
                <div className="space-y-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5C6F8C]">
                    <Sparkles className="h-3.5 w-3.5 text-[#FFB547]" />
                    Guwahati Student Neighbourhood
                  </span>
                  <h3 className="font-heading text-lg font-bold text-[#172B4D]">
                    Azara &amp; Hathkhowapara Localities
                  </h3>
                  <p className="text-sm leading-relaxed text-[#4A5D7A]">
                    Compare quiet residential lanes with convenient access to
                    university buses, e-rickshaws, pharmacies, and daily student
                    essentials in Azara.
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link
                    href="/boys-pg-in-azara"
                    className="rounded-lg border border-[#172B4D] bg-white px-3 py-1.5 text-xs font-bold text-[#172B4D] hover:bg-[#172B4D] hover:text-white transition-colors"
                  >
                    Boys PG in Azara
                  </Link>
                  <Link
                    href="/girls-pg-in-azara"
                    className="rounded-lg border border-[#172B4D] bg-white px-3 py-1.5 text-xs font-bold text-[#172B4D] hover:bg-[#172B4D] hover:text-white transition-colors"
                  >
                    Girls PG in Azara
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Popular Local Searches & Student FAQs (SEO Discovery) */}
        <section className="py-14 sm:py-16 bg-[#F4F7FB] border-t border-[#DCE4EE]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#29B887]">
                Quick Campus &amp; Area Guides
              </p>
              <h2 className="font-heading text-2xl font-extrabold text-[#172B4D] tracking-tight">
                Popular PG &amp; Hostel Searches
              </h2>
              <p className="text-sm leading-relaxed text-[#4A5D7A]">
                Jump straight to dedicated accommodation guides around GCU
                Guwahati, ADBU Azara, Hathkhowapara, and Guwahati Airport Road.
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 pt-1">
                {SEO_LANDING_PAGES.map((page) => (
                  <Link
                    key={page.slug}
                    href={`/${page.slug}`}
                    className="inline-flex items-center justify-between rounded-lg border border-[#DCE4EE] bg-white px-3 py-2 text-xs font-bold text-[#172B4D] hover:border-[#172B4D] transition-colors"
                  >
                    <span className="truncate">{page.navLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#FFB547]" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#29B887]">
                Frequently Asked Questions
              </p>
              <h2 className="font-heading text-2xl font-extrabold text-[#172B4D] tracking-tight">
                Everything students ask before moving in
              </h2>
              <div className="space-y-3">
                {HOME_FAQS.map((faq) => (
                  <div
                    key={faq.question}
                    className="rounded-xl border border-[#DCE4EE] bg-white p-4 space-y-1.5"
                  >
                    <h3 className="font-heading text-sm font-bold text-[#172B4D]">
                      {faq.question}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#4A5D7A]">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Strong CTA Section */}
        <section className="py-14 sm:py-16 bg-[#172B4D] text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl space-y-3">
                <h2 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Ready to shortlist your PG near GCU or ADBU?
                </h2>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Browse current Boys PG and Girls PG rooms, message our student
                  desk on WhatsApp, or contact us if you own a PG property in
                  Azara you would like to list.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/boys-pg"
                  className="inline-flex items-center justify-center rounded-lg bg-[#FFB547] px-5 py-3 text-sm font-bold text-[#172B4D] hover:bg-[#F5A32B] transition-colors"
                >
                  Explore Boys PG
                </Link>
                <Link
                  href="/girls-pg"
                  className="inline-flex items-center justify-center rounded-lg bg-white px-5 py-3 text-sm font-bold text-[#172B4D] hover:bg-slate-100 transition-colors"
                >
                  Explore Girls PG
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20 transition-colors"
                >
                  WhatsApp Desk
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter settings={settings} />
    </>
  );
}
