"use client";

import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  User,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { DEFAULT_SITE_SETTINGS } from "@/lib/constants";
import {
  buildPgLocationBrowsePath,
  buildWhatsAppEnquiryUrl,
} from "@/lib/slug";
import { visitorLeadInputSchema } from "@/lib/validation";

const VISITOR_DISMISSED_KEY = "pgonline_visitor_popup_dismissed";
const VISITOR_SUBMITTED_KEY = "pgonline_visitor_lead_submitted";
const VISITOR_LEAD_KEY = "pgonline_visitor_lead";

const QUICK_PG_LOCATIONS = [
  "GCU Guwahati (Hathkhowapara)",
  "ADBU Azara Campus, Guwahati",
  "Azara & Airport Road, Guwahati",
] as const;

interface SubmissionResult {
  name: string;
  phone: string;
  pgLocation: string;
  enquiryCode?: string;
  previewSaved: boolean;
}

export function VisitorLeadPopup() {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin") ?? false;

  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [pgLocation, setPgLocation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SubmissionResult | null>(null);

  const handleDismiss = useCallback(() => {
    try {
      window.sessionStorage.setItem(VISITOR_DISMISSED_KEY, "1");
    } catch {
      // Ignore storage access restrictions
    }
    setIsOpen(false);
  }, []);

  useEffect(() => {
    if (isAdminRoute) return;

    try {
      const alreadySubmitted =
        window.localStorage.getItem(VISITOR_SUBMITTED_KEY) === "1";
      const dismissedThisSession =
        window.sessionStorage.getItem(VISITOR_DISMISSED_KEY) === "1";

      if (alreadySubmitted || dismissedThisSession) {
        return;
      }
    } catch {
      // Proceed to display popup if storage is inaccessible
    }

    const timer = window.setTimeout(() => {
      setIsOpen(true);
    }, 500);

    return () => window.clearTimeout(timer);
  }, [isAdminRoute]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        handleDismiss();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleDismiss]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = visitorLeadInputSchema.safeParse({
      name,
      phone,
      pgLocation,
    });

    if (!parsed.success) {
      setErrorMsg(
        parsed.error.issues[0]?.message || "Please fill in all required fields."
      );
      return;
    }

    const clean = parsed.data;
    setSubmitting(true);

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_name: clean.name,
          phone: clean.phone,
          email: "",
          university: clean.pgLocation,
          preferred_room_type: "Any Sharing",
          property_id: null,
          property_name_snapshot: "General / Help Me Choose",
          message: `Visitor welcome popup — Preferred PG location: ${clean.pgLocation}`,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data?.code === "SUPABASE_NOT_CONFIGURED") {
          persistLeadLocally(clean);
          setResult({
            name: clean.name,
            phone: clean.phone,
            pgLocation: clean.pgLocation,
            previewSaved: true,
          });
          return;
        }

        setErrorMsg(
          data?.error || "Unable to submit your details right now. Please try again."
        );
        return;
      }

      persistLeadLocally(clean);
      setResult({
        name: clean.name,
        phone: clean.phone,
        pgLocation: clean.pgLocation,
        enquiryCode: data?.enquiry_code,
        previewSaved: false,
      });
    } catch {
      setErrorMsg("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (isAdminRoute || !isOpen) {
    return null;
  }

  const whatsappHref = result
    ? buildWhatsAppEnquiryUrl({
        whatsappNumber: DEFAULT_SITE_SETTINGS.whatsapp_number,
        studentName: result.name,
        phone: result.phone,
        pgLocation: result.pgLocation,
        enquiryCode: result.enquiryCode,
      })
    : "#";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1D36]/65 backdrop-blur-xs p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="visitor-popup-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleDismiss();
        }
      }}
    >
      <div className="relative w-full max-w-md rounded-2xl border border-[#DCE4EE] bg-white shadow-2xl overflow-hidden my-auto">
        <div className="bg-[#172B4D] px-5 py-5 sm:px-6 text-white flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#FFB547]">
              <Sparkles className="h-3 w-3" />
              Quick PG Match
            </span>
            <h2
              id="visitor-popup-title"
              className="font-heading text-xl font-extrabold leading-snug text-white"
            >
              Find Your Ideal PG Near Campus
            </h2>
            <p className="text-xs leading-relaxed text-slate-300">
              Share your name, number, and preferred PG location to get quick
              assistance and seat updates.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Close welcome popup"
            className="shrink-0 rounded-lg border border-white/15 bg-white/10 p-1.5 text-slate-200 transition-colors hover:bg-white/20 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {result ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#A7E5CE] bg-[#E9F8F2] p-4 space-y-2">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#29B887] mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="font-heading text-sm font-bold text-[#126E4F]">
                      {result.previewSaved
                        ? "Preferences Saved (Preview Mode)"
                        : "Details Submitted Successfully"}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#172B4D]">
                      Thanks, <strong>{result.name}</strong>! We noted your
                      interest around <strong>{result.pgLocation}</strong>.
                    </p>
                    {result.enquiryCode ? (
                      <p className="text-xs text-[#126E4F]">
                        Enquiry ID:{" "}
                        <strong className="font-mono">{result.enquiryCode}</strong>
                      </p>
                    ) : (
                      <p className="text-[11px] text-[#4A5D7A]">
                        Live database storage is not connected in preview mode
                        yet — you can explore matching PGs below or message us on
                        WhatsApp directly.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href={buildPgLocationBrowsePath("boys", result.pgLocation)}
                  onClick={handleDismiss}
                  className="inline-flex items-center justify-center rounded-lg bg-[#FFB547] px-3 py-2.5 text-xs font-bold text-[#172B4D] hover:bg-[#F5A32B] transition-colors text-center"
                >
                  Explore Boys PG
                </Link>
                <Link
                  href={buildPgLocationBrowsePath("girls", result.pgLocation)}
                  onClick={handleDismiss}
                  className="inline-flex items-center justify-center rounded-lg border border-[#172B4D] bg-white px-3 py-2.5 text-xs font-bold text-[#172B4D] hover:bg-[#F4F7FB] transition-colors text-center"
                >
                  Explore Girls PG
                </Link>
              </div>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#29B887] bg-[#E9F8F2] px-4 py-2.5 text-xs font-bold text-[#126E4F] hover:bg-[#D7F3E8] transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-[#29B887]" />
                Continue on WhatsApp
              </a>

              <button
                type="button"
                onClick={handleDismiss}
                className="w-full text-center text-xs font-semibold text-[#5C6F8C] hover:text-[#172B4D]"
              >
                Close and continue browsing
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#F6B8B3] bg-[#FDECEC] p-3 text-xs text-[#9E2A1F] flex items-start gap-2"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="visitor-popup-name"
                  className="block text-xs font-semibold text-[#172B4D] mb-1"
                >
                  Your Name <span className="text-[#DC4C3E]">*</span>
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                  <input
                    id="visitor-popup-name"
                    type="text"
                    required
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Rohan Kalita"
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 py-2.5 text-sm text-[#172B4D] placeholder:text-[#94A3B8] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="visitor-popup-phone"
                  className="block text-xs font-semibold text-[#172B4D] mb-1"
                >
                  Phone / WhatsApp Number{" "}
                  <span className="text-[#DC4C3E]">*</span>
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                  <input
                    id="visitor-popup-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 py-2.5 text-sm text-[#172B4D] placeholder:text-[#94A3B8] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="visitor-popup-location"
                  className="block text-xs font-semibold text-[#172B4D] mb-1.5"
                >
                  Preferred PG Location{" "}
                  <span className="text-[#DC4C3E]">*</span>
                </label>

                <div className="flex flex-wrap gap-1.5 mb-2">
                  {QUICK_PG_LOCATIONS.map((preset) => {
                    const selected = pgLocation === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setPgLocation(preset)}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                          selected
                            ? "border-[#172B4D] bg-[#172B4D] text-white"
                            : "border-[#DCE4EE] bg-[#F4F7FB] text-[#4A5D7A] hover:border-[#172B4D] hover:text-[#172B4D]"
                        }`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>

                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#29B887]" />
                  <input
                    id="visitor-popup-location"
                    type="text"
                    required
                    value={pgLocation}
                    onChange={(e) => setPgLocation(e.target.value)}
                    placeholder="Select above or type PG area / college"
                    className="w-full rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 py-2.5 text-sm text-[#172B4D] placeholder:text-[#94A3B8] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
                  />
                </div>
              </div>

              <div className="pt-1 space-y-2.5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FFB547] px-4 py-2.5 text-sm font-bold text-[#172B4D] transition-colors hover:bg-[#F5A32B] disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Submit & Find PGs"
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDismiss}
                  className="w-full rounded-lg py-1.5 text-xs font-semibold text-[#5C6F8C] hover:text-[#172B4D] transition-colors"
                >
                  Skip for now, just browsing
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function persistLeadLocally(lead: {
  name: string;
  phone: string;
  pgLocation: string;
}) {
  try {
    window.localStorage.setItem(VISITOR_SUBMITTED_KEY, "1");
    window.localStorage.setItem(
      VISITOR_LEAD_KEY,
      JSON.stringify({ ...lead, submittedAt: new Date().toISOString() })
    );
  } catch {
    // Ignore storage access restrictions
  }
}
