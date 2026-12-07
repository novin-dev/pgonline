"use client";

import { MapPin, Search, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { PropertyCategory } from "@/types/pg";

export function HeroSearchForm() {
  const router = useRouter();
  const [university, setUniversity] = useState("all");
  const [category, setCategory] = useState<PropertyCategory>("boys");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const basePath = category === "boys" ? "/boys-pg" : "/girls-pg";
    const params = new URLSearchParams();
    if (university !== "all") {
      params.set("university", university);
    }
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  return (
    <form
      onSubmit={handleSearch}
      className="rounded-xl border border-[#DCE4EE] bg-white p-3 sm:p-4 shadow-md"
      aria-label="Search PG accommodation"
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
        <div className="min-w-0 md:col-span-5">
          <label
            htmlFor="hero-university"
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5C6F8C] mb-1.5"
          >
            <MapPin className="h-3.5 w-3.5 text-[#29B887]" />
            University / Location
          </label>
          <select
            id="hero-university"
            value={university}
            onChange={(e) => setUniversity(e.target.value)}
            className="w-full min-w-0 max-w-full truncate rounded-lg border border-[#CBD5E1] bg-[#F4F7FB] px-3 py-2.5 text-sm font-medium text-[#172B4D] focus:border-[#172B4D] focus:bg-white focus:outline-none"
          >
            <option value="all">All Locations (GCU, ADBU &amp; Azara)</option>
            <option value="gcu">GCU Guwahati (Hathkhowapara)</option>
            <option value="adbu">ADBU Azara Campus, Guwahati</option>
            <option value="azara">Azara &amp; Hathkhowapara Area</option>
          </select>
        </div>

        <div className="min-w-0 md:col-span-4">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5C6F8C] mb-1.5">
            <Users className="h-3.5 w-3.5 text-[#172B4D]" />
            PG Category
          </span>
          <div className="grid grid-cols-2 rounded-lg border border-[#CBD5E1] bg-[#F4F7FB] p-1">
            <button
              type="button"
              onClick={() => setCategory("boys")}
              className={`rounded-md py-1.5 text-sm font-bold transition-colors ${
                category === "boys"
                  ? "bg-[#172B4D] text-white shadow-2xs"
                  : "text-[#4A5D7A] hover:text-[#172B4D]"
              }`}
            >
              Boys PG
            </button>
            <button
              type="button"
              onClick={() => setCategory("girls")}
              className={`rounded-md py-1.5 text-sm font-bold transition-colors ${
                category === "girls"
                  ? "bg-[#172B4D] text-white shadow-2xs"
                  : "text-[#4A5D7A] hover:text-[#172B4D]"
              }`}
            >
              Girls PG
            </button>
          </div>
        </div>

        <div className="md:col-span-3">
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#FFB547] px-4 py-2.5 text-sm font-bold text-[#172B4D] transition-colors hover:bg-[#F5A32B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#172B4D]"
          >
            <Search className="h-4 w-4" />
            Search PGs
          </button>
        </div>
      </div>
    </form>
  );
}
