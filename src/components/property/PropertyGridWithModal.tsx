"use client";

import Link from "next/link";
import { useState } from "react";
import { EnquiryModal } from "@/components/enquiry/EnquiryModal";
import { PropertyCard } from "@/components/property/PropertyCard";
import type { PublicProperty } from "@/types/pg";

interface PropertyGridWithModalProps {
  properties: PublicProperty[];
  whatsappNumber: string;
  emptyHeading?: string;
  emptyDescription?: string;
}

export function PropertyGridWithModal({
  properties,
  whatsappNumber,
  emptyHeading = "Listings are being onboarded for this corridor",
  emptyDescription = "Browse our full Boys PG and Girls PG catalog or send a quick enquiry and our team will share available nearby rooms.",
}: PropertyGridWithModalProps) {
  const [selectedProperty, setSelectedProperty] =
    useState<PublicProperty | null>(null);

  if (properties.length === 0) {
    return (
      <div className="rounded-2xl border border-[#DCE4EE] bg-white p-8 text-center space-y-4">
        <h2 className="font-heading text-lg font-bold text-[#172B4D]">
          {emptyHeading}
        </h2>
        <p className="mx-auto max-w-xl text-sm text-[#4A5D7A]">
          {emptyDescription}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-1">
          <Link
            href="/boys-pg"
            className="rounded-lg bg-[#FFB547] px-4 py-2.5 text-xs font-bold text-[#172B4D] hover:bg-[#F5A32B] transition-colors"
          >
            Browse Boys PG
          </Link>
          <Link
            href="/girls-pg"
            className="rounded-lg border border-[#172B4D] bg-white px-4 py-2.5 text-xs font-bold text-[#172B4D] hover:bg-[#F4F7FB] transition-colors"
          >
            Browse Girls PG
          </Link>
          <Link
            href="/contact"
            className="rounded-lg border border-[#DCE4EE] bg-[#F4F7FB] px-4 py-2.5 text-xs font-bold text-[#172B4D] hover:bg-[#E7EEF7] transition-colors"
          >
            Request Assistance
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {properties.map((property) => (
          <PropertyCard
            key={property.id}
            property={property}
            onEnquire={setSelectedProperty}
          />
        ))}
      </div>

      <EnquiryModal
        property={selectedProperty}
        whatsappNumber={whatsappNumber}
        onClose={() => setSelectedProperty(null)}
      />
    </>
  );
}
