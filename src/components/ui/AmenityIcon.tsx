import {
  Bath,
  BedDouble,
  BookOpen,
  Car,
  CheckCircle2,
  Droplets,
  Flame,
  Refrigerator,
  ShieldCheck,
  Sparkles,
  Utensils,
  Video,
  WashingMachine,
  Wifi,
  Zap,
} from "lucide-react";

interface AmenityIconProps {
  name: string;
  className?: string;
}

export function AmenityIcon({
  name,
  className = "h-4 w-4 text-[#172B4D]",
}: AmenityIconProps) {
  const lower = name.toLowerCase();

  if (lower.includes("wi-fi") || lower.includes("wifi") || lower.includes("internet")) {
    return <Wifi className={className} aria-hidden="true" />;
  }
  if (lower.includes("meal") || lower.includes("food") || lower.includes("mess")) {
    return <Utensils className={className} aria-hidden="true" />;
  }
  if (lower.includes("cctv") || lower.includes("camera")) {
    return <Video className={className} aria-hidden="true" />;
  }
  if (lower.includes("power") || lower.includes("backup") || lower.includes("inverter")) {
    return <Zap className={className} aria-hidden="true" />;
  }
  if (lower.includes("water") && !lower.includes("hot")) {
    return <Droplets className={className} aria-hidden="true" />;
  }
  if (lower.includes("geyser") || lower.includes("hot water")) {
    return <Flame className={className} aria-hidden="true" />;
  }
  if (lower.includes("study") || lower.includes("desk") || lower.includes("table")) {
    return <BookOpen className={className} aria-hidden="true" />;
  }
  if (lower.includes("washroom") || lower.includes("bath")) {
    return <Bath className={className} aria-hidden="true" />;
  }
  if (lower.includes("washing")) {
    return <WashingMachine className={className} aria-hidden="true" />;
  }
  if (lower.includes("warden") || lower.includes("security") || lower.includes("caretaker")) {
    return <ShieldCheck className={className} aria-hidden="true" />;
  }
  if (lower.includes("parking")) {
    return <Car className={className} aria-hidden="true" />;
  }
  if (lower.includes("housekeeping") || lower.includes("clean")) {
    return <Sparkles className={className} aria-hidden="true" />;
  }
  if (lower.includes("fridge") || lower.includes("refrigerator")) {
    return <Refrigerator className={className} aria-hidden="true" />;
  }
  if (lower.includes("wardrobe") || lower.includes("bed") || lower.includes("furnish")) {
    return <BedDouble className={className} aria-hidden="true" />;
  }

  return <CheckCircle2 className={className} aria-hidden="true" />;
}
