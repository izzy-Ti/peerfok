import Link from "next/link";
import { BrandLogo } from "./BrandLogo";

export function SiteFooter() {
  return (
    <footer className="w-full border-t border-[#e6e1f2] bg-white">
      <div className="flex w-full flex-col gap-8 px-6 py-12 sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:px-16 xl:px-20">
        <BrandLogo compact />

        <nav className="flex flex-wrap items-center gap-6 text-[13px] font-medium text-[#6b647d]">
          <Link href="/projects" className="hover:text-[#6d28d9]">
            Projects
          </Link>
          <Link href="/discover" className="hover:text-[#6d28d9]">
            Discover
          </Link>
          <Link href="/matches" className="hover:text-[#6d28d9]">
            Matches
          </Link>
          <Link href="/profile" className="hover:text-[#6d28d9]">
            Profile
          </Link>
          <Link href="/login" className="hover:text-[#6d28d9]">
            Sign in
          </Link>
        </nav>

        <p className="text-[12.5px] text-[#6b647d]">
          © 2026 PeerFok · Telegram-only student matching
        </p>
      </div>
    </footer>
  );
}
