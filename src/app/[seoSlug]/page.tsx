import {
  ArrowRight,
  CheckCircle2,
  Compass,
  HelpCircle,
  MessageCircle,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DevSampleBanner } from "@/components/layout/DevSampleBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PropertyGridWithModal } from "@/components/property/PropertyGridWithModal";
import { getPublicProperties, getSiteSettings } from "@/lib/data/public";
import {
  filterPropertiesForSeoPage,
  getSeoLandingPage,
  SEO_LANDING_PAGES,
} from "@/lib/seo-pages";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildItemListSchema,
} from "@/lib/seo-schema";
import { buildWhatsAppEnquiryUrl, getSiteBaseUrl } from "@/lib/slug";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ seoSlug: string }>;
}): Promise<Metadata> {
  const { seoSlug } = await params;
  const page = getSeoLandingPage(seoSlug);

  if (!page) {
    return {
      title: "Page Not Found",
      robots: { index: false, follow: false },
    };
  }

  return {
    title: page.metaTitle,
    description: page.metaDescription,
    keywords: page.keywords,
    alternates: {
      canonical: `/${page.slug}`,
    },
    openGraph: {
      type: "website",
      title: `${page.metaTitle} | pgonline`,
      description: page.metaDescription,
      url: `/${page.slug}`,
    },
    twitter: {
      card: "summary_large_image",
      title: `${page.metaTitle} | pgonline`,
      description: page.metaDescription,
    },
  };
}

export default async function SeoLandingPage({
  params,
}: {
  params: Promise<{ seoSlug: string }>;
}) {
  const { seoSlug } = await params;
  const page = getSeoLandingPage(seoSlug);

  if (!page) {
    notFound();
  }

  const [{ properties: allProperties, isSampleMode }, settings] =
    await Promise.all([getPublicProperties(), getSiteSettings()]);

  const matchedProperties = filterPropertiesForSeoPage(allProperties, page);
  const siteUrl = getSiteBaseUrl();

  const breadcrumbSchema = buildBreadcrumbSchema(siteUrl, [
    { name: "Home", path: "/" },
    { name: page.navLabel, path: `/${page.slug}` },
  ]);

  const itemListSchema = buildItemListSchema(
    siteUrl,
    page.h1,
    matchedProperties
  );

  const faqSchema = buildFaqSchema(page.faqs);

  const relatedPages = page.relatedSlugs
    .map((slug) => SEO_LANDING_PAGES.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const whatsappUrl = buildWhatsAppEnquiryUrl({
    whatsappNumber: settings.whatsapp_number,
    category: page.categoryFilter,
    pgLocation: page.navLabel,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbSchema, itemListSchema, faqSchema]),
        }}
      />
      <DevSampleBanner visible={isSampleMode} />
      <SiteHeader />

      <main className="flex-1 bg-[#F4F7FB]">
        {/* Hero / Header */}
        <section className="bg-white border-b border-[#DCE4EE] py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
            <nav
              aria-label="Breadcrumb"
              className="text-xs font-medium text-[#5C6F8C]"
            >
              <Link href="/" className="hover:text-[#172B4D]">
                Home
              </Link>{" "}
              / <span className="font-semibold text-[#172B4D]">{page.navLabel}</span>
            </nav>

            <div className="max-w-3xl space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#29B887]">
                {page.eyebrow}
              </p>
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172B4D]">
                {page.h1}
              </h1>
              <p className="text-sm sm:text-base leading-relaxed text-[#4A5D7A]">
                {page.intro}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/boys-pg"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFB547] px-4 py-2 text-xs font-bold text-[#172B4D] hover:bg-[#F5A32B] transition-colors"
              >
                All Boys PG
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/girls-pg"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#172B4D] bg-white px-4 py-2 text-xs font-bold text-[#172B4D] hover:bg-[#F4F7FB] transition-colors"
              >
                All Girls PG
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#29B887] bg-[#E9F8F2] px-4 py-2 text-xs font-bold text-[#126E4F] hover:bg-[#D7F3E8] transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#29B887]" />
                WhatsApp PG Desk
              </a>
            </div>
          </div>
        </section>

        {/* Property Listings */}
        <section className="py-10 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm font-semibold text-[#4A5D7A]">
                Showing{" "}
                <strong className="text-[#172B4D]">
                  {matchedProperties.length}
                </strong>{" "}
                {matchedProperties.length === 1 ? "property" : "properties"} for{" "}
                {page.navLabel}
              </p>
            </div>

            <PropertyGridWithModal
              properties={matchedProperties}
              whatsappNumber={settings.whatsapp_number}
            />
          </div>
        </section>

        {/* Local Area Guide & FAQs */}
        <section className="border-t border-[#DCE4EE] bg-white py-12 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#29B887]">
                <Compass className="h-4 w-4" />
                Local Neighbourhood Guide
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-[#172B4D]">
                {page.areaSummaryTitle}
              </h2>
              <ul className="space-y-3 text-sm leading-relaxed text-[#4A5D7A]">
                {page.areaHighlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#29B887] mt-1" />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#29B887]">
                <HelpCircle className="h-4 w-4" />
                Frequently Asked Questions
              </div>
              <h2 className="font-heading text-2xl font-extrabold text-[#172B4D]">
                Student Stay Questions
              </h2>
              <div className="space-y-3">
                {page.faqs.map((faq) => (
                  <div
                    key={faq.question}
                    className="rounded-xl border border-[#DCE4EE] bg-[#F4F7FB] p-4 space-y-1.5"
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

        {/* Related Local SEO Pages */}
        {relatedPages.length > 0 && (
          <section className="border-t border-[#DCE4EE] bg-[#F4F7FB] py-10">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
              <h2 className="font-heading text-lg font-extrabold text-[#172B4D]">
                Explore More PG &amp; Hostel Guides
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {relatedPages.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/${rel.slug}`}
                    className="flex items-center justify-between rounded-xl border border-[#DCE4EE] bg-white px-4 py-3 text-sm font-bold text-[#172B4D] hover:border-[#172B4D] transition-colors"
                  >
                    <span>{rel.navLabel}</span>
                    <ArrowRight className="h-4 w-4 text-[#FFB547]" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter settings={settings} />
    </>
  );
}
