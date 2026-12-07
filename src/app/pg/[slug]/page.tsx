import {
  BedDouble,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Navigation,
  ShieldAlert,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { DevSampleBanner } from "@/components/layout/DevSampleBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PropertyGallery } from "@/components/property/PropertyGallery";
import { AmenityIcon } from "@/components/ui/AmenityIcon";
import {
  computePropertyAvailability,
  formatRoomSeatLabel,
  formatUpdatedDate,
  getRoomAvailabilityStatus,
} from "@/lib/availability";
import { getPublicPropertyBySlug, getSiteSettings } from "@/lib/data/public";
import { buildBreadcrumbSchema } from "@/lib/seo-schema";
import { getGoogleMapsLink, getSiteBaseUrl } from "@/lib/slug";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { property } = await getPublicPropertyBySlug(slug);

  if (!property) {
    return {
      title: "Property Not Found",
      robots: { index: false, follow: false },
    };
  }

  const categoryLabel = property.category === "boys" ? "Boys PG" : "Girls PG";
  const coverUrl = property.images[0]?.image_url;
  const description = `${property.name} — ${categoryLabel} in ${property.locality} near ${property.nearby_university}. View room-sharing availability, amenities, rules, and submit a direct enquiry.`;
  const keywords = [
    property.name,
    categoryLabel,
    `${categoryLabel} in ${property.locality}`,
    `PG in ${property.locality}`,
    `PG near ${property.nearby_university}`,
    `${categoryLabel} near ${property.nearby_university}`,
    property.secondary_university
      ? `PG near ${property.secondary_university}`
      : null,
    "PG near me Guwahati",
    "Student hostel Guwahati",
    ...property.room_types.map((r) => `${r.room_type} PG in ${property.locality}`),
    ...property.amenities.slice(0, 6).map((a) => `PG with ${a} in ${property.locality}`),
    "pgonline",
    "pgonline.in",
  ].filter((k): k is string => Boolean(k));

  return {
    title: `${property.name} — ${categoryLabel} near ${property.nearby_university}`,
    description,
    keywords,
    alternates: {
      canonical: `/pg/${property.slug}`,
    },
    openGraph: {
      type: "article",
      title: `${property.name} | ${categoryLabel} | pgonline`,
      description,
      url: `/pg/${property.slug}`,
      images: coverUrl ? [{ url: coverUrl, alt: property.name }] : undefined,
    },
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ property, isSampleMode }, settings] = await Promise.all([
    getPublicPropertyBySlug(slug),
    getSiteSettings(),
  ]);

  if (!property) {
    notFound();
  }

  const categoryLabel = property.category === "boys" ? "Boys PG" : "Girls PG";
  const categoryPath = property.category === "boys" ? "/boys-pg" : "/girls-pg";
  const overallAvailability = computePropertyAvailability(property.room_types);
  const mapsHref = getGoogleMapsLink({
    googleMapsUrl: property.google_maps_url,
    latitude: property.latitude,
    longitude: property.longitude,
    address: property.address,
    name: property.name,
  });

  const siteUrl = getSiteBaseUrl();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: property.name,
    description: property.description,
    url: `${siteUrl}/pg/${property.slug}`,
    image: property.images.map((i) => i.image_url),
    address: {
      "@type": "PostalAddress",
      streetAddress: property.address,
      addressLocality: property.locality,
      addressRegion: "Assam",
      addressCountry: "IN",
    },
    amenityFeature: property.amenities.map((amenity) => ({
      "@type": "LocationFeatureSpecification",
      name: amenity,
      value: true,
    })),
  };

  const breadcrumbData = buildBreadcrumbSchema(siteUrl, [
    { name: "Home", path: "/" },
    { name: categoryLabel, path: categoryPath },
    { name: property.name, path: `/pg/${property.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([breadcrumbData, structuredData]),
        }}
      />
      <DevSampleBanner visible={isSampleMode} />
      <SiteHeader />

      <main className="flex-1 bg-[#F4F7FB] py-6 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Breadcrumbs */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#5C6F8C]"
          >
            <Link href="/" className="hover:text-[#172B4D]">
              Home
            </Link>
            <span>/</span>
            <Link href={categoryPath} className="hover:text-[#172B4D]">
              {categoryLabel}
            </Link>
            <span>/</span>
            <span className="font-semibold text-[#172B4D]">
              {property.name}
            </span>
          </nav>

          {/* Header Summary */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-md bg-[#172B4D] px-2.5 py-1 text-xs font-bold text-white">
                  {categoryLabel}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${overallAvailability.badgeClass}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${overallAvailability.dotClass}`}
                  />
                  {overallAvailability.label}
                </span>
                {property.is_sample_demo && (
                  <span className="inline-flex items-center rounded-md border border-[#FAD594] bg-[#FFF4E0] px-2.5 py-1 text-xs font-bold text-[#8F5100]">
                    Sample Demo Property
                  </span>
                )}
              </div>

              <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[#172B4D]">
                {property.name}
              </h1>

              <div className="flex flex-col gap-2 text-sm text-[#4A5D7A] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5">
                <span className="inline-flex items-start gap-1.5">
                  <MapPin className="h-4 w-4 shrink-0 text-[#5C6F8C] mt-0.5" />
                  {property.address}
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#172B4D]">
                  <CalendarClock className="h-4 w-4 shrink-0 text-[#29B887]" />
                  Availability updated:{" "}
                  {formatUpdatedDate(property.availability_updated_at)}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {mapsHref && (
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#DCE4EE] bg-white px-4 py-2.5 text-xs font-bold text-[#172B4D] hover:bg-[#E7EEF7]"
                >
                  <Navigation className="h-4 w-4 text-[#29B887]" />
                  Google Maps Directions
                  <ExternalLink className="h-3.5 w-3.5 text-[#5C6F8C]" />
                </a>
              )}
              <a
                href="#enquire"
                className="inline-flex items-center justify-center rounded-lg bg-[#FFB547] px-5 py-2.5 text-xs font-bold text-[#172B4D] hover:bg-[#F5A32B]"
              >
                Enquire Now
              </a>
            </div>
          </div>

          {/* Photo Gallery */}
          <PropertyGallery
            images={property.images}
            propertyName={property.name}
          />

          {/* Main 2-Column Content + Sticky Enquiry Panel */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="min-w-0 lg:col-span-7 space-y-6">
              {/* Campus Distances */}
              <section className="rounded-xl border border-[#DCE4EE] bg-white p-5 sm:p-6">
                <h2 className="font-heading text-lg font-bold text-[#172B4D]">
                  Campus Proximity &amp; Location
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-[#DCE4EE] bg-[#F4F7FB] p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6F8C]">
                      Primary Nearby University
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#172B4D]">
                      {property.nearby_university}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#126E4F]">
                      {property.distance_from_university ||
                        "Distance to be confirmed"}
                    </p>
                  </div>

                  {property.secondary_university && (
                    <div className="rounded-lg border border-[#DCE4EE] bg-[#F4F7FB] p-4">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6F8C]">
                        Also Accessible From
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#172B4D]">
                        {property.secondary_university}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-[#4A5D7A]">
                        {property.distance_from_secondary ||
                          "Nearby Azara corridor"}
                      </p>
                    </div>
                  )}
                </div>

                {mapsHref && (
                  <div className="mt-4 pt-4 border-t border-[#EDF2F7] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[#4A5D7A]">
                      Full Address: <strong className="text-[#172B4D]">{property.address}</strong>
                    </span>
                    <a
                      href={mapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-[#172B4D] underline decoration-[#FFB547] decoration-2 underline-offset-4"
                    >
                      Open Directions
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                )}
              </section>

              {/* About Property */}
              <section className="rounded-xl border border-[#DCE4EE] bg-white p-5 sm:p-6 space-y-3">
                <h2 className="font-heading text-lg font-bold text-[#172B4D]">
                  About This {categoryLabel}
                </h2>
                <p className="text-sm leading-relaxed text-[#4A5D7A] whitespace-pre-line">
                  {property.description ||
                    "Student accommodation listing near Azara, Guwahati."}
                </p>
                {property.facilities_notes && (
                  <p className="rounded-lg bg-[#F4F7FB] border border-[#DCE4EE] p-3.5 text-xs leading-relaxed text-[#4A5D7A]">
                    <strong className="text-[#172B4D]">Additional Notes: </strong>
                    {property.facilities_notes}
                  </p>
                )}
              </section>

              {/* Room-Sharing Types & Available Seats */}
              <section className="rounded-xl border border-[#DCE4EE] bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-heading text-lg font-bold text-[#172B4D]">
                      Room Sharing &amp; Seat Availability
                    </h2>
                    <p className="text-xs text-[#5C6F8C]">
                      Last updated:{" "}
                      {formatUpdatedDate(property.availability_updated_at)}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6F8C]">
                    <BedDouble className="h-4 w-4 text-[#172B4D]" />
                    Occupancy options
                  </span>
                </div>

                {property.room_types.length === 0 ? (
                  <div className="mt-4 rounded-lg border border-[#CBD5E1] bg-[#F4F7FB] p-4 text-sm font-medium text-[#475569]">
                    Availability to be confirmed. Submit an enquiry or message
                    us on WhatsApp to check current room options.
                  </div>
                ) : (
                  <div className="mt-4 divide-y divide-[#EDF2F7] rounded-xl border border-[#DCE4EE]">
                    {property.room_types.map((room) => {
                      const status = getRoomAvailabilityStatus(
                        room.available_seats
                      );
                      const statusPill =
                        status === "available"
                          ? "bg-[#E9F8F2] text-[#126E4F] border-[#A7E5CE]"
                          : status === "limited"
                            ? "bg-[#FFF4E0] text-[#8F5100] border-[#FAD594]"
                            : status === "full"
                              ? "bg-[#FDECEC] text-[#9E2A1F] border-[#F6B8B3]"
                              : "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]";

                      const statusWord =
                        status === "available"
                          ? "Available"
                          : status === "limited"
                            ? "Limited seats"
                            : status === "full"
                              ? "Full"
                              : "To be confirmed";

                      return (
                        <div
                          key={room.id}
                          className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <h3 className="font-heading text-sm font-bold text-[#172B4D]">
                              {room.room_type}
                            </h3>
                            {room.description && (
                              <p className="text-xs text-[#5C6F8C] mt-0.5">
                                {room.description}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-sm font-bold text-[#172B4D]">
                              {formatRoomSeatLabel(room.available_seats)}
                            </span>
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusPill}`}
                            >
                              {statusWord}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Amenities */}
              <section className="rounded-xl border border-[#DCE4EE] bg-white p-5 sm:p-6">
                <h2 className="font-heading text-lg font-bold text-[#172B4D]">
                  Amenities &amp; Facilities
                </h2>
                {property.amenities.length === 0 ? (
                  <p className="mt-3 text-sm text-[#5C6F8C]">
                    Facility details can be confirmed during enquiry.
                  </p>
                ) : (
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {property.amenities.map((amenity) => (
                      <div
                        key={amenity}
                        className="flex items-center gap-3 rounded-lg border border-[#EDF2F7] bg-[#F4F7FB] px-3.5 py-2.5"
                      >
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white border border-[#DCE4EE]">
                          <AmenityIcon name={amenity} />
                        </span>
                        <span className="text-sm font-medium text-[#172B4D]">
                          {amenity}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* House Rules */}
              <section className="rounded-xl border border-[#DCE4EE] bg-white p-5 sm:p-6">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-[#172B4D]" />
                  <h2 className="font-heading text-lg font-bold text-[#172B4D]">
                    House Rules &amp; Student Guidelines
                  </h2>
                </div>
                {property.rules.length === 0 ? (
                  <p className="mt-3 text-sm text-[#5C6F8C]">
                    House rules are shared during visit or admission orientation.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2.5">
                    {property.rules.map((rule) => (
                      <li
                        key={rule}
                        className="flex items-start gap-2.5 text-sm text-[#4A5D7A]"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#29B887] mt-0.5" />
                        <span>{rule}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            {/* Sticky Enquiry Sidebar */}
            <aside id="enquire" className="lg:col-span-5 lg:sticky lg:top-22">
              <div className="rounded-2xl border border-[#DCE4EE] bg-white p-5 sm:p-6 shadow-sm space-y-4">
                <div className="border-b border-[#EDF2F7] pb-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#29B887]">
                    Direct Student Enquiry
                  </p>
                  <h2 className="mt-1 font-heading text-xl font-extrabold text-[#172B4D]">
                    Enquire for {property.name}
                  </h2>
                  <p className="mt-1 text-xs text-[#5C6F8C]">
                    Request room availability details or schedule an in-person
                    visit. No account needed.
                  </p>
                </div>

                <EnquiryForm
                  propertyId={property.is_sample_demo ? null : property.id}
                  propertyName={property.name}
                  propertyCategory={property.category}
                  roomTypes={property.room_types}
                  whatsappNumber={settings.whatsapp_number}
                  compact
                />
              </div>
            </aside>
          </div>
        </div>
      </main>

      <SiteFooter settings={settings} />
    </>
  );
}
