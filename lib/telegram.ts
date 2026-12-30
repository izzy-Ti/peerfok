import crypto from "node:crypto";

const ALLOWED_TELEGRAM_FIELDS = [
  "auth_date",
  "first_name",
  "id",
  "last_name",
  "photo_url",
  "username",
] as const;

export interface VerifiedTelegramUser {
  id: bigint;
  firstName: string;
  lastName: string;
  username: string | null;
  photoUrl: string | null;
  authDate: number;
  hash: string;
}

export type TelegramVerifyResult =
  | { ok: true; user: VerifiedTelegramUser }
  | { ok: false; error: string };

export function getTelegramBotUsername(): string {
  return (process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME ?? "")
    .trim()
    .replace(/^@+/, "");
}

export function getTelegramBotToken(): string {
  return (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
}

export function isTelegramConfigured(): boolean {
  return Boolean(getTelegramBotUsername() && getTelegramBotToken());
}

/**
 * Cryptographically verifies a Telegram Login Widget payload per:
 * https://core.telegram.org/widgets/login#checking-authorization
 *
 * Uses SHA256(bot_token) as HMAC-SHA256 secret key (NOT "WebAppData").
 */
export function verifyTelegramAuthPayload(
  rawPayload: Record<string, unknown>,
  botToken: string,
  options?: { maxAgeSeconds?: number; nowSeconds?: number },
): TelegramVerifyResult {
  const maxAgeSeconds = options?.maxAgeSeconds ?? 86_400; // 24 hours
  const nowSeconds = options?.nowSeconds ?? Math.floor(Date.now() / 1000);

  if (!botToken || !botToken.trim()) {
    return { ok: false, error: "Telegram bot token is not configured." };
  }

  const rawHash = rawPayload.hash;
  if (typeof rawHash !== "string" || !/^[a-f0-9]{64}$/i.test(rawHash)) {
    return { ok: false, error: "Missing or malformed Telegram signature hash." };
  }
  const providedHash = rawHash.toLowerCase();

  const entries: [string, string][] = [];
  for (const field of ALLOWED_TELEGRAM_FIELDS) {
    const value = rawPayload[field];
    if (value === undefined || value === null || value === "") continue;
    if (typeof value !== "string" && typeof value !== "number") {
      return { ok: false, error: `Invalid Telegram field type: ${field}` };
    }
    const strVal = String(value);
    if (strVal.includes("\n") || strVal.includes("\r")) {
      return { ok: false, error: `Invalid newline in Telegram field: ${field}` };
    }
    entries.push([field, strVal]);
  }

  entries.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const dataCheckString = entries.map(([k, v]) => `${k}=${v}`).join("\n");

  const secretKey = crypto.createHash("sha256").update(botToken.trim()).digest();
  const expectedHash = crypto
    .createHmac("sha256", secretKey)
    .update(dataCheckString, "utf8")
    .digest("hex");

  const providedBuf = Buffer.from(providedHash, "hex");
  const expectedBuf = Buffer.from(expectedHash, "hex");
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return { ok: false, error: "Invalid Telegram authentication signature." };
  }

  const rawId = rawPayload.id;
  if (
    (typeof rawId !== "string" && typeof rawId !== "number") ||
    !/^[1-9]\d{0,18}$/.test(String(rawId))
  ) {
    return { ok: false, error: "Invalid Telegram user ID." };
  }

  const rawAuthDate = rawPayload.auth_date;
  const authDate = Number(rawAuthDate);
  if (!Number.isInteger(authDate) || authDate <= 0) {
    return { ok: false, error: "Invalid Telegram auth_date." };
  }
  if (authDate > nowSeconds + 300) {
    return { ok: false, error: "Telegram auth_date is in the future." };
  }
  if (nowSeconds - authDate > maxAgeSeconds) {
    return { ok: false, error: "Telegram sign-in has expired. Please try again." };
  }

  const firstName = String(rawPayload.first_name ?? "").trim();
  if (!firstName) {
    return { ok: false, error: "Missing Telegram first_name." };
  }

  const lastName = String(rawPayload.last_name ?? "").trim();
  const rawUsername = String(rawPayload.username ?? "")
    .trim()
    .replace(/^@+/, "");
  const username = /^[a-zA-Z0-9_]{3,64}$/.test(rawUsername)
    ? rawUsername
    : null;

  let photoUrl: string | null = null;
  if (typeof rawPayload.photo_url === "string" && rawPayload.photo_url.trim()) {
    try {
      const parsed = new URL(rawPayload.photo_url.trim());
      if (parsed.protocol === "https:") {
        photoUrl = parsed.toString();
      }
    } catch {
      photoUrl = null;
    }
  }

  return {
    ok: true,
    user: {
      id: BigInt(String(rawId)),
      firstName: firstName.slice(0, 80),
      lastName: lastName.slice(0, 80),
      username,
      photoUrl,
      authDate,
      hash: providedHash,
    },
  };
}
