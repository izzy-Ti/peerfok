"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Search } from "lucide-react";
import {
  PRIMARY_ROLES,
  PROJECT_DOMAINS,
  PROJECT_STAGES,
  getLabel,
  getRoleShort,
} from "@/lib/constants";
import type { PublicProjectListing } from "@/lib/types";
import { Avatar } from "./Avatar";

export function ProjectsBoardClient({
  initialProjects,
  isAuthenticated,
}: {
  initialProjects: PublicProjectListing[];
  isAuthenticated: boolean;
}) {
  const [q, setQ] = useState("");
  const [domain, setDomain] = useState("all");
  const [stage, setStage] = useState("all");
  const [role, setRole] = useState("all");

  const filtered = initialProjects.filter((p) => {
    if (domain !== "all" && !p.projectDomains.includes(domain)) return false;
    if (stage !== "all" && p.projectStage !== stage) return false;
    if (role !== "all" && !p.lookingForRoles.includes(role as never)) return false;
    if (q.trim()) {
      const needle = q.trim().toLowerCase();
      const hay = [
        p.projectTitle,
        p.projectPitch,
        p.ownerUniversity,
        p.lookingForSummary,
        ...p.projectDomains,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8f88a2]" />
          <input
            className="pf-input pl-9"
            placeholder="Search projects or schools"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <select
          className="pf-input"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
        >
          <option value="all">All domains</option>
          {PROJECT_DOMAINS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select
          className="pf-input"
          value={stage}
          onChange={(e) => setStage(e.target.value)}
        >
          <option value="all">All stages</option>
          {PROJECT_STAGES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        <select
          className="pf-input"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="all">Any needed role</option>
          {PRIMARY_ROLES.map((r) => (
            <option key={r.value} value={r.value}>
              Needs {r.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="pf-card p-12 text-center text-[14.5px] text-[#6b647d]">
          No projects match those filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((proj) => (
            <article
              key={proj.ownerId}
              className="pf-card flex flex-col justify-between p-6 sm:p-7"
            >
              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-[19px] font-bold tracking-tight text-[#09090b]">
                    {proj.projectTitle}
                  </h2>
                  <span className="shrink-0 text-[12px] font-medium text-[#6b647d]">
                    {getLabel(PROJECT_STAGES, proj.projectStage)}
                  </span>
                </div>

                <p className="text-[14px] leading-relaxed text-[#3f3b4d]">
                  {proj.projectPitch}
                </p>

                <p className="pt-1 text-[13px] font-semibold text-[#6d28d9]">
                  Needs {proj.lookingForRoles.map(getRoleShort).join(", ")}
                  <span className="font-normal text-[#6b647d]">
                    {" · "}
                    {proj.hoursPerWeek} hrs/wk
                  </span>
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#e6e1f2] pt-4">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar
                    name={proj.ownerDisplayName}
                    photoUrl={proj.ownerPhotoUrl}
                    size="xs"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-semibold text-[#09090b]">
                      {proj.ownerDisplayName}
                    </p>
                    <p className="truncate text-[11.5px] text-[#6b647d]">
                      {proj.ownerUniversity}
                    </p>
                  </div>
                </div>

                {isAuthenticated ? (
                  <Link
                    href={`/students/${proj.ownerId}`}
                    className="shrink-0 text-[13px] font-semibold text-[#6d28d9] hover:underline"
                  >
                    View →
                  </Link>
                ) : (
                  <Link
                    href="/login"
                    className="inline-flex shrink-0 items-center gap-1.5 text-[12.5px] font-semibold text-[#6d28d9] hover:underline"
                  >
                    <Lock className="h-3 w-3" />
                    <span>Connect</span>
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
