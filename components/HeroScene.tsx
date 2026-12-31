"use client";

import { useRef, useState } from "react";

export function HeroScene({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  function handleMove(e: React.MouseEvent<HTMLElement>) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: nx, y: ny });
  }

  function handleLeave() {
    setTilt({ x: 0, y: 0 });
  }

  return (
    <section
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="hero-perspective relative flex min-h-[620px] h-[calc(100vh-4rem)] max-h-[860px] w-full items-center justify-center overflow-hidden bg-white"
    >
      {/* Background 3D parallax artwork layer with subtle breathing float */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 transition-transform duration-500 ease-out will-change-transform"
        style={{
          transform: `translate3d(${tilt.x * -24}px, ${tilt.y * -18}px, -40px) rotateY(${tilt.x * 2.5}deg) rotateX(${tilt.y * -2}deg)`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-peerfok.webp"
          alt=""
          width={1344}
          height={756}
          fetchPriority="high"
          loading="eager"
          decoding="async"
          className="hero-float-bg h-full w-full select-none object-cover object-center opacity-35 md:opacity-80 xl:opacity-100"
        />
      </div>

      {/* Subtle white legibility veil on narrower screens */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.68)_42%,rgba(255,255,255,0)_74%)] lg:bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.72)_0%,rgba(255,255,255,0.16)_46%,rgba(255,255,255,0)_68%)]"
      />

      {/* Slowly drifting 3D orbital rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-transform duration-700 ease-out"
        style={{
          transform: `translate3d(${tilt.x * 16}px, ${tilt.y * 12}px, 10px)`,
        }}
      >
        <svg
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
          className="hero-drift-orbit h-full w-full"
        >
          <ellipse
            cx="720"
            cy="420"
            rx="600"
            ry="305"
            stroke="#6d28d9"
            strokeOpacity="0.18"
            strokeWidth="1"
            fill="none"
            transform="rotate(-11 720 420)"
          />
          <circle
            cx="1160"
            cy="240"
            r="250"
            stroke="#09090b"
            strokeOpacity="0.11"
            strokeWidth="1"
            fill="none"
          />
          <circle
            cx="270"
            cy="520"
            r="280"
            stroke="#6d28d9"
            strokeOpacity="0.14"
            strokeWidth="1"
            fill="none"
          />
        </svg>
      </div>

      {/* Floating 3D-feel accent shapes */}
      <div
        aria-hidden="true"
        className="hero-float-fast pointer-events-none absolute left-[20%] top-[18%] hidden h-3 w-3 rounded-full bg-[#7c3aed]/75 shadow-[0_0_24px_rgba(124,58,237,0.55)] lg:block"
        style={{
          transform: `translate3d(${tilt.x * 28}px, ${tilt.y * 22}px, 30px)`,
        }}
      />
      <div
        aria-hidden="true"
        className="hero-float-reverse pointer-events-none absolute right-[13%] top-[24%] hidden lg:block"
        style={{
          transform: `translate3d(${tilt.x * 32}px, ${tilt.y * 20}px, 40px)`,
        }}
      >
        <div className="h-9 w-9 rounded-full border-2 border-[#09090b]/25 bg-white/60 backdrop-blur-[2px]" />
      </div>

      {/* Minimal corner label in clean white space */}
      <div className="pointer-events-none absolute left-8 top-8 hidden flex-col gap-1 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#3f3b4d] lg:flex xl:left-12">
        <span>Build</span>
        <span>Match</span>
        <span className="text-[#6d28d9]">Ship</span>
      </div>

      <div className="pointer-events-none absolute bottom-8 right-8 hidden items-center gap-2.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#3f3b4d] lg:flex xl:right-12">
        <span>Student Network</span>
        <span className="h-px w-6 bg-[#6d28d9]/50" />
      </div>

      {/* Elevated 3D foreground typography & CTA */}
      <div
        className="relative z-10 flex w-full max-w-[1100px] flex-col items-center px-6 py-16 text-center transition-transform duration-300 ease-out sm:px-10"
        style={{
          transform: `translate3d(${tilt.x * 10}px, ${tilt.y * 8}px, 50px) rotateY(${tilt.x * -2}deg) rotateX(${tilt.y * 2}deg)`,
        }}
      >
        {children}
      </div>
    </section>
  );
}
