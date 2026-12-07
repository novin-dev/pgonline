"use client";

import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { EnquiryModal } from "@/components/enquiry/EnquiryModal";
import { PropertyCard } from "@/components/property/PropertyCard";
import { computePropertyAvailability } from "@/lib/availability";
import { STANDARD_AMENITIES, STANDARD_ROOM_TYPES } from "@/lib/constants";
import type { PropertyCategory, PublicProperty } from "@/types/pg";

interface PropertyCatalogClientProps {
  category: PropertyCategory;
  properties: PublicProperty[];
  whatsappNumber: string;
  initialUniversity?: string;
  initialQuery?: string;
  isConfigured: boolean;
  isSampleMode: boolean;
}

export function PropertyCatalogClient({
  category,
  properties,
  whatsappNumber,
  initialUniversity = "all",
  initialQuery = "",
  isConfigured,
  isSampleMode,
}: PropertyCatalogClientProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [universityFilter, setUniversityFilter] = useState(initialUniversity);
  const [roomTypeFilter, setRoomTypeFilter] = useState("all");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [selectedAmenity, setSelectedAmenity] = useState("all");
  const [activeEnquiryProperty, setActiveEnquiryProperty] =
    useState<PublicProperty | null>(null);

  const categoryLabel = category === "boys" ? "Boys PG" : "Girls PG";

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const searchable = [
          property.name,
          property.locality,
          property.address,
          property.nearby_university,
        ]
          .join(" ")
          .toLowerCase();
        if (!searchable.includes(q)) return false;
      }

      if (universityFilter !== "all") {
        const uniText = [
          property.nearby_university,
          property.secondary_university || "",
          property.locality,
          property.address,
        ]
          .join(" ")
          .toLowerCase();

        if (universityFilter === "gcu") {
          if (!uniText.includes("gcu") && !uniText.includes("girijananda")) {
            return false;
          }
        } else if (universityFilter === "adbu") {
          if (!uniText.includes("adbu") && !uniText.includes("don bosco")) {
            return false;
          }
        } else if (universityFilter === "azara") {
          if (!uniText.includes("azara")) {
            return false;
          }
        }
      }

      if (roomTypeFilter !== "all") {
        const hasRoom = property.room_types.some(
          (r) => r.room_type.toLowerCase() === roomTypeFilter.toLowerCase()
        );
        if (!hasRoom) return false;
      }

      if (onlyAvailable) {
        const status = computePropertyAvailability(property.room_types).status;
        if (status !== "available" && status !== "limited") {
          return false;
        }
      }

      if (selectedAmenity !== "all") {
        const hasAmenity = property.amenities.some(
          (a) => a.toLowerCase() === selectedAmenity.toLowerCase()
        );
        if (!hasAmenity) return false;
      }

      return true;
    });
  }, [
    properties,
    searchQuery,
    universityFilter,
    roomTypeFilter,
    onlyAvailable,
    selectedAmenity,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    universityFilter !== "all" ||
    roomTypeFilter !== "all" ||
    onlyAvailable ||
    selectedAmenity !== "all";

  function resetFilters() {
    setSearchQuery("");
    setUniversityFilter("all");
    setRoomTypeFilter("all");
    setOnlyAvailable(false);
    setSelectedAmenity("all");
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#DCE4EE] bg-white p-4 sm:p-5 shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5C6F8C] mb-3.5">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filter {categoryLabel} Listings
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="min-w-0 lg:col-span-2 relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C6F8C]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search PG name, Azara, Hathkhowapara..."
              aria-label={`Search ${categoryLabel} properties`}
              className="w-full min-w-0 rounded-lg border border-[#CBD5E1] bg-white pl-9 pr-3 py-2 text-sm text-[#172B4D] placeholder:text-[#94A3B8] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
            />
          </div>

          <select
            value={universityFilter}
            onChange={(e) => setUniversityFilter(e.target.value)}
            aria-label="Filter by nearby university"
            className="w-full min-w-0 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
          >
            <option value="all">All Campuses &amp; Azara</option>
            <option value="gcu">Near GCU Guwahati</option>
            <option value="adbu">Near ADBU Azara</option>
            <option value="azara">Azara Locality</option>
          </select>

          <select
            value={roomTypeFilter}
            onChange={(e) => setRoomTypeFilter(e.target.value)}
            aria-label="Filter by room sharing type"
            className="w-full min-w-0 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
          >
            <option value="all">All Room Types</option>
            {STANDARD_ROOM_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            value={selectedAmenity}
            onChange={(e) => setSelectedAmenity(e.target.value)}
            aria-label="Filter by amenity"
            className="w-full min-w-0 rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#172B4D] focus:border-[#172B4D] focus:outline-none focus:ring-2 focus:ring-[#FFB547]/50"
          >
            <option value="all">All Amenities</option>
            {STANDARD_AMENITIES.map((amenity) => (
              <option key={amenity} value={amenity}>
                {amenity}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EDF2F7]">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-medium text-[#172B4D]">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] accent-[#29B887]"
              />
              Show only properties with open seats
            </label>

            <span className="text-xs font-medium text-[#5C6F8C]">
              Showing{" "}
              <strong className="text-[#172B4D]">
                {filteredProperties.length}
              </strong>{" "}
              of {properties.length} {categoryLabel}{" "}
              {properties.length === 1 ? "listing" : "listings"}
            </span>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#172B4D] hover:text-[#4A5D7A]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {filteredProperties.length === 0 ? (
        <div className="rounded-xl border border-[#DCE4EE] bg-white p-8 sm:p-12 text-center space-y-3">
          <h2 className="font-heading text-lg font-bold text-[#172B4D]">
            {properties.length === 0 && !isConfigured && !isSampleMode
              ? `${categoryLabel} listings are being onboarded`
              : `No ${categoryLabel} listings match these filters`}
          </h2>
          <p className="mx-auto max-w-md text-sm text-[#4A5D7A]">
            {properties.length === 0
              ? `We are actively onboarding ${categoryLabel} stays near GCU Guwahati and ADBU Azara. Reach out via our contact page or WhatsApp and we will assist you directly.`
              : "Try clearing one or more filters to view all available stays in this category."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center justify-center rounded-lg bg-[#FFB547] px-4 py-2 text-sm font-bold text-[#172B4D] hover:bg-[#F5A32B]"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              onEnquire={setActiveEnquiryProperty}
            />
          ))}
        </div>
      )}

      <EnquiryModal
        property={activeEnquiryProperty}
        whatsappNumber={whatsappNumber}
        onClose={() => setActiveEnquiryProperty(null)}
      />
    </div>
  );
}
