"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  LayoutList,
  Loader2,
  RotateCcw,
  Search,
  Send,
  SlidersHorizontal,
  SkipForward,
  X,
} from "lucide-react";
import {
  COMMITMENT_LEVELS,
  IDEA_STATUSES,
  PRIMARY_ROLES,
  PROJECT_DOMAINS,
  WORK_MODES,
} from "@/lib/constants";
import type { PeerProfile } from "@/lib/types";
import { ProfileCard } from "./ProfileCard";
import { InviteModal } from "./InviteModal";

export function DiscoverClient({
  initialPeers,
  viewerUniversity,
}: {
  initialPeers: PeerProfile[];
  viewerUniversity: string;
}) {
  const [peers, setPeers] = useState<PeerProfile[]>(initialPeers);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState<"spotlight" | "list">("spotlight");
  const [index, setIndex] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [toast, setToast] = useState<string>("");

  // Filters
  const [q, setQ] = useState("");
  const [technical, setTechnical] = useState<"all" | "technical" | "non_technical">("all");
  const [role, setRole] = useState("all");
  const [ideaStatus, setIdeaStatus] = useState("all");
  const [commitment, setCommitment] = useState("all");
  const [workMode, setWorkMode] = useState("all");
  const [domain, setDomain] = useState("all");
  const [sameUniversity, setSameUniversity] = useState(false);
  const [includeDemo, setIncludeDemo] = useState(true);
  const [savedOnly, setSavedOnly] = useState(false);

  const [inviteTarget, setInviteTarget] = useState<PeerProfile | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? "" : cur)), 3200);
  }, []);

  const fetchPeers = useCallback(
    async (overrides?: { includeSkipped?: boolean }) => {
      setLoading(true);
      try {
        const sp = new URLSearchParams();
        if (q.trim()) sp.set("q", q.trim());
        if (technical !== "all") sp.set("technical", technical);
        if (role !== "all") sp.set("role", role);
        if (ideaStatus !== "all") sp.set("ideaStatus", ideaStatus);
        if (commitment !== "all") sp.set("commitment", commitment);
        if (workMode !== "all") sp.set("workMode", workMode);
        if (domain !== "all") sp.set("domain", domain);
        if (sameUniversity) sp.set("sameUniversity", "true");
        if (!includeDemo) sp.set("includeDemo", "false");
        if (savedOnly) sp.set("savedOnly", "true");
        if (overrides?.includeSkipped) sp.set("includeSkipped", "true");

        const res = await fetch(`/api/peers?${sp.toString()}`);
        if (!res.ok) return;
        const data = (await res.json()) as { peers: PeerProfile[] };
        setPeers(data.peers);
        setIndex(0);
      } finally {
        setLoading(false);
      }
    },
    [
      q,
      technical,
      role,
      ideaStatus,
      commitment,
      workMode,
      domain,
      sameUniversity,
      includeDemo,
      savedOnly,
    ],
  );

  // Re-fetch when filters change (skip initial mount).
  const hasMountedRef = useRef(false);
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    const timer = setTimeout(() => {
      void fetchPeers();
    }, 180);
    return () => clearTimeout(timer);
  }, [fetchPeers]);

  function resetFilters() {
    setQ("");
    setTechnical("all");
    setRole("all");
    setIdeaStatus("all");
    setCommitment("all");
    setWorkMode("all");
    setDomain("all");
    setSameUniversity(false);
    setIncludeDemo(true);
    setSavedOnly(false);
  }

  async function resetSkipped() {
    setLoading(true);
    try {
      await fetch("/api/peers/skipped", { method: "DELETE" });
      await fetchPeers();
      showToast("Cleared skipped profiles.");
    } finally {
      setLoading(false);
    }
  }

  async function toggleSave(peer: PeerProfile) {
    setBusyId(peer.id);
    try {
      const res = await fetch(`/api/peers/${peer.id}/save`, {
        method: peer.isSaved ? "DELETE" : "POST",
      });
      if (!res.ok) return;
      const nextSaved = !peer.isSaved;
      setPeers((prev) =>
        prev
          .map((p) => (p.id === peer.id ? { ...p, isSaved: nextSaved } : p))
          .filter((p) => (savedOnly ? p.isSaved : true)),
      );
      showToast(nextSaved ? `Saved ${peer.displayName}.` : "Removed from saved.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleSkip(peer: PeerProfile) {
    setBusyId(peer.id);
    try {
      const res = await fetch(`/api/peers/${peer.id}/skip`, {
        method: "POST",
      });
      if (!res.ok) return;
      setPeers((prev) => {
        const next = prev.filter((p) => p.id !== peer.id);
        setIndex((i) => Math.min(i, Math.max(0, next.length - 1)));
        return next;
      });
      showToast(`Skipped ${peer.displayName}.`);
    } finally {
      setBusyId(null);
    }
  }

  const currentPeer = peers[index] ?? null;

  function renderActionFooter(peer: PeerProfile) {
    const isBusy = busyId === peer.id;
    const inv = peer.inviteState;

    return (
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleSkip(peer)}
            className="pf-btn-secondary px-3 py-1.5 text-[12.5px]"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>Skip</span>
          </button>
          <button
            type="button"
            disabled={isBusy}
            onClick={() => toggleSave(peer)}
            className={`pf-btn-secondary px-3 py-1.5 text-[12.5px] ${
              peer.isSaved
                ? "border-[#ddd6fe] bg-[#f5f3ff] text-[#6d28d9]"
                : ""
            }`}
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${peer.isSaved ? "fill-current" : ""}`}
            />
            <span>{peer.isSaved ? "Saved" : "Save"}</span>
          </button>
          <Link
            href={`/students/${peer.id}`}
            className="pf-btn-secondary px-3 py-1.5 text-[12.5px]"
          >
            Full profile
          </Link>
        </div>

        <div className="flex items-center gap-2">
          {peer.isMatched ? (
            <Link
              href="/matches"
              className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#bbf7d0] bg-[#f0fdf4] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#15803d] hover:bg-[#dcfce7]"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Matched · Open chat</span>
            </Link>
          ) : inv?.status === "pending" && inv.direction === "sent" ? (
            <span className="inline-flex items-center gap-1.5 rounded-[6px] border border-[#ddd6fe] bg-[#f5f3ff] px-3.5 py-1.5 text-[12.5px] font-semibold text-[#6d28d9]">
              Invite pending
            </span>
          ) : inv?.status === "pending" && inv.direction === "received" ? (
            <Link
              href="/matches"
              className="pf-btn-primary px-3.5 py-1.5 text-[12.5px]"
            >
              Review incoming invite →
            </Link>
          ) : inv?.status === "declined" && inv.direction === "sent" ? (
            <span className="rounded-[6px] border border-[#e6e1f2] bg-[#f3effc] px-3 py-1.5 text-[12px] text-[#6b647d]">
              Invite declined
            </span>
          ) : (
            <button
              type="button"
              onClick={() => setInviteTarget(peer)}
              className="pf-btn-primary px-4 py-1.5 text-[12.5px]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send invite</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  const filterPanel = (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#e6e1f2] pb-2.5">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#09090b]">
          Filters
        </span>
        <button
          type="button"
          onClick={resetFilters}
          className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#6d28d9] hover:underline"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      <div>
        <label
          htmlFor="filter-q"
          className="block text-[11.5px] font-semibold text-[#3f3b4d] mb-1"
        >
          Search
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8f88a2]" />
          <input
            id="filter-q"
            className="pf-input pl-8 py-1.5 text-[13px]"
            placeholder="Skill, school, idea…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="filter-technical"
          className="block text-[11.5px] font-semibold text-[#3f3b4d] mb-1"
        >
          Background
        </label>
        <select
          id="filter-technical"
          className="pf-input py-1.5 text-[13px]"
          value={technical}
          onChange={(e) =>
            setTechnical(e.target.value as "all" | "technical" | "non_technical")
          }
        >
          <option value="all">All backgrounds</option>
          <option value="technical">Technical only</option>
          <option value="non_technical">Non-technical only</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-role"
          className="block text-[11.5px] font-semibold text-[#3f3b4d] mb-1"
        >
          Role
        </label>
        <select
          id="filter-role"
          className="pf-input py-1.5 text-[13px]"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="all">Any role</option>
          {PRIMARY_ROLES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-idea"
          className="block text-[11.5px] font-semibold text-[#3f3b4d] mb-1"
        >
          Idea status
        </label>
        <select
          id="filter-idea"
          className="pf-input py-1.5 text-[13px]"
          value={ideaStatus}
          onChange={(e) => setIdeaStatus(e.target.value)}
        >
          <option value="all">Any idea status</option>
          {IDEA_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-commitment"
          className="block text-[11.5px] font-semibold text-[#3f3b4d] mb-1"
        >
          Commitment
        </label>
        <select
          id="filter-commitment"
          className="pf-input py-1.5 text-[13px]"
          value={commitment}
          onChange={(e) => setCommitment(e.target.value)}
        >
          <option value="all">Any commitment</option>
          {COMMITMENT_LEVELS.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-workmode"
          className="block text-[11.5px] font-semibold text-[#3f3b4d] mb-1"
        >
          Collaboration mode
        </label>
        <select
          id="filter-workmode"
          className="pf-input py-1.5 text-[13px]"
          value={workMode}
          onChange={(e) => setWorkMode(e.target.value)}
        >
          <option value="all">In-person, hybrid, or remote</option>
          {WORK_MODES.map((w) => (
            <option key={w.value} value={w.value}>
              {w.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-domain"
          className="block text-[11.5px] font-semibold text-[#3f3b4d] mb-1"
        >
          Domain
        </label>
        <select
          id="filter-domain"
          className="pf-input py-1.5 text-[13px]"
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
      </div>

      <div className="space-y-2 border-t border-[#e6e1f2] pt-3 text-[12.5px] text-[#3f3b4d]">
        {viewerUniversity ? (
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={sameUniversity}
              onChange={(e) => setSameUniversity(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#6d28d9]"
            />
            <span className="truncate">Only {viewerUniversity}</span>
          </label>
        ) : null}
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={savedOnly}
            onChange={(e) => setSavedOnly(e.target.checked)}
            className="h-3.5 w-3.5 accent-[#6d28d9]"
          />
          <span>Saved profiles only</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={includeDemo}
            onChange={(e) => setIncludeDemo(e.target.checked)}
            className="h-3.5 w-3.5 accent-[#6d28d9]"
          />
          <span>Include sample profiles</span>
        </label>
        <button
          type="button"
          onClick={() => void resetSkipped()}
          className="pt-1 text-[12px] font-medium text-[#6d28d9] hover:underline"
        >
          Reset skipped profiles
        </button>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Desktop filter rail */}
      <aside className="hidden lg:block lg:col-span-3">
        <div className="pf-card sticky top-20 p-4">{filterPanel}</div>
      </aside>

      {/* Mobile filter drawer */}
      {mobileFiltersOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="flex-1 bg-black/35"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="w-[300px] max-w-[85vw] overflow-y-auto border-l border-[#e6e1f2] bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-bold text-[#09090b]">
                Filter peers
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 text-[#6b647d]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {filterPanel}
          </div>
        </div>
      ) : null}

      {/* Main feed */}
      <section className="lg:col-span-9 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e1f2] pb-3.5">
          <div>
            <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#09090b]">
              Discover student peers
            </h1>
                <p className="text-[13px] text-[#6b647d]">
                  {loading
                    ? "Updating…"
                    : `${peers.length} ${peers.length === 1 ? "student" : "students"}`}
                </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="pf-btn-secondary lg:hidden px-3 py-1.5 text-[12.5px]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filters</span>
            </button>

            <div className="inline-flex rounded-[6px] border border-[#cfc6e4] bg-[#faf8ff] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("spotlight")}
                className={`inline-flex items-center gap-1 rounded-[6px] px-2.5 py-1 text-[12px] font-semibold ${
                  viewMode === "spotlight"
                    ? "bg-white text-[#09090b] shadow-[0_1px_1px_rgba(0,0,0,0.06)]"
                    : "text-[#6b647d] hover:text-[#09090b]"
                }`}
              >
                <span>One by one</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1 rounded-[6px] px-2.5 py-1 text-[12px] font-semibold ${
                  viewMode === "list"
                    ? "bg-white text-[#09090b] shadow-[0_1px_1px_rgba(0,0,0,0.06)]"
                    : "text-[#6b647d] hover:text-[#09090b]"
                }`}
              >
                <LayoutList className="h-3 w-3" />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>

        {toast ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-[6px] border border-[#bbf7d0] bg-[#f0fdf4] px-3.5 py-2 text-[12.5px] font-medium text-[#15803d]"
          >
            <Check className="h-3.5 w-3.5 shrink-0" />
            <span>{toast}</span>
          </div>
        ) : null}

        {loading && peers.length === 0 ? (
          <div className="pf-card flex h-[320px] items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin text-[#6d28d9]" />
          </div>
        ) : peers.length === 0 ? (
          <div className="pf-card p-10 text-center space-y-3">
            <h2 className="text-[17px] font-bold text-[#09090b]">
              No matching student profiles right now
            </h2>
            <p className="mx-auto max-w-md text-[13.5px] text-[#6b647d]">
              Try loosening one of your filters or include previously skipped
              profiles to browse again.
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={resetFilters}
                className="pf-btn-secondary text-[13px]"
              >
                Reset filters
              </button>
              <button
                type="button"
                onClick={() => void fetchPeers({ includeSkipped: true })}
                className="pf-btn-primary text-[13px]"
              >
                Include skipped profiles
              </button>
            </div>
          </div>
        ) : viewMode === "spotlight" && currentPeer ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-[12.5px] text-[#6b647d]">
              <span className="font-mono">
                Profile {index + 1} of {peers.length}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => setIndex((i) => Math.max(0, i - 1))}
                  className="pf-btn-secondary px-2.5 py-1 text-[12px]"
                  aria-label="Previous profile"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  disabled={index >= peers.length - 1}
                  onClick={() =>
                    setIndex((i) => Math.min(peers.length - 1, i + 1))
                  }
                  className="pf-btn-secondary px-2.5 py-1 text-[12px]"
                  aria-label="Next profile"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <ProfileCard
              profile={currentPeer}
              matchScore={currentPeer.matchScore}
              matchReasons={currentPeer.matchReasons}
              telegramUsername={currentPeer.telegramUsername}
              isMatched={currentPeer.isMatched}
              isSaved={currentPeer.isSaved}
              detailHref={`/students/${currentPeer.id}`}
              footerSlot={renderActionFooter(currentPeer)}
            />
          </div>
        ) : (
          <div className="space-y-4">
            {peers.map((peer) => (
              <ProfileCard
                key={peer.id}
                profile={peer}
                matchScore={peer.matchScore}
                matchReasons={peer.matchReasons}
                telegramUsername={peer.telegramUsername}
                isMatched={peer.isMatched}
                isSaved={peer.isSaved}
                detailHref={`/students/${peer.id}`}
                footerSlot={renderActionFooter(peer)}
                compact
              />
            ))}
          </div>
        )}
      </section>

      {inviteTarget ? (
        <InviteModal
          targetId={inviteTarget.id}
          targetName={inviteTarget.displayName}
          projectTitle={inviteTarget.projectTitle}
          onClose={() => setInviteTarget(null)}
          onSuccess={(inviteId, note) => {
            setPeers((prev) =>
              prev.map((p) =>
                p.id === inviteTarget.id
                  ? {
                      ...p,
                      inviteState: {
                        id: inviteId,
                        direction: "sent",
                        status: "pending",
                        note,
                        createdAt: new Date().toISOString(),
                      },
                    }
                  : p,
              ),
            );
            showToast(`Invite sent to ${inviteTarget.displayName}!`);
            setInviteTarget(null);
          }}
        />
      ) : null}
    </div>
  );
}
