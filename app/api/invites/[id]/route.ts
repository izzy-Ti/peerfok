import { NextResponse } from "next/server";
import { getCurrentUser, isSameOriginRequest } from "@/lib/auth";
import { query } from "@/lib/db";
import { getAppBaseUrl, sendTelegramBotMessage } from "@/lib/telegram-bot";
import { inviteRespondSchema } from "@/lib/validation";

const UUID_RE = /^[0-9a-f-]{36}$/i;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "Invalid invite ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = inviteRespondSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid invite action." }, { status: 400 });
  }

  const existing = await query<{
    id: string;
    sender_id: string;
    receiver_id: string;
    status: string;
  }>(
    `SELECT id, sender_id, receiver_id, status
     FROM invites
     WHERE id = $1
     LIMIT 1`,
    [id],
  );

  if (existing.rows.length === 0) {
    return NextResponse.json({ error: "Invite not found." }, { status: 404 });
  }

  const invite = existing.rows[0];
  if (invite.sender_id !== user.id && invite.receiver_id !== user.id) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  if (invite.status !== "pending") {
    return NextResponse.json(
      { error: "This invite can no longer be updated." },
      { status: 409 },
    );
  }

  const { action } = parsed.data;
  if (action === "accept" || action === "decline") {
    if (invite.receiver_id !== user.id) {
      return NextResponse.json(
        { error: "Only the recipient can accept or decline an invite." },
        { status: 403 },
      );
    }
    const nextStatus = action === "accept" ? "accepted" : "declined";
    await query(
      `UPDATE invites SET status = $2, responded_at = NOW() WHERE id = $1`,
      [id, nextStatus],
    );

    if (nextStatus === "accepted") {
      const senderRes = await query<{ telegram_id: string }>(
        `SELECT telegram_id FROM users WHERE id = $1 LIMIT 1`,
        [invite.sender_id],
      );
      if (senderRes.rows[0]) {
        const handleNote = user.telegramUsername
          ? `Message them on Telegram: @${user.telegramUsername}`
          : "Open PeerFok chat to start talking.";
        sendTelegramBotMessage(
          senderRes.rows[0].telegram_id,
          `Match unlocked on PeerFok! ${user.displayName} accepted your invite.\n${handleNote}\n\nThread: ${getAppBaseUrl()}/matches`,
        ).catch(() => {});
      }
    }

    return NextResponse.json({ ok: true, status: nextStatus });
  }

  if (invite.sender_id !== user.id) {
    return NextResponse.json(
      { error: "Only the sender can withdraw an invite." },
      { status: 403 },
    );
  }
  await query(
    `UPDATE invites SET status = 'withdrawn', responded_at = NOW() WHERE id = $1`,
    [id],
  );
  return NextResponse.json({ ok: true, status: "withdrawn" });
}
