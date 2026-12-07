import { describe, expect, it, vi } from "vitest";
import {
  computePropertyAvailability,
  formatRoomSeatLabel,
  getRoomAvailabilityStatus,
} from "@/lib/availability";
import { OWNER_PLAN_META, DEFAULT_SITE_SETTINGS } from "@/lib/constants";
import { DEV_SAMPLE_PROPERTIES } from "@/lib/dev-demo-data";
import { COMMON_FAQS } from "@/lib/pg-knowledge";
import {
  filterPropertiesForSeoPage,
  getSeoLandingPage,
  HOME_FAQS,
  SEO_LANDING_PAGES,
} from "@/lib/seo-pages";
import {
  buildBreadcrumbSchema,
  buildFaqSchema,
  buildOrganizationAndLocalBusinessSchema,
  buildWebsiteSchema,
} from "@/lib/seo-schema";
import {
  buildPgLocationBrowsePath,
  buildWhatsAppEnquiryUrl,
  getGoogleMapsLink,
  normalizeWhatsAppNumber,
  slugifyPropertyName,
} from "@/lib/slug";
import { isDevSampleMode, isSupabaseConfigured } from "@/lib/supabase/config";
import {
  adminPropertyPayloadSchema,
  contactInputSchema,
  enquiryInputSchema,
  visitorLeadInputSchema,
} from "@/lib/validation";
import type { PublicRoomType } from "@/types/pg";

function makeRoom(
  room_type: string,
  available_seats: number | null
): PublicRoomType {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    property_id: "00000000-0000-4000-8000-000000000002",
    room_type,
    available_seats,
    total_capacity: 10,
    description: "",
    sort_order: 0,
    updated_at: "2026-11-29T10:00:00.000Z",
  };
}

describe("Availability calculation logic", () => {
  it("marks empty room list as Availability to be confirmed", () => {
    const res = computePropertyAvailability([]);
    expect(res.status).toBe("unknown");
    expect(res.label).toBe("Availability to be confirmed");
    expect(res.totalKnownSeats).toBeNull();
  });

  it("marks all-null seats as Availability to be confirmed", () => {
    const res = computePropertyAvailability([
      makeRoom("Single Sharing", null),
      makeRoom("Double Sharing", null),
    ]);
    expect(res.status).toBe("unknown");
    expect(res.label).toBe("Availability to be confirmed");
  });

  it("marks 0 known seats across all rooms as Full", () => {
    const res = computePropertyAvailability([
      makeRoom("Single Sharing", 0),
      makeRoom("Double Sharing", 0),
    ]);
    expect(res.status).toBe("full");
    expect(res.label).toBe("Full");
    expect(res.totalKnownSeats).toBe(0);
  });

  it("marks 1-3 open seats as Limited seats", () => {
    const res = computePropertyAvailability([
      makeRoom("Single Sharing", 1),
      makeRoom("Double Sharing", 2),
    ]);
    expect(res.status).toBe("limited");
    expect(res.label).toBe("Limited seats (3 available)");
  });

  it("marks 4+ open seats as Available", () => {
    const res = computePropertyAvailability([
      makeRoom("Single Sharing", 5),
      makeRoom("Double Sharing", 6),
      makeRoom("Triple Sharing", 3),
    ]);
    expect(res.status).toBe("available");
    expect(res.totalKnownSeats).toBe(14);
    expect(res.label).toBe("Available (14 seats)");
  });

  it("formats room seat labels accurately", () => {
    expect(formatRoomSeatLabel(null)).toBe("Availability to be confirmed");
    expect(formatRoomSeatLabel(0)).toBe("Full (0 seats available)");
    expect(formatRoomSeatLabel(1)).toBe("1 seat available");
    expect(formatRoomSeatLabel(5)).toBe("5 seats available");
    expect(getRoomAvailabilityStatus(2)).toBe("limited");
  });
});

