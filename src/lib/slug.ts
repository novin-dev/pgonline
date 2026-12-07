import type { PropertyCategory } from "@/types/pg";

export function slugifyPropertyName(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits || "919954800211";
}

export function buildWhatsAppEnquiryUrl(params: {
  whatsappNumber: string;
  propertyName?: string;
  category?: PropertyCategory;
  roomType?: string;
  enquiryCode?: string;
  studentName?: string;
  phone?: string;
  pgLocation?: string;
}): string {
  const cleanNumber = normalizeWhatsAppNumber(params.whatsappNumber);
  const categoryLabel =
    params.category === "boys"
      ? "Boys PG"
      : params.category === "girls"
        ? "Girls PG"
        : "Student PG";

  const lines = [
    "Hello pgonline team,",
    params.propertyName
      ? `I would like to enquire about ${params.propertyName} (${categoryLabel}).`
      : params.pgLocation
        ? `I am looking for a ${categoryLabel} in/near ${params.pgLocation}.`
        : `I am looking for a ${categoryLabel} near GCU / ADBU Guwahati.`,
  ];

  if (params.studentName) {
    lines.push(`Name: ${params.studentName}`);
  }
  if (params.phone) {
    lines.push(`Phone: ${params.phone}`);
  }
  if (params.pgLocation) {
    lines.push(`Preferred PG Location: ${params.pgLocation}`);
  }
  if (params.roomType) {
    lines.push(`Preferred room type: ${params.roomType}`);
  }
  if (params.enquiryCode) {
    lines.push(`My website Enquiry ID: ${params.enquiryCode}`);
  }

  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function getGoogleMapsLink(params: {
  googleMapsUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  address?: string;
  name?: string;
}): string | null {
  const url = params.googleMapsUrl?.trim();
  if (url) {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return parsed.toString();
      }
    } catch {
      // Fall through to coordinates or address query
    }
  }

  if (
    typeof params.latitude === "number" &&
    typeof params.longitude === "number" &&
    !Number.isNaN(params.latitude) &&
    !Number.isNaN(params.longitude)
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${params.latitude},${params.longitude}`;
  }

  const query = [params.name, params.address].filter(Boolean).join(", ");
  if (query.trim().length > 0) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  return null;
}

export function buildPgLocationBrowsePath(
  category: PropertyCategory,
  pgLocation: string
): string {
  const basePath = category === "boys" ? "/boys-pg" : "/girls-pg";
  const trimmed = pgLocation.trim();
  if (!trimmed) return basePath;

  const lower = trimmed.toLowerCase();
  if (lower.includes("gcu") || lower.includes("girijananda")) {
    return `${basePath}?university=gcu`;
  }
  if (lower.includes("adbu") || lower.includes("don bosco")) {
    return `${basePath}?university=adbu`;
  }
  if (lower.includes("azara")) {
    return `${basePath}?university=azara`;
  }
  return `${basePath}?q=${encodeURIComponent(trimmed)}`;
}

export function getSiteBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "http://localhost:3000";
  try {
    return new URL(raw).origin;
  } catch {
    return "http://localhost:3000";
  }
}
