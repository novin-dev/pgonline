"use client";

import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Send,
} from "lucide-react";
import { useState } from "react";
import { STANDARD_ROOM_TYPES, UNIVERSITIES } from "@/lib/constants";
import { buildWhatsAppEnquiryUrl } from "@/lib/slug";
import type { PropertyCategory, PublicRoomType } from "@/types/pg";

interface EnquiryFormProps {
  propertyId?: string | null;
  propertyName?: string;
  propertyCategory?: PropertyCategory;
  roomTypes?: PublicRoomType[];
  whatsappNumber: string;
  availableProperties?: Array<{
    id: string;
    name: string;
    category: PropertyCategory;
  }>;
  compact?: boolean;
}

interface SuccessPayload {
  enquiry_code: string;
  message: string;
}

export function EnquiryForm({
  propertyId = null,
  propertyName,
  propertyCategory,
  roomTypes = [],
  whatsappNumber,
  availableProperties = [],
  compact = false,
}: EnquiryFormProps) {
  const roomOptions =
    roomTypes.length > 0
      ? roomTypes.map((r) => r.room_type)
      : [...STANDARD_ROOM_TYPES, "Any Sharing"];

  const [studentName, setStudentName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [university, setUniversity] = useState<string>(UNIVERSITIES[0].name);
  const [customUniversity, setCustomUniversity] = useState("");
  const [preferredRoomType, setPreferredRoomType] = useState(
    roomOptions[0] || "Any Sharing"
  );
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(
    propertyId || ""
  );
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unconfiguredError, setUnconfiguredError] = useState(false);
  const [success, setSuccess] = useState<SuccessPayload | null>(null);

  const resolvedPropertyName = propertyName
    ? propertyName
    : availableProperties.find((p) => p.id === selectedPropertyId)?.name ||
      "General / Help Me Choose";

  const resolvedCategory = propertyCategory
    ? propertyCategory
    : availableProperties.find((p) => p.id === selectedPropertyId)?.category;

  const resolvedUniversity =
    university === "Other" ? customUniversity.trim() : university;

  const whatsappHref = buildWhatsAppEnquiryUrl({
    whatsappNumber,
    propertyName:
      resolvedPropertyName !== "General / Help Me Choose"
        ? resolvedPropertyName
        : undefined,
    category: resolvedCategory,
    roomType: preferredRoomType,
    enquiryCode: success?.enquiry_code,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setUnconfiguredError(false);

    if (studentName.trim().length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }

    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!resolvedUniversity || resolvedUniversity.length < 2) {
      setErrorMsg("Please select or enter your university name.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_name: studentName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          university: resolvedUniversity,
          preferred_room_type: preferredRoomType,
          property_id: selectedPropertyId || null,
          property_name_snapshot: resolvedPropertyName,
          message: message.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        if (data?.code === "SUPABASE_NOT_CONFIGURED") {
          setUnconfiguredError(true);
        }
        setErrorMsg(
          data?.error || "Unable to submit enquiry right now. Please try again."
        );
        return;
      }

      setSuccess({
        enquiry_code: data.enquiry_code,
        message: data.message,
      });
    } catch {
      setErrorMsg("Network error while sending enquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="rounded-xl border border-[#A7E5CE] bg-[#E9F8F2] p-5 text-[#172B4D] space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 shrink-0 text-[#29B887] mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-heading text-base font-bold text-[#126E4F]">
              Enquiry Submitted Successfully
            </h3>
            <p className="text-sm text-[#172B4D]">{success.message}</p>
          </div>
        </div>

        <div className="rounded-lg bg-white border border-[#A7E5CE] px-4 py-3 flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C6F8C]">
              Your Enquiry ID
            </p>
            <p className="font-mono text-lg font-bold text-[#172B4D]">
              {success.enquiry_code}
            </p>
          </div>
          <span className="inline-flex items-center rounded-full bg-[#FFF4E0] px-2.5 py-1 text-xs font-semibold text-[#8F5100]">
            Enquiry Pending Review
          </span>
        </div>

        <p className="text-xs text-[#4A5D7A]">
          Note: This is an enquiry request, not a confirmed room booking. Seat
          confirmation takes place after visit and admission verification.
        </p>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#29B887] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#239f74] transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            Share ID on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setSuccess(null);
              setStudentName("");
              setPhone("");
              setEmail("");
              setMessage("");
            }}
            className="inline-flex items-center justify-center rounded-lg border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-semibold text-[#172B4D] hover:bg-[#F4F7FB]"
          >
            Send Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        {errorMsg && (
          <div
            role="alert"
            className="rounded-lg border border-[#F6B8B3] bg-[#FDECEC] p-3 text-xs text-[#9E2A1F] flex items-start gap-2"
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">{errorMsg}</p>
              {unconfiguredError && (
                <p>
                  You can still message the team directly using the WhatsApp
                  button below.
                </p>
              )}
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="enquiry-student-name"
            className="block text-xs font-semibold text-[#172B4D] mb-1"
          >
            Student Full Name <span className="text-[#DC4C3E]">*</span>
          </label>
          <input
            id="enquiry-student-name"
            type="text"
            required
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="e.g. Rohan Kalita"
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] placeholder:text-[#94A3B8] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
          />
        </div>

        <div className={compact ? "grid grid-cols-1 gap-3.5" : "grid grid-cols-1 sm:grid-cols-2 gap-3.5"}>
          <div>
            <label
              htmlFor="enquiry-phone"
              className="block text-xs font-semibold text-[#172B4D] mb-1"
            >
              Mobile / WhatsApp Number <span className="text-[#DC4C3E]">*</span>
            </label>
            <input
              id="enquiry-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] placeholder:text-[#94A3B8] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
            />
          </div>

          <div>
            <label
              htmlFor="enquiry-email"
              className="block text-xs font-semibold text-[#172B4D] mb-1"
            >
              Email <span className="text-[#5C6F8C] font-normal">(Optional)</span>
            </label>
            <input
              id="enquiry-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@email.com"
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] placeholder:text-[#94A3B8] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="enquiry-university"
            className="block text-xs font-semibold text-[#172B4D] mb-1"
          >
            University / College <span className="text-[#DC4C3E]">*</span>
          </label>
          <select
            id="enquiry-university"
            value={university}
            onChange={(e) => setUniversity(e.target.value)}
            className="w-full min-w-0 max-w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
          >
            {UNIVERSITIES.map((u) => (
              <option key={u.id} value={u.name}>
                {u.name}
              </option>
            ))}
            <option value="Other">Other University / College in Guwahati</option>
          </select>
        </div>

        {university === "Other" && (
          <div>
            <label
              htmlFor="enquiry-custom-university"
              className="block text-xs font-semibold text-[#172B4D] mb-1"
            >
              Specify University / Institute <span className="text-[#DC4C3E]">*</span>
            </label>
            <input
              id="enquiry-custom-university"
              type="text"
              required
              value={customUniversity}
              onChange={(e) => setCustomUniversity(e.target.value)}
              placeholder="Enter institution name"
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] placeholder:text-[#94A3B8] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
            />
          </div>
        )}

        <div className={compact ? "grid grid-cols-1 gap-3.5" : "grid grid-cols-1 sm:grid-cols-2 gap-3.5"}>
          <div>
            <label
              htmlFor="enquiry-room-type"
              className="block text-xs font-semibold text-[#172B4D] mb-1"
            >
              Preferred Room Type
            </label>
            <select
              id="enquiry-room-type"
              value={preferredRoomType}
              onChange={(e) => setPreferredRoomType(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
            >
              {roomOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
              {!roomOptions.includes("Any Sharing") && (
                <option value="Any Sharing">Any Sharing / Flexible</option>
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="enquiry-property"
              className="block text-xs font-semibold text-[#172B4D] mb-1"
            >
              Preferred Property
            </label>
            {propertyName ? (
              <input
                id="enquiry-property"
                type="text"
                readOnly
                value={propertyName}
                className="w-full rounded-lg border border-[#DCE4EE] bg-[#F4F7FB] px-3 py-2 text-sm font-medium text-[#172B4D]"
              />
            ) : (
              <select
                id="enquiry-property"
                value={selectedPropertyId}
                onChange={(e) => setSelectedPropertyId(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
              >
                <option value="">General / Help me choose</option>
                {availableProperties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.category === "boys" ? "Boys PG" : "Girls PG"})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="enquiry-message"
            className="block text-xs font-semibold text-[#172B4D] mb-1"
          >
            Additional Message{" "}
            <span className="text-[#5C6F8C] font-normal">(Optional)</span>
          </label>
          <textarea
            id="enquiry-message"
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Preferred move-in month, visit timing, or questions about meals/facilities..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] placeholder:text-[#94A3B8] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FFB547] px-4 py-3 text-sm font-bold text-[#172B4D] transition-colors hover:bg-[#F5A32B] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting Enquiry...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Submit Student Enquiry
            </>
          )}
        </button>

        <p className="text-[11px] leading-relaxed text-[#5C6F8C]">
          No account required. Submitting this form creates an enquiry request
          and is not a confirmed booking.
        </p>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-[#DCE4EE]" />
        <span className="mx-3 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-[#5C6F8C]">
          Or message directly
        </span>
        <div className="flex-grow border-t border-[#DCE4EE]" />
      </div>

      <a
        href={whatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#29B887] bg-[#E9F8F2] px-4 py-2.5 text-sm font-bold text-[#126E4F] transition-colors hover:bg-[#D7F3E8]"
      >
        <MessageCircle className="h-4 w-4 text-[#29B887]" />
        Enquire on WhatsApp
      </a>
    </div>
  );
}