describe("Slug, WhatsApp, and Maps link helpers", () => {
  it("generates clean SEO slugs", () => {
    expect(slugifyPropertyName("Azara Scholar's Boys PG & Hostel!")).toBe(
      "azara-scholars-boys-pg-hostel"
    );
  });

  it("normalizes 10-digit Indian phone numbers and generates WhatsApp links", () => {
    expect(normalizeWhatsAppNumber("98765 43210")).toBe("919876543210");
    const url = buildWhatsAppEnquiryUrl({
      whatsappNumber: "+91 98765-43210",
      propertyName: "Greenview Girls PG",
      category: "girls",
      roomType: "Double Sharing",
      enquiryCode: "PG9-2611-1001",
    });
    expect(url).toContain("https://wa.me/919876543210?text=");
    expect(decodeURIComponent(url)).toContain("Greenview Girls PG (Girls PG)");
    expect(decodeURIComponent(url)).toContain("PG9-2611-1001");
  });

  it("formats visitor popup WhatsApp links and browse paths for PG locations", () => {
    const url = buildWhatsAppEnquiryUrl({
      whatsappNumber: "9876543210",
      studentName: "Rohan Kalita",
      phone: "9876543210",
      pgLocation: "GCU Guwahati (Hathkhowapara)",
    });
    const decoded = decodeURIComponent(url);
    expect(decoded).toContain("Name: Rohan Kalita");
    expect(decoded).toContain("Phone: 9876543210");
    expect(decoded).toContain("Preferred PG Location: GCU Guwahati (Hathkhowapara)");

    expect(buildPgLocationBrowsePath("boys", "GCU Guwahati (Hathkhowapara)")).toBe(
      "/boys-pg?university=gcu"
    );
    expect(buildPgLocationBrowsePath("girls", "ADBU Azara Campus, Guwahati")).toBe(
      "/girls-pg?university=adbu"
    );
    expect(buildPgLocationBrowsePath("boys", "Azara & Airport Road")).toBe(
      "/boys-pg?university=azara"
    );
    expect(buildPgLocationBrowsePath("girls", "Jalukbari")).toBe(
      "/girls-pg?q=Jalukbari"
    );
  });

  it("builds safe Google Maps URLs", () => {
    expect(
      getGoogleMapsLink({
        googleMapsUrl: "javascript:alert(1)",
        latitude: 26.13,
        longitude: 91.61,
      })
    ).toBe("https://www.google.com/maps/search/?api=1&query=26.13,91.61");
  });
});

describe("Validation schemas and business constraints", () => {
  it("enforces strictly boys and girls categories on properties", () => {
    const valid = adminPropertyPayloadSchema.safeParse({
      name: "Azara Boys PG",
      slug: "azara-boys-pg",
      category: "boys",
      address: "Hathkhowapara, Azara, Guwahati",
      nearby_university: "GCU Guwahati",
    });
    expect(valid.success).toBe(true);

    const invalidHostelCat = adminPropertyPayloadSchema.safeParse({
      name: "Azara Hostel",
      slug: "azara-hostel",
      category: "hostel",
      address: "Azara, Guwahati",
      nearby_university: "ADBU Azara",
    });
    expect(invalidHostelCat.success).toBe(false);
  });

  it("validates student enquiry inputs with optional email", () => {
    const valid = enquiryInputSchema.safeParse({
      student_name: "Ankur Das",
      phone: "+91 9876543210",
      email: "",
      university: "Girijananda Chowdhury University (GCU), Guwahati",
      preferred_room_type: "Double Sharing",
      message: "Looking to visit this Saturday.",
    });
    expect(valid.success).toBe(true);

    const badPhone = enquiryInputSchema.safeParse({
      student_name: "Ankur Das",
      phone: "123",
      university: "GCU Guwahati",
    });
    expect(badPhone.success).toBe(false);
  });

  it("validates contact message inputs", () => {
    const ok = contactInputSchema.safeParse({
      name: "Bikash Sharma",
      phone: "9876543210",
      email: "owner@example.com",
      topic: "owner_listing",
      message: "I want to list my Boys PG near GCU.",
    });
    expect(ok.success).toBe(true);
  });

  it("validates visitor popup lead inputs (name, phone, pgLocation)", () => {
    const ok = visitorLeadInputSchema.safeParse({
      name: "Rohan Kalita",
      phone: "+91 98765 43210",
      pgLocation: "GCU Guwahati",
    });
    expect(ok.success).toBe(true);

    const missingLocation = visitorLeadInputSchema.safeParse({
      name: "Rohan Kalita",
      phone: "9876543210",
      pgLocation: " ",
    });
    expect(missingLocation.success).toBe(false);

    const badPhone = visitorLeadInputSchema.safeParse({
      name: "Rohan Kalita",
      phone: "12345",
      pgLocation: "Azara",
    });
    expect(badPhone.success).toBe(false);
  });

  it("preserves Plan A and Plan B business model figures internally", () => {
    expect(OWNER_PLAN_META.plan_a_annual.annualFeeInr).toBe(3499);
    expect(OWNER_PLAN_META.plan_a_annual.admissionFeeInr).toBe(0);
    expect(OWNER_PLAN_META.plan_b_admission.annualFeeInr).toBe(0);
    expect(OWNER_PLAN_META.plan_b_admission.admissionFeeInr).toBe(1000);
  });
});

