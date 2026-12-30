import { NextResponse } from "next/server";
import { getCurrentUser, isSameOriginRequest } from "@/lib/auth";
import { query } from "@/lib/db";
import { listMessagesForMatch } from "@/lib/queries";
import { checkRateLimit } from "@/lib/rate-limit";
import { getAppBaseUrl, sendTelegramBotMessage } from "@/lib/telegram-bot";
import { messageCreateSchema } from "@/lib/validation";

const UUID_RE = /^[0-9a-f-]{36}$/i;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = checkRateLimit(`msg:${user.id}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait a moment." },
      { status: 429 },
    );
  }

  const { id } = await params;
  const result = await listMessagesForMatch(user.id, id);
  if (!result.allowed) {
    return NextResponse.json(
      { error: "Messages are only available for accepted matches." },
      { status: 403 },
    );
  }

  return NextResponse.json({ messages: result.messages });
}

export async function POST(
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

  const rl = checkRateLimit(`msg:${user.id}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait a moment." },
      { status: 429 },
    );
  }

  const { id } = await params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "Invalid match ID." }, { status: 400 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = messageCreateSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors.body?.[0] ?? "Invalid message." },
      { status: 400 },
    );
  }

  const inviteCheck = await query<{
    status: string;
    sender_id: string;
    receiver_id: string;
  }>(
    `SELECT status, sender_id, receiver_id FROM invites
     WHERE id = $1 AND (sender_id = $2 OR receiver_id = $2)
     LIMIT 1`,
    [id, user.id],
  );
  if (inviteCheck.rows.length === 0 || inviteCheck.rows[0].status !== "accepted") {
    return NextResponse.json(
      { error: "You can only message accepted matches." },
      { status: 403 },
    );
  }

  const inserted = await query<{
    id: string;
    invite_id: string;
    sender_id: string;
    body: string;
    created_at: Date;
  }>(
    `INSERT INTO messages (invite_id, sender_id, body)
     VALUES ($1, $2, $3)
     RETURNING id, invite_id, sender_id, body, created_at`,
    [id, user.id, parsed.data.body],
  );

  const otherId =
    inviteCheck.rows[0].sender_id === user.id
      ? inviteCheck.rows[0].receiver_id
      : inviteCheck.rows[0].sender_id;
  query<{ telegram_id: string }>(
    `SELECT telegram_id FROM users WHERE id = $1 LIMIT 1`,
    [otherId],
  )
    .then((res) => {
      if (res.rows[0]) {
        return sendTelegramBotMessage(
          res.rows[0].telegram_id,
          `New message from ${user.displayName} on PeerFok:\n\n"${parsed.data.body}"\n\nReply: ${getAppBaseUrl()}/matches`,
        );
      }
      return false;
    })
    .catch(() => {});

  const r = inserted.rows[0];
  return NextResponse.json(
    {
      ok: true,
      message: {
        id: r.id,
        inviteId: r.invite_id,
        senderId: r.sender_id,
        body: r.body,
        createdAt: new Date(r.created_at).toISOString(),
      },
    },
    { status: 201 },
  );
}
