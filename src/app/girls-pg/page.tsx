import type { Metadata } from "next";
import Link from "next/link";
import { DevSampleBanner } from "@/components/layout/DevSampleBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PropertyCatalogClient } from "@/components/property/PropertyCatalogClient";
import { getPublicProperties, getSiteSettings } from "@/lib/data/public";
import { buildBreadcrumbSchema, buildItemListSchema } from "@/lib/seo-schema";
import { getSiteBaseUrl } from "@/lib/slug";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Girls PG Near GCU Guwahati & ADBU Azara",
  description:
    "Browse Girls PG and women's student hostel accommodation near Girijananda Chowdhury University (GCU) Guwahati and Assam Don Bosco University (ADBU), Azara.",
  keywords: [
    "girls pg",
    "girls pg near me",
    "girls pg in guwahati",
    "girls pg in azara",
    "girls pg in hathkhowapara",
    "girls pg near gcu",
    "girls pg near adbu",
    "girls hostel guwahati",
    "ladies pg in azara",
    "pgonline",
  ],
  alternates: {
    canonical: "/girls-pg",
  },
  openGraph: {
    title: "Girls PG Near GCU Guwahati & ADBU Azara | pgonline",
    description:
      "Compare Girls PG properties in Azara and Hathkhowapara with transparent seat updates and direct enquiries.",
    url: "/girls-pg",
  },
};

export default async function GirlsPgPage({
  searchParams,
}: {
  searchParams: Promise<{ university?: string; q?: string }>;
}) {
  const params = await searchParams;
  const [{ properties, isConfigured, isSampleMode }, settings] =
    await Promise.all([
      getPublicProperties({ category: "girls" }),
      getSiteSettings(),
    ]);

  const siteUrl = getSiteBaseUrl();
  const itemListLd = buildItemListSchema(
    siteUrl,
    "Girls PG Listings Near GCU Guwahati & ADBU Azara",
    properties
  );
  const breadcrumbLd = buildBreadcrumbSchema(siteUrl, [
    { name: "Home", path: "/" },
    { name: "Girls PG", path: "/girls-pg" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbLd, itemListLd]),
        }}
      />
      <DevSampleBanner visible={isSampleMode} />
      <SiteHeader />

      <main className="flex-1 bg-[#F4F7FB] py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="border-b border-[#DCE4EE] pb-6">
            <div className="space-y-2">
              <nav
                aria-label="Breadcrumb"
                className="text-xs font-medium text-[#5C6F8C]"
              >
                <Link href="/" className="hover:text-[#172B4D]">
                  Home
                </Link>{" "}
                / <span className="text-[#172B4D] font-semibold">Girls PG</span>
              </nav>
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172B4D]">
                Girls PG Near GCU &amp; ADBU Azara
              </h1>
              <p className="max-w-2xl text-sm sm:text-base text-[#4A5D7A]">
                Explore girls PG and student hostel accommodation around
                Assam Don Bosco University (ADBU), Girijananda Chowdhury
                University (GCU), and Azara, Guwahati.
              </p>
            </div>
          </div>

          <PropertyCatalogClient
            category="girls"
            properties={properties}
            whatsappNumber={settings.whatsapp_number}
            initialUniversity={params.university || "all"}
            initialQuery={params.q || ""}
            isConfigured={isConfigured}
            isSampleMode={isSampleMode}
          />

          <div className="flex justify-center sm:justify-end border-t border-[#DCE4EE] pt-6">
            <Link
              href="/boys-pg"
              className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[#DCE4EE] bg-white px-4 py-2 text-xs font-bold text-[#172B4D] hover:bg-[#E7EEF7]"
            >
              Looking for Boys PG? →
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter settings={settings} />
    </>
  );
}