describe("Sample demo data safety & environment guards", () => {
  it("ensures all sample demo listings are labelled and have zero public pricing fields", () => {
    expect(DEV_SAMPLE_PROPERTIES.length).toBeGreaterThan(0);
    for (const prop of DEV_SAMPLE_PROPERTIES) {
      expect(prop.is_sample_demo).toBe(true);
      expect(["boys", "girls"]).toContain(prop.category);
      const serialized = JSON.stringify(prop).toLowerCase();
      expect(serialized).not.toContain("monthly_rent");
      expect(serialized).not.toContain("₹");
    }
  });

  it("never enables sample demo mode in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(isDevSampleMode()).toBe(false);
    vi.unstubAllEnvs();
  });

  it("rejects placeholder Supabase credentials cleanly", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://your-project-ref.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "your-supabase-anon-public-key");
    expect(isSupabaseConfigured()).toBe(false);
    vi.unstubAllEnvs();
  });
});

describe("Programmatic SEO landing pages & structured data", () => {
  it("defines unique non-colliding SEO landing pages without public pricing", () => {
    const reserved = new Set([
      "boys-pg",
      "girls-pg",
      "about",
      "contact",
      "privacy",
      "terms",
      "admin",
      "pg",
      "api",
    ]);

    const slugs = new Set<string>();
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    expect(SEO_LANDING_PAGES.length).toBeGreaterThanOrEqual(10);

    for (const page of SEO_LANDING_PAGES) {
      expect(reserved.has(page.slug)).toBe(false);
      expect(slugs.has(page.slug)).toBe(false);
      expect(titles.has(page.metaTitle)).toBe(false);
      expect(descriptions.has(page.metaDescription)).toBe(false);
      slugs.add(page.slug);
      titles.add(page.metaTitle);
      descriptions.add(page.metaDescription);

      const serialized = JSON.stringify(page);
      expect(serialized).not.toContain("₹");
    }

    for (const faq of COMMON_FAQS) {
      expect(faq.a).not.toContain("₹");
    }

    expect(getSeoLandingPage("pg-near-gcu-guwahati")).toBeDefined();
    expect(getSeoLandingPage("non-existent-seo-page")).toBeUndefined();
  });

  it("filters properties by category and university keywords on SEO pages", () => {
    const boysGcuPage = getSeoLandingPage("boys-pg-near-gcu")!;
    const filtered = filterPropertiesForSeoPage(DEV_SAMPLE_PROPERTIES, boysGcuPage);
    expect(filtered.length).toBeGreaterThan(0);
    for (const prop of filtered) {
      expect(prop.category).toBe("boys");
    }
  });

  it("builds valid JSON-LD schemas for organization, website, breadcrumbs, and FAQs", () => {
    const org = buildOrganizationAndLocalBusinessSchema(
      "https://pgonline.in",
      DEFAULT_SITE_SETTINGS
    );
    expect(org["@type"]).toEqual(["Organization", "LocalBusiness"]);
    expect(org.url).toBe("https://pgonline.in");

    const site = buildWebsiteSchema("https://pgonline.in", DEFAULT_SITE_SETTINGS);
    expect(site["@type"]).toBe("WebSite");

    const crumbs = buildBreadcrumbSchema("https://pgonline.in", [
      { name: "Home", path: "/" },
      { name: "PG Near GCU", path: "/pg-near-gcu-guwahati" },
    ]);
    expect(crumbs.itemListElement).toHaveLength(2);
    expect(crumbs.itemListElement[1].item).toBe(
      "https://pgonline.in/pg-near-gcu-guwahati"
    );

    const faqSchema = buildFaqSchema(HOME_FAQS);
    expect(faqSchema["@type"]).toBe("FAQPage");
    expect(faqSchema.mainEntity.length).toBe(HOME_FAQS.length);
  });
});
