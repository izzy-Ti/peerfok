import { NextResponse } from "next/server";
import {
  createSession,
  isSameOriginRequest,
  setSessionCookie,
} from "@/lib/auth";
import {
  getTelegramBotToken,
  isTelegramConfigured,
  verifyTelegramAuthPayload,
} from "@/lib/telegram";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  recordTelegramAuthReplay,
  upsertTelegramUser,
} from "@/lib/telegram-db";

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 },
    );
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`tg-auth:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a minute." },
      { status: 429 },
    );
  }

  if (!isTelegramConfigured()) {
    return NextResponse.json(
      {
        error:
          "Telegram login is not configured yet. Set NEXT_PUBLIC_TELEGRAM_BOT_USERNAME and TELEGRAM_BOT_TOKEN.",
      },
      { status: 503 },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const verified = verifyTelegramAuthPayload(body, getTelegramBotToken());
  if (!verified.ok) {
    return NextResponse.json({ error: verified.error }, { status: 401 });
  }

  const isFresh = await recordTelegramAuthReplay(
    verified.user.hash,
    verified.user.authDate,
  );
  if (!isFresh) {
    return NextResponse.json(
      {
        error:
          "This Telegram sign-in link was already used. Please try again.",
      },
      { status: 409 },
    );
  }

  const user = await upsertTelegramUser(verified.user);
  const session = await createSession(user.id);
  await setSessionCookie(session.rawToken, session.expiresAt);

  return NextResponse.json({
    ok: true,
    redirectTo: user.profileCompleted ? "/discover" : "/onboarding",
  });
}
