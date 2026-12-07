"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";

const NAV_LINKS = [
  { href: "/boys-pg", label: "Boys PG" },
  { href: "/girls-pg", label: "Girls PG" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-[#DCE4EE]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-semibold transition-colors ${
                  active
                    ? "text-[#172B4D] underline decoration-[#FFB547] decoration-2 underline-offset-8"
                    : "text-[#4A5D7A] hover:text-[#172B4D]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/boys-pg"
            className="inline-flex items-center justify-center rounded-lg bg-[#FFB547] px-4 py-2 text-sm font-bold text-[#172B4D] shadow-xs transition-colors hover:bg-[#F5A32B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#172B4D]"
          >
            Explore PGs
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex md:hidden items-center justify-center rounded-lg border border-[#DCE4EE] p-2 text-[#172B4D] hover:bg-[#F4F7FB]"
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#DCE4EE] bg-white px-4 py-4">
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col space-y-1"
          >
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-base font-semibold ${
                    active
                      ? "bg-[#F4F7FB] text-[#172B4D]"
                      : "text-[#4A5D7A] hover:bg-[#F4F7FB] hover:text-[#172B4D]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="pt-3 border-t border-[#DCE4EE] flex flex-col gap-2">
              <Link
                href="/boys-pg"
                onClick={() => setMobileOpen(false)}
                className="inline-flex w-full items-center justify-center rounded-lg bg-[#FFB547] px-4 py-2.5 text-sm font-bold text-[#172B4D] hover:bg-[#F5A32B]"
              >
                Explore PGs
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
