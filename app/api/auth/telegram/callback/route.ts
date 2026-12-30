import { NextResponse, type NextRequest } from "next/server";
import { createSession, setSessionCookie } from "@/lib/auth";
import {
  getTelegramBotToken,
  isTelegramConfigured,
  verifyTelegramAuthPayload,
} from "@/lib/telegram";
import {
  recordTelegramAuthReplay,
  upsertTelegramUser,
} from "@/lib/telegram-db";

function redirectToLogin(request: NextRequest, reason: string) {
  const url = new URL("/login", request.nextUrl.origin);
  url.searchParams.set("error", reason);
  return NextResponse.redirect(url);
}

export async function GET(request: NextRequest) {
  if (!isTelegramConfigured()) {
    return redirectToLogin(request, "not_configured");
  }

  const payload: Record<string, unknown> = {};
  for (const [key, value] of request.nextUrl.searchParams.entries()) {
    payload[key] = value;
  }

  const verified = verifyTelegramAuthPayload(payload, getTelegramBotToken());
  if (!verified.ok) {
    return redirectToLogin(request, "invalid_signature");
  }

  const isFresh = await recordTelegramAuthReplay(
    verified.user.hash,
    verified.user.authDate,
  );
  if (!isFresh) {
    return redirectToLogin(request, "replay");
  }

  const user = await upsertTelegramUser(verified.user);
  const session = await createSession(user.id);
  await setSessionCookie(session.rawToken, session.expiresAt);

  const destination = new URL(
    user.profileCompleted ? "/discover" : "/onboarding",
    request.nextUrl.origin,
  );
  return NextResponse.redirect(destination);
}
