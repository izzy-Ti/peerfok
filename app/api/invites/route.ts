import { NextResponse } from "next/server";
import { getCurrentUser, isSameOriginRequest } from "@/lib/auth";
import { query } from "@/lib/db";
import { listInvitesForUser } from "@/lib/queries";
import { checkRateLimit } from "@/lib/rate-limit";
import { getAppBaseUrl, sendTelegramBotMessage } from "@/lib/telegram-bot";
import { inviteCreateSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const data = await listInvitesForUser(user.id);
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!user.profileCompleted) {
    return NextResponse.json(
      { error: "Complete your student profile before sending invites." },
      { status: 403 },
    );
  }

  const rl = checkRateLimit(`invite:${user.id}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "You're sending invites too quickly. Try again shortly." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = inviteCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.flatten().fieldErrors.note?.[0] ??
          "Invalid invite details.",
      },
      { status: 400 },
    );
  }

  const { receiverId, note } = parsed.data;
  if (receiverId === user.id) {
    return NextResponse.json(
      { error: "You cannot send an invite to yourself." },
      { status: 400 },
    );
  }

  const target = await query<{ id: string; telegram_id: string }>(
    `SELECT id, telegram_id FROM users
     WHERE id = $1 AND profile_completed = TRUE AND is_active = TRUE
     LIMIT 1`,
    [receiverId],
  );
  if (target.rows.length === 0) {
    return NextResponse.json({ error: "Student profile not found." }, { status: 404 });
  }

  // Check if any invite already exists in either direction.
  const existing = await query<{
    id: string;
    sender_id: string;
    receiver_id: string;
    status: string;
  }>(
    `SELECT id, sender_id, receiver_id, status
     FROM invites
     WHERE (sender_id = $1 AND receiver_id = $2)
        OR (sender_id = $2 AND receiver_id = $1)
     LIMIT 1`,
    [user.id, receiverId],
  );

  if (existing.rows.length > 0) {
    const row = existing.rows[0];
    if (row.status === "accepted") {
      return NextResponse.json(
        { error: "You are already matched with this student." },
        { status: 409 },
      );
    }
    if (row.status === "pending" && row.sender_id === user.id) {
      return NextResponse.json(
        { error: "You already have a pending invite to this student." },
        { status: 409 },
      );
    }
    if (row.status === "pending" && row.receiver_id === user.id) {
      return NextResponse.json(
        {
          error:
            "This student already invited you! Head to Matches to accept their invite.",
        },
        { status: 409 },
      );
    }
    if (row.sender_id === user.id && row.status === "withdrawn") {
      const updated = await query<{ id: string; status: string; created_at: Date }>(
        `UPDATE invites
         SET note = $2, status = 'pending', created_at = NOW(), responded_at = NULL
         WHERE id = $1
         RETURNING id, status, created_at`,
        [row.id, note],
      );
      return NextResponse.json({ ok: true, invite: updated.rows[0] });
    }
    if (row.sender_id === user.id && row.status === "declined") {
      return NextResponse.json(
        { error: "This student previously declined an invite." },
        { status: 409 },
      );
    }
  }

  const created = await query<{
    id: string;
    status: string;
    created_at: Date;
  }>(
    `INSERT INTO invites (sender_id, receiver_id, note, status)
     VALUES ($1, $2, $3, 'pending')
     RETURNING id, status, created_at`,
    [user.id, receiverId, note],
  );

  // Remove from skipped queue if the user previously skipped then changed their mind.
  await query(
    `DELETE FROM skipped_profiles WHERE user_id = $1 AND target_user_id = $2`,
    [user.id, receiverId],
  );

  // Notify recipient via Telegram bot (best-effort; skipped for demo/unconfigured).
  sendTelegramBotMessage(
    target.rows[0].telegram_id,
    `New PeerFok invite from ${user.displayName} (${user.university || "Student"}):\n\n"${note}"\n\nReview and accept to unlock Telegram: ${getAppBaseUrl()}/matches`,
  ).catch(() => {});

  return NextResponse.json({ ok: true, invite: created.rows[0] }, { status: 201 });
}
