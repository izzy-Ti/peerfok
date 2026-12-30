import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getAppBaseUrl, sendTelegramBotMessage } from "@/lib/telegram-bot";
import { query } from "@/lib/db";

interface TelegramUpdate {
  message?: {
    chat?: { id?: number };
    from?: { id?: number; first_name?: string; username?: string };
    text?: string;
  };
}

function verifyWebhookSecret(provided: string | null, expected: string): boolean {
  if (!provided) return false;
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (secret) {
    const header = request.headers.get("x-telegram-bot-api-secret-token");
    if (!verifyWebhookSecret(header, secret)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  let update: TelegramUpdate;
  try {
    update = (await request.json()) as TelegramUpdate;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const chatId = update.message?.chat?.id;
  const fromId = update.message?.from?.id;
  const text = (update.message?.text ?? "").trim();
  if (!chatId || !fromId || !text) {
    return NextResponse.json({ ok: true });
  }

  const baseUrl = getAppBaseUrl();
  const cmd = text.split(/\s+/)[0]?.toLowerCase() ?? "";

  if (cmd === "/start") {
    const first = update.message?.from?.first_name ?? "builder";
    await sendTelegramBotMessage(
      chatId,
      `Welcome to PeerFok, ${first}.\n\nFind a student peer for the project you want to build.\nSign in & create your profile: ${baseUrl}/login\n\nCommands:\n/matches — view your active matches & pending invites\n/discover — browse student builders\n/help — how privacy works`,
    );
  } else if (cmd === "/matches") {
    const userRes = await query<{ id: string }>(
      `SELECT id FROM users WHERE telegram_id = $1 LIMIT 1`,
      [String(fromId)],
    );
    if (userRes.rows.length === 0) {
      await sendTelegramBotMessage(
        chatId,
        `You haven't signed into PeerFok yet. Open ${baseUrl}/login to get started.`,
      );
    } else {
      const uid = userRes.rows[0].id;
      const counts = await query<{ accepted: string; incoming: string }>(
        `SELECT
           COUNT(*) FILTER (WHERE status = 'accepted' AND (sender_id = $1 OR receiver_id = $1)) AS accepted,
           COUNT(*) FILTER (WHERE status = 'pending' AND receiver_id = $1) AS incoming
         FROM invites`,
        [uid],
      );
      const row = counts.rows[0];
      await sendTelegramBotMessage(
        chatId,
        `Your PeerFok inbox:\n• Active matches: ${row?.accepted ?? 0}\n• Pending incoming invites: ${row?.incoming ?? 0}\n\nOpen: ${baseUrl}/matches`,
      );
    }
  } else if (cmd === "/discover") {
    await sendTelegramBotMessage(
      chatId,
      `Browse student builders and projects: ${baseUrl}/discover`,
    );
  } else if (cmd === "/help") {
    await sendTelegramBotMessage(
      chatId,
      `PeerFok keeps your Telegram @username completely hidden until both students accept a match.\n\nWebsite: ${baseUrl}`,
    );
  }

  return NextResponse.json({ ok: true });
}
