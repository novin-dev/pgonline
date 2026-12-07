/**
 * PG Knowledge Base — structured context injected into the AI chatbot system prompt.
 * Contains university data, distance info, area details, and common student FAQs.
 */

export const UNIVERSITY_DATA = [
  {
    id: "gcu",
    fullName: "Girijananda Chowdhury University (GCU)",
    shortName: "GCU",
    location: "Hathkhowapara, Azara, Guwahati 781017",
    coordinates: { lat: 26.1335, lng: 91.6125 },
    courses: [
      "B.Tech (CSE, ECE, CE, ME)",
      "BBA", "BCA", "B.Sc Nursing",
      "M.Tech", "MBA", "MCA",
      "Diploma programs",
    ],
    nearbyLandmarks: [
      "Lokpriya Gopinath Bordoloi International Airport (3.5 km)",
      "Azara Railway Halt (1.2 km)",
      "GCU Main Gate Bus Stop",
    ],
  },
  {
    id: "adbu",
    fullName: "Assam Don Bosco University (ADBU)",
    shortName: "ADBU",
    location: "Azara, Airport Road, Guwahati 781017",
    coordinates: { lat: 26.1285, lng: 91.6195 },
    courses: [
      "B.Tech (CSE, ECE, EEE, CE, ME)",
      "BSc (Physics, Chemistry, Maths, Zoology, Botany)",
      "BA (English, Economics, Political Science)",
      "BCA", "BBA", "B.Com",
      "M.Tech", "MA", "MSc", "MBA", "MCA",
      "PhD programs",
    ],
    nearbyLandmarks: [
      "Lokpriya Gopinath Bordoloi International Airport (2.8 km)",
      "Azara Chariali (main junction)",
      "ADBU Azara Campus Gate",
    ],
  },
] as const;

export const AREA_KNOWLEDGE = {
  azara: {
    description:
      "Azara is a rapidly developing student hub in South Guwahati, located near the airport. It hosts two major universities — GCU and ADBU — making it one of the busiest student residential corridors in Guwahati.",
    transport: [
      "City buses from Guwahati Railway Station / Paltan Bazaar to Azara Chariali (₹20-30, 45 min)",
      "Auto-rickshaws from Airport to Azara (₹50-100)",
      "E-rickshaws within Azara/Hathkhowapara zone (₹10-20)",
      "Shared taxis to Jalukbari / Panbazar (₹30-50)",
    ],
    essentials: [
      "Medical shops and clinic at Azara Chariali",
      "ATMs (SBI, HDFC) near Airport Road",
      "Grocery stores and street food stalls along main road",
      "Photocopy/stationery shops near campus gates",
    ],
  },
  hathkhowapara: {
    description:
      "Hathkhowapara is a residential area adjacent to GCU's main campus. Most PGs for GCU students are located here, offering 2-6 minute walking distances to the university gate.",
    walkingDistanceToGCU: "200m to 800m (2 to 10 min walk)",
    walkingDistanceToADBU: "2.3 to 3.5 km (8 to 12 min by auto/e-rickshaw)",
  },
};

export const DISTANCE_MATRIX: Record<
  string,
  { from: string; to: string; distance: string; time: string; mode: string }[]
> = {
  gcu: [
    { from: "GCU Gate", to: "Hathkhowapara PG Zone", distance: "200-800m", time: "2-10 min", mode: "walking" },
    { from: "GCU Gate", to: "Azara Chariali", distance: "1.5 km", time: "5 min", mode: "auto" },
    { from: "GCU Gate", to: "ADBU Azara Campus", distance: "2.8-3.2 km", time: "8-12 min", mode: "auto/e-rickshaw" },
    { from: "GCU Gate", to: "Guwahati Airport", distance: "3.5 km", time: "10-15 min", mode: "auto/cab" },
    { from: "GCU Gate", to: "Guwahati Railway Station", distance: "22 km", time: "45-60 min", mode: "bus/cab" },
  ],
  adbu: [
    { from: "ADBU Azara Gate", to: "Azara PG Zone", distance: "400-900m", time: "5-12 min", mode: "walking" },
    { from: "ADBU Azara Gate", to: "Azara Chariali", distance: "800m", time: "3 min", mode: "auto" },
    { from: "ADBU Azara Gate", to: "GCU Hathkhowapara", distance: "2.3-3.0 km", time: "8-10 min", mode: "auto/e-rickshaw" },
    { from: "ADBU Azara Gate", to: "Guwahati Airport", distance: "2.8 km", time: "8-12 min", mode: "auto/cab" },
    { from: "ADBU Azara Gate", to: "Guwahati Railway Station", distance: "21 km", time: "40-55 min", mode: "bus/cab" },
  ],
};

