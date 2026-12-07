import Link from "next/link";

interface BrandLogoProps {
  inverted?: boolean;
  href?: string;
}

export function BrandLogo({ inverted = false, href = "/" }: BrandLogoProps) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFB547] rounded-lg"
      aria-label="pgonline Home"
    >
      <span
        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
          inverted
            ? "bg-white/10 border-white/20 text-[#FFB547]"
            : "bg-[#172B4D] border-[#172B4D] text-[#FFB547]"
        }`}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3.5 10.5L12 3.5L20.5 10.5V19.5C20.5 20.0523 20.0523 20.5 19.5 20.5H4.5C3.94772 20.5 3.5 20.0523 3.5 19.5V10.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="13" r="2.75" fill="#29B887" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-heading text-lg font-extrabold tracking-tight ${
            inverted ? "text-white" : "text-[#172B4D]"
          }`}
        >
          PG<span className="text-[#FFB547]">ONLINE</span>
        </span>
        <span
          className={`text-[10px] font-medium tracking-wide ${
            inverted ? "text-slate-300" : "text-[#5C6F8C]"
          }`}
        >
          GUWAHATI STUDENT STAYS
        </span>
      </span>
    </Link>
  );
}
