import type { Metadata } from "next";
import { Geist, Geist_Mono, Unbounded } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/lib/constants";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Suspense } from "react";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

export const metadata: Metadata = {
  title: `${BRAND.name} — ${BRAND.shortTagline}`,
  description: BRAND.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${unbounded.variable} h-full antialiased`}
    >
      <body className="min-h-full w-full flex flex-col bg-white text-[#09090b]">
        <Suspense
          fallback={
            <header className="sticky top-0 z-40 h-16 w-full border-b border-[#e6e1f2] bg-white/95 backdrop-blur-sm" />
          }
        >
          <SiteHeader />
        </Suspense>
        <main className="w-full flex-1 flex flex-col">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
