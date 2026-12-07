"use client";

import { X } from "lucide-react";
import { useEffect } from "react";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import type { PublicProperty } from "@/types/pg";

interface EnquiryModalProps {
  property: PublicProperty | null;
  whatsappNumber: string;
  onClose: () => void;
}

export function EnquiryModal({
  property,
  whatsappNumber,
  onClose,
}: EnquiryModalProps) {
  useEffect(() => {
    if (!property) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [property, onClose]);

  if (!property) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1D36]/60 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-enquiry-title"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-white border border-[#DCE4EE] shadow-2xl p-5 sm:p-6 my-auto">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#DCE4EE]">
          <div>
            <span className="inline-flex items-center rounded-md bg-[#F4F7FB] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#172B4D]">
              {property.category === "boys" ? "Boys PG" : "Girls PG"}
            </span>
            <h2
              id="quick-enquiry-title"
              className="mt-1.5 font-heading text-lg font-bold text-[#172B4D]"
            >
              Enquire for {property.name}
            </h2>
            <p className="text-xs text-[#5C6F8C]">{property.locality}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close enquiry dialog"
            className="rounded-lg border border-[#DCE4EE] p-1.5 text-[#4A5D7A] hover:bg-[#F4F7FB] hover:text-[#172B4D]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4">
          <EnquiryForm
            propertyId={property.is_sample_demo ? null : property.id}
            propertyName={property.name}
            propertyCategory={property.category}
            roomTypes={property.room_types}
            whatsappNumber={whatsappNumber}
            compact
          />
        </div>
      </div>
    </div>
  );
}
