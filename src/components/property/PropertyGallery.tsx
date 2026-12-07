"use client";

import { ChevronLeft, ChevronRight, Expand, Images, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { PublicPropertyImage } from "@/types/pg";

interface PropertyGalleryProps {
  images: PublicPropertyImage[];
  propertyName: string;
}

export function PropertyGallery({
  images,
  propertyName,
}: PropertyGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const count = images.length;

  const goPrev = useCallback(() => {
    if (count === 0) return;
    setSelectedIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    if (count === 0) return;
    setSelectedIndex((prev) => (prev + 1) % count);
  }, [count]);

  useEffect(() => {
    if (!lightboxOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxOpen, goPrev, goNext]);

  if (count === 0) {
    return (
      <div className="flex aspect-[16/9] w-full items-center justify-center rounded-2xl border border-[#DCE4EE] bg-white text-sm text-[#5C6F8C]">
        Property photographs will be uploaded soon.
      </div>
    );
  }

  const activeImage = images[selectedIndex] ?? images[0];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#DCE4EE] bg-[#E9EEF5] lg:col-span-8">
          <Image
            src={activeImage.image_url}
            alt={activeImage.alt_text || `${propertyName} photograph`}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover"
          />
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-[#172B4D]/90 px-3 py-1.5 text-xs font-bold text-white hover:bg-[#172B4D] transition-colors"
          >
            <Expand className="h-3.5 w-3.5" />
            View {count} {count === 1 ? "Photo" : "Photos"}
          </button>
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#172B4D] shadow-sm hover:bg-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-[#172B4D] shadow-sm hover:bg-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2.5 lg:col-span-4 lg:grid-cols-2 lg:content-start">
          {images.slice(0, 4).map((img, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                className={`relative aspect-[4/3] w-full overflow-hidden rounded-lg border-2 transition-all ${
                  isSelected
                    ? "border-[#FFB547] ring-2 ring-[#FFB547]/40"
                    : "border-[#DCE4EE] opacity-85 hover:opacity-100"
                }`}
              >
                <Image
                  src={img.image_url}
                  alt={img.alt_text || `${propertyName} thumbnail ${idx + 1}`}
                  fill
                  sizes="(max-width: 1024px) 33vw, 18vw"
                  className="object-cover"
                />
              </button>
            );
          })}
          {count > 4 && (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="flex flex-col items-center justify-center gap-1 rounded-lg border border-[#DCE4EE] bg-white p-3 text-xs font-bold text-[#172B4D] hover:bg-[#F4F7FB] lg:col-span-2"
            >
              <Images className="h-4 w-4 text-[#FFB547]" />
              Open all {count} photos
            </button>
          )}
        </div>
      </div>

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col bg-[#0F1D36]/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Property image lightbox"
        >
          <div className="flex items-center justify-between text-white pb-3">
            <span className="text-sm font-semibold">
              {propertyName} ({selectedIndex + 1} / {count})
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photo viewer"
              className="rounded-lg bg-white/10 p-2 text-white hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex-1 min-h-0 flex items-center justify-center">
            <div className="relative h-full w-full max-w-5xl">
              <Image
                src={activeImage.image_url}
                alt={activeImage.alt_text || propertyName}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>

            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous image"
                  className="absolute left-2 sm:left-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next image"
                  className="absolute right-2 sm:right-4 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
