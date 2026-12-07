import type { FaqItem } from "@/lib/seo-schema";
import type { PropertyCategory, PublicProperty } from "@/types/pg";

export interface SeoLandingPageConfig {
  slug: string;
  navLabel: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  eyebrow: string;
  h1: string;
  intro: string;
  areaSummaryTitle: string;
  areaHighlights: string[];
  categoryFilter?: PropertyCategory;
  searchKeywords: string[];
  relatedSlugs: string[];
  faqs: FaqItem[];
}

export const HOME_FAQS: FaqItem[] = [
  {
    question: "How do I find a PG near me or near GCU & ADBU Guwahati on pgonline?",
    answer:
      "Use the search bar on pgonline.in or open our Boys PG, Girls PG, GCU Guwahati, ADBU Azara, or Hathkhowapara guides to compare nearby paying guest (PG) homes and student hostels by campus distance and open seats.",
  },
  {
    question: "Do I need an account to browse PGs in Guwahati or submit an enquiry?",
    answer:
      "No. Students and parents can explore all Boys PG and Girls PG properties on pgonline freely without creating an account. Submitting an enquiry gives you an instant Enquiry ID and direct WhatsApp coordination.",
  },
  {
    question: "Does pgonline list hostels, single sharing, double sharing, and triple sharing PGs?",
    answer:
      "Yes. Both private student hostels and family-run paying guest residences near GCU Guwahati and ADBU Azara are listed under Boys PG and Girls PG, with Single Sharing, Double Sharing, Triple Sharing, and Four Sharing room seat updates.",
  },
  {
    question: "Do PGs listed on pgonline offer home-style meals, Wi-Fi, and power backup?",
    answer:
      "Most Boys PG and Girls PG stays around Azara and Hathkhowapara include Wi-Fi, RO drinking water, power backup, CCTV security, and optional or included home-style meals—each listing shows its exact amenities and house rules.",
  },
  {
    question: "How is seat availability verified and can I visit before moving in?",
    answer:
      "Seat availability is updated directly by the pgonline desk and labelled honestly as Available, Limited seats, Full, or Availability to be confirmed. An enquiry is never a forced booking—we encourage visiting the PG in person first.",
  },
];

