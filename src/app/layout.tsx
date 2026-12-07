import "@fontsource-variable/inter";
import "@fontsource-variable/plus-jakarta-sans";
import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { AIChatbot } from "@/components/layout/AIChatbot";
import { VisitorLeadPopup } from "@/components/layout/VisitorLeadPopup";
import { DEFAULT_SITE_SETTINGS } from "@/lib/constants";
import { buildOrganizationAndLocalBusinessSchema } from "@/lib/seo-schema";
import { getSiteBaseUrl } from "@/lib/slug";
import "./globals.css";

const siteUrl = getSiteBaseUrl();
const googleVerification =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || undefined;
const gaMeasurementId =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim() || undefined;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#172B4D",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "pgonline — Student PG Accommodation Near GCU & ADBU Guwahati",
    template: "%s | pgonline",
  },
  description:
    "Find your space. Start your journey. Discover Boys PG and Girls PG student accommodation near Girijananda Chowdhury University (GCU) and Assam Don Bosco University (ADBU), Azara, Guwahati.",
  keywords: [
    "pg",
    "pg near me",
    "pg in guwahati",
    "pg in azara",
    "pg in hathkhowapara",
    "pgonline",
    "pgonline.in",
    "pg online guwahati",
    "PG near GCU Guwahati",
    "PG near Girijananda Chowdhury University",
    "PG near Assam Don Bosco University",
    "PG near ADBU Azara",
    "Boys PG in Guwahati",
    "Boys PG in Azara",
    "Boys PG near GCU",
    "Boys PG near ADBU",
    "Girls PG in Guwahati",
    "Girls PG in Azara",
    "Girls PG near GCU",
    "Girls PG near ADBU",
    "Ladies PG in Azara",
    "Student hostel near GCU",
    "Student hostel near ADBU",
    "Paying guest in Guwahati",
    "Paying guest in Azara",
    "Single room PG Guwahati",
    "Double sharing PG Azara",
    "Triple sharing PG Azara",
    "PG with food in Guwahati",
    "PG with Wi-Fi in Azara",
    "PG near Guwahati Airport",
    "Student accommodation Guwahati",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: googleVerification
    ? {
        google: googleVerification,
      }
    : undefined,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "pgonline",
    title: "pgonline — Student Accommodation Near GCU & ADBU Guwahati",
    description:
      "Discover Boys PG and Girls PG stays near GCU Guwahati and ADBU Azara with clear room-sharing availability and direct enquiries.",
    url: siteUrl,
  },
  twitter: {
    card: "summary_large_image",
    title: "pgonline — Find Your Space. Start Your Journey.",
    description:
      "Student PG discovery around GCU Guwahati and Assam Don Bosco University, Azara.",
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = buildOrganizationAndLocalBusinessSchema(
    siteUrl,
    DEFAULT_SITE_SETTINGS
  );

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#F4F7FB] text-[#172B4D]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        {gaMeasurementId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
              strategy="afterInteractive"
            />
            <Script id="pgonline-ga" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaMeasurementId}');`}
            </Script>
          </>
        )}
        {children}
        <VisitorLeadPopup />
        <AIChatbot />
      </body>
    </html>
  );
}
