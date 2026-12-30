import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getPlatformStats, listPublicProjects } from "@/lib/queries";
import { query } from "@/lib/db";
import type { RawUserRow } from "@/lib/auth";
import { mapOwnerRow } from "@/lib/auth";
import { HeroScene } from "@/components/HeroScene";
import { NetflixProjectShelf } from "@/components/NetflixProjectShelf";
import { ProfileCard } from "@/components/ProfileCard";
import { SparkGlyph } from "@/components/BrandLogo";
import type { StudentProfileBase } from "@/lib/types";

const SAMPLE_PREVIEW_PROFILE: StudentProfileBase = {
  id: "sample-preview",
  displayName: "Selam Bekele",
  firstName: "Selam",
  lastName: "Bekele",
  photoUrl: null,
  university: "Addis Ababa University",
  degreeLevel: "undergrad",
  major: "Computer Science",
  graduationYear: 2027,
  city: "Addis Ababa",
  country: "Ethiopia",
  timezone: "UTC+03:00 (EAT / MSK)",
  workMode: "hybrid",
  openToOtherCampuses: true,
  isTechnical: true,
  primaryRole: "engineering",
  skills: ["TypeScript", "Next.js", "Node.js", "Postgres", "Python"],
  elevatorPitch:
    "CS student focused on offline-first web tools for university campuses. I ship clean full-stack MVPs fast.",
  impressiveAccomplishment:
    "Built an exam past-paper search engine used by 2,400+ engineering students before finals week on a $5 server.",
  experiences: [],
  githubUrl: "",
  linkedinUrl: "",
  portfolioUrl: "",
  xUrl: "",
  introVideoUrl: "",
  ideaStatus: "have_idea",
  projectTitle: "CampusSwap",
  projectPitch:
    "Peer-to-peer textbook, lab kit, and calculator exchange for verified university students with Telegram handoff.",
  projectStage: "prototype",
  projectDomains: ["Campus Life", "EdTech"],
  lookingForRoles: ["design", "growth_business"],
  lookingForSummary:
    "Looking for a product designer or campus growth lead to shape onboarding and talk to 50 students this month.",
  commitmentLevel: "part_time_10_20",
  hoursPerWeek: 14,
  compensationExpectation: "equal_equity",
  isActive: true,
  isDemo: true,
  profileCompleted: true,
  profileViews: 142,
  createdAt: "2026-12-30T00:00:00.000Z",
  updatedAt: "2026-12-30T00:00:00.000Z",
};

const STEPS = [
  {
    num: "01",
    title: "Sign in with Telegram",
    body: "One tap verifies your real account. No passwords or email spam.",
  },
  {
    num: "02",
    title: "Add your details",
    body: "Share your school, role, skills, weekly hours, and project idea.",
  },
  {
    num: "03",
    title: "Send an invite",
    body: "Filter by role or campus and send a short personal note.",
  },
  {
    num: "04",
    title: "Unlock Telegram",
    body: "When both students accept, handles unlock and chat opens.",
  },
];

const FAQS = [
  {
    q: "Why Telegram-only login?",
    a: "Students already coordinate projects and hackathons on Telegram. It skips passwords and gives matched peers a fast way to talk.",
  },
  {
    q: "Is my Telegram username hidden before matching?",
    a: "Yes. Your handle is stripped on the server and never shown until both sides accept an invite.",
  },
  {
    q: "What if I don't have a project idea yet?",
    a: "Choose “Ready to join an idea” in your profile. Builders with ideas actively look for teammates ready to jump in.",
  },
  {
    q: "Is PeerFok free?",
    a: "Yes. Zero fees and zero equity, built for high school and university students.",
  },
];

