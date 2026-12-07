import Link from "next/link";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getSiteSettings } from "@/lib/data/public";

export default async function NotFound() {
  const settings = await getSiteSettings();

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-[#F4F7FB] flex items-center justify-center px-4 py-20">
        <div className="max-w-md rounded-2xl border border-[#DCE4EE] bg-white p-8 text-center space-y-4">
          <p className="text-xs font-bold uppercase tracking-wider text-[#29B887]">
            404 — Page Not Found
          </p>
          <h1 className="font-heading text-2xl font-extrabold text-[#172B4D]">
            We couldn&apos;t find that page
          </h1>
          <p className="text-sm text-[#4A5D7A]">
            Return to the pgonline homepage or browse Boys PG and Girls PG
            listings near GCU Guwahati and ADBU Azara.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/"
              className="rounded-lg bg-[#FFB547] px-4 py-2 text-xs font-bold text-[#172B4D] hover:bg-[#F5A32B]"
            >
              Go Home
            </Link>
            <Link
              href="/boys-pg"
              className="rounded-lg border border-[#172B4D] bg-white px-4 py-2 text-xs font-bold text-[#172B4D] hover:bg-[#F4F7FB]"
            >
              Boys PG
            </Link>
            <Link
              href="/girls-pg"
              className="rounded-lg border border-[#172B4D] bg-white px-4 py-2 text-xs font-bold text-[#172B4D] hover:bg-[#F4F7FB]"
            >
              Girls PG
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
