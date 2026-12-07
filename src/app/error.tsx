"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#F4F7FB] flex items-center justify-center p-4">
      <div className="max-w-md rounded-2xl border border-[#DCE4EE] bg-white p-8 text-center space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-[#DC4C3E]">
          Something went wrong
        </p>
        <h1 className="font-heading text-2xl font-extrabold text-[#172B4D]">
          Unable to load this page
        </h1>
        <p className="text-sm text-[#4A5D7A]">
          Please try refreshing or return to the pgonline homepage.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="rounded-lg bg-[#FFB547] px-4 py-2 text-xs font-bold text-[#172B4D] hover:bg-[#F5A32B]"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-lg border border-[#172B4D] bg-white px-4 py-2 text-xs font-bold text-[#172B4D]"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
