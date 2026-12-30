import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { Avatar } from "./Avatar";
import { LogoutButton } from "./LogoutButton";
import { getCurrentUser } from "@/lib/auth";
import { getPendingIncomingCount } from "@/lib/queries";

export async function SiteHeader() {
  const user = await getCurrentUser();
  const pendingCount = user ? await getPendingIncomingCount(user.id) : 0;

  const publicLinks = [
    { href: "/", label: "Home" },
    { href: "/projects", label: "Projects" },
    { href: "/#how-it-works", label: "How it works" },
    { href: "/#faq", label: "FAQ" },
  ];

  const authLinks = [
    { href: "/discover", label: "Discover" },
    { href: "/matches", label: "Matches", count: pendingCount },
    { href: "/projects", label: "Projects" },
    { href: "/profile", label: "Profile" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#e6e1f2]/80 bg-white/90 backdrop-blur-md">
      <div className="flex h-16 w-full items-center justify-between gap-4 px-8 sm:px-14 lg:px-20 xl:px-28">
        <div className="shrink-0">
          <BrandLogo compact />
        </div>

        {/* Center pipe-separated nav (reference aesthetic) */}
        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-0 text-[13px] font-medium text-[#3f3b4d]"
        >
          {user
            ? authLinks.map((item, idx) => (
                <div key={item.href} className="flex items-center">
                  {idx > 0 ? (
                    <span
                      aria-hidden="true"
                      className="mx-4 h-3 w-px bg-[#d6cfe8]"
                    />
                  ) : null}
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1.5 py-1 hover:text-[#6d28d9] transition-colors"
                  >
                    <span>{item.label}</span>
                    {item.count && item.count > 0 ? (
                      <span className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#6d28d9] px-1 font-mono text-[10px] font-semibold text-white">
                        {item.count}
                      </span>
                    ) : null}
                  </Link>
                </div>
              ))
            : publicLinks.map((item, idx) => (
                <div key={item.href} className="flex items-center">
                  {idx > 0 ? (
                    <span
                      aria-hidden="true"
                      className="mx-4 h-3 w-px bg-[#d6cfe8]"
                    />
                  ) : null}
                  <Link
                    href={item.href}
                    className="py-1 hover:text-[#6d28d9] transition-colors"
                  >
                    {item.label}
                  </Link>
                </div>
              ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2.5">
          {user ? (
            <>
              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-full border border-[#e6e1f2] bg-[#faf8ff] py-1 pl-1 pr-3 hover:border-[#6d28d9] transition-colors"
              >
                <Avatar
                  name={user.displayName}
                  photoUrl={user.photoUrl}
                  size="xs"
                />
                <span className="hidden sm:inline max-w-[130px] truncate text-[12.5px] font-semibold text-[#09090b]">
                  {user.displayName}
                </span>
              </Link>
              <LogoutButton compact />
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#09090b] bg-[#09090b] px-4 py-2 text-[12.5px] font-semibold text-white transition-all hover:border-[#6d28d9] hover:bg-[#6d28d9] sm:px-5"
            >
              <span className="sm:hidden">Sign in</span>
              <span className="hidden sm:inline">Let&apos;s Build</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          )}
        </div>
      </div>

      {/* Mobile horizontal nav */}
      {user ? (
        <nav
          aria-label="Mobile navigation"
          className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-[#e6e1f2] bg-[#faf8ff] px-4 py-2 text-[12px] font-semibold text-[#3f3b4d]"
        >
          {authLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-full px-3 py-1 inline-flex items-center gap-1.5 hover:bg-white hover:text-[#6d28d9]"
            >
              <span>{item.label}</span>
              {item.count && item.count > 0 ? (
                <span className="rounded-full bg-[#6d28d9] px-1.5 font-mono text-[10px] text-white">
                  {item.count}
                </span>
              ) : null}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
