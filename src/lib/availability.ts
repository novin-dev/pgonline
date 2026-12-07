import type { AvailabilityStatus, PublicRoomType } from "@/types/pg";

export interface AvailabilitySummary {
  status: AvailabilityStatus;
  label: string;
  shortLabel: string;
  totalKnownSeats: number | null;
  hasUnknownRooms: boolean;
  badgeClass: string;
  dotClass: string;
}

export function getRoomAvailabilityStatus(
  availableSeats: number | null | undefined
): AvailabilityStatus {
  if (availableSeats === null || availableSeats === undefined) {
    return "unknown";
  }
  if (availableSeats <= 0) {
    return "full";
  }
  if (availableSeats <= 2) {
    return "limited";
  }
  return "available";
}

export function formatRoomSeatLabel(
  availableSeats: number | null | undefined
): string {
  if (availableSeats === null || availableSeats === undefined) {
    return "Availability to be confirmed";
  }
  if (availableSeats <= 0) {
    return "Full (0 seats available)";
  }
  return availableSeats === 1
    ? "1 seat available"
    : `${availableSeats} seats available`;
}

export function computePropertyAvailability(
  roomTypes: PublicRoomType[]
): AvailabilitySummary {
  if (!roomTypes || roomTypes.length === 0) {
    return {
      status: "unknown",
      label: "Availability to be confirmed",
      shortLabel: "To be confirmed",
      totalKnownSeats: null,
      hasUnknownRooms: true,
      badgeClass: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]",
      dotClass: "bg-[#64748B]",
    };
  }

  const knownRooms = roomTypes.filter(
    (room) => typeof room.available_seats === "number"
  );
  const hasUnknownRooms = knownRooms.length < roomTypes.length;

  if (knownRooms.length === 0) {
    return {
      status: "unknown",
      label: "Availability to be confirmed",
      shortLabel: "To be confirmed",
      totalKnownSeats: null,
      hasUnknownRooms: true,
      badgeClass: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]",
      dotClass: "bg-[#64748B]",
    };
  }

  const totalKnownSeats = knownRooms.reduce(
    (sum, room) => sum + Math.max(0, room.available_seats ?? 0),
    0
  );

  if (totalKnownSeats === 0) {
    if (hasUnknownRooms) {
      return {
        status: "unknown",
        label: "Availability to be confirmed",
        shortLabel: "To be confirmed",
        totalKnownSeats: null,
        hasUnknownRooms: true,
        badgeClass: "bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]",
        dotClass: "bg-[#64748B]",
      };
    }

    return {
      status: "full",
      label: "Full",
      shortLabel: "Full",
      totalKnownSeats: 0,
      hasUnknownRooms: false,
      badgeClass: "bg-[#FDECEC] text-[#9E2A1F] border-[#F6B8B3]",
      dotClass: "bg-[#DC4C3E]",
    };
  }

  if (totalKnownSeats <= 3) {
    return {
      status: "limited",
      label: `Limited seats (${totalKnownSeats} available)`,
      shortLabel: "Limited seats",
      totalKnownSeats,
      hasUnknownRooms,
      badgeClass: "bg-[#FFF4E0] text-[#8F5100] border-[#FAD594]",
      dotClass: "bg-[#E08600]",
    };
  }

  return {
    status: "available",
    label: `Available (${totalKnownSeats} seats)`,
    shortLabel: "Available",
    totalKnownSeats,
    hasUnknownRooms,
    badgeClass: "bg-[#E9F8F2] text-[#126E4F] border-[#A7E5CE]",
    dotClass: "bg-[#29B887]",
  };
}

export function formatUpdatedDate(isoDate: string | null | undefined): string {
  if (!isoDate) return "Not yet updated";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "Not yet updated";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(parsed);
}
