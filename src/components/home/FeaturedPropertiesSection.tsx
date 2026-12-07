"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { EnquiryModal } from "@/components/enquiry/EnquiryModal";
import { PropertyCard } from "@/components/property/PropertyCard";
import type { PublicProperty } from "@/types/pg";

interface FeaturedPropertiesSectionProps {
  properties: PublicProperty[];
  whatsappNumber: string;
  isConfigured: boolean;
  isSampleMode: boolean;
}

export function FeaturedPropertiesSection({
  properties,
  whatsappNumber,
  isConfigured,
  isSampleMode,
}: FeaturedPropertiesSectionProps) {
  const [selectedProperty, setSelectedProperty] =
    useState<PublicProperty | null>(null);

  return (
    <section
      id="featured"
      className="py-14 sm:py-18 bg-white border-y border-[#DCE4EE]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#29B887]">
              {isSampleMode ? "Sample Preview Listings" : "Student Stays"}
            </p>
            <h2 className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold text-[#172B4D] tracking-tight">
              Featured PG Properties
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#4A5D7A]">
              Explore Boys PG and Girls PG options near GCU Guwahati and ADBU
              Azara with transparent room-sharing availability.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/boys-pg"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE4EE] bg-[#F4F7FB] px-3.5 py-2 text-xs font-bold text-[#172B4D] hover:bg-[#E7EEF7]"
            >
              Boys PG
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/girls-pg"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE4EE] bg-[#F4F7FB] px-3.5 py-2 text-xs font-bold text-[#172B4D] hover:bg-[#E7EEF7]"
            >
              Girls PG
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {properties.length === 0 ? (
          <div className="mt-8 rounded-xl border border-[#DCE4EE] bg-[#F4F7FB] p-8 text-center space-y-3">
            <h3 className="font-heading text-lg font-bold text-[#172B4D]">
              {!isConfigured
                ? "Database setup in progress"
                : "New PG listings are being onboarded"}
            </h3>
            <p className="mx-auto max-w-lg text-sm text-[#4A5D7A]">
              We are adding student accommodations around GCU Guwahati and ADBU
              Azara. Submit a general enquiry or contact our desk for immediate
              assistance.
            </p>
            <div className="pt-1 flex flex-wrap justify-center gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-lg bg-[#FFB547] px-5 py-2.5 text-sm font-bold text-[#172B4D] hover:bg-[#F5A32B]"
              >
                Request PG Assistance
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {properties.slice(0, 6).map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                onEnquire={setSelectedProperty}
              />
            ))}
          </div>
        )}
      </div>

      <EnquiryModal
        property={selectedProperty}
        whatsappNumber={whatsappNumber}
        onClose={() => setSelectedProperty(null)}
      />
    </section>
  );
}
