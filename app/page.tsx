import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { getCurrentUser, mapOwnerRow, type RawUserRow } from "@/lib/auth";
import { query } from "@/lib/db";
import { getPlatformStats, listPublicProjects } from "@/lib/queries";
import { HeroScene } from "@/components/HeroScene";
import { NetflixProjectShelf } from "@/components/NetflixProjectShelf";
import { ProfileCard } from "@/components/ProfileCard";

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

  if (projects.length === 0) {
    return (
      <section className="w-full border-y border-[#e6e1f2] bg-[#faf8ff] px-8 py-16 sm:px-14 lg:px-20 xl:px-28">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-[24px] font-extrabold uppercase tracking-[-0.03em] text-[#09090b] sm:text-[32px]">
              Trending Projects
            </h2>
            <p className="mt-2 text-[14px] text-[#6b647d]">
              No projects posted yet. Sign in with Telegram to list the first
              project.
            </p>
          </div>
          <Link href="/login" className="pf-btn-primary shrink-0 px-5 py-2.5 text-[13px]">
            <span>Post a project</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>
    );
  }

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
    { label: "Builders", value: stats.realBuilders.toString() },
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

async function BuildersGrid() {
  const [user, rows] = await Promise.all([
    getCurrentUser(),
    query<RawUserRow>(
      `SELECT * FROM users
       WHERE profile_completed = TRUE AND is_active = TRUE AND is_demo = FALSE
       ORDER BY updated_at DESC
       LIMIT 3`,
    ),
  ]);

  if (rows.rows.length === 0) {
    return (
      <div className="pf-card flex flex-col items-start justify-between gap-4 p-8 sm:flex-row sm:items-center sm:p-10">
        <div>
          <p className="text-[17px] font-bold text-[#09090b]">
            No builders have joined yet.
          </p>
          <p className="mt-1 text-[14px] text-[#6b647d]">
            Sign in with Telegram to create the first student profile in the
            database.
          </p>
        </div>
        <Link href="/login" className="pf-btn-dark shrink-0 px-5 py-2.5 text-[13px]">
          <span>Sign in with Telegram</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    );
  }

  const profiles = rows.rows.map((r) =>
    mapOwnerRow({ ...r, telegram_id: "0", telegram_username: null }),
  );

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
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/peer-link-o.webp"
              alt="O"
              width={256}
              height={256}
              fetchPriority="high"
              loading="eager"
              decoding="async"
              className="mx-[0.02em] inline-block h-[0.94em] w-[0.94em] shrink-0 select-none object-contain align-middle mix-blend-multiply animate-[spin_22s_linear_infinite] motion-reduce:animate-none"
            />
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

      {/* LIVE DB STATS */}
      <Suspense fallback={<div className="h-[116px] w-full border-y border-[#e6e1f2] bg-white" />}>
        <StatsBand />
      </Suspense>

      {/* LIVE DB TRENDING PROJECTS */}
      <Suspense
        fallback={
          <section className="h-[180px] w-full border-b border-[#e6e1f2] bg-[#faf8ff]" />
        }
      >
        <TrendingProjectsSection />
      </Suspense>

      {/* SIMPLE 4-STEP FLOW */}
      <section
        id="how-it-works"
        className="w-full border-b border-[#e6e1f2] bg-white px-8 py-20 sm:px-14 lg:px-20 xl:px-28"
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

      {/* LIVE DB STUDENT BUILDERS */}
      <section className="w-full border-b border-[#e6e1f2] bg-[#faf8ff] px-8 py-20 sm:px-14 lg:px-20 xl:px-28">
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
            <div className="h-[180px] rounded-[10px] border border-[#e6e1f2] bg-white" />
          }
        >
          <BuildersGrid />
        </Suspense>
      </section>

      {/* CLEAN FAQ */}
      <section
        id="faq"
        className="w-full border-b border-[#e6e1f2] bg-white px-8 py-20 sm:px-14 lg:px-20 xl:px-28"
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
      <section className="w-full bg-[#6d28d9] px-8 py-20 text-white sm:px-14 lg:px-20 xl:px-28">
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
