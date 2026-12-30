import Link from "next/link";
import { BRAND } from "@/lib/constants";

export function SparkGlyph({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 1C17 10.5 21.5 15 31 16C21.5 17 17 21.5 16 31C15 21.5 10.5 17 1 16C10.5 15 15 10.5 16 1Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function BrandLogo({
  href = "/",
  subtitle,
  compact = false,
}: {
  href?: string;
  subtitle?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6d28d9] rounded-sm"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/logo-mark.webp"
        alt={BRAND.name}
        width={34}
        height={28}
        decoding="async"
        loading="eager"
        className="h-7 w-auto shrink-0 object-contain mix-blend-multiply"
      />
      <span className="flex flex-col leading-none">
        <span className="text-[17px] font-extrabold tracking-[-0.03em] text-[#4c1d95] group-hover:text-[#6d28d9] transition-colors">
          {BRAND.name}
        </span>
        {subtitle && !compact ? (
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[#6b647d]">
            {subtitle}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