async function HeroCTA() {
  const user = await getCurrentUser();
  if (user) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link
          href={user.profileCompleted ? "/discover" : "/onboarding"}
          className="pf-btn-dark px-7 py-3.5 text-[14px]"
        >
          <span>
            {user.profileCompleted ? "Open Feed" : "Complete Profile"}
          </span>
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link href="/projects" className="pf-btn-secondary px-6 py-3.5 text-[14px]">
          Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Link href="/login" className="pf-btn-dark px-7 py-3.5 text-[14px]">
        <span>Start Building</span>
        <ArrowRight className="h-4 w-4" />
      </Link>
      <Link href="/projects" className="pf-btn-secondary px-6 py-3.5 text-[14px]">
        Explore Projects
      </Link>
    </div>
  );
}

async function TrendingProjectsSection() {
  const [user, projects] = await Promise.all([
    getCurrentUser(),
    listPublicProjects(),
  ]);
  return (
    <NetflixProjectShelf
      projects={projects}
      isAuthenticated={Boolean(user)}
    />
  );
}

async function StatsBand() {
  const stats = await getPlatformStats();
  const items = [
    { label: "Builders", value: stats.totalBuilders.toString() },
    { label: "Projects", value: stats.activeProjects.toString() },
    { label: "Campuses", value: stats.universitiesCount.toString() },
    { label: "Matches", value: stats.matchesCount.toString() },
  ];

  return (
    <div className="grid w-full grid-cols-2 divide-x divide-y divide-[#e6e1f2] border-b border-[#e6e1f2] bg-white lg:grid-cols-4 lg:divide-y-0">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex flex-col items-center justify-center px-6 py-8 text-center"
        >
          <span className="font-display text-[32px] font-black tracking-[-0.04em] text-[#09090b] sm:text-[42px]">
            {item.value}
          </span>
          <span className="mt-1 text-[12.5px] font-medium text-[#6b647d]">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}

async function SampleProfilesGrid() {
  const [user, rows] = await Promise.all([
    getCurrentUser(),
    query<RawUserRow>(
      `SELECT * FROM users
       WHERE profile_completed = TRUE AND is_active = TRUE
       ORDER BY is_demo ASC, updated_at DESC
       LIMIT 3`,
    ),
  ]);

  const profiles =
    rows.rows.length > 0
      ? rows.rows.map((r) => mapOwnerRow({ ...r, telegram_id: "0", telegram_username: null }))
      : [SAMPLE_PREVIEW_PROFILE];

  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
      {profiles.map((p) => (
        <ProfileCard
          key={p.id}
          profile={p}
          detailHref={user ? `/students/${p.id}` : "/login"}
          actionHref={user ? `/students/${p.id}` : "/login"}
          actionLabel={user ? "View" : "Connect"}
        />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex w-full flex-col bg-white">
      {/* 3D INTERACTIVE FULL-BLEED HERO */}
      <HeroScene>
        <h1 className="font-display text-[38px] font-black uppercase leading-[0.98] tracking-[-0.04em] text-[#09090b] sm:text-[60px] md:text-[74px] lg:text-[86px]">
          <span className="block">Build Big</span>
          <span className="mt-1 flex items-center justify-center">
            <span>Match&nbsp;M</span>
            <span
              aria-hidden="true"
              className="mx-[0.04em] inline-flex h-[0.76em] w-[0.76em] shrink-0 items-center justify-center rounded-full bg-[#6d28d9] text-white align-middle shadow-[0_10px_28px_-6px_rgba(109,40,217,0.65)]"
            >
              <SparkGlyph className="h-[0.52em] w-[0.52em]" />
            </span>
            <span>re</span>
          </span>
        </h1>

        <div className="mt-6 flex w-full max-w-[600px] items-center justify-center gap-4">
          <span className="hidden h-px flex-1 bg-[#09090b]/30 sm:block" />
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#09090b]">
            Find a peer for your next project
          </p>
          <span className="hidden h-px flex-1 bg-[#09090b]/30 sm:block" />
        </div>

        <p className="mt-4 max-w-[460px] text-[15px] leading-relaxed text-[#3f3b4d]">
          Telegram-only matching for students. Handles stay hidden until both
          sides accept.
        </p>

        <div className="mt-8">
          <Suspense
            fallback={
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/login"
                  className="pf-btn-dark px-7 py-3.5 text-[14px]"
                >
                  <span>Start Building</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/projects"
                  className="pf-btn-secondary px-6 py-3.5 text-[14px]"
                >
                  Explore Projects
                </Link>
              </div>
            }
          >
            <HeroCTA />
          </Suspense>
        </div>
      </HeroScene>

      {/* STATS */}
      <Suspense fallback={<div className="h-[116px] w-full border-y border-[#e6e1f2] bg-white" />}>
        <StatsBand />
      </Suspense>

      {/* NETFLIX-STYLE TRENDING PROJECTS */}
      <Suspense
        fallback={
          <section className="h-[460px] w-full border-b border-[#e6e1f2] bg-[#faf8ff]" />
        }
      >
        <TrendingProjectsSection />
      </Suspense>

      {/* SIMPLE 4-STEP FLOW */}
      <section
        id="how-it-works"
        className="w-full border-b border-[#e6e1f2] bg-white px-6 py-20 sm:px-10 lg:px-16 xl:px-20"
      >
        <h2 className="font-display text-[24px] font-extrabold uppercase tracking-[-0.03em] text-[#09090b] sm:text-[34px]">
          How it works
        </h2>

        <div className="mt-10 grid w-full grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => (
            <div key={s.num} className="border-t border-[#09090b] pt-5">
              <span className="text-[13px] font-bold text-[#6d28d9]">
                {s.num}
              </span>
              <h3 className="mt-3 text-[18px] font-bold tracking-tight text-[#09090b]">
                {s.title}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#3f3b4d]">
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CLEAN SIMPLE PROFILE PREVIEW */}
      <section className="w-full border-b border-[#e6e1f2] bg-[#faf8ff] px-6 py-20 sm:px-10 lg:px-16 xl:px-20">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-[24px] font-extrabold uppercase tracking-[-0.03em] text-[#09090b] sm:text-[34px]">
            Student builders
          </h2>
          <Link
            href="/login"
            className="pf-btn-primary shrink-0 px-5 py-2.5 text-[13px]"
          >
            <span>Create yours</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-[400px] rounded-[24px] border border-[#e6e1f2] bg-white" />
              ))}
            </div>
          }
        >
          <SampleProfilesGrid />
        </Suspense>
      </section>

      {/* CLEAN FAQ */}
      <section
        id="faq"
        className="w-full border-b border-[#e6e1f2] bg-white px-6 py-20 sm:px-10 lg:px-16 xl:px-20"
      >
        <div className="grid w-full grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-display text-[24px] font-extrabold uppercase tracking-[-0.03em] text-[#09090b] sm:text-[32px]">
              FAQ
            </h2>
          </div>
          <div className="divide-y divide-[#e6e1f2] border-y border-[#e6e1f2] lg:col-span-8">
            {FAQS.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-bold text-[#09090b] hover:text-[#6d28d9]">
                  <span>{item.q}</span>
                  <Plus className="h-4 w-4 shrink-0 text-[#6d28d9] transition-transform group-open:rotate-45" />
                </summary>
                <p className="mt-3 max-w-3xl text-[14.5px] leading-relaxed text-[#3f3b4d]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="w-full bg-[#6d28d9] px-6 py-20 text-white sm:px-10 lg:px-16 xl:px-20">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <h2 className="font-display text-[28px] font-black uppercase leading-[1.05] tracking-[-0.03em] text-white sm:text-[42px]">
            Stop building alone.
          </h2>
          <Link
            href="/login"
            className="inline-flex shrink-0 items-center gap-2.5 rounded-full bg-white px-7 py-4 text-[14px] font-bold text-[#09090b] hover:bg-[#f5f3ff] transition-colors"
          >
            <span>Sign in with Telegram</span>
            <ArrowRight className="h-4 w-4 text-[#6d28d9]" />
          </Link>
        </div>
      </section>
    </div>
  );
}
