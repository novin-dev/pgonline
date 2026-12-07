import type {
  EnquiryStatus,
  OwnerPlanType,
  PropertyCategory,
  SiteSettings,
} from "@/types/pg";

export const BRAND = {
  name: "pgonline",
  tagline: "Find your space. Start your journey.",
  colors: {
    navy: "#172B4D",
    orange: "#FFB547",
    softBg: "#F4F7FB",
    green: "#29B887",
    white: "#FFFFFF",
  },
} as const;

export const UNIVERSITIES = [
  {
    id: "gcu",
    name: "Girijananda Chowdhury University (GCU), Guwahati",
    shortName: "GCU Guwahati",
    area: "Hathkhowapara, Azara",
    description:
      "Student accommodation along the Hathkhowapara and Azara corridor within easy walking or short commute distance of GCU Guwahati.",
  },
  {
    id: "adbu",
    name: "Assam Don Bosco University (ADBU), Azara",
    shortName: "ADBU Azara",
    area: "Azara, Airport Road, Guwahati",
    description:
      "Boys and girls PG stays near Assam Don Bosco University, Azara campus and surrounding residential lanes.",
  },
] as const;

export const STANDARD_ROOM_TYPES = [
  "Single Sharing",
  "Double Sharing",
  "Triple Sharing",
  "Four Sharing",
] as const;

export const STANDARD_AMENITIES = [
  "Wi-Fi",
  "Home-style Meals",
  "CCTV",
  "Power Backup",
  "Drinking Water",
  "Study Table & Chair",
  "Wardrobe",
  "Attached Washroom",
  "Washing Machine",
  "24x7 Warden / Caretaker",
  "Two-Wheeler Parking",
  "Geyser / Hot Water",
  "Housekeeping",
  "Refrigerator",
] as const;

export const CATEGORY_META: Record<
  PropertyCategory,
  { label: string; slug: string; path: string; description: string }
> = {
  boys: {
    label: "Boys PG",
    slug: "boys",
    path: "/boys-pg",
    description:
      "Boys PG and student hostel accommodation near GCU Guwahati and ADBU Azara.",
  },
  girls: {
    label: "Girls PG",
    slug: "girls",
    path: "/girls-pg",
    description:
      "Girls PG and student hostel accommodation near GCU Guwahati and ADBU Azara.",
  },
};

export const ENQUIRY_STATUS_META: Record<
  EnquiryStatus,
  { label: string; badgeClass: string }
> = {
  new: {
    label: "New",
    badgeClass: "bg-[#FFF4E0] text-[#8F5100] border-[#FAD594]",
  },
  contacted: {
    label: "Contacted",
    badgeClass: "bg-[#EAF2FF] text-[#172B4D] border-[#BDD4FB]",
  },
  visit_scheduled: {
    label: "Visit scheduled",
    badgeClass: "bg-[#EEF2FF] text-[#283593] border-[#C5CAE9]",
  },
  admission_confirmed: {
    label: "Admission confirmed",
    badgeClass: "bg-[#E9F8F2] text-[#126E4F] border-[#A7E5CE]",
  },
  closed: {
    label: "Closed",
    badgeClass: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]",
  },
};

export const OWNER_PLAN_META: Record<
  OwnerPlanType,
  {
    name: string;
    shortLabel: string;
    summary: string;
    annualFeeInr: number;
    admissionFeeInr: number;
  }
> = {
  unassigned: {
    name: "Not Assigned",
    shortLabel: "Unassigned",
    summary: "Owner partnership plan not selected yet.",
    annualFeeInr: 0,
    admissionFeeInr: 0,
  },
  plan_a_annual: {
    name: "Plan A — Annual Listing",
    shortLabel: "Plan A (₹3,499/yr)",
    summary:
      "₹3,499 one-time annual listing fee for 12 months. Zero admission commission during the paid 12-month period.",
    annualFeeInr: 3499,
    admissionFeeInr: 0,
  },
  plan_b_admission: {
    name: "Plan B — Pay Per Admission",
    shortLabel: "Plan B (₹1,000/admission)",
    summary:
      "Free onboarding. ₹1,000 one-time fee per successful student admission. No recurring commission for the same student's renewal or continued stay.",
    annualFeeInr: 0,
    admissionFeeInr: 1000,
  },
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: "default",
  brand_name: "pgonline",
  tagline: "Find your space. Start your journey.",
  whatsapp_number:
    process.env.NEXT_PUBLIC_DEFAULT_WHATSAPP || "919954800211",
  contact_email:
    process.env.NEXT_PUBLIC_DEFAULT_CONTACT_EMAIL || "novinjoishi123@gmail.com",
  support_phone: "+91 80997 74793",
  business_legal_name: "pgonline Student Accommodation Services",
  business_address:
    "Azara, Near GCU & ADBU Campus Corridor, Guwahati, Assam 781017",
  office_hours: "Monday to Saturday, 9:00 AM – 7:00 PM IST",
};
