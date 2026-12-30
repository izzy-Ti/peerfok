"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  Check,
  Clock,
  GraduationCap,
  Inbox,
  Loader2,
  MessageSquare,
  Send,
  X,
} from "lucide-react";
import {
  COMMITMENT_LEVELS,
  PRIMARY_ROLES,
  getLabel,
} from "@/lib/constants";
import type { ChatMessage, InviteRecord, PeerProfile } from "@/lib/types";
import { Avatar } from "./Avatar";

type TabKey = "matches" | "incoming" | "sent" | "saved";

export function MatchesClient({
  currentUserId,
  initialMatches,
  initialIncoming,
  initialSent,
  initialSaved,
}: {
  currentUserId: string;
  initialMatches: InviteRecord[];
  initialIncoming: InviteRecord[];
  initialSent: InviteRecord[];
  initialSaved: PeerProfile[];
}) {
  const router = useRouter();
  const defaultTab: TabKey =
    initialIncoming.length > 0 && initialMatches.length === 0
      ? "incoming"
      : "matches";

  const [tab, setTab] = useState<TabKey>(defaultTab);
  const [matches, setMatches] = useState(initialMatches);
  const [incoming, setIncoming] = useState(initialIncoming);
  const [sent, setSent] = useState(initialSent);
  const [saved, setSaved] = useState(initialSaved);

  const [activeMatchId, setActiveMatchId] = useState<string | null>(
    initialMatches[0]?.id ?? null,
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [draft, setDraft] = useState("");
  const [sendingMsg, setSendingMsg] = useState(false);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string>("");

  const activeMatch = matches.find((m) => m.id === activeMatchId) ?? matches[0] ?? null;
  const resolvedMatchId = activeMatch?.id ?? null;

  const loadMessages = useCallback(async (inviteId: string) => {
    setLoadingMessages(true);
    try {
      const res = await fetch(`/api/invites/${inviteId}/messages`);
      if (!res.ok) return;
      const data = (await res.json()) as { messages: ChatMessage[] };
      setMessages(data.messages);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (tab !== "matches" || !resolvedMatchId) return;
    const controller = new AbortController();
    fetch(`/api/invites/${resolvedMatchId}/messages`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { messages: ChatMessage[] } | null) => {
        if (data && !controller.signal.aborted) {
          setMessages(data.messages);
          setLoadingMessages(false);
        }
      })
      .catch(() => {
        // Ignore aborts on unmount/switch.
      });
    return () => controller.abort();
  }, [tab, resolvedMatchId]);

  async function refreshInvites() {
    const res = await fetch("/api/invites");
    if (!res.ok) return null;
    const data = (await res.json()) as {
      matches: InviteRecord[];
      incoming: InviteRecord[];
      sent: InviteRecord[];
    };
    setMatches(data.matches);
    setIncoming(data.incoming);
    setSent(data.sent);
    return data;
  }

  async function handleRespond(
    inviteId: string,
    action: "accept" | "decline" | "withdraw",
  ) {
    setBusyId(inviteId);
    setNotice("");
    try {
      const res = await fetch(`/api/invites/${inviteId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) return;
      const refreshed = await refreshInvites();
      router.refresh();
      if (action === "accept") {
        setTab("matches");
        setActiveMatchId(inviteId);
        setNotice("Match accepted! Telegram contact is now unlocked.");
        if (refreshed?.matches[0]) {
          void loadMessages(inviteId);
        }
      } else if (action === "decline") {
        setNotice("Invite declined.");
      } else {
        setNotice("Invite withdrawn.");
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMatch || !draft.trim()) return;
    setSendingMsg(true);
    try {
      const res = await fetch(`/api/invites/${activeMatch.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: draft.trim() }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { message: ChatMessage };
      setMessages((prev) => [...prev, data.message]);
      setDraft("");
    } finally {
      setSendingMsg(false);
    }
  }

  async function handleUnsave(targetId: string) {
    setBusyId(targetId);
    try {
      const res = await fetch(`/api/peers/${targetId}/save`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      setSaved((prev) => prev.filter((p) => p.id !== targetId));
    } finally {
      setBusyId(null);
    }
  }

  const tabs: { key: TabKey; label: string; count: number }[] = [
    { key: "matches", label: "Active matches", count: matches.length },
    { key: "incoming", label: "Incoming invites", count: incoming.length },
    { key: "sent", label: "Sent invites", count: sent.length },
    { key: "saved", label: "Saved", count: saved.length },
  ];

  return (
    <div className="space-y-5">
      <div className="border-b border-[#e6e1f2] pb-4">
        <h1 className="text-[24px] font-bold tracking-[-0.02em] text-[#09090b]">
          Invites &amp; matches
        </h1>
        <p className="mt-1 text-[13.5px] text-[#6b647d]">
          Accepting an invite unlocks both students&apos; Telegram handles and
          opens a private intro thread.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-[#e6e1f2]">
        {tabs.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-[13px] font-semibold transition-colors ${
                active
                  ? "border-[#6d28d9] text-[#6d28d9]"
                  : "border-transparent text-[#6b647d] hover:text-[#09090b]"
              }`}
            >
              <span>{t.label}</span>
              <span
                className={`rounded-[6px] px-1.5 py-0.5 font-mono text-[10.5px] ${
                  active
                    ? "bg-[#f5f3ff] text-[#6d28d9]"
                    : "bg-[#f3effc] text-[#3f3b4d]"
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {notice ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-[6px] border border-[#bbf7d0] bg-[#f0fdf4] px-3.5 py-2.5 text-[13px] font-medium text-[#15803d]"
        >
          <Check className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      ) : null}

      {/* Active Matches */}
      {tab === "matches" ? (
        matches.length === 0 ? (
          <div className="pf-card p-10 text-center space-y-3">
            <MessageSquare className="mx-auto h-7 w-7 text-[#8f88a2]" />
            <h2 className="text-[17px] font-bold text-[#09090b]">
              No active matches yet
            </h2>
            <p className="mx-auto max-w-md text-[13.5px] text-[#6b647d]">
              When you accept an incoming invite or another student accepts
              yours, their Telegram handle and chat thread appear right here.
            </p>
            <div className="pt-2">
              <Link href="/discover" className="pf-btn-primary text-[13px]">
                Discover peers →
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Match list */}
            <div className="pf-card divide-y divide-[#e6e1f2] lg:col-span-4 overflow-hidden self-start">
              {matches.map((m) => {
                const selected = activeMatch?.id === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setLoadingMessages(true);
                      setActiveMatchId(m.id);
                    }}
                    className={`w-full p-4 text-left transition-colors ${
                      selected
                        ? "bg-[#f5f3ff] border-l-2 border-l-[#6d28d9]"
                        : "bg-white hover:bg-[#faf8ff]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar
                        name={m.peer.displayName}
                        photoUrl={m.peer.photoUrl}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-bold text-[#09090b]">
                          {m.peer.displayName}
                        </p>
                        <p className="truncate text-[12px] text-[#6b647d]">
                          {m.peer.university}
                        </p>
                        <p className="mt-1 truncate text-[12px] text-[#3f3b4d]">
                          {m.lastMessage?.body ?? m.note}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active thread */}
            {activeMatch ? (
              <div className="pf-card flex flex-col lg:col-span-8 min-h-[440px]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6e1f2] bg-[#faf8ff] px-5 py-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      name={activeMatch.peer.displayName}
                      photoUrl={activeMatch.peer.photoUrl}
                      size="md"
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/students/${activeMatch.peer.id}`}
                        className="text-[16px] font-bold text-[#09090b] hover:text-[#6d28d9]"
                      >
                        {activeMatch.peer.displayName}
                      </Link>
                      <p className="text-[12px] text-[#6b647d]">
                        {activeMatch.peer.university} ·{" "}
                        {getLabel(PRIMARY_ROLES, activeMatch.peer.primaryRole)}
                      </p>
                    </div>
                  </div>

                  {activeMatch.peer.telegramUsername ? (
                    <a
                      href={`https://t.me/${activeMatch.peer.telegramUsername}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#6d28d9] px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-[#5b21b6]"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Message @{activeMatch.peer.telegramUsername}</span>
                    </a>
                  ) : (
                    <span className="rounded-[6px] border border-[#e6e1f2] bg-white px-2.5 py-1 text-[11.5px] text-[#6b647d]">
                      No public @username set
                    </span>
                  )}
                </div>

                {/* Initial intro note */}
                <div className="border-b border-[#e6e1f2] bg-[#f5f3ff]/50 px-5 py-3 text-[12.5px] text-[#3f3b4d]">
                  <span className="font-semibold text-[#6d28d9]">
                    Intro note:
                  </span>{" "}
                  &ldquo;{activeMatch.note}&rdquo;
                </div>

                {/* Messages */}
                <div className="flex-1 space-y-3 overflow-y-auto p-5 max-h-[380px]">
                  {loadingMessages ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-5 w-5 animate-spin text-[#6d28d9]" />
                    </div>
                  ) : messages.length === 0 ? (
                    <p className="py-8 text-center text-[13px] text-[#6b647d]">
                      Say hello below or jump straight into Telegram using the
                      button above.
                    </p>
                  ) : (
                    messages.map((msg) => {
                      const mine = msg.senderId === currentUserId;
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${mine ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[78%] rounded-[10px] px-3.5 py-2 text-[13.5px] leading-relaxed ${
                              mine
                                ? "bg-[#6d28d9] text-white"
                                : "border border-[#e6e1f2] bg-[#faf8ff] text-[#09090b]"
                            }`}
                          >
                            <p className="whitespace-pre-wrap">{msg.body}</p>
                            <p
                              className={`mt-1 font-mono text-[10px] ${
                                mine ? "text-[#ede9fe]" : "text-[#8f88a2]"
                              }`}
                            >
                              {new Date(msg.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Composer */}
                <form
                  onSubmit={handleSendMessage}
                  className="flex gap-2 border-t border-[#e6e1f2] bg-white p-3.5"
                >
                  <input
                    className="pf-input"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Write a message to coordinate a call or share a repo…"
                    maxLength={1000}
                  />
                  <button
                    type="submit"
                    disabled={sendingMsg || !draft.trim()}
                    className="pf-btn-primary shrink-0 px-4"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </div>
            ) : null}
          </div>
        )
      ) : null}

      {/* Incoming Invites */}
      {tab === "incoming" ? (
        incoming.length === 0 ? (
          <div className="pf-card p-10 text-center space-y-2">
            <Inbox className="mx-auto h-7 w-7 text-[#8f88a2]" />
            <h2 className="text-[17px] font-bold text-[#09090b]">
              No pending incoming invites
            </h2>
            <p className="text-[13.5px] text-[#6b647d]">
              Keep your project pitch sharp—students looking for your role will
              reach out here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {incoming.map((inv) => (
              <div key={inv.id} className="pf-card p-5 space-y-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <Avatar
                      name={inv.peer.displayName}
                      photoUrl={inv.peer.photoUrl}
                      size="md"
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/students/${inv.peer.id}`}
                        className="text-[16px] font-bold text-[#09090b] hover:text-[#6d28d9]"
                      >
                        {inv.peer.displayName}
                      </Link>
                      <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[12.5px] text-[#6b647d]">
                        <span className="inline-flex items-center gap-1">
                          <GraduationCap className="h-3.5 w-3.5" />
                          {inv.peer.university}
                        </span>
                        <span>·</span>
                        <span>{getLabel(PRIMARY_ROLES, inv.peer.primaryRole)}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {inv.peer.hoursPerWeek}h/wk
                        </span>
                      </p>
                      <p className="mt-2.5 rounded-[6px] border border-[#e6e1f2] bg-[#faf8ff] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-[#09090b]">
                        &ldquo;{inv.note}&rdquo;
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === inv.id}
                      onClick={() => void handleRespond(inv.id, "decline")}
                      className="pf-btn-secondary px-3.5 py-1.5 text-[12.5px]"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Decline</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === inv.id}
                      onClick={() => void handleRespond(inv.id, "accept")}
                      className="pf-btn-primary px-4 py-1.5 text-[12.5px]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Accept &amp; unlock</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : null}

      {/* Sent Invites */}
      {tab === "sent" ? (
        sent.length === 0 ? (
          <div className="pf-card p-10 text-center space-y-2">
            <Send className="mx-auto h-7 w-7 text-[#8f88a2]" />
            <h2 className="text-[17px] font-bold text-[#09090b]">
              You haven&apos;t sent any invites yet
            </h2>
            <p className="text-[13.5px] text-[#6b647d]">
              Browse Discovery and send a short personal note to someone
              complementary.
            </p>
            <div className="pt-2">
              <Link href="/discover" className="pf-btn-primary text-[13px]">
                Browse Discovery →
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {sent.map((inv) => (
              <div
                key={inv.id}
                className="pf-card flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <Avatar
                    name={inv.peer.displayName}
                    photoUrl={inv.peer.photoUrl}
                    size="md"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/students/${inv.peer.id}`}
                        className="text-[15.5px] font-bold text-[#09090b] hover:text-[#6d28d9]"
                      >
                        {inv.peer.displayName}
                      </Link>
                      <span
                        className={`rounded-[6px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                          inv.status === "pending"
                            ? "border-[#ddd6fe] bg-[#f5f3ff] text-[#6d28d9]"
                            : "border-[#e6e1f2] bg-[#f3effc] text-[#6b647d]"
                        }`}
                      >
                        {inv.status}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[#6b647d]">
                      {inv.peer.university} ·{" "}
                      {getLabel(COMMITMENT_LEVELS, inv.peer.commitmentLevel)}
                    </p>
                    <p className="mt-2 text-[13px] text-[#3f3b4d]">
                      &ldquo;{inv.note}&rdquo;
                    </p>
                  </div>
                </div>

                {inv.status === "pending" ? (
                  <button
                    type="button"
                    disabled={busyId === inv.id}
                    onClick={() => void handleRespond(inv.id, "withdraw")}
                    className="pf-btn-secondary shrink-0 px-3.5 py-1.5 text-[12.5px]"
                  >
                    Withdraw
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        )
      ) : null}

      {/* Saved */}
      {tab === "saved" ? (
        saved.length === 0 ? (
          <div className="pf-card p-10 text-center space-y-2">
            <Bookmark className="mx-auto h-7 w-7 text-[#8f88a2]" />
            <h2 className="text-[17px] font-bold text-[#09090b]">
              No saved profiles yet
            </h2>
            <p className="text-[13.5px] text-[#6b647d]">
              Bookmark interesting students in Discovery to review and invite
              them later.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {saved.map((p) => (
              <div
                key={p.id}
                className="pf-card flex flex-col justify-between p-5 gap-4"
              >
                <div className="flex items-start gap-3">
                  <Avatar
                    name={p.displayName}
                    photoUrl={p.photoUrl}
                    size="md"
                  />
                  <div className="min-w-0">
                    <Link
                      href={`/students/${p.id}`}
                      className="text-[15.5px] font-bold text-[#09090b] hover:text-[#6d28d9]"
                    >
                      {p.displayName}
                    </Link>
                    <p className="text-[12.5px] text-[#6b647d]">
                      {p.university} · {getLabel(PRIMARY_ROLES, p.primaryRole)}
                    </p>
                    <p className="mt-2 line-clamp-2 text-[13px] text-[#3f3b4d]">
                      {p.projectTitle
                        ? `${p.projectTitle}: ${p.projectPitch}`
                        : p.elevatorPitch}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-[#e6e1f2] pt-3">
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() => void handleUnsave(p.id)}
                    className="text-[12.5px] font-medium text-[#6b647d] hover:text-[#b91c1c]"
                  >
                    Remove saved
                  </button>
                  <Link
                    href={`/students/${p.id}`}
                    className="pf-btn-primary px-3 py-1 text-[12px]"
                  >
                    View &amp; invite →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )
      ) : null}
    </div>
  );
}
