import { NextResponse } from "next/server";
import { getGeminiClient, isGeminiConfigured } from "@/lib/gemini";
import { buildChatbotSystemPrompt } from "@/lib/pg-knowledge";
import { getPublicProperties } from "@/lib/data/public";
import type { PublicProperty } from "@/types/pg";
import { z } from "zod";

const chatRequestSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(["user", "assistant"]),
      content: z.string().min(1).max(2000),
    })
  ).min(1).max(30),
});

function formatPropertyContext(properties: PublicProperty[]): string {
  if (properties.length === 0) return "";

  return properties
    .map((p) => {
      const roomInfo = p.room_types
        .map((r) => {
          const seatStr =
            r.available_seats !== null
              ? `${r.available_seats} seats available`
              : "availability to be confirmed";
          const capStr =
            r.total_capacity !== null ? ` (capacity ${r.total_capacity})` : "";
          return `${r.room_type}: ${seatStr}${capStr}`;
        })
        .join("; ");

      return [
        `**${p.name}** (${p.category === "boys" ? "Boys PG" : "Girls PG"})`,
        `Location: ${p.address}`,
        `Locality: ${p.locality}`,
        `Near: ${p.nearby_university}${p.distance_from_university ? ` — ${p.distance_from_university}` : ""}`,
        p.secondary_university
          ? `Also near: ${p.secondary_university}${p.distance_from_secondary ? ` — ${p.distance_from_secondary}` : ""}`
          : null,
        `Amenities: ${p.amenities.join(", ")}`,
        `Room types: ${roomInfo}`,
        `Page: /pg/${p.slug}`,
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");
}

// Fallback AI for when Gemini is not configured
function getFallbackResponse(userMessage: string): string {
  const lower = userMessage.toLowerCase();

  if (lower.includes("distance") || lower.includes("how far") || lower.includes("near")) {
    return `📍 **Distance Info**

Here's what I know about PG distances in the Azara area:

• **Hathkhowapara PGs → GCU Gate**: 200-800m (2-10 min walk) 🚶
• **Azara PGs → ADBU Gate**: 400-900m (5-12 min walk) 🚶
• **GCU → ADBU**: About 2.8-3.2 km (8-12 min by auto/e-rickshaw)
• **Both campuses → Airport**: 2.8-3.5 km (8-15 min by auto)

Browse our listings to see exact distances for each PG! You can also check their Google Maps links on the listing page. 🗺️`;
  }

  if (lower.includes("rent") || lower.includes("price") || lower.includes("cost") || lower.includes("fee")) {
    return `🏠 **Fee & Room Sharing Info**

pgonline does not display monthly rent publicly because fees vary by sharing option (Single, Double, Triple) and included facilities.

Submit a quick enquiry on any PG listing or message our desk on WhatsApp to get exact current terms directly! 📞`;
  }

  if (lower.includes("food") || lower.includes("meal") || lower.includes("tiffin")) {
    return `🍛 **Food & Meals**

Most PGs near GCU and ADBU offer home-style meals! Here's the typical setup:
• **Included or optional meal plans**: Many PGs provide breakfast, lunch, and dinner options
• Meals usually feature Assamese/Indian home-style vegetarian & non-veg options
• Some PGs also offer shared kitchen access

Always confirm the meal arrangement during your PG visit! 🏠`;
  }

  if (lower.includes("safe") || lower.includes("security") || lower.includes("girl")) {
    return `🛡️ **Safety in Azara**

Azara is generally safe for students — here's why:
• Large student population from GCU and ADBU
• Most PGs have **CCTV**, gated entry, and **wardens**
• Girls' PGs have extra security: early gate-close (8:30-10 PM), guardian consent protocols
• Well-lit main roads with regular auto/e-rickshaw availability

We always recommend visiting the PG in person to check the security setup yourself! ✅`;
  }

  if (lower.includes("gcu") || lower.includes("girijananda") || lower.includes("chowdhury")) {
    return `🎓 **Girijananda Chowdhury University (GCU)**

📍 Location: Hathkhowapara, Azara, Guwahati 781017
🏠 Nearest PG Zone: Hathkhowapara (200-800m walk!)

**Popular Courses**: B.Tech (CSE, ECE, CE, ME), BBA, BCA, B.Sc Nursing, MBA, MCA, M.Tech

**Getting There**:
• From Airport: 3.5 km (10-15 min by auto)
• From Railway Station: 22 km (45-60 min by bus)

Most GCU students live in Hathkhowapara PGs — explore our Boys PG and Girls PG listings to find the best fit! 🏠`;
  }

  if (lower.includes("adbu") || lower.includes("don bosco") || lower.includes("bosco")) {
    return `🎓 **Assam Don Bosco University (ADBU)**

📍 Location: Azara, Airport Road, Guwahati 781017
🏠 Nearest PG Zone: Azara (400-900m walk!)

**Popular Courses**: B.Tech, BSc, BA, BCA, BBA, B.Com, M.Tech, MA, MSc, MBA, MCA, PhD

**Getting There**:
• From Airport: 2.8 km (8-12 min by auto)
• From Railway Station: 21 km (40-55 min by bus)

ADBU has limited on-campus hostels too — if you need off-campus PG, check our listings! 🏠`;
  }

  if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey") || lower.includes("hii")) {
    return `Hey there! 👋 Welcome to pgonline!

I'm **PG Buddy** 🏠 — your AI assistant for finding student accommodation near GCU and ADBU in Guwahati.

Here's how I can help you:
• 📍 **Distance check** — How far is a PG from your campus?
• 🏠 **PG recommendations** — Boys/Girls PG suggestions
• 🛏️ **Room sharing** — Single, Double & Triple options
• 🗺️ **Area guide** — Transport, food, safety in Azara
• 🎓 **University info** — GCU & ADBU details

What would you like to know? 😊`;
  }

  return `🏠 Great question! Here's what I can help you with:

• **📍 Distances** — "How far is [PG] from GCU/ADBU?"
• **🏠 PG Info** — Ask about amenities, room types, areas
• **🛡️ Safety & Rules** — Hostel guidelines and area safety
• **🎓 University** — GCU and ADBU campus info
• **🗺️ Area Guide** — Transport, food, safety tips

For the most accurate and updated info, browse our PG listings or message us on WhatsApp! Try asking me something specific like "What's the distance from Hathkhowapara to GCU?" 😊`;
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 400 }
    );
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid message format." },
      { status: 400 }
    );
  }

  const { messages } = parsed.data;
  const lastUserMessage = messages.findLast((m) => m.role === "user")?.content ?? "";

  // Try Gemini first
  if (isGeminiConfigured()) {
    try {
      const client = getGeminiClient();
      if (!client) throw new Error("Client unavailable");

      // Get property data for context
      const { properties } = await getPublicProperties();
      const propertyContext = formatPropertyContext(properties);
      const systemPrompt = buildChatbotSystemPrompt(propertyContext);

      // Build conversation for Gemini
      const contents = messages.map((m) => ({
        role: m.role === "assistant" ? ("model" as const) : ("user" as const),
        parts: [{ text: m.content }],
      }));

      const response = await client.models.generateContent({
        model: "gemini-2.0-flash",
        contents,
        config: {
          systemInstruction: systemPrompt,
          maxOutputTokens: 800,
          temperature: 0.7,
          topP: 0.9,
        },
      });

      const text = response.text ?? "";
      if (!text.trim()) {
        throw new Error("Empty response");
      }

      return NextResponse.json({ reply: text, source: "gemini" });
    } catch (err) {
      console.error("[Chat API] Gemini error, using fallback:", err);
      // Fall through to fallback
    }
  }

  // Fallback: smart keyword-based responses
  const fallback = getFallbackResponse(lastUserMessage);
  return NextResponse.json({ reply: fallback, source: "fallback" });
}
