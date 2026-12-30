import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { isTelegramConfigured } from "@/lib/telegram";

export async function GET() {
  const start = Date.now();
  try {
    await query("SELECT 1 AS ok");
    const dbLatencyMs = Date.now() - start;
    return NextResponse.json({
      ok: true,
      database: "connected",
      dbLatencyMs,
      telegramAuthConfigured: isTelegramConfigured(),
      telegramWebhookSecretSet: Boolean(
        process.env.TELEGRAM_WEBHOOK_SECRET?.trim(),
      ),
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Health check DB error:", err);
    return NextResponse.json(
      { ok: false, database: "error", timestamp: new Date().toISOString() },
      { status: 503 },
    );
  }
}
