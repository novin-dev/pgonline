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
  title: "Boys PG Near GCU Guwahati & ADBU Azara",
  description:
    "Browse Boys PG and boys hostel accommodation near Girijananda Chowdhury University (GCU) Guwahati and Assam Don Bosco University (ADBU), Azara. View room sharing options and seat availability.",
  keywords: [
    "boys pg",
    "boys pg near me",
    "boys pg in guwahati",
    "boys pg in azara",
    "boys pg in hathkhowapara",
    "boys pg near gcu",
    "boys pg near adbu",
    "boys hostel guwahati",
    "pg for boys in azara",
    "pgonline",
  ],
  alternates: {
    canonical: "/boys-pg",
  },
  openGraph: {
    title: "Boys PG Near GCU Guwahati & ADBU Azara | pgonline",
    description:
      "Compare Boys PG properties in Azara and Hathkhowapara with transparent seat updates and direct enquiries.",
    url: "/boys-pg",
  },
};

export default async function BoysPgPage({
  searchParams,
}: {
  searchParams: Promise<{ university?: string; q?: string }>;
}) {
  const params = await searchParams;
  const [{ properties, isConfigured, isSampleMode }, settings] =
    await Promise.all([
      getPublicProperties({ category: "boys" }),
      getSiteSettings(),
    ]);

  const siteUrl = getSiteBaseUrl();
  const itemListLd = buildItemListSchema(
    siteUrl,
    "Boys PG Listings Near GCU Guwahati & ADBU Azara",
    properties
  );
  const breadcrumbLd = buildBreadcrumbSchema(siteUrl, [
    { name: "Home", path: "/" },
    { name: "Boys PG", path: "/boys-pg" },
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
                / <span className="text-[#172B4D] font-semibold">Boys PG</span>
              </nav>
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold tracking-tight text-[#172B4D]">
                Boys PG Near GCU &amp; ADBU Azara
              </h1>
              <p className="max-w-2xl text-sm sm:text-base text-[#4A5D7A]">
                Explore boys PG and hostel stays around Girijananda Chowdhury
                University (GCU), Assam Don Bosco University (ADBU), and Azara,
                Guwahati.
              </p>
            </div>
          </div>

          <PropertyCatalogClient
            category="boys"
            properties={properties}
            whatsappNumber={settings.whatsapp_number}
            initialUniversity={params.university || "all"}
            initialQuery={params.q || ""}
            isConfigured={isConfigured}
            isSampleMode={isSampleMode}
          />

          <div className="flex justify-center sm:justify-end border-t border-[#DCE4EE] pt-6">
            <Link
              href="/girls-pg"
              className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[#DCE4EE] bg-white px-4 py-2 text-xs font-bold text-[#172B4D] hover:bg-[#E7EEF7]"
            >
              Looking for Girls PG? →
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter settings={settings} />
    </>
  );
}
