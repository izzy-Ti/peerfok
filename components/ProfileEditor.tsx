"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  Eye,
  Globe,
  GraduationCap,
  Loader2,
  MapPin,
  Pencil,
  Send,
  Share2,
  Users,
  X,
} from "lucide-react";
import {
  IDEA_STATUSES,
  PRIMARY_ROLES,
  SUGGESTED_SKILLS,
  getLabel,
  getRoleShort,
} from "@/lib/constants";
import { normalizeExternalUrl } from "@/lib/validation";
import type {
  IdeaStatus,
  OwnerProfile,
  PrimaryRole,
} from "@/lib/types";
import { Avatar } from "./Avatar";

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0 1 12 6.84c.85 0 1.7.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
      <path d="M6.94 8.5H3.56V19h3.38V8.5ZM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 12.68c0-3.04-1.62-4.46-3.79-4.46-1.75 0-2.53.96-2.97 1.64V8.5H10.3c.04.96 0 10.5 0 10.5h3.38v-5.86c0-.31.02-.63.11-.85.25-.63.82-1.28 1.78-1.28 1.26 0 1.76.96 1.76 2.37V19h3.38v-6.32h-.27Z" />
    </svg>
  );
}

type FieldErrors = Record<string, string[] | undefined>;

export function ProfileEditor({
  initialProfile,
  mode,
  stats = { invitesSent: 0, matchesCount: 0 },
}: {
  initialProfile: OwnerProfile;
  mode: "onboarding" | "edit";
  stats?: { invitesSent: number; matchesCount: number };
}) {
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"view" | "edit">(
    mode === "onboarding" ? "edit" : "view",
  );
  const [showMore, setShowMore] = useState(false);

  const [displayName, setDisplayName] = useState(initialProfile.displayName);
  const [university, setUniversity] = useState(initialProfile.university);
  const [primaryRole, setPrimaryRole] = useState<PrimaryRole>(
    initialProfile.primaryRole,
  );
  const [elevatorPitch, setElevatorPitch] = useState(
    initialProfile.elevatorPitch,
  );
  const [ideaStatus, setIdeaStatus] = useState<IdeaStatus>(
    initialProfile.ideaStatus,
  );
  const [projectTitle, setProjectTitle] = useState(initialProfile.projectTitle);
  const [projectPitch, setProjectPitch] = useState(initialProfile.projectPitch);
  const [skills, setSkills] = useState<string[]>(initialProfile.skills);
  const [customSkill, setCustomSkill] = useState("");
  const [lookingForRoles, setLookingForRoles] = useState<PrimaryRole[]>(
    initialProfile.lookingForRoles,
  );

  // Optional extra details tucked away
  const [major, setMajor] = useState(initialProfile.major);
  const [graduationYear, setGraduationYear] = useState(
    initialProfile.graduationYear ? String(initialProfile.graduationYear) : "",
  );
  const [city, setCity] = useState(initialProfile.city);
  const [hoursPerWeek, setHoursPerWeek] = useState(initialProfile.hoursPerWeek);
  const [impressiveAccomplishment, setImpressiveAccomplishment] = useState(
    initialProfile.impressiveAccomplishment,
  );
  const [githubUrl, setGithubUrl] = useState(initialProfile.githubUrl);
  const [linkedinUrl, setLinkedinUrl] = useState(initialProfile.linkedinUrl);
  const [portfolioUrl, setPortfolioUrl] = useState(initialProfile.portfolioUrl);
  const [isActive, setIsActive] = useState(initialProfile.isActive);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [savedNotice, setSavedNotice] = useState("");

  // Simple honest completion score
  const checks = [
    displayName.trim().length >= 2,
    university.trim().length >= 2,
    Boolean(primaryRole),
    elevatorPitch.trim().length >= 5,
    skills.length > 0,
    lookingForRoles.length > 0,
    major.trim().length > 0,
    ideaStatus !== "have_idea" || Boolean(projectTitle.trim()),
  ];
  const completionPct = Math.round(
    (checks.filter(Boolean).length / checks.length) * 100,
  );

  function toggleSkill(skill: string) {
    setSkills((prev) =>
      prev.includes(skill)
        ? prev.filter((s) => s !== skill)
        : prev.length < 16
          ? [...prev, skill]
          : prev,
    );
  }

  function addCustomSkill() {
    const t = customSkill.trim();
    if (t && !skills.includes(t) && skills.length < 16) {
      setSkills((prev) => [...prev, t.slice(0, 40)]);
    }
    setCustomSkill("");
  }

  function toggleLookingFor(role: PrimaryRole) {
    setLookingForRoles((prev) =>
      prev.includes(role)
        ? prev.filter((r) => r !== role)
        : prev.length < 5
          ? [...prev, role]
          : prev,
    );
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/students/${initialProfile.id}`,
      );
      setSavedNotice("Profile link copied.");
      setTimeout(() => setSavedNotice(""), 2500);
    } catch {
      // ignore clipboard errors
    }
  }

  async function handleSubmit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setFieldErrors({});
    setSavedNotice("");

    const payload = {
      displayName,
      university,
      degreeLevel: initialProfile.degreeLevel,
      major,
      graduationYear: graduationYear.trim()
        ? Number(graduationYear.trim())
        : null,
      city,
      country: initialProfile.country,
      timezone: initialProfile.timezone,
      workMode: initialProfile.workMode,
      openToOtherCampuses: initialProfile.openToOtherCampuses,
      isTechnical:
        primaryRole === "engineering" ||
        primaryRole === "research_ml" ||
        primaryRole === "hardware",
      primaryRole,
      skills,
      elevatorPitch,
      impressiveAccomplishment,
      experiences: initialProfile.experiences,
      githubUrl,
      linkedinUrl,
      portfolioUrl,
      xUrl: initialProfile.xUrl,
      introVideoUrl: initialProfile.introVideoUrl,
      ideaStatus,
      projectTitle: ideaStatus === "have_idea" ? projectTitle : "",
      projectPitch: ideaStatus === "have_idea" ? projectPitch : "",
      projectStage: initialProfile.projectStage,
      projectDomains: initialProfile.projectDomains,
      lookingForRoles,
      lookingForSummary: initialProfile.lookingForSummary,
      commitmentLevel: initialProfile.commitmentLevel,
      hoursPerWeek: Number(hoursPerWeek) || 10,
      compensationExpectation: initialProfile.compensationExpectation,
      isActive,
    };

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: FieldErrors;
      };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error ?? "Please fill in the required fields.");
        setFieldErrors(data.fieldErrors ?? {});
        return;
      }

      if (mode === "onboarding") {
        router.push("/discover");
        router.refresh();
      } else {
        setViewMode("view");
        setSavedNotice("Saved.");
        router.refresh();
        setTimeout(() => setSavedNotice(""), 2500);
      }
    } catch {
      setErrorMsg("Network error while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (
      !window.confirm(
        "Permanently delete your PeerFok profile, invites, and messages?",
      )
    ) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/profile", { method: "DELETE" });
      if (res.ok) {
        router.push("/");
        router.refresh();
      } else {
        setErrorMsg("Could not delete account.");
      }
    } finally {
      setSaving(false);
    }
  }

  const safeGithub = normalizeExternalUrl(githubUrl);
  const safeLinkedin = normalizeExternalUrl(linkedinUrl);
  const safePortfolio = normalizeExternalUrl(portfolioUrl);
  const roleLabel = getLabel(PRIMARY_ROLES, primaryRole);

  return (
    <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* LEFT STICKY IDENTITY CARD (Parallel UI style) */}
      <aside className="rounded-[18px] border border-[#e6e1f2] bg-white p-6 lg:sticky lg:top-24 lg:col-span-4">
        <div className="flex items-start justify-between gap-3">
          <div className="rounded-full ring-[3px] ring-[#ede9fe]">
            <Avatar
              name={displayName || initialProfile.firstName}
              photoUrl={initialProfile.photoUrl}
              size="xl"
            />
          </div>

          <div className="flex items-center gap-1.5">
            {mode === "edit" ? (
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                aria-label="Copy profile link"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#e6e1f2] bg-white text-[#3f3b4d] hover:border-[#6d28d9] hover:text-[#6d28d9] transition-colors"
              >
                <Share2 className="h-4 w-4" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() =>
                setViewMode((m) => (m === "edit" ? "view" : "edit"))
              }
              aria-label={viewMode === "edit" ? "View profile" : "Edit profile"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#e6e1f2] bg-white text-[#3f3b4d] hover:border-[#6d28d9] hover:text-[#6d28d9] transition-colors"
            >
              {viewMode === "edit" ? (
                <Eye className="h-4 w-4" />
              ) : (
                <Pencil className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        <h1 className="mt-5 text-[22px] font-extrabold tracking-[-0.02em] text-[#09090b]">
          {displayName || initialProfile.firstName}
        </h1>
        <p className="mt-1 text-[13.5px] text-[#6b647d]">
          {roleLabel}
          {university ? ` @ ${university}` : ""}
        </p>

        {/* Clean icon row */}
        <div className="mt-4 flex items-center gap-2">
          {safeGithub ? (
            <a
              href={safeGithub}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#e6e1f2] text-[#09090b] hover:border-[#6d28d9] hover:text-[#6d28d9]"
            >
              <GitHubIcon />
            </a>
          ) : null}
          {safeLinkedin ? (
            <a
              href={safeLinkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#e6e1f2] text-[#09090b] hover:border-[#6d28d9] hover:text-[#6d28d9]"
            >
              <LinkedInIcon />
            </a>
          ) : null}
          {safePortfolio ? (
            <a
              href={safePortfolio}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Portfolio"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#e6e1f2] text-[#09090b] hover:border-[#6d28d9] hover:text-[#6d28d9]"
            >
              <Globe className="h-4 w-4" />
            </a>
          ) : null}
          <span className="inline-flex items-center gap-1 rounded-[8px] bg-[#f5f3ff] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#6d28d9]">
            <Send className="h-3 w-3" />
            {initialProfile.telegramUsername
              ? `@${initialProfile.telegramUsername}`
              : "Telegram"}
          </span>
        </div>

        {/* Minimal purple progress bar */}
        <div className="mt-6 space-y-2 border-t border-[#e6e1f2] pt-5">
          <div className="flex items-center justify-between text-[12.5px]">
            <span className="font-bold text-[#09090b]">{completionPct}%</span>
            <span className="text-[#6b647d]">profile complete</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f3effc]">
            <div
              className="h-full rounded-full bg-[#6d28d9] transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <p className="pt-1 text-[12.5px] leading-snug text-[#6b647d]">
            {completionPct >= 50
              ? "Ready to match with student builders."
              : "Add your name, school, role, and a short bio."}
          </p>
        </div>

        <div className="mt-5">
          {viewMode === "view" ? (
            <button
              type="button"
              onClick={() => setViewMode("edit")}
              className="pf-btn-secondary w-full py-2.5 text-[13.5px]"
            >
              Edit profile
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSubmit()}
              className="pf-btn-dark w-full py-2.5 text-[13.5px]"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving…</span>
                </>
              ) : (
                <>
                  <span>
                    {mode === "onboarding" ? "Start Matching" : "Save changes"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          )}
        </div>
      </aside>

      {/* RIGHT COLUMN (Parallel stacked clean cards) */}
      <div className="space-y-5 lg:col-span-8">
        {errorMsg ? (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-[14px] border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] font-medium text-[#b91c1c]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        ) : null}

        {savedNotice ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-[14px] border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-3 text-[13px] font-medium text-[#15803d]"
          >
            <Check className="h-4 w-4 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        ) : null}

        {viewMode === "view" ? (
          <>
            {/* 1. Stats bar card */}
            <div className="grid grid-cols-3 divide-x divide-[#e6e1f2] rounded-[18px] border border-[#e6e1f2] bg-white">
              <div className="flex items-center gap-3 p-5 sm:p-6">
                <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f5f3ff] text-[#6d28d9] sm:inline-flex">
                  <Eye className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[20px] font-extrabold text-[#09090b]">
                    {initialProfile.profileViews}
                  </p>
                  <p className="text-[12px] text-[#6b647d]">Profile views</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-5 sm:p-6">
                <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f5f3ff] text-[#6d28d9] sm:inline-flex">
                  <Send className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[20px] font-extrabold text-[#09090b]">
                    {stats.invitesSent}
                  </p>
                  <p className="text-[12px] text-[#6b647d]">Invites sent</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-5 sm:p-6">
                <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f5f3ff] text-[#6d28d9] sm:inline-flex">
                  <Users className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[20px] font-extrabold text-[#09090b]">
                    {stats.matchesCount}
                  </p>
                  <p className="text-[12px] text-[#6b647d]">Matches</p>
                </div>
              </div>
            </div>

            {/* 2. About me card */}
            <section className="overflow-hidden rounded-[18px] border border-[#e6e1f2] bg-white">
              <div className="p-6 sm:p-7">
                <h2 className="text-[16px] font-bold text-[#09090b]">
                  About me
                </h2>
                <p className="mt-2.5 text-[15px] leading-relaxed text-[#3f3b4d]">
                  {elevatorPitch || "No bio yet."}
                </p>
                {impressiveAccomplishment ? (
                  <p className="mt-3 text-[13.5px] leading-relaxed text-[#6b647d]">
                    <strong className="text-[#09090b]">Best build:</strong>{" "}
                    {impressiveAccomplishment}
                  </p>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#e6e1f2] bg-[#faf8ff] px-6 py-4 text-[13px] text-[#3f3b4d] sm:px-7">
                {city ? (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#6d28d9]" />
                    {city}
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#6d28d9]" />
                  {hoursPerWeek} hrs/wk
                </span>
                {major ? (
                  <span className="inline-flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5 text-[#6d28d9]" />
                    {major}
                  </span>
                ) : null}
              </div>
            </section>

            {/* 3. Building / Idea card */}
            <section className="rounded-[18px] border border-[#e6e1f2] bg-white p-6 sm:p-7">
              <h2 className="text-[16px] font-bold text-[#09090b]">
                {ideaStatus === "have_idea" && projectTitle
                  ? `Building: ${projectTitle}`
                  : "Project status"}
              </h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-[#3f3b4d]">
                {ideaStatus === "have_idea" && projectPitch
                  ? projectPitch
                  : getLabel(IDEA_STATUSES, ideaStatus)}
              </p>
            </section>

            {/* 4. Two-column Skills & Looking for cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <section className="rounded-[18px] border border-[#e6e1f2] bg-white p-6">
                <h2 className="text-[15px] font-bold text-[#09090b]">Skills</h2>
                {skills.length > 0 ? (
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {skills.map((s) => (
                      <span
                        key={s}
                        className="rounded-full border border-[#e6e1f2] bg-white px-3 py-1 text-[12.5px] font-medium text-[#3f3b4d]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-[13px] text-[#6b647d]">
                    None added yet.
                  </p>
                )}
              </section>

              <section className="rounded-[18px] border border-[#e6e1f2] bg-white p-6">
                <h2 className="text-[15px] font-bold text-[#09090b]">
                  Looking for
                </h2>
                {lookingForRoles.length > 0 ? (
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {lookingForRoles.map((r) => (
                      <span
                        key={r}
                        className="rounded-full border border-[#ddd6fe] bg-[#f5f3ff] px-3 py-1 text-[12.5px] font-semibold text-[#6d28d9]"
                      >
                        {getRoleShort(r)}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-[13px] text-[#6b647d]">
                    Open to any teammate.
                  </p>
                )}
              </section>
            </div>

            {/* 5. Education card */}
            <section className="rounded-[18px] border border-[#e6e1f2] bg-white p-6 sm:p-7">
              <h2 className="text-[15px] font-bold text-[#09090b]">
                Education
              </h2>
              <div className="mt-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#6d28d9] text-[15px] font-extrabold text-white">
                    {(university || "S").slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-bold text-[#09090b]">
                      {university || "Add your school"}
                    </p>
                    <p className="truncate text-[13px] text-[#6b647d]">
                      {major || roleLabel}
                    </p>
                  </div>
                </div>
                {graduationYear ? (
                  <span className="shrink-0 text-[13px] font-medium text-[#6b647d]">
                    {graduationYear}
                  </span>
                ) : null}
              </div>
            </section>
          </>
        ) : (
          /* SUPER SIMPLE 20-SECOND EDIT / ONBOARDING FORM */
          <form onSubmit={handleSubmit} className="space-y-5">
            <section className="rounded-[18px] border border-[#e6e1f2] bg-white p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-[#09090b]">
                  {mode === "onboarding" ? "Quick setup" : "Edit profile"}
                </h2>
                <p className="mt-1 text-[13.5px] text-[#6b647d]">
                  Just 4 quick things to start matching. Everything else is
                  optional.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="displayName"
                    className="mb-1.5 block text-[13px] font-semibold text-[#09090b]"
                  >
                    Name
                  </label>
                  <input
                    id="displayName"
                    className="pf-input"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                    required
                  />
                  {fieldErrors.displayName?.[0] ? (
                    <p className="mt-1 text-[12px] text-[#b91c1c]">
                      {fieldErrors.displayName[0]}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="university"
                    className="mb-1.5 block text-[13px] font-semibold text-[#09090b]"
                  >
                    School / University
                  </label>
                  <input
                    id="university"
                    className="pf-input"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    placeholder="e.g. Addis Ababa University"
                    required
                  />
                  {fieldErrors.university?.[0] ? (
                    <p className="mt-1 text-[12px] text-[#b91c1c]">
                      {fieldErrors.university[0]}
                    </p>
                  ) : null}
                </div>
              </div>

              <div>
                <p className="mb-2 text-[13px] font-semibold text-[#09090b]">
                  Your main role
                </p>
                <div className="flex flex-wrap gap-2">
                  {PRIMARY_ROLES.map((r) => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setPrimaryRole(r.value)}
                      className={`rounded-full border px-4 py-1.5 text-[13px] font-semibold transition-colors ${
                        primaryRole === r.value
                          ? "border-[#6d28d9] bg-[#6d28d9] text-white"
                          : "border-[#e6e1f2] bg-white text-[#3f3b4d] hover:border-[#6d28d9]"
                      }`}
                    >
                      {r.short}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="elevatorPitch"
                  className="mb-1.5 block text-[13px] font-semibold text-[#09090b]"
                >
                  Short bio
                </label>
                <input
                  id="elevatorPitch"
                  className="pf-input"
                  value={elevatorPitch}
                  onChange={(e) => setElevatorPitch(e.target.value)}
                  placeholder="e.g. CS student building simple web & mobile apps."
                  maxLength={600}
                  required
                />
                {fieldErrors.elevatorPitch?.[0] ? (
                  <p className="mt-1 text-[12px] text-[#b91c1c]">
                    {fieldErrors.elevatorPitch[0]}
                  </p>
                ) : null}
              </div>

              {/* Quick idea toggle */}
              <div className="space-y-3 border-t border-[#e6e1f2] pt-5">
                <p className="text-[13px] font-semibold text-[#09090b]">
                  Got a project idea?{" "}
                  <span className="font-normal text-[#6b647d]">(optional)</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {IDEA_STATUSES.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setIdeaStatus(opt.value)}
                      className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                        ideaStatus === opt.value
                          ? "border-[#6d28d9] bg-[#f5f3ff] text-[#6d28d9]"
                          : "border-[#e6e1f2] bg-white text-[#3f3b4d] hover:border-[#cfc6e4]"
                      }`}
                    >
                      {opt.value === "have_idea"
                        ? "Yes, I have an idea"
                        : opt.value === "exploring"
                          ? "Exploring"
                          : "Want to join one"}
                    </button>
                  ))}
                </div>

                {ideaStatus === "have_idea" ? (
                  <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                    <input
                      className="pf-input"
                      value={projectTitle}
                      onChange={(e) => setProjectTitle(e.target.value)}
                      placeholder="Project name"
                    />
                    <input
                      className="pf-input"
                      value={projectPitch}
                      onChange={(e) => setProjectPitch(e.target.value)}
                      placeholder="One-line pitch"
                    />
                  </div>
                ) : null}
              </div>

              {/* Quick Looking for pills */}
              <div className="space-y-2">
                <p className="text-[13px] font-semibold text-[#09090b]">
                  Looking for{" "}
                  <span className="font-normal text-[#6b647d]">(optional)</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {PRIMARY_ROLES.slice(0, 6).map((r) => {
                    const active = lookingForRoles.includes(r.value);
                    return (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => toggleLookingFor(r.value)}
                        className={`rounded-full border px-3.5 py-1 text-[12.5px] font-medium transition-colors ${
                          active
                            ? "border-[#6d28d9] bg-[#f5f3ff] text-[#6d28d9]"
                            : "border-[#e6e1f2] bg-white text-[#3f3b4d] hover:border-[#cfc6e4]"
                        }`}
                      >
                        {active ? "✓ " : "+ "}
                        {r.short}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Collapsible optional extras */}
            <div className="overflow-hidden rounded-[18px] border border-[#e6e1f2] bg-white">
              <button
                type="button"
                onClick={() => setShowMore((v) => !v)}
                className="flex w-full items-center justify-between px-6 py-4 text-[13.5px] font-semibold text-[#3f3b4d] hover:text-[#6d28d9]"
              >
                <span>More details (optional) — skills, links, major</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${showMore ? "rotate-180" : ""}`}
                />
              </button>

              {showMore ? (
                <div className="space-y-5 border-t border-[#e6e1f2] p-6 sm:p-7">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <input
                      className="pf-input"
                      value={major}
                      onChange={(e) => setMajor(e.target.value)}
                      placeholder="Major (e.g. CS)"
                    />
                    <input
                      className="pf-input"
                      type="number"
                      min={2020}
                      max={2036}
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      placeholder="Grad year (e.g. 2027)"
                    />
                    <input
                      className="pf-input"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <input
                      className="pf-input"
                      type="number"
                      min={1}
                      max={80}
                      value={hoursPerWeek}
                      onChange={(e) =>
                        setHoursPerWeek(
                          Math.max(1, Math.min(80, Number(e.target.value) || 10)),
                        )
                      }
                      placeholder="Hours per week"
                    />
                    <input
                      className="pf-input"
                      value={impressiveAccomplishment}
                      onChange={(e) =>
                        setImpressiveAccomplishment(e.target.value)
                      }
                      placeholder="Best thing you've built (optional)"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-[12.5px] font-semibold text-[#09090b]">
                      Skills
                    </p>
                    {skills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {skills.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => toggleSkill(s)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#ddd6fe] bg-[#f5f3ff] px-3 py-1 text-[12px] font-medium text-[#6d28d9]"
                          >
                            <span>{s}</span>
                            <X className="h-3 w-3" />
                          </button>
                        ))}
                      </div>
                    ) : null}
                    <div className="flex gap-2">
                      <input
                        className="pf-input max-w-xs"
                        value={customSkill}
                        onChange={(e) => setCustomSkill(e.target.value)}
                        placeholder="Add skill…"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addCustomSkill();
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={addCustomSkill}
                        className="pf-btn-secondary px-4 text-[12.5px]"
                      >
                        Add
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {SUGGESTED_SKILLS.slice(0, 12)
                        .filter((s) => !skills.includes(s))
                        .map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => toggleSkill(s)}
                            className="rounded-full border border-[#e6e1f2] bg-white px-2.5 py-0.5 text-[11.5px] text-[#6b647d] hover:border-[#6d28d9] hover:text-[#6d28d9]"
                          >
                            + {s}
                          </button>
                        ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      className="pf-input"
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="GitHub URL"
                    />
                    <input
                      className="pf-input"
                      type="url"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="LinkedIn URL"
                    />
                    <input
                      className="pf-input"
                      type="url"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="Portfolio URL"
                    />
                  </div>

                  {mode === "edit" ? (
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#e6e1f2] pt-4">
                      <label className="flex items-center gap-2 text-[13px] text-[#3f3b4d] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isActive}
                          onChange={(e) => setIsActive(e.target.checked)}
                          className="h-4 w-4 accent-[#6d28d9]"
                        />
                        <span>Visible in Discovery</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => void handleDeleteAccount()}
                        className="text-[12.5px] font-medium text-[#b91c1c] hover:underline"
                      >
                        Delete account
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-end gap-3">
              {mode === "edit" ? (
                <button
                  type="button"
                  onClick={() => setViewMode("view")}
                  className="pf-btn-secondary"
                >
                  Cancel
                </button>
              ) : null}
              <button
                type="submit"
                disabled={saving}
                className="pf-btn-dark px-7 py-3 text-[14px]"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving…</span>
                  </>
                ) : (
                  <>
                    <span>
                      {mode === "onboarding"
                        ? "Finish & Find Peers"
                        : "Save changes"}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
