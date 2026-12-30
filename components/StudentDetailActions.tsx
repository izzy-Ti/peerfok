"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Bookmark, Check, Loader2, Lock, Send, SkipForward, X } from "lucide-react";
import type { PeerProfile } from "@/lib/types";
import { InviteModal } from "./InviteModal";

export function StudentDetailActions({
  peer: initialPeer,
  isSelf,
}: {
  peer: PeerProfile;
  isSelf: boolean;
}) {
  const router = useRouter();
  const [peer, setPeer] = useState(initialPeer);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");

  if (isSelf) {
    return (
      <div className="space-y-2.5">
        <div className="rounded-[6px] border border-[#ddd6fe] bg-[#f5f3ff] px-3 py-2 text-[12px] text-[#6d28d9]">
          Viewing your own profile preview.
        </div>
        <Link href="/profile" className="pf-btn-primary w-full">
          Edit profile
        </Link>
      </div>
    );
  }

  async function toggleSave() {
    setBusy(true);
    try {
      const res = await fetch(`/api/peers/${peer.id}/save`, {
        method: peer.isSaved ? "DELETE" : "POST",
      });
      if (!res.ok) return;
      setPeer((p) => ({ ...p, isSaved: !p.isSaved }));
    } finally {
      setBusy(false);
    }
  }

  async function handleSkip() {
    setBusy(true);
    try {
      const res = await fetch(`/api/peers/${peer.id}/skip`, { method: "POST" });
      if (!res.ok) return;
      router.push("/discover");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function respondInvite(action: "accept" | "decline" | "withdraw") {
    if (!peer.inviteState) return;
    setBusy(true);
    setFeedback("");
    try {
      const res = await fetch(`/api/invites/${peer.inviteState.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) return;
      router.refresh();
      if (action === "accept") {
        setFeedback("Match accepted! Refreshing unlocked Telegram contact…");
        setPeer((p) => ({
          ...p,
          isMatched: true,
          inviteState: p.inviteState
            ? { ...p.inviteState, status: "accepted" }
            : null,
        }));
      } else if (action === "decline") {
        setPeer((p) => ({
          ...p,
          inviteState: p.inviteState
            ? { ...p.inviteState, status: "declined" }
            : null,
        }));
      } else {
        setPeer((p) => ({ ...p, inviteState: null }));
      }
    } finally {
      setBusy(false);
    }
  }

  const inv = peer.inviteState;

  return (
    <div className="space-y-3">
      {peer.isMatched ? (
        <div className="space-y-2.5">
          <div className="rounded-[6px] border border-[#bbf7d0] bg-[#f0fdf4] p-3 text-[12.5px] text-[#15803d]">
            <p className="font-semibold flex items-center gap-1.5">
              <Check className="h-4 w-4" />
              Mutual match unlocked
            </p>
            {peer.telegramUsername ? (
              <p className="mt-1 font-mono text-[13px] font-semibold">
                @{peer.telegramUsername}
              </p>
            ) : (
              <p className="mt-1 text-[12px]">
                No Telegram username set—use match chat below.
              </p>
            )}
          </div>
          {peer.telegramUsername ? (
            <a
              href={`https://t.me/${peer.telegramUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#6d28d9] px-4 py-2 text-[13px] font-semibold text-white hover:bg-[#5b21b6]"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Message on Telegram</span>
            </a>
          ) : null}
          <Link href="/matches" className="pf-btn-secondary w-full text-[13px]">
            Open match thread
          </Link>
        </div>
      ) : inv?.status === "pending" && inv.direction === "received" ? (
        <div className="space-y-2.5 rounded-[6px] border border-[#ddd6fe] bg-[#f5f3ff] p-3.5">
          <p className="text-[12px] font-semibold text-[#6d28d9]">
            {peer.displayName} invited you:
          </p>
          <p className="text-[13px] leading-relaxed text-[#09090b]">
            &ldquo;{inv.note}&rdquo;
          </p>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              disabled={busy}
              onClick={() => void respondInvite("accept")}
              className="pf-btn-primary flex-1 text-[12.5px] py-1.5"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Accept</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void respondInvite("decline")}
              className="pf-btn-secondary flex-1 text-[12.5px] py-1.5"
            >
              <X className="h-3.5 w-3.5" />
              <span>Decline</span>
            </button>
          </div>
        </div>
      ) : inv?.status === "pending" && inv.direction === "sent" ? (
        <div className="space-y-2.5">
          <div className="rounded-[6px] border border-[#ddd6fe] bg-[#f5f3ff] p-3 text-[12.5px] text-[#6d28d9]">
            <p className="font-semibold">Invite pending</p>
            <p className="mt-1 text-[12px] text-[#3f3b4d]">
              &ldquo;{inv.note}&rdquo;
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={() => void respondInvite("withdraw")}
            className="pf-btn-secondary w-full text-[12.5px]"
          >
            Withdraw invite
          </button>
        </div>
      ) : inv?.status === "declined" ? (
        <div className="rounded-[6px] border border-[#e6e1f2] bg-[#f3effc] p-3 text-[12.5px] text-[#6b647d]">
          This invite was declined.
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          className="pf-btn-primary w-full py-2.5"
        >
          <Send className="h-4 w-4" />
          <span>Invite to collaborate</span>
        </button>
      )}

      {!peer.isMatched ? (
        <div className="flex items-center gap-1.5 text-[11.5px] text-[#6b647d]">
          <Lock className="h-3 w-3 shrink-0" />
          <span>Telegram handle unlocks after mutual acceptance.</span>
        </div>
      ) : null}

      {feedback ? (
        <p className="text-[12px] font-medium text-[#15803d]">{feedback}</p>
      ) : null}

      <div className="flex gap-2 border-t border-[#e6e1f2] pt-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => void toggleSave()}
          className={`pf-btn-secondary flex-1 py-1.5 text-[12.5px] ${
            peer.isSaved ? "border-[#ddd6fe] bg-[#f5f3ff] text-[#6d28d9]" : ""
          }`}
        >
          {busy ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Bookmark
              className={`h-3.5 w-3.5 ${peer.isSaved ? "fill-current" : ""}`}
            />
          )}
          <span>{peer.isSaved ? "Saved" : "Save"}</span>
        </button>
        {!peer.isMatched ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSkip()}
            className="pf-btn-secondary flex-1 py-1.5 text-[12.5px]"
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>Skip</span>
          </button>
        ) : null}
      </div>

      {inviteOpen ? (
        <InviteModal
          targetId={peer.id}
          targetName={peer.displayName}
          projectTitle={peer.projectTitle}
          onClose={() => setInviteOpen(false)}
          onSuccess={(inviteId, note) => {
            setPeer((p) => ({
              ...p,
              inviteState: {
                id: inviteId,
                direction: "sent",
                status: "pending",
                note,
                createdAt: new Date().toISOString(),
              },
            }));
            setInviteOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
