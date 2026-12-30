"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { PROJECT_STAGES, getLabel, getRoleShort } from "@/lib/constants";
import type { PublicProjectListing } from "@/lib/types";

function PosterArt({
  project,
  index,
}: {
  project: PublicProjectListing;
  index: number;
}) {
  if (project.projectTitle.toLowerCase().includes("campusswap") || index === 0) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src="/images/poster-campus.webp"
        alt={project.projectTitle}
        width={880}
        height={495}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
    );
  }

  const slot = Math.abs(index - 1) % 4;
  if (slot === 0) {
    return (
      <div className="relative h-full w-full bg-[#120924]">
        <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-[#7c3aed]/50 blur-[60px]" />
        <div className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-[#4c1d95]/60 blur-[50px]" />
      </div>
    );
  }
  if (slot === 1) {
    return (
      <div className="relative h-full w-full bg-[#0e0c14]">
        <div className="absolute left-1/3 top-1/4 h-44 w-44 rounded-full bg-[#6d28d9]/55 blur-[58px]" />
      </div>
    );
  }
  if (slot === 2) {
    return (
      <div className="relative h-full w-full bg-[#1a1030]">
        <div className="absolute -right-8 bottom-0 h-52 w-52 rounded-full bg-[#8b5cf6]/45 blur-[64px]" />
      </div>
    );
  }
  return (
    <div className="relative h-full w-full bg-[#0b0714]">
      <div className="absolute left-6 top-6 h-48 w-48 rounded-full bg-[#7c3aed]/50 blur-[60px]" />
    </div>
  );
}

export function NetflixProjectShelf({
  projects,
  isAuthenticated,
}: {
  projects: PublicProjectListing[];
  isAuthenticated: boolean;
}) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  function scrollBy(dir: -1 | 1) {
    scrollerRef.current?.scrollBy({ left: dir * 420, behavior: "smooth" });
  }

  if (projects.length === 0) return null;

  return (
    <section className="w-full border-y border-[#e6e1f2] bg-[#faf8ff] py-16 sm:py-20">
      <div className="mb-8 flex items-end justify-between gap-4 px-8 sm:px-14 lg:px-20 xl:px-28">
        <h2 className="font-display text-[24px] font-extrabold uppercase tracking-[-0.03em] text-[#09090b] sm:text-[34px]">
          Trending Projects
        </h2>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            aria-label="Scroll left"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#cfc6e4] bg-white text-[#09090b] hover:border-[#6d28d9] hover:text-[#6d28d9] transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            aria-label="Scroll right"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#cfc6e4] bg-white text-[#09090b] hover:border-[#6d28d9] hover:text-[#6d28d9] transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <Link
            href="/projects"
            className="ml-1 hidden items-center gap-1.5 rounded-full border border-[#09090b] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#09090b] hover:border-[#6d28d9] hover:bg-[#6d28d9] hover:text-white transition-colors sm:inline-flex"
          >
            <span>All projects</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="no-scrollbar flex gap-6 overflow-x-auto px-8 pb-2 sm:px-14 lg:px-20 xl:px-28 snap-x snap-mandatory"
      >
        {projects.map((proj, idx) => (
          <Link
            key={proj.ownerId}
            href={isAuthenticated ? `/students/${proj.ownerId}` : "/login"}
            className="group flex w-[300px] shrink-0 snap-start flex-col overflow-hidden rounded-[12px] border border-[#e6e1f2] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#6d28d9] hover:shadow-[0_18px_40px_-20px_rgba(109,40,217,0.35)] sm:w-[370px] lg:w-[400px]"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#120924]">
              <PosterArt project={proj} index={idx} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09090b]/80 via-transparent to-transparent" />
              <span className="font-display pointer-events-none absolute bottom-2 left-4 text-[44px] font-black leading-none text-white/95">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span className="absolute right-4 top-4 text-[11px] font-semibold text-white/90">
                {getLabel(PROJECT_STAGES, proj.projectStage)}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <h3 className="text-[19px] font-bold tracking-tight text-[#09090b] group-hover:text-[#6d28d9] transition-colors">
                  {proj.projectTitle}
                </h3>
                <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-[#3f3b4d]">
                  {proj.projectPitch}
                </p>
              </div>
              <p className="mt-5 border-t border-[#f3effc] pt-3.5 text-[12.5px] text-[#6b647d]">
                <span className="font-semibold text-[#6d28d9]">
                  Needs {proj.lookingForRoles.slice(0, 2).map(getRoleShort).join(", ")}
                </span>
                {" · "}
                {proj.ownerUniversity}
                {" · "}
                {proj.hoursPerWeek}h/wk
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