export const SEO_LANDING_PAGES: SeoLandingPageConfig[] = [
  {
    slug: "pg-near-gcu-guwahati",
    navLabel: "PG Near GCU Guwahati",
    metaTitle: "PG Near GCU Guwahati — Boys & Girls PG in Hathkhowapara",
    metaDescription:
      "Find verified Boys PG and Girls PG near Girijananda Chowdhury University (GCU), Hathkhowapara, Azara, Guwahati. Check live seat availability, campus walking distance, and enquire directly.",
    keywords: [
      "PG near GCU Guwahati",
      "PG near Girijananda Chowdhury University",
      "hostel near GCU Guwahati",
      "Hathkhowapara PG",
      "student PG near GCU",
    ],
    eyebrow: "GCU Campus Housing Guide",
    h1: "PG & Student Stays Near GCU Guwahati",
    intro:
      "Browse Boys PG and Girls PG accommodation around Girijananda Chowdhury University (GCU) in Hathkhowapara and Azara, Guwahati. Compare walking distance to the GCU gate, sharing rooms, amenities, and real seat updates.",
    areaSummaryTitle: "Living Near Girijananda Chowdhury University (GCU)",
    areaHighlights: [
      "Most GCU student PGs sit in Hathkhowapara within 200m to 800m (2–10 minute walk) of the main campus gate.",
      "Direct e-rickshaw and auto connectivity along Airport Road toward Azara Chariali and Lokpriya Gopinath Bordoloi International Airport.",
      "Essential stationery, photocopy shops, grocery stores, medical clinics, and student mess options nearby.",
    ],
    searchKeywords: ["gcu", "girijananda", "hathkhowapara"],
    relatedSlugs: [
      "boys-pg-near-gcu",
      "girls-pg-near-gcu",
      "pg-in-hathkhowapara-guwahati",
      "hostels-near-gcu-and-adbu",
    ],
    faqs: [
      {
        question: "Which area is closest for PG stays near GCU Guwahati?",
        answer:
          "Hathkhowapara is directly adjacent to the GCU campus, offering walkable Boys PG and Girls PG stays typically 2 to 10 minutes from the university gate, with Azara Chariali also a short auto ride away.",
      },
      {
        question: "What room sharing options are available near GCU?",
        answer:
          "Listings around GCU generally offer Single Sharing, Double Sharing, and Triple Sharing rooms with honest seat counts updated directly on each property page.",
      },
    ],
  },
  {
    slug: "pg-near-adbu-azara",
    navLabel: "PG Near ADBU Azara",
    metaTitle: "PG Near ADBU Azara — Boys & Girls PG Near Don Bosco University",
    metaDescription:
      "Explore Boys PG and Girls PG near Assam Don Bosco University (ADBU), Azara, Airport Road, Guwahati. View amenities, distance from ADBU gate, seat availability, and submit direct enquiries.",
    keywords: [
      "PG near ADBU Azara",
      "PG near Assam Don Bosco University",
      "hostel near Don Bosco University Azara",
      "Azara Airport Road PG",
    ],
    eyebrow: "ADBU Campus Housing Guide",
    h1: "PG & Student Stays Near ADBU Azara, Guwahati",
    intro:
      "Discover off-campus Boys PG and Girls PG accommodation close to Assam Don Bosco University (ADBU), Azara Campus along Airport Road, Guwahati. Compare seat status, house rules, and commute time before visiting.",
    areaSummaryTitle: "Living Near Assam Don Bosco University (ADBU)",
    areaHighlights: [
      "Azara residential lanes and Airport Road PGs lie within 400m to 1.2 km of the ADBU Azara campus gate.",
      "Frequent city buses, shared autos, and e-rickshaws link Azara Chariali with Jalukbari, Paltan Bazaar, and Guwahati Airport.",
      "Ideal for engineering, science, humanities, management, and postgraduate students seeking independent off-campus stays.",
    ],
    searchKeywords: ["adbu", "don bosco", "azara", "airport"],
    relatedSlugs: [
      "boys-pg-near-adbu",
      "girls-pg-near-adbu",
      "boys-pg-in-azara",
      "girls-pg-in-azara",
    ],
    faqs: [
      {
        question: "Are off-campus PGs available close to ADBU Azara?",
        answer:
          "Yes. Multiple Boys PG and Girls PG properties in Azara and nearby Airport Road lanes serve ADBU students within walking or short e-rickshaw distance of the main campus.",
      },
      {
        question: "Can I check seat availability before visiting an ADBU PG?",
        answer:
          "Every property page displays current seat indicators for Single, Double, and Triple sharing rooms along with the date availability was last updated.",
      },
    ],
  },
  {
    slug: "boys-pg-near-gcu",
    navLabel: "Boys PG Near GCU",
    metaTitle: "Boys PG Near GCU Guwahati — Hathkhowapara & Azara Stays",
    metaDescription:
      "Browse Boys PG and boys hostel stays near Girijananda Chowdhury University (GCU), Hathkhowapara, Guwahati. Live seat counts, Wi-Fi, meals info, and instant enquiry.",
    keywords: [
      "boys pg near gcu",
      "boys pg near gcu guwahati",
      "boys hostel near girijananda chowdhury university",
      "boys pg hathkhowapara",
    ],
    eyebrow: "Boys Accommodation · GCU",
    h1: "Boys PG Near GCU Guwahati",
    intro:
      "Compare verified Boys PG and boys hostel stays near Girijananda Chowdhury University (GCU) in Hathkhowapara and Azara. Check live Single, Double, and Triple sharing availability.",
    areaSummaryTitle: "What GCU Boys PG Stays Offer",
    areaHighlights: [
      "Walkable locations in Hathkhowapara so morning lectures and lab sessions stay stress-free.",
      "Common facilities include Wi-Fi, drinking water, power backup, study furniture, and two-wheeler parking.",
      "Submit an online enquiry with zero account signup or coordinate a visit directly on WhatsApp.",
    ],
    categoryFilter: "boys",
    searchKeywords: ["gcu", "girijananda", "hathkhowapara"],
    relatedSlugs: [
      "pg-near-gcu-guwahati",
      "boys-pg-in-azara",
      "boys-pg-near-adbu",
      "pg-in-hathkhowapara-guwahati",
    ],
    faqs: [
      {
        question: "How far are Boys PGs from GCU main gate?",
        answer:
          "Most Boys PGs serving GCU are situated in Hathkhowapara and nearby Azara lanes within 200m to 1 km of the campus.",
      },
    ],
  },
  {
    slug: "girls-pg-near-gcu",
    navLabel: "Girls PG Near GCU",
    metaTitle: "Girls PG Near GCU Guwahati — Safe Stays in Hathkhowapara & Azara",
    metaDescription:
      "Find Girls PG and women's hostel accommodation near Girijananda Chowdhury University (GCU), Hathkhowapara, Guwahati. View house rules, CCTV/security, and open seats.",
    keywords: [
      "girls pg near gcu",
      "girls pg near gcu guwahati",
      "girls hostel near girijananda chowdhury university",
      "ladies pg hathkhowapara",
    ],
    eyebrow: "Girls Accommodation · GCU",
    h1: "Girls PG Near GCU Guwahati",
    intro:
      "Explore Girls PG and women's student stays near Girijananda Chowdhury University (GCU), Guwahati. Every listing shows transparent house rules, security amenities, campus distance, and real seat updates.",
    areaSummaryTitle: "Safety & Convenience for GCU Female Students",
    areaHighlights: [
      "Close-to-campus residential lanes in Hathkhowapara and Azara for shorter daily commutes.",
      "Listings clearly highlight caretaker presence, CCTV, gate timings, and included facilities before you visit.",
      "Parents and students can submit direct enquiries and review the property in person prior to move-in.",
    ],
    categoryFilter: "girls",
    searchKeywords: ["gcu", "girijananda", "hathkhowapara"],
    relatedSlugs: [
      "pg-near-gcu-guwahati",
      "girls-pg-in-azara",
      "girls-pg-near-adbu",
      "hostels-near-gcu-and-adbu",
    ],
    faqs: [
      {
        question: "Can parents review house rules on pgonline before visiting a Girls PG?",
        answer:
          "Yes. Every Girls PG listing on pgonline lists curfew/gate rules, amenities, full address, and Google Maps link publicly so students and parents can shortlist calmly.",
      },
    ],
  },
  {
    slug: "boys-pg-near-adbu",
    navLabel: "Boys PG Near ADBU",
    metaTitle: "Boys PG Near ADBU Azara — Assam Don Bosco University Stays",
    metaDescription:
      "Discover Boys PG and boys hostel accommodation near Assam Don Bosco University (ADBU), Azara, Guwahati. Check seats, maps directions, and enquire directly.",
    keywords: [
      "boys pg near adbu",
      "boys pg near don bosco university azara",
      "boys hostel azara airport road",
    ],
    eyebrow: "Boys Accommodation · ADBU",
    h1: "Boys PG Near ADBU Azara, Guwahati",
    intro:
      "Find Boys PG and student hostel listings near Assam Don Bosco University (ADBU), Azara. Review distance from campus, room-sharing seats, and amenities in one place.",
    areaSummaryTitle: "Boys PG Stays Around ADBU Campus",
    areaHighlights: [
      "Located in Azara residential pockets and along Airport Road with easy e-rickshaw access to ADBU.",
      "Single, Double, and Triple sharing rooms with clear seat counts and updated availability dates.",
      "Fast WhatsApp coordination and trackable Enquiry IDs for visit scheduling.",
    ],
    categoryFilter: "boys",
    searchKeywords: ["adbu", "don bosco", "azara", "airport"],
    relatedSlugs: [
      "pg-near-adbu-azara",
      "boys-pg-in-azara",
      "boys-pg-near-gcu",
      "pg-near-guwahati-airport",
    ],
    faqs: [
      {
        question: "Are Boys PGs available near ADBU outside campus hostels?",
        answer:
          "Yes, off-campus Boys PGs around Azara and Airport Road provide flexible sharing options for ADBU undergraduate and postgraduate students.",
      },
    ],
  },
  {
    slug: "girls-pg-near-adbu",
    navLabel: "Girls PG Near ADBU",
    metaTitle: "Girls PG Near ADBU Azara — Women's Stays Near Don Bosco University",
    metaDescription:
      "Browse Girls PG and women's hostel stays near Assam Don Bosco University (ADBU), Azara, Guwahati. Compare safety features, rules, seat availability, and location.",
    keywords: [
      "girls pg near adbu",
      "girls pg near don bosco university guwahati",
      "girls hostel azara guwahati",
    ],
    eyebrow: "Girls Accommodation · ADBU",
    h1: "Girls PG Near ADBU Azara, Guwahati",
    intro:
      "Shortlist Girls PG and women's student stays close to Assam Don Bosco University (ADBU), Azara, Guwahati. Inspect house rules, security facilities, and seat availability before booking a visit.",
    areaSummaryTitle: "Girls PG Living Near ADBU Azara",
    areaHighlights: [
      "Situated near Azara main road and campus transit routes for dependable daily travel.",
      "Clear visibility into caretaker support, CCTV, drinking water, power backup, and sharing options.",
      "Direct enquiry workflow designed for students and visiting families.",
    ],
    categoryFilter: "girls",
    searchKeywords: ["adbu", "don bosco", "azara", "airport"],
    relatedSlugs: [
      "pg-near-adbu-azara",
      "girls-pg-in-azara",
      "girls-pg-near-gcu",
      "hostels-near-gcu-and-adbu",
    ],
    faqs: [
      {
        question: "How do I schedule a visit for a Girls PG near ADBU?",
        answer:
          "Open any Girls PG listing and submit the short enquiry form or click WhatsApp Enquiry to receive an Enquiry ID and arrange an in-person tour.",
      },
    ],
  },
  {
    slug: "boys-pg-in-azara",
    navLabel: "Boys PG in Azara",
    metaTitle: "Boys PG in Azara, Guwahati — Near GCU, ADBU & Airport Road",
    metaDescription:
      "Looking for a Boys PG in Azara, Guwahati? Compare Boys PG and hostel listings near GCU, ADBU, Hathkhowapara, and Azara Chariali with live seat status.",
    keywords: [
      "boys pg in azara",
      "boys pg azara guwahati",
      "boys hostel in azara",
      "pg for boys azara airport road",
    ],
    eyebrow: "Azara Local Guide · Boys",
    h1: "Boys PG in Azara, Guwahati",
    intro:
      "Explore all Boys PG accommodation across Azara, Hathkhowapara, and Airport Road in South Guwahati—built for students attending GCU, ADBU, and nearby colleges.",
    areaSummaryTitle: "Why Students Choose Azara for Boys PG Stays",
    areaHighlights: [
      "Central student corridor connecting both GCU (Hathkhowapara) and ADBU (Airport Road).",
      "Good public transport from Azara Chariali to Jalukbari, Guwahati Railway Station, and Guwahati Airport.",
      "High concentration of student eateries, pharmacies, ATMs, and stationery shops.",
    ],
    categoryFilter: "boys",
    searchKeywords: ["azara", "hathkhowapara", "gcu", "adbu"],
    relatedSlugs: [
      "girls-pg-in-azara",
      "boys-pg-near-gcu",
      "boys-pg-near-adbu",
      "pg-in-hathkhowapara-guwahati",
    ],
    faqs: [
      {
        question: "Does Azara have good transport to Guwahati city?",
        answer:
          "Yes. Azara Chariali sits right on Airport Road/NH-17 with regular city buses, shared cabs, and autos connecting to Jalukbari, Maligaon, and Paltan Bazaar.",
      },
    ],
  },
  {
    slug: "girls-pg-in-azara",
    navLabel: "Girls PG in Azara",
    metaTitle: "Girls PG in Azara, Guwahati — Near GCU, ADBU & Airport Road",
    metaDescription:
      "Find safe, student-friendly Girls PG stays in Azara, Guwahati near GCU and ADBU. Check rooms, rules, amenities, Google Maps links, and available seats.",
    keywords: [
      "girls pg in azara",
      "girls pg azara guwahati",
      "girls hostel in azara",
      "ladies pg azara guwahati",
    ],
    eyebrow: "Azara Local Guide · Girls",
    h1: "Girls PG in Azara, Guwahati",
    intro:
      "Browse Girls PG and women's hostel accommodation across Azara and Hathkhowapara, Guwahati. Built to help female students and parents compare verified options near GCU and ADBU.",
    areaSummaryTitle: "Girls PG Neighbourhoods in Azara",
    areaHighlights: [
      "Active student neighbourhood near GCU and ADBU campuses with well-travelled daytime routes.",
      "Properties display explicit house rules, curfew timings, security amenities, and contact pathways.",
      "Zero registration required to inspect property photos and submit enquiries.",
    ],
    categoryFilter: "girls",
    searchKeywords: ["azara", "hathkhowapara", "gcu", "adbu"],
    relatedSlugs: [
      "boys-pg-in-azara",
      "girls-pg-near-gcu",
      "girls-pg-near-adbu",
      "hostels-near-gcu-and-adbu",
    ],
    faqs: [
      {
        question: "Are hostels included on the Girls PG in Azara page?",
        answer:
          "Yes. All women's hostels and paying guest residences in Azara are grouped cleanly under Girls PG so you can compare them in one place.",
      },
    ],
  },
  {
    slug: "pg-in-hathkhowapara-guwahati",
    navLabel: "PG in Hathkhowapara",
    metaTitle: "PG in Hathkhowapara, Azara, Guwahati — Walkable to GCU",
    metaDescription:
      "Discover Boys PG and Girls PG in Hathkhowapara, Azara, Guwahati within walking distance of Girijananda Chowdhury University (GCU). Real photos & live seat updates.",
    keywords: [
      "pg in hathkhowapara",
      "pg in hathkhowapara guwahati",
      "hathkhowapara boys pg",
      "hathkhowapara girls pg",
    ],
    eyebrow: "Locality Spotlight · Hathkhowapara",
    h1: "PG Accommodation in Hathkhowapara, Guwahati",
    intro:
      "Hathkhowapara is Guwahati's closest residential hub to Girijananda Chowdhury University (GCU). Browse walkable Boys PG and Girls PG properties with transparent seat updates.",
    areaSummaryTitle: "About Hathkhowapara Student Zone",
    areaHighlights: [
      "Walking distance of roughly 2 to 10 minutes to GCU campus gates, cutting daily auto expenses.",
      "Quiet residential lanes ideal for focused semester study, coding, and exam preparation.",
      "Quick access to Azara Railway Halt and Airport Road.",
    ],
    searchKeywords: ["hathkhowapara", "gcu"],
    relatedSlugs: [
      "pg-near-gcu-guwahati",
      "boys-pg-near-gcu",
      "girls-pg-near-gcu",
      "boys-pg-in-azara",
    ],
    faqs: [
      {
        question: "Why do GCU students prefer Hathkhowapara for PGs?",
        answer:
          "Because Hathkhowapara borders the GCU campus directly, letting students walk to morning classes and save daily commute time.",
      },
    ],
  },
  {
    slug: "pg-near-guwahati-airport",
    navLabel: "PG Near Guwahati Airport",
    metaTitle: "PG Near Guwahati Airport & Airport Road, Azara",
    metaDescription:
      "Find student Boys PG and Girls PG stays near Guwahati Airport (LGBI) along Airport Road, Azara — convenient for ADBU, GCU, and aviation/hospitality students.",
    keywords: [
      "pg near guwahati airport",
      "pg in airport road azara guwahati",
      "boys pg near guwahati airport",
      "girls pg near guwahati airport",
    ],
    eyebrow: "Airport Road · Azara Corridor",
    h1: "PG Near Guwahati Airport & Airport Road, Azara",
    intro:
      "Compare student PG accommodation along Airport Road in Azara near Lokpriya Gopinath Bordoloi International Airport (LGBI), ADBU Azara, and GCU Guwahati.",
    areaSummaryTitle: "Staying Along Airport Road, Azara",
    areaHighlights: [
      "2.5 km to 4 km from Guwahati International Airport, ideal for outstation students arriving by air.",
      "Direct road connectivity to Assam Don Bosco University (ADBU) and Girijananda Chowdhury University (GCU).",
      "24-hour main highway connectivity alongside calmer inner residential lanes.",
    ],
    searchKeywords: ["airport", "azara", "adbu", "gcu"],
    relatedSlugs: [
      "pg-near-adbu-azara",
      "boys-pg-in-azara",
      "girls-pg-in-azara",
      "pg-in-guwahati-for-students",
    ],
    faqs: [
      {
        question: "How far is the Azara PG hub from Guwahati Airport?",
        answer:
          "Most PGs in Azara and Hathkhowapara are roughly 2.8 to 3.5 km (about 8 to 15 minutes by auto or cab) from Guwahati Airport.",
      },
    ],
  },
  {
    slug: "hostels-near-gcu-and-adbu",
    navLabel: "Hostels Near GCU & ADBU",
    metaTitle: "Student Hostels & PGs Near GCU Guwahati & ADBU Azara",
    metaDescription:
      "Compare private student hostels, Boys PG, and Girls PG accommodation near Girijananda Chowdhury University (GCU) and Assam Don Bosco University (ADBU), Guwahati.",
    keywords: [
      "hostel near gcu guwahati",
      "hostel near adbu azara",
      "student hostel in azara guwahati",
      "private hostel near don bosco university",
    ],
    eyebrow: "Hostels & Paying Guest Stays",
    h1: "Student Hostels & PGs Near GCU & ADBU Guwahati",
    intro:
      "Searching for a boys hostel or girls hostel near GCU Guwahati or ADBU Azara? On pgonline, both student hostels and paying guest residences are organized cleanly into Boys PG and Girls PG for quick comparison.",
    areaSummaryTitle: "Private Hostels & PGs in One Place",
    areaHighlights: [
      "No confusing split between hostels and PGs — browse all male stays under Boys PG and all female stays under Girls PG.",
      "See Single, Double, Triple, and Four Sharing capacity and remaining seat counts honestly.",
      "Direct enquiries with zero brokerage account barriers.",
    ],
    searchKeywords: ["gcu", "adbu", "azara", "hathkhowapara", "hostel"],
    relatedSlugs: [
      "pg-near-gcu-guwahati",
      "pg-near-adbu-azara",
      "boys-pg-in-azara",
      "girls-pg-in-azara",
    ],
    faqs: [
      {
        question: "Are private student hostels listed alongside PGs on pgonline?",
        answer:
          "Yes. We include private boys hostels under Boys PG and girls hostels under Girls PG so you can compare all student stay options near GCU and ADBU together.",
      },
    ],
  },
  {
    slug: "pg-in-guwahati-for-students",
    navLabel: "PG in Guwahati for Students",
    metaTitle: "PG in Guwahati for Students — Azara, GCU & ADBU Accommodation",
    metaDescription:
      "Find student PG accommodation in Guwahati focused on Azara, Hathkhowapara, GCU, and ADBU campuses. Browse Boys PG and Girls PG stays with real availability.",
    keywords: [
      "pg in guwahati",
      "pg in guwahati for students",
      "student accommodation guwahati",
      "paying guest guwahati azara",
    ],
    eyebrow: "Guwahati Student Housing",
    h1: "Student PG Accommodation in Guwahati",
    intro:
      "Explore student-focused Boys PG and Girls PG stays in Guwahati, starting with verified neighbourhoods around Girijananda Chowdhury University (GCU) and Assam Don Bosco University (ADBU) in Azara.",
    areaSummaryTitle: "Built Specifically for Guwahati University Students",
    areaHighlights: [
      "Hyper-local coverage of South Guwahati's Azara and Hathkhowapara university belt.",
      "Honest seat labels: Available, Limited seats, Full, or Availability to be confirmed.",
      "Every listing includes real photos, distance notes, house rules, and WhatsApp enquiry access.",
    ],
    searchKeywords: ["guwahati", "azara", "hathkhowapara", "gcu", "adbu"],
    relatedSlugs: [
      "pg-near-gcu-guwahati",
      "pg-near-adbu-azara",
      "boys-pg-in-azara",
      "girls-pg-in-azara",
    ],
    faqs: [
      {
        question: "Which Guwahati colleges does pgonline currently cover first?",
        answer:
          "pgonline launches with focused coverage around Girijananda Chowdhury University (GCU) in Hathkhowapara and Assam Don Bosco University (ADBU) in Azara, Guwahati, with expansion planned as more owners onboard.",
      },
    ],
  },
  {
    slug: "pg-near-me-azara-guwahati",
    navLabel: "PG Near Me (Azara & GCU)",
    metaTitle: "PG Near Me in Azara & Guwahati — Instant Boys & Girls PG Discovery",
    metaDescription:
      "Searching for PG near me around Azara, Hathkhowapara, GCU Guwahati, or ADBU? Find nearby Boys PG and Girls PG stays on pgonline.in with Google Maps links and live seats.",
    keywords: [
      "pg near me",
      "pg near me guwahati",
      "pg near me azara",
      "boys pg near me",
      "girls pg near me",
      "hostel near me guwahati",
      "pgonline",
    ],
    eyebrow: "Nearby PG Finder · Azara & Guwahati",
    h1: "PG Near Me in Azara & Guwahati",
    intro:
      "Looking for a clean PG near me around GCU, ADBU, Airport Road, or Azara Chariali? Compare walking-distance paying guest homes and student hostels with Google Maps directions and live seat updates on pgonline.",
    areaSummaryTitle: "How to Find the Closest PG Near You",
    areaHighlights: [
      "Filter by Boys PG or Girls PG and check exact walking or auto distance to GCU and ADBU.",
      "Open Google Maps directions directly from every property page before visiting.",
      "Get instant assistance on WhatsApp or via Enquiry ID without registering an account.",
    ],
    searchKeywords: ["azara", "hathkhowapara", "guwahati", "gcu", "adbu"],
    relatedSlugs: [
      "pg-near-gcu-guwahati",
      "pg-near-adbu-azara",
      "boys-pg-in-azara",
      "girls-pg-in-azara",
    ],
    faqs: [
      {
        question: "How does pgonline help when searching for a PG near me in Guwahati?",
        answer:
          "Every property on pgonline.in includes full street address, locality, campus distance, and a direct Google Maps link so you can immediately see which PG is closest to your college or transit stop.",
      },
    ],
  },
  {
    slug: "single-double-triple-sharing-pg-guwahati",
    navLabel: "Single / Double / Triple PG",
    metaTitle: "Single, Double & Triple Sharing PG in Azara, Guwahati",
    metaDescription:
      "Compare Single Sharing, Double Sharing, Triple Sharing, and Four Sharing PG rooms near GCU Guwahati and ADBU Azara. View open seats by room type on pgonline.",
    keywords: [
      "single room pg in guwahati",
      "single sharing pg azara",
      "double sharing pg near gcu",
      "triple sharing pg near adbu",
      "pg sharing rooms guwahati",
    ],
    eyebrow: "Room Sharing Options",
    h1: "Single, Double & Triple Sharing PG Stays in Guwahati",
    intro:
      "Whether you prefer a private Single Sharing study room or social Double and Triple Sharing student rooms near GCU or ADBU, compare open seat counts by room type on pgonline.",
    areaSummaryTitle: "Choosing the Right Room Sharing Type",
    areaHighlights: [
      "Single Sharing rooms give maximum privacy for exam prep, coding, or final-year projects.",
      "Double and Triple Sharing options balance student community with study desks and wardrobes.",
      "Each room type shows honest live status: Available, Limited seats, Full, or Availability to be confirmed.",
    ],
    searchKeywords: ["sharing", "azara", "gcu", "adbu", "guwahati"],
    relatedSlugs: [
      "pg-near-gcu-guwahati",
      "pg-near-adbu-azara",
      "pg-with-food-and-wifi-azara",
      "hostels-near-gcu-and-adbu",
    ],
    faqs: [
      {
        question: "Can I see seat counts separately for Single, Double, and Triple sharing rooms?",
        answer:
          "Yes. Each pgonline property page lists every room-sharing option individually along with its current seat availability status.",
      },
    ],
  },
  {
    slug: "pg-with-food-and-wifi-azara",
    navLabel: "PG With Food & Wi-Fi",
    metaTitle: "PG With Home-Style Food & Wi-Fi Near GCU & ADBU, Azara",
    metaDescription:
      "Find Boys PG and Girls PG with Wi-Fi, home-style meals, RO drinking water, CCTV, and power backup near GCU Guwahati and ADBU Azara on pgonline.",
    keywords: [
      "pg with food in guwahati",
      "pg with wifi in azara",
      "pg with meals near gcu",
      "furnished student pg azara",
      "pg with power backup guwahati",
    ],
    eyebrow: "Amenities & Student Essentials",
    h1: "PG With Home-Style Food & Wi-Fi in Azara, Guwahati",
    intro:
      "Explore student PGs around GCU Guwahati and ADBU Azara equipped with high-speed Wi-Fi, home-style meals, RO water, power backup, CCTV security, and study furniture.",
    areaSummaryTitle: "Essential Amenities Checked on pgonline",
    areaHighlights: [
      "Check amenities with clear icons on every listing before making a visit trip.",
      "Compare meal arrangements, attached washrooms, washing machine access, and geyser availability.",
      "Review house rules transparently alongside contact and WhatsApp enquiry buttons.",
    ],
    searchKeywords: ["wi-fi", "meals", "azara", "gcu", "adbu", "guwahati"],
    relatedSlugs: [
      "single-double-triple-sharing-pg-guwahati",
      "pg-near-gcu-guwahati",
      "pg-near-adbu-azara",
      "pg-near-me-azara-guwahati",
    ],
    faqs: [
      {
        question: "How do I know which PGs include Wi-Fi and home-style meals?",
        answer:
          "On pgonline, every listing page displays an Amenities section with icons plus Facilities Notes—and you can filter by Wi-Fi or Home-style Meals on the Boys PG and Girls PG catalog pages.",
      },
    ],
  },
];

export function getSeoLandingPage(slug: string): SeoLandingPageConfig | undefined {
  return SEO_LANDING_PAGES.find((page) => page.slug === slug);
}

export function filterPropertiesForSeoPage(
  properties: PublicProperty[],
  page: SeoLandingPageConfig
): PublicProperty[] {
  let pool = properties;
  if (page.categoryFilter) {
    pool = pool.filter((p) => p.category === page.categoryFilter);
  }

  const matched = pool.filter((p) => {
    const haystack = [
      p.name,
      p.description,
      p.address,
      p.locality,
      p.nearby_university,
      p.secondary_university ?? "",
    ]
      .join(" ")
      .toLowerCase();

    return page.searchKeywords.some((kw) => haystack.includes(kw));
  });

  // If specific keyword subset matches zero properties, fall back gracefully to the category pool
  return matched.length > 0 ? matched : pool;
}
