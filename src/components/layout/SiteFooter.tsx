import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { buildWhatsAppEnquiryUrl } from "@/lib/slug";
import type { SiteSettings } from "@/types/pg";

interface SiteFooterProps {
  settings: SiteSettings;
}

export function SiteFooter({ settings }: SiteFooterProps) {
  const whatsappHref = buildWhatsAppEnquiryUrl({
    whatsappNumber: settings.whatsapp_number,
  });

  return (
    <footer className="mt-auto bg-[#172B4D] text-white border-t border-[#0F1D36]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <BrandLogo inverted />
            <p className="text-sm font-medium text-[#FFB547]">
              {settings.tagline}
            </p>
            <p className="text-sm leading-relaxed text-slate-300">
              Helping college and university students discover Boys PG and Girls
              PG accommodation around GCU Guwahati and Assam Don Bosco
              University (ADBU), Azara.
            </p>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-slate-200">
              Explore Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/boys-pg" className="hover:text-[#FFB547] transition-colors">
                  Boys PG in Azara &amp; Guwahati
                </Link>
              </li>
              <li>
                <Link href="/girls-pg" className="hover:text-[#FFB547] transition-colors">
                  Girls PG in Azara &amp; Guwahati
                </Link>
              </li>
              <li>
                <Link
                  href="/pg-near-gcu-guwahati"
                  className="hover:text-[#FFB547] transition-colors"
                >
                  PG near GCU Guwahati
                </Link>
              </li>
              <li>
                <Link
                  href="/pg-near-adbu-azara"
                  className="hover:text-[#FFB547] transition-colors"
                >
                  PG near ADBU Azara
                </Link>
              </li>
              <li>
                <Link
                  href="/pg-in-hathkhowapara-guwahati"
                  className="hover:text-[#FFB547] transition-colors"
                >
                  PG in Hathkhowapara
                </Link>
              </li>
              <li>
                <Link
                  href="/hostels-near-gcu-and-adbu"
                  className="hover:text-[#FFB547] transition-colors"
                >
                  Hostels near GCU &amp; ADBU
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-slate-200">
              Platform &amp; Policies
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/about" className="hover:text-[#FFB547] transition-colors">
                  About pgonline
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#FFB547] transition-colors">
                  Contact &amp; Owner Onboarding
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#FFB547] transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#FFB547] transition-colors">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-slate-200">
              Student Support Desk
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#FFB547] mt-0.5" />
                <span>{settings.business_address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#FFB547]" />
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="hover:text-white transition-colors"
                >
                  {settings.contact_email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#FFB547]" />
                <span>{settings.support_phone}</span>
              </li>
              <li className="pt-1">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#29B887] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#239f74] transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Enquiry
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.business_legal_name}. All
            rights reserved.
          </p>
          <p>
            Enquiries do not constitute confirmed bookings. Availability is
            updated directly by the pgonline desk.
          </p>
        </div>
      </div>
    </footer>
  );
}
