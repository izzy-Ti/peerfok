"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import {
  PRIMARY_ROLES,
  PROJECT_DOMAINS,
  PROJECT_STAGES,
} from "@/lib/constants";
import type { PrimaryRole, ProjectStage } from "@/lib/types";

export function NewProjectForm({
  initialTitle,
  initialPitch,
  initialStage,
  initialLookingFor,
  initialDomains,
  initialHours,
}: {
  initialTitle: string;
  initialPitch: string;
  initialStage: ProjectStage;
  initialLookingFor: PrimaryRole[];
  initialDomains: string[];
  initialHours: number;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [pitch, setPitch] = useState(initialPitch);
  const [stage, setStage] = useState<ProjectStage>(initialStage);
  const [lookingForRoles, setLookingForRoles] =
    useState<PrimaryRole[]>(initialLookingFor);
  const [domains, setDomains] = useState<string[]>(initialDomains);
  const [hoursPerWeek, setHoursPerWeek] = useState(initialHours || 10);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  function toggleRole(role: PrimaryRole) {
    setLookingForRoles((prev) =>
      prev.includes(role)
        ? prev.filter((r) => r !== role)
        : prev.length < 5
          ? [...prev, role]
          : prev,
    );
  }

  function toggleDomain(domain: string) {
    setDomains((prev) =>
      prev.includes(domain)
        ? prev.filter((d) => d !== domain)
        : prev.length < 6
          ? [...prev, domain]
          : prev,
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (lookingForRoles.length === 0) {
      setErrorMsg("Pick at least one role you need.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          pitch,
          stage,
          lookingForRoles,
          domains,
          hoursPerWeek: Number(hoursPerWeek) || 10,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setErrorMsg(data.error ?? "Could not post project.");
        return;
      }
      router.push("/projects");
      router.refresh();
    } catch {
      setErrorMsg("Network error while posting project.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[680px]">
      <Link
        href="/projects"
        className="mb-6 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#6b647d] hover:text-[#6d28d9]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to projects</span>
      </Link>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-[18px] border border-[#e6e1f2] bg-white p-6 sm:p-9"
      >
        <div>
          <h1 className="font-display text-[24px] font-black uppercase tracking-[-0.03em] text-[#09090b] sm:text-[30px]">
            Post a project
          </h1>
          <p className="mt-1.5 text-[14px] text-[#6b647d]">
            Share what you&apos;re building so the right students can connect.
          </p>
        </div>

        {errorMsg ? (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[13px] font-medium text-[#b91c1c]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        ) : null}

        <div>
          <label
            htmlFor="title"
            className="mb-1.5 block text-[13px] font-semibold text-[#09090b]"
          >
            Project name
          </label>
          <input
            id="title"
            className="pf-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. CampusSwap"
            required
          />
        </div>

        <div>
          <label
            htmlFor="pitch"
            className="mb-1.5 block text-[13px] font-semibold text-[#09090b]"
          >
            Short pitch
          </label>
          <textarea
            id="pitch"
            rows={3}
            maxLength={1000}
            className="pf-input"
            value={pitch}
            onChange={(e) => setPitch(e.target.value)}
            placeholder="What are you building and why?"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="stage"
              className="mb-1.5 block text-[13px] font-semibold text-[#09090b]"
            >
              Stage
            </label>
            <select
              id="stage"
              className="pf-input"
              value={stage}
              onChange={(e) => setStage(e.target.value as ProjectStage)}
            >
              {PROJECT_STAGES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="hours"
              className="mb-1.5 block text-[13px] font-semibold text-[#09090b]"
            >
              Hours per week
            </label>
            <input
              id="hours"
              type="number"
              min={1}
              max={80}
              className="pf-input"
              value={hoursPerWeek}
              onChange={(e) =>
                setHoursPerWeek(
                  Math.max(1, Math.min(80, Number(e.target.value) || 10)),
                )
              }
            />
          </div>
        </div>

        <div>
          <p className="mb-2 text-[13px] font-semibold text-[#09090b]">
            Who do you need?
          </p>
          <div className="flex flex-wrap gap-2">
            {PRIMARY_ROLES.slice(0, 6).map((r) => {
              const active = lookingForRoles.includes(r.value);
              return (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => toggleRole(r.value)}
                  className={`rounded-full border px-4 py-1.5 text-[13px] font-semibold transition-colors ${
                    active
                      ? "border-[#6d28d9] bg-[#6d28d9] text-white"
                      : "border-[#e6e1f2] bg-white text-[#3f3b4d] hover:border-[#6d28d9]"
                  }`}
                >
                  {r.short}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="mb-2 text-[13px] font-semibold text-[#09090b]">
            Topics <span className="font-normal text-[#6b647d]">(optional)</span>
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PROJECT_DOMAINS.slice(0, 10).map((d) => {
              const active = domains.includes(d);
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDomain(d)}
                  className={`rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
                    active
                      ? "border-[#6d28d9] bg-[#f5f3ff] text-[#6d28d9]"
                      : "border-[#e6e1f2] bg-white text-[#6b647d] hover:border-[#cfc6e4]"
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="pf-btn-dark w-full py-3.5 text-[14px]"
        >
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Posting…</span>
            </>
          ) : (
            <>
              <span>Post project</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
