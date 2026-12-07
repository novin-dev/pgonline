import { normalizeWhatsAppNumber } from "@/lib/slug";
import type { PublicProperty, SiteSettings } from "@/types/pg";

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function buildOrganizationAndLocalBusinessSchema(
  siteUrl: string,
  settings: SiteSettings
) {
  const cleanWa = normalizeWhatsAppNumber(settings.whatsapp_number);

  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": `${siteUrl}/#organization`,
    name: settings.brand_name,
    alternateName: [
      "pgonline",
      "PGONLINE",
      "pgonline.in",
      "PG Online",
      "PG Online Guwahati",
    ],
    legalName: settings.business_legal_name,
    url: siteUrl,
    logo: `${siteUrl}/icon.svg`,
    image: `${siteUrl}/opengraph-image`,
    description:
      "Student PG, paying guest, and hostel accommodation discovery platform serving students near Girijananda Chowdhury University (GCU) and Assam Don Bosco University (ADBU) in Azara, Hathkhowapara, and Guwahati.",
    telephone: settings.support_phone,
    email: settings.contact_email,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.business_address,
      addressLocality: "Azara, Guwahati",
      addressRegion: "Assam",
      postalCode: "781017",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 26.131,
      longitude: 91.616,
    },
    areaServed: [
      { "@type": "City", name: "Guwahati" },
      { "@type": "Place", name: "Azara, Guwahati" },
      { "@type": "Place", name: "Hathkhowapara, Guwahati" },
      { "@type": "Place", name: "Airport Road, Azara, Guwahati" },
      { "@type": "Place", name: "Kahikuchi, Guwahati" },
      { "@type": "Place", name: "Mirza, Kamrup" },
      { "@type": "Place", name: "Jalukbari, Guwahati" },
      {
        "@type": "CollegeOrUniversity",
        name: "Girijananda Chowdhury University (GCU)",
      },
      {
        "@type": "CollegeOrUniversity",
        name: "Assam Don Bosco University (ADBU)",
      },
    ],
    knowsAbout: [
      "Paying Guest (PG) Accommodation",
      "Boys PG in Guwahati",
      "Girls PG in Guwahati",
      "Student Hostels near GCU Guwahati",
      "Student Hostels near ADBU Azara",
      "Single Sharing, Double Sharing, and Triple Sharing PG Rooms",
      "PG with Food and Wi-Fi in Azara",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Student PG & Hostel Categories",
      itemListElement: [
        {
          "@type": "OfferCatalog",
          name: "Boys PG in Azara & Guwahati",
          url: `${siteUrl}/boys-pg`,
        },
        {
          "@type": "OfferCatalog",
          name: "Girls PG in Azara & Guwahati",
          url: `${siteUrl}/girls-pg`,
        },
        {
          "@type": "OfferCatalog",
          name: "PG Near GCU Guwahati",
          url: `${siteUrl}/pg-near-gcu-guwahati`,
        },
        {
          "@type": "OfferCatalog",
          name: "PG Near ADBU Azara",
          url: `${siteUrl}/pg-near-adbu-azara`,
        },
      ],
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        telephone: `+${cleanWa}`,
        email: settings.contact_email,
        areaServed: "IN",
        availableLanguage: ["English", "Hindi", "Assamese"],
      },
    ],
  };
}

export function buildWebsiteSchema(siteUrl: string, settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: settings.brand_name,
    url: siteUrl,
    description: settings.tagline,
    publisher: {
      "@id": `${siteUrl}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/boys-pg?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBreadcrumbSchema(
  siteUrl: string,
  items: BreadcrumbItem[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path === "/" ? siteUrl : `${siteUrl}${item.path}`,
    })),
  };
}

export function buildFaqSchema(faqs: readonly FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function buildItemListSchema(
  siteUrl: string,
  name: string,
  properties: PublicProperty[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: properties.length,
    itemListElement: properties.map((property, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: property.name,
      url: `${siteUrl}/pg/${property.slug}`,
    })),
  };
}
