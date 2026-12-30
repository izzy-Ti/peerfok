"use client";

import { useState } from "react";
import { AlertCircle, Loader2, Send, X } from "lucide-react";

export function InviteModal({
  targetId,
  targetName,
  projectTitle,
  onClose,
  onSuccess,
}: {
  targetId: string;
  targetName: string;
  projectTitle?: string;
  onClose: () => void;
  onSuccess: (inviteId: string, note: string) => void;
}) {
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ receiverId: targetId, note }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        invite?: { id: string };
      };
      if (!res.ok || !data.ok || !data.invite) {
        setError(data.error ?? "Could not send invite.");
        return;
      }
      onSuccess(data.invite.id, note.trim());
    } catch {
      setError("Network error while sending invite.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[500px] rounded-[10px] border border-[#cfc6e4] bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-[#e6e1f2] bg-[#faf8ff] px-5 py-4">
          <div>
            <h2
              id="invite-modal-title"
              className="text-[17px] font-bold text-[#09090b]"
            >
              Invite {targetName}
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#6b647d]">
              {projectTitle
                ? `About "${projectTitle}" · `
                : ""}
              Your Telegram handle unlocks only if they accept.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-[6px] p-1 text-[#6b647d] hover:bg-[#e6e1f2]/60 hover:text-[#09090b]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-[6px] border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-[12.5px] text-[#b91c1c]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          ) : null}

          <div>
            <div className="flex justify-between mb-1.5">
              <label
                htmlFor="invite-note"
                className="text-[12.5px] font-semibold text-[#09090b]"
              >
                Personal note *
              </label>
              <span className="font-mono text-[11px] text-[#6b647d]">
                {note.length}/600
              </span>
            </div>
            <textarea
              id="invite-note"
              rows={4}
              maxLength={600}
              minLength={10}
              required
              autoFocus
              className="pf-input"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={`Introduce yourself briefly—what you bring, why you'd like to collaborate with ${targetName}, and your availability.`}
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="pf-btn-secondary px-4 py-2 text-[13px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || note.trim().length < 10}
              className="pf-btn-primary px-4 py-2 text-[13px]"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Sending…</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>Send invite</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
