import { ArrowRight, BedDouble, MapPin, Navigation } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { computePropertyAvailability } from "@/lib/availability";
import type { PublicProperty } from "@/types/pg";

interface PropertyCardProps {
  property: PublicProperty;
  onEnquire?: (property: PublicProperty) => void;
}

export function PropertyCard({ property, onEnquire }: PropertyCardProps) {
  const coverImage = property.images[0];
  const availability = computePropertyAvailability(property.room_types);
  const categoryLabel =
    property.category === "boys" ? "Boys PG" : "Girls PG";

  const displayedAmenities = property.amenities.slice(0, 3);
  const extraAmenities = Math.max(0, property.amenities.length - 3);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#DCE4EE] bg-white transition-shadow hover:shadow-md">
      <Link
        href={`/pg/${property.slug}`}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#E9EEF5]"
      >
        {coverImage ? (
          <Image
            src={coverImage.image_url}
            alt={coverImage.alt_text || `${property.name} — ${categoryLabel}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-medium text-[#5C6F8C]">
            Photo coming soon
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center rounded-md bg-[#172B4D] px-2.5 py-1 text-xs font-bold text-white shadow-xs">
            {categoryLabel}
          </span>
          {property.is_sample_demo && (
            <span className="inline-flex items-center rounded-md bg-[#FFF4E0] border border-[#FAD594] px-2 py-1 text-[11px] font-bold text-[#8F5100]">
              Sample Demo
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${availability.badgeClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${availability.dotClass}`} />
            {availability.label}
          </span>
        </div>

        <Link href={`/pg/${property.slug}`} className="mt-2.5 block">
          <h3 className="font-heading text-lg font-bold text-[#172B4D] leading-snug group-hover:text-[#0F1D36]">
            {property.name}
          </h3>
        </Link>

        <div className="mt-2 space-y-1.5 text-xs text-[#4A5D7A]">
          <p className="flex items-start gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#5C6F8C] mt-0.5" />
            <span className="line-clamp-1">{property.locality || property.address}</span>
          </p>
          <p className="flex items-start gap-1.5">
            <Navigation className="h-3.5 w-3.5 shrink-0 text-[#29B887] mt-0.5" />
            <span className="line-clamp-1">
              {property.distance_from_university
                ? `${property.distance_from_university} from ${property.nearby_university}`
                : `Near ${property.nearby_university}`}
            </span>
          </p>
        </div>

        {property.room_types.length > 0 && (
          <div className="mt-3.5 pt-3 border-t border-[#EDF2F7]">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#5C6F8C] mb-1.5">
              <BedDouble className="h-3.5 w-3.5" />
              Room Sharing Options
            </div>
            <div className="flex flex-wrap gap-1.5">
              {property.room_types.map((room) => (
                <span
                  key={room.id}
                  className="inline-flex items-center rounded-md bg-[#F4F7FB] border border-[#DCE4EE] px-2 py-0.5 text-xs font-medium text-[#172B4D]"
                >
                  {room.room_type}
                  {typeof room.available_seats === "number" && (
                    <span className="ml-1 font-bold text-[#126E4F]">
                      · {room.available_seats}
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}

        {displayedAmenities.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {displayedAmenities.map((amenity) => (
              <span
                key={amenity}
                className="rounded-md bg-white border border-[#E2E8F0] px-2 py-0.5 text-[11px] font-medium text-[#4A5D7A]"
              >
                {amenity}
              </span>
            ))}
            {extraAmenities > 0 && (
              <span className="rounded-md bg-[#F4F7FB] px-2 py-0.5 text-[11px] font-medium text-[#5C6F8C]">
                +{extraAmenities} more
              </span>
            )}
          </div>
        )}

        <div className="mt-auto pt-4 flex items-center gap-2.5">
          <Link
            href={`/pg/${property.slug}`}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#172B4D] bg-white px-3 py-2 text-xs font-bold text-[#172B4D] transition-colors hover:bg-[#F4F7FB]"
          >
            View Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>

          {onEnquire ? (
            <button
              type="button"
              onClick={() => onEnquire(property)}
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#FFB547] px-3 py-2 text-xs font-bold text-[#172B4D] transition-colors hover:bg-[#F5A32B]"
            >
              Enquire
            </button>
          ) : (
            <Link
              href={`/pg/${property.slug}#enquire`}
              className="inline-flex flex-1 items-center justify-center rounded-lg bg-[#FFB547] px-3 py-2 text-xs font-bold text-[#172B4D] transition-colors hover:bg-[#F5A32B]"
            >
              Enquire
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
