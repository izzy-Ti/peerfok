"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  Eye,
  Loader2,
  Pencil,
  Plus,
  Send,
  Trash2,
  X,
} from "lucide-react";
import {
  COMMITMENT_LEVELS,
  COMPENSATION_EXPECTATIONS,
  DEGREE_LEVELS,
  IDEA_STATUSES,
  PRIMARY_ROLES,
  PROJECT_DOMAINS,
  PROJECT_STAGES,
  SUGGESTED_SKILLS,
  TIMEZONES,
  WORK_MODES,
} from "@/lib/constants";
import type {
  CommitmentLevel,
  CompensationExpectation,
  DegreeLevel,
  ExperienceItem,
  IdeaStatus,
  OwnerProfile,
  PrimaryRole,
  ProjectStage,
  StudentProfileBase,
  WorkMode,
} from "@/lib/types";
import { ProfileCard } from "./ProfileCard";

type FieldErrors = Record<string, string[] | undefined>;

export function ProfileEditor({
  initialProfile,
  mode,
}: {
  initialProfile: OwnerProfile;
  mode: "onboarding" | "edit";
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"edit" | "preview">("edit");

  const [displayName, setDisplayName] = useState(initialProfile.displayName);
  const [university, setUniversity] = useState(initialProfile.university);
  const [degreeLevel, setDegreeLevel] = useState<DegreeLevel>(
    initialProfile.degreeLevel,
  );
  const [major, setMajor] = useState(initialProfile.major);
  const [graduationYear, setGraduationYear] = useState<string>(
    initialProfile.graduationYear ? String(initialProfile.graduationYear) : "2027",
  );
  const [city, setCity] = useState(initialProfile.city);
  const [country, setCountry] = useState(initialProfile.country);
  const [timezone, setTimezone] = useState(
    initialProfile.timezone || "UTC+00:00 (GMT / UTC)",
  );
  const [workMode, setWorkMode] = useState<WorkMode>(initialProfile.workMode);
  const [openToOtherCampuses, setOpenToOtherCampuses] = useState(
    initialProfile.openToOtherCampuses,
  );
  const [isTechnical, setIsTechnical] = useState(initialProfile.isTechnical);
  const [primaryRole, setPrimaryRole] = useState<PrimaryRole>(
    initialProfile.primaryRole,
  );
  const [skills, setSkills] = useState<string[]>(initialProfile.skills);
  const [customSkill, setCustomSkill] = useState("");
  const [elevatorPitch, setElevatorPitch] = useState(
    initialProfile.elevatorPitch,
  );
  const [impressiveAccomplishment, setImpressiveAccomplishment] = useState(
    initialProfile.impressiveAccomplishment,
  );
  const [experiences, setExperiences] = useState<ExperienceItem[]>(
    initialProfile.experiences,
  );
  const [githubUrl, setGithubUrl] = useState(initialProfile.githubUrl);
  const [linkedinUrl, setLinkedinUrl] = useState(initialProfile.linkedinUrl);
  const [portfolioUrl, setPortfolioUrl] = useState(initialProfile.portfolioUrl);
  const [xUrl, setXUrl] = useState(initialProfile.xUrl);
  const [introVideoUrl, setIntroVideoUrl] = useState(
    initialProfile.introVideoUrl,
  );
  const [ideaStatus, setIdeaStatus] = useState<IdeaStatus>(
    initialProfile.ideaStatus,
  );
  const [projectTitle, setProjectTitle] = useState(initialProfile.projectTitle);
  const [projectPitch, setProjectPitch] = useState(initialProfile.projectPitch);
  const [projectStage, setProjectStage] = useState<ProjectStage>(
    initialProfile.projectStage,
  );
  const [projectDomains, setProjectDomains] = useState<string[]>(
    initialProfile.projectDomains,
  );
  const [lookingForRoles, setLookingForRoles] = useState<PrimaryRole[]>(
    initialProfile.lookingForRoles,
  );
  const [lookingForSummary, setLookingForSummary] = useState(
    initialProfile.lookingForSummary,
  );
  const [commitmentLevel, setCommitmentLevel] = useState<CommitmentLevel>(
    initialProfile.commitmentLevel,
  );
  const [hoursPerWeek, setHoursPerWeek] = useState(initialProfile.hoursPerWeek);
  const [compensationExpectation, setCompensationExpectation] =
    useState<CompensationExpectation>(initialProfile.compensationExpectation);
  const [isActive, setIsActive] = useState(initialProfile.isActive);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [savedNotice, setSavedNotice] = useState(false);

  function toggleSkill(skill: string) {
    setSkills((prev) => {
      if (prev.includes(skill)) return prev.filter((s) => s !== skill);
      if (prev.length >= 16) return prev;
      return [...prev, skill];
    });
  }

  function addCustomSkill() {
    const trimmed = customSkill.trim();
    if (!trimmed) return;
    if (!skills.includes(trimmed) && skills.length < 16) {
      setSkills((prev) => [...prev, trimmed.slice(0, 40)]);
    }
    setCustomSkill("");
  }

  function toggleDomain(domain: string) {
    setProjectDomains((prev) => {
      if (prev.includes(domain)) return prev.filter((d) => d !== domain);
      if (prev.length >= 6) return prev;
      return [...prev, domain];
    });
  }

  function toggleLookingForRole(role: PrimaryRole) {
    setLookingForRoles((prev) => {
      if (prev.includes(role)) return prev.filter((r) => r !== role);
      if (prev.length >= 5) return prev;
      return [...prev, role];
    });
  }

  function addExperience() {
    if (experiences.length >= 6) return;
    setExperiences((prev) => [
      ...prev,
      { title: "", org: "", period: "", summary: "" },
    ]);
  }

  function updateExperience(
    index: number,
    patch: Partial<ExperienceItem>,
  ) {
    setExperiences((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  }

  function removeExperience(index: number) {
    setExperiences((prev) => prev.filter((_, i) => i !== index));
  }

  const previewProfile: StudentProfileBase = {
    ...initialProfile,
    displayName: displayName || initialProfile.firstName,
    university,
    degreeLevel,
    major,
    graduationYear: graduationYear ? Number(graduationYear) || null : null,
    city,
    country,
    timezone,
    workMode,
    openToOtherCampuses,
    isTechnical,
    primaryRole,
    skills,
    elevatorPitch,
    impressiveAccomplishment,
    experiences,
    githubUrl,
    linkedinUrl,
    portfolioUrl,
    xUrl,
    introVideoUrl,
    ideaStatus,
    projectTitle,
    projectPitch,
    projectStage,
    projectDomains,
    lookingForRoles,
    lookingForSummary,
    commitmentLevel,
    hoursPerWeek,
    compensationExpectation,
    isActive,
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setFieldErrors({});
    setSavedNotice(false);

    const cleanExperiences = experiences.filter(
      (ex) => ex.title.trim() && ex.org.trim(),
    );

    const payload = {
      displayName,
      university,
      degreeLevel,
      major,
      graduationYear: graduationYear.trim()
        ? Number(graduationYear.trim())
        : null,
      city,
      country,
      timezone,
      workMode,
      openToOtherCampuses,
      isTechnical,
      primaryRole,
      skills,
      elevatorPitch,
      impressiveAccomplishment,
      experiences: cleanExperiences,
      githubUrl,
      linkedinUrl,
      portfolioUrl,
      xUrl,
      introVideoUrl,
      ideaStatus,
      projectTitle,
      projectPitch,
      projectStage,
      projectDomains,
      lookingForRoles,
      lookingForSummary,
      commitmentLevel,
      hoursPerWeek: Number(hoursPerWeek),
      compensationExpectation,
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
        setErrorMsg(data.error ?? "Please fix the errors below.");
        setFieldErrors(data.fieldErrors ?? {});
        setTab("edit");
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      if (mode === "onboarding") {
        router.push("/discover");
        router.refresh();
      } else {
        setSavedNotice(true);
        router.refresh();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch {
      setErrorMsg("Network error while saving your profile.");
    } finally {
      setSaving(false);
    }
  }

  function renderFieldError(name: string) {
    const err = fieldErrors[name]?.[0];
    if (!err) return null;
    return <p className="mt-1 text-[12px] text-[#b91c1c]">{err}</p>;
  }

  async function handleDeleteAccount() {
    const confirmed = window.confirm(
      "Permanently delete your PeerFok profile, invites, and messages?",
    );
    if (!confirmed) return;
    setSaving(true);
    try {
      const res = await fetch("/api/profile", { method: "DELETE" });
      if (res.ok) {
        router.push("/");
        router.refresh();
      } else {
        setErrorMsg("Could not delete account. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Toolbar: Edit vs Preview toggle (YC-style) */}
      <div className="flex flex-col gap-3 border-b border-[#e6e1f2] pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#09090b]">
            {mode === "onboarding"
              ? "Complete your student builder profile"
              : "Your builder profile"}
          </h1>
          <p className="mt-1 text-[13.5px] text-[#6b647d]">
            {mode === "onboarding"
              ? "Fill out these details once so PeerFok can match you with complementary teammates."
              : "Keep your details sharp. Switch to Preview to see exactly how other students view your card."}
          </p>
        </div>

        <div className="inline-flex shrink-0 rounded-[6px] border border-[#cfc6e4] bg-[#faf8ff] p-0.5">
          <button
            type="button"
            onClick={() => setTab("edit")}
            className={`inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
              tab === "edit"
                ? "bg-white text-[#09090b] shadow-[0_1px_1px_rgba(0,0,0,0.06)]"
                : "text-[#6b647d] hover:text-[#09090b]"
            }`}
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={() => setTab("preview")}
            className={`inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
              tab === "preview"
                ? "bg-white text-[#09090b] shadow-[0_1px_1px_rgba(0,0,0,0.06)]"
                : "text-[#6b647d] hover:text-[#09090b]"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Preview</span>
          </button>
        </div>
      </div>

      {/* Status banners */}
      {errorMsg ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[6px] border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] text-[#b91c1c]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">{errorMsg}</p>
          </div>
        </div>
      ) : null}

      {savedNotice ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[6px] border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-3 text-[13px] font-medium text-[#15803d]"
        >
          <Check className="h-4 w-4 shrink-0" />
          <span>Profile updated. Changes are live in Discovery.</span>
        </div>
      ) : null}

      {tab === "preview" ? (
        <div className="space-y-4">
          <div className="rounded-[6px] border border-[#ddd6fe] bg-[#f5f3ff] px-4 py-2.5 text-[12.5px] text-[#6d28d9]">
            Preview mode: This is how your profile appears to other students
            before matching (your Telegram handle stays locked until mutual
            acceptance).
          </div>
          <ProfileCard profile={previewProfile} />
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setTab("edit")}
              className="pf-btn-secondary"
            >
              Back to editing
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Verified Telegram strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#e6e1f2] bg-[#faf8ff] px-5 py-3.5 text-[13px]">
            <div className="flex items-center gap-2">
              <Send className="h-4 w-4 text-[#6d28d9]" />
              <span className="font-medium text-[#09090b]">
                Verified Telegram account:
              </span>
              <span className="font-mono text-[#6d28d9]">
                {initialProfile.telegramUsername
                  ? `@${initialProfile.telegramUsername}`
                  : `ID ${initialProfile.telegramId}`}
              </span>
            </div>
            <span className="text-[12px] text-[#6b647d]">
              Hidden from other students until mutual match
            </span>
          </div>

          {/* 01 Identity & Academics */}
          <section className="pf-card p-5 sm:p-6 space-y-5">
            <div className="border-b border-[#e6e1f2] pb-3">
              <h2 className="text-[17px] font-bold text-[#09090b]">
                Identity &amp; academics
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="displayName"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  Display name *
                </label>
                <input
                  id="displayName"
                  className="pf-input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Selam Bekele"
                  required
                />
                {renderFieldError("displayName")}
              </div>

              <div>
                <label
                  htmlFor="university"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  University / School *
                </label>
                <input
                  id="university"
                  className="pf-input"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  placeholder="e.g. Addis Ababa University"
                  required
                />
                {renderFieldError("university")}
              </div>

              <div>
                <label
                  htmlFor="degreeLevel"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  Degree level *
                </label>
                <select
                  id="degreeLevel"
                  className="pf-input"
                  value={degreeLevel}
                  onChange={(e) =>
                    setDegreeLevel(e.target.value as DegreeLevel)
                  }
                >
                  {DEGREE_LEVELS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="major"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  Major / Focus area *
                </label>
                <input
                  id="major"
                  className="pf-input"
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  placeholder="e.g. Computer Science"
                  required
                />
                {renderFieldError("major")}
              </div>

              <div>
                <label
                  htmlFor="graduationYear"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  Graduation year
                </label>
                <input
                  id="graduationYear"
                  type="number"
                  min={2020}
                  max={2036}
                  className="pf-input"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  placeholder="2027"
                />
                {renderFieldError("graduationYear")}
              </div>
            </div>
          </section>

          {/* 02 Location & Work mode */}
          <section className="pf-card p-5 sm:p-6 space-y-5">
            <div className="border-b border-[#e6e1f2] pb-3">
              <h2 className="text-[17px] font-bold text-[#09090b]">
                Location &amp; collaboration
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="city"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  City *
                </label>
                <input
                  id="city"
                  className="pf-input"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Addis Ababa"
                  required
                />
                {renderFieldError("city")}
              </div>
              <div>
                <label
                  htmlFor="country"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  Country *
                </label>
                <input
                  id="country"
                  className="pf-input"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. Ethiopia"
                  required
                />
                {renderFieldError("country")}
              </div>
              <div>
                <label
                  htmlFor="timezone"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  Timezone
                </label>
                <select
                  id="timezone"
                  className="pf-input"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                >
                  {TIMEZONES.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[12.5px] font-semibold text-[#09090b]">
                Preferred collaboration mode *
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {WORK_MODES.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setWorkMode(opt.value)}
                    className={`rounded-[6px] border px-3.5 py-2.5 text-left text-[13px] font-medium transition-colors ${
                      workMode === opt.value
                        ? "border-[#6d28d9] bg-[#f5f3ff] text-[#6d28d9]"
                        : "border-[#cfc6e4] bg-white text-[#3f3b4d] hover:bg-[#faf8ff]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-[13px] text-[#3f3b4d] cursor-pointer">
              <input
                type="checkbox"
                checked={openToOtherCampuses}
                onChange={(e) => setOpenToOtherCampuses(e.target.checked)}
                className="h-4 w-4 accent-[#6d28d9]"
              />
              <span>Open to collaborating with students from other universities</span>
            </label>
          </section>

          {/* 03 Builder Background */}
          <section className="pf-card p-5 sm:p-6 space-y-5">
            <div className="border-b border-[#e6e1f2] pb-3">
              <h2 className="text-[17px] font-bold text-[#09090b]">
                Builder profile
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <p className="text-[12.5px] font-semibold text-[#09090b]">
                  Are you technical? *
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIsTechnical(true)}
                    className={`rounded-[6px] border px-3 py-2.5 text-left text-[13px] transition-colors ${
                      isTechnical
                        ? "border-[#6d28d9] bg-[#f5f3ff] text-[#6d28d9] font-semibold"
                        : "border-[#cfc6e4] bg-white text-[#3f3b4d] hover:bg-[#faf8ff]"
                    }`}
                  >
                    Yes — I write code / build
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsTechnical(false)}
                    className={`rounded-[6px] border px-3 py-2.5 text-left text-[13px] transition-colors ${
                      !isTechnical
                        ? "border-[#6d28d9] bg-[#f5f3ff] text-[#6d28d9] font-semibold"
                        : "border-[#cfc6e4] bg-white text-[#3f3b4d] hover:bg-[#faf8ff]"
                    }`}
                  >
                    No — design / product / biz
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="primaryRole"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  Primary role *
                </label>
                <select
                  id="primaryRole"
                  className="pf-input"
                  value={primaryRole}
                  onChange={(e) =>
                    setPrimaryRole(e.target.value as PrimaryRole)
                  }
                >
                  {PRIMARY_ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[12.5px] font-semibold text-[#09090b]">
                  Skills &amp; stack * ({skills.length}/16)
                </label>
              </div>
              {skills.length > 0 ? (
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {skills.map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className="inline-flex items-center gap-1 rounded-[6px] border border-[#ddd6fe] bg-[#f5f3ff] px-2 py-0.5 font-mono text-[11.5px] font-medium text-[#6d28d9] hover:bg-[#ede9fe]"
                    >
                      <span>{skill}</span>
                      <X className="h-3 w-3" />
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="flex gap-2 mb-3">
                <input
                  className="pf-input max-w-xs"
                  placeholder="Add a custom skill…"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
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
                  className="pf-btn-secondary shrink-0 px-3 text-[13px]"
                >
                  Add
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_SKILLS.filter((s) => !skills.includes(s)).map(
                  (skill) => (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      className="rounded-[6px] border border-[#e6e1f2] bg-[#faf8ff] px-2 py-0.5 font-mono text-[11px] text-[#3f3b4d] hover:border-[#cfc6e4] hover:bg-white"
                    >
                      + {skill}
                    </button>
                  ),
                )}
              </div>
              {renderFieldError("skills")}
            </div>

            <div>
              <div className="flex justify-between mb-1.5">
                <label
                  htmlFor="elevatorPitch"
                  className="text-[12.5px] font-semibold text-[#09090b]"
                >
                  Intro / Elevator pitch *
                </label>
                <span className="font-mono text-[11px] text-[#6b647d]">
                  {elevatorPitch.length}/600
                </span>
              </div>
              <textarea
                id="elevatorPitch"
                rows={3}
                maxLength={600}
                className="pf-input"
                value={elevatorPitch}
                onChange={(e) => setElevatorPitch(e.target.value)}
                placeholder="Briefly describe what you study, what you enjoy building, and how you work on teams."
                required
              />
              {renderFieldError("elevatorPitch")}
            </div>

            <div>
              <div className="flex justify-between mb-1.5">
                <label
                  htmlFor="impressiveAccomplishment"
                  className="text-[12.5px] font-semibold text-[#09090b]"
                >
                  Impressive thing you&apos;ve built or accomplished *
                </label>
                <span className="font-mono text-[11px] text-[#6b647d]">
                  {impressiveAccomplishment.length}/1000
                </span>
              </div>
              <textarea
                id="impressiveAccomplishment"
                rows={4}
                maxLength={1000}
                className="pf-input"
                value={impressiveAccomplishment}
                onChange={(e) => setImpressiveAccomplishment(e.target.value)}
                placeholder="Share a concrete project, hackathon result, research paper, open-source repo, club launch, or metric you're proud of."
                required
              />
              {renderFieldError("impressiveAccomplishment")}
            </div>

            {/* Experience rows */}
            <div className="space-y-3 border-t border-[#e6e1f2] pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[12.5px] font-semibold text-[#09090b]">
                    Experience, internships &amp; past projects
                  </p>
                  <p className="text-[12px] text-[#6b647d]">
                    Optional · Up to 6 entries
                  </p>
                </div>
                {experiences.length < 6 ? (
                  <button
                    type="button"
                    onClick={addExperience}
                    className="pf-btn-secondary px-3 py-1.5 text-[12px]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add entry</span>
                  </button>
                ) : null}
              </div>

              {experiences.map((ex, idx) => (
                <div
                  key={idx}
                  className="rounded-[6px] border border-[#e6e1f2] bg-[#faf8ff] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold uppercase text-[#6b647d]">
                      Entry {idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeExperience(idx)}
                      className="inline-flex items-center gap-1 text-[12px] text-[#b91c1c] hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <input
                      className="pf-input"
                      placeholder="Role / Project title"
                      value={ex.title}
                      onChange={(e) =>
                        updateExperience(idx, { title: e.target.value })
                      }
                    />
                    <input
                      className="pf-input"
                      placeholder="Org, lab, or club"
                      value={ex.org}
                      onChange={(e) =>
                        updateExperience(idx, { org: e.target.value })
                      }
                    />
                    <input
                      className="pf-input"
                      placeholder="e.g. Summer 2026"
                      value={ex.period}
                      onChange={(e) =>
                        updateExperience(idx, { period: e.target.value })
                      }
                    />
                  </div>
                  <textarea
                    rows={2}
                    maxLength={400}
                    className="pf-input"
                    placeholder="What did you build or achieve?"
                    value={ex.summary}
                    onChange={(e) =>
                      updateExperience(idx, { summary: e.target.value })
                    }
                  />
                </div>
              ))}
            </div>
          </section>

          {/* 04 Project & Idea Status */}
          <section className="pf-card p-5 sm:p-6 space-y-5">
            <div className="border-b border-[#e6e1f2] pb-3">
              <h2 className="text-[17px] font-bold text-[#09090b]">
                Project &amp; what you&apos;re looking for
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {IDEA_STATUSES.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setIdeaStatus(opt.value)}
                  className={`rounded-[6px] border p-3.5 text-left transition-colors ${
                    ideaStatus === opt.value
                      ? "border-[#6d28d9] bg-[#f5f3ff]"
                      : "border-[#cfc6e4] bg-white hover:bg-[#faf8ff]"
                  }`}
                >
                  <p
                    className={`text-[13px] font-bold ${
                      ideaStatus === opt.value
                        ? "text-[#6d28d9]"
                        : "text-[#09090b]"
                    }`}
                  >
                    {opt.label}
                  </p>
                  <p className="mt-1 text-[12px] leading-snug text-[#6b647d]">
                    {opt.description}
                  </p>
                </button>
              ))}
            </div>

            {ideaStatus === "have_idea" ? (
              <div className="space-y-4 rounded-[6px] border border-[#ddd6fe] bg-[#f5f3ff]/40 p-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="projectTitle"
                      className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                    >
                      Project title *
                    </label>
                    <input
                      id="projectTitle"
                      className="pf-input"
                      value={projectTitle}
                      onChange={(e) => setProjectTitle(e.target.value)}
                      placeholder="e.g. CampusSwap"
                      required
                    />
                    {renderFieldError("projectTitle")}
                  </div>
                  <div>
                    <label
                      htmlFor="projectStage"
                      className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                    >
                      Stage
                    </label>
                    <select
                      id="projectStage"
                      className="pf-input"
                      value={projectStage}
                      onChange={(e) =>
                        setProjectStage(e.target.value as ProjectStage)
                      }
                    >
                      {PROJECT_STAGES.map((st) => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between mb-1.5">
                    <label
                      htmlFor="projectPitch"
                      className="text-[12.5px] font-semibold text-[#09090b]"
                    >
                      Project pitch *
                    </label>
                    <span className="font-mono text-[11px] text-[#6b647d]">
                      {projectPitch.length}/1000
                    </span>
                  </div>
                  <textarea
                    id="projectPitch"
                    rows={3}
                    maxLength={1000}
                    className="pf-input"
                    value={projectPitch}
                    onChange={(e) => setProjectPitch(e.target.value)}
                    placeholder="What problem does it solve, who is it for, and what are you building next?"
                    required
                  />
                  {renderFieldError("projectPitch")}
                </div>
              </div>
            ) : null}

            <div>
              <p className="text-[12.5px] font-semibold text-[#09090b] mb-2">
                Domains of interest * ({projectDomains.length}/6)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PROJECT_DOMAINS.map((domain) => {
                  const selected = projectDomains.includes(domain);
                  return (
                    <button
                      key={domain}
                      type="button"
                      onClick={() => toggleDomain(domain)}
                      className={`rounded-[6px] border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                        selected
                          ? "border-[#6d28d9] bg-[#f5f3ff] text-[#6d28d9]"
                          : "border-[#e6e1f2] bg-white text-[#3f3b4d] hover:bg-[#faf8ff]"
                      }`}
                    >
                      {selected ? "✓ " : ""}
                      {domain}
                    </button>
                  );
                })}
              </div>
              {renderFieldError("projectDomains")}
            </div>

            <div>
              <p className="text-[12.5px] font-semibold text-[#09090b] mb-2">
                Roles you&apos;re looking for in a peer *
              </p>
              <div className="flex flex-wrap gap-1.5">
                {PRIMARY_ROLES.map((r) => {
                  const selected = lookingForRoles.includes(r.value);
                  return (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => toggleLookingForRole(r.value)}
                      className={`rounded-[6px] border px-2.5 py-1 text-[12px] font-medium transition-colors ${
                        selected
                          ? "border-[#6d28d9] bg-[#f5f3ff] text-[#6d28d9]"
                          : "border-[#e6e1f2] bg-white text-[#3f3b4d] hover:bg-[#faf8ff]"
                      }`}
                    >
                      {selected ? "✓ " : ""}
                      {r.label}
                    </button>
                  );
                })}
              </div>
              {renderFieldError("lookingForRoles")}
            </div>

            <div>
              <div className="flex justify-between mb-1.5">
                <label
                  htmlFor="lookingForSummary"
                  className="text-[12.5px] font-semibold text-[#09090b]"
                >
                  What are you looking for in a project peer? *
                </label>
                <span className="font-mono text-[11px] text-[#6b647d]">
                  {lookingForSummary.length}/600
                </span>
              </div>
              <textarea
                id="lookingForSummary"
                rows={3}
                maxLength={600}
                className="pf-input"
                value={lookingForSummary}
                onChange={(e) => setLookingForSummary(e.target.value)}
                placeholder="Describe complementary strengths, working style, or timeline you want in a teammate."
                required
              />
              {renderFieldError("lookingForSummary")}
            </div>
          </section>

          {/* 05 Commitment & Links */}
          <section className="pf-card p-5 sm:p-6 space-y-5">
            <div className="border-b border-[#e6e1f2] pb-3">
              <h2 className="text-[17px] font-bold text-[#09090b]">
                Commitment &amp; links
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="commitmentLevel"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  Commitment level *
                </label>
                <select
                  id="commitmentLevel"
                  className="pf-input"
                  value={commitmentLevel}
                  onChange={(e) =>
                    setCommitmentLevel(e.target.value as CommitmentLevel)
                  }
                >
                  {COMMITMENT_LEVELS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="hoursPerWeek"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  Hours per week ({hoursPerWeek}h)
                </label>
                <input
                  id="hoursPerWeek"
                  type="number"
                  min={1}
                  max={80}
                  className="pf-input"
                  value={hoursPerWeek}
                  onChange={(e) =>
                    setHoursPerWeek(Math.max(1, Math.min(80, Number(e.target.value) || 1)))
                  }
                />
              </div>
              <div>
                <label
                  htmlFor="compensationExpectation"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  Goal / Equity expectation
                </label>
                <select
                  id="compensationExpectation"
                  className="pf-input"
                  value={compensationExpectation}
                  onChange={(e) =>
                    setCompensationExpectation(
                      e.target.value as CompensationExpectation,
                    )
                  }
                >
                  {COMPENSATION_EXPECTATIONS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="githubUrl"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  GitHub URL
                </label>
                <input
                  id="githubUrl"
                  type="url"
                  className="pf-input"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/username"
                />
                {renderFieldError("githubUrl")}
              </div>
              <div>
                <label
                  htmlFor="linkedinUrl"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  LinkedIn URL
                </label>
                <input
                  id="linkedinUrl"
                  type="url"
                  className="pf-input"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                />
                {renderFieldError("linkedinUrl")}
              </div>
              <div>
                <label
                  htmlFor="portfolioUrl"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  Portfolio / Website URL
                </label>
                <input
                  id="portfolioUrl"
                  type="url"
                  className="pf-input"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://your-site.com"
                />
                {renderFieldError("portfolioUrl")}
              </div>
              <div>
                <label
                  htmlFor="introVideoUrl"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  Intro video URL (YouTube or Loom)
                </label>
                <input
                  id="introVideoUrl"
                  type="url"
                  className="pf-input"
                  value={introVideoUrl}
                  onChange={(e) => setIntroVideoUrl(e.target.value)}
                  placeholder="https://www.loom.com/share/..."
                />
                {renderFieldError("introVideoUrl")}
              </div>
              <div>
                <label
                  htmlFor="xUrl"
                  className="block text-[12.5px] font-semibold text-[#09090b] mb-1.5"
                >
                  X / Twitter URL
                </label>
                <input
                  id="xUrl"
                  type="url"
                  className="pf-input"
                  value={xUrl}
                  onChange={(e) => setXUrl(e.target.value)}
                  placeholder="https://x.com/username"
                />
                {renderFieldError("xUrl")}
              </div>
            </div>

            {mode === "edit" ? (
              <label className="flex items-start gap-2.5 border-t border-[#e6e1f2] pt-4 text-[13px] text-[#3f3b4d] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#6d28d9]"
                />
                <span>
                  <strong className="text-[#09090b]">
                    Show my profile in Discovery
                  </strong>
                  <span className="block text-[12px] text-[#6b647d]">
                    Uncheck to pause visibility during exams without deleting
                    your matches.
                  </span>
                </span>
              </label>
            ) : null}
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setTab("preview")}
                className="pf-btn-secondary"
              >
                <Eye className="h-4 w-4" />
                <span>Preview card</span>
              </button>
              {mode === "edit" ? (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleDeleteAccount()}
                  className="text-[13px] font-medium text-[#b91c1c] hover:underline disabled:opacity-50"
                >
                  Delete account
                </button>
              ) : null}
            </div>
            <button
              type="submit"
              disabled={saving}
              className="pf-btn-primary px-6 py-2.5"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving…</span>
                </>
              ) : (
                <span>
                  {mode === "onboarding"
                    ? "Publish profile & start matching →"
                    : "Save changes"}
                </span>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