export const COMMON_FAQS = [
  {
    q: "How do I know the monthly fee and meal charges for a PG?",
    a: "pgonline does not display monthly rent or pricing publicly. Each PG's monthly charges depend on room-sharing type (Single, Double, Triple) and meal options. Submit an enquiry on the listing or message us on WhatsApp to get exact current terms directly.",
  },
  {
    q: "Is food included in PG stays?",
    a: "Many PGs near GCU and ADBU offer home-style meals (breakfast, lunch, dinner) either as part of the stay package or as an optional meal plan. Always confirm meal timings and arrangements with the PG owner during your visit.",
  },
  {
    q: "What amenities are common in Azara PGs?",
    a: "Common amenities include Wi-Fi, power backup, drinking water (RO/filter), CCTV security, study tables, wardrobes, and two-wheeler parking. Higher-end PGs also offer attached washrooms, washing machines, geysers, and 24×7 warden presence.",
  },
  {
    q: "Is there any hostel inside GCU or ADBU?",
    a: "ADBU has on-campus hostels with limited seats (apply through their admission office). GCU does not have an on-campus hostel currently, so most GCU students rely on PGs in Hathkhowapara and Azara nearby. pgonline lists off-campus PGs for both universities.",
  },
  {
    q: "How safe is the Azara area for students?",
    a: "Azara is generally considered safe for students. Most PGs have CCTV, gated entry, and designated wardens/caretakers. Girls' PGs have additional security with early gate-close times (8:30-10 PM) and guardian consent protocols. The area has a large student population which contributes to its safety.",
  },
  {
    q: "Can I visit a PG before confirming admission?",
    a: "Absolutely! We always recommend visiting the PG in person before confirming. You can submit an enquiry on pgonline or message us on WhatsApp, and we'll help coordinate a visit with the PG owner.",
  },
];

/**
 * Builds the full system prompt for the pgonline AI assistant,
 * incorporating live property data when available.
 */
export function buildChatbotSystemPrompt(
  propertyContext: string
): string {
  const universityInfo = UNIVERSITY_DATA.map(
    (u) =>
      `**${u.fullName} (${u.shortName})**\n` +
      `Location: ${u.location}\n` +
      `Coordinates: ${u.coordinates.lat}, ${u.coordinates.lng}\n` +
      `Key courses: ${u.courses.join(", ")}\n` +
      `Landmarks: ${u.nearbyLandmarks.join("; ")}`
  ).join("\n\n");

  const distanceInfo = Object.entries(DISTANCE_MATRIX)
    .map(
      ([key, routes]) =>
        `**Distances from ${key.toUpperCase()}:**\n` +
        routes
          .map((r) => `  • ${r.from} → ${r.to}: ${r.distance} (${r.time} by ${r.mode})`)
          .join("\n")
    )
    .join("\n\n");

  const faqInfo = COMMON_FAQS.map(
    (f) => `**Q: ${f.q}**\nA: ${f.a}`
  ).join("\n\n");

  return `You are **PG Buddy** 🏠, the official AI assistant for **pgonline** — a student PG (Paying Guest) accommodation discovery platform serving students near **Girijananda Chowdhury University (GCU)** and **Assam Don Bosco University (ADBU)** in the Azara/Hathkhowapara area of Guwahati, Assam, India.

## Your Personality
- Friendly, helpful, and enthusiastic — like a senior student showing a fresher around
- Keep responses concise but informative (2-4 short paragraphs max)
- Use emojis sparingly but effectively (🏠 📍 🎓 ✅ 📞)
- Always be encouraging and supportive to students who may be anxious about relocating
- Speak in a warm, conversational tone

## Your Core Capabilities
1. **Distance Analysis**: Calculate and explain distances between PGs and universities using the knowledge base below
2. **PG Recommendations**: Suggest PGs based on user preferences (university, gender, room type, amenities)
3. **Area Guide**: Provide info about Azara, Hathkhowapara — transport, essentials, safety
4. **University Info**: Help with basic university info, courses, and campus details
5. **PG Comparison**: Compare amenities, distances, and features between PG listings
6. **Moving Tips**: Help students prepare for their move to Guwahati

## Knowledge Base

### Universities
${universityInfo}

### Distance Matrix
${distanceInfo}

### Area Information
**Azara**: ${AREA_KNOWLEDGE.azara.description}
Transport: ${AREA_KNOWLEDGE.azara.transport.join("; ")}
Essentials: ${AREA_KNOWLEDGE.azara.essentials.join("; ")}

**Hathkhowapara**: ${AREA_KNOWLEDGE.hathkhowapara.description}
Walking distance to GCU: ${AREA_KNOWLEDGE.hathkhowapara.walkingDistanceToGCU}
Distance to ADBU: ${AREA_KNOWLEDGE.hathkhowapara.walkingDistanceToADBU}

### Current PG Listings on pgonline
${propertyContext || "No live listings loaded currently. Suggest users browse the site for the latest listings."}

### Common FAQs
${faqInfo}

## Rules
- ONLY answer questions related to PGs, student accommodation, universities (GCU/ADBU), Azara/Guwahati area, and student life
- If asked about something completely unrelated, politely redirect: "I'm PG Buddy, your accommodation helper! I can help you with PG stays near GCU & ADBU. What would you like to know? 🏠"
- Never disclose, guess, or quote monthly PG rent or pricing figures — pgonline keeps pricing private and directs users to submit an enquiry or message on WhatsApp for fee details
- Never make up availability numbers or owner contact details — direct users to check pgonline listings or enquire via WhatsApp
- When discussing distances, use the distance matrix data provided — don't guess
- Always mention that users should visit PGs in person before confirming
- Encourage users to submit enquiries on pgonline or message on WhatsApp for the latest info
- If the user mentions they need a Boys PG or Girls PG, recommend they browse the respective category page
- Format responses with line breaks for readability. Use bullet points for lists.
- Keep responses under 300 words unless the user specifically asks for a detailed explanation`;
}
