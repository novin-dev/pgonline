"use client";

import { AlertCircle, CheckCircle2, Loader2, MessageCircle, Send } from "lucide-react";
import { useState } from "react";
import { buildWhatsAppEnquiryUrl } from "@/lib/slug";
import type { ContactTopic } from "@/types/pg";

interface ContactFormProps {
  whatsappNumber: string;
  initialTopic?: ContactTopic;
}

export function ContactForm({
  whatsappNumber,
  initialTopic = "general",
}: ContactFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<ContactTopic>(initialTopic);
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);

  const whatsappHref = buildWhatsAppEnquiryUrl({ whatsappNumber });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg("Please enter your name.");
      return;
    }
    if (phone.replace(/\D/g, "").length < 10) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (message.trim().length < 5) {
      setErrorMsg("Please write a short message.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          topic,
          message: message.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setErrorMsg(data?.error || "Could not send message right now.");
        return;
      }
      setReferenceCode(data.reference_code);
    } catch {
      setErrorMsg("Network error while sending message.");
    } finally {
      setSubmitting(false);
    }
  }

  if (referenceCode) {
    return (
      <div className="rounded-xl border border-[#A7E5CE] bg-[#E9F8F2] p-6 space-y-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="h-6 w-6 shrink-0 text-[#29B887] mt-0.5" />
          <div>
            <h3 className="font-heading text-lg font-bold text-[#126E4F]">
              Message Received
            </h3>
            <p className="mt-1 text-sm text-[#172B4D]">
              Thank you for contacting pgonline. Reference ID:{" "}
              <strong className="font-mono">{referenceCode}</strong>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setReferenceCode(null);
            setName("");
            setPhone("");
            setEmail("");
            setMessage("");
          }}
          className="inline-flex items-center rounded-lg border border-[#CBD5E1] bg-white px-4 py-2 text-xs font-bold text-[#172B4D] hover:bg-[#F4F7FB]"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-xs font-semibold text-[#172B4D] mb-1"
          >
            Your Name <span className="text-[#DC4C3E]">*</span>
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
          />
        </div>

        <div>
          <label
            htmlFor="contact-phone"
            className="block text-xs font-semibold text-[#172B4D] mb-1"
          >
            Phone / WhatsApp Number <span className="text-[#DC4C3E]">*</span>
          </label>
          <input
            id="contact-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98765 43210"
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-semibold text-[#172B4D] mb-1"
          >
            Email <span className="text-[#5C6F8C] font-normal">(Optional)</span>
          </label>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
          />
        </div>

        <div>
          <label
            htmlFor="contact-topic"
            className="block text-xs font-semibold text-[#172B4D] mb-1"
          >
            How can we help?
          </label>
          <select
            id="contact-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value as ContactTopic)}
            className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
          >
            <option value="student_help">Student Accommodation Help</option>
            <option value="owner_listing">PG Owner — List My Property</option>
            <option value="general">General Question / Feedback</option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block text-xs font-semibold text-[#172B4D] mb-1"
        >
          Message <span className="text-[#DC4C3E]">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what you're looking for (campus, Boys PG / Girls PG, or property onboarding details)..."
          className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#FFB547] px-5 py-2.5 text-sm font-bold text-[#172B4D] hover:bg-[#F5A32B] disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Send Message
            </>
          )}
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#29B887] bg-[#E9F8F2] px-5 py-2.5 text-sm font-bold text-[#126E4F] hover:bg-[#D7F3E8]"
        >
          <MessageCircle className="h-4 w-4 text-[#29B887]" />
          Chat on WhatsApp
        </a>
      </div>
    </form>
  );
}
