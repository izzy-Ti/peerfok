import { getTelegramBotToken } from "./telegram";

/**
 * Sends a Telegram Bot API message to a real Telegram user ID.
 * Safely skips demo accounts (negative IDs) and unconfigured environments.
 */
export async function sendTelegramBotMessage(
  telegramId: string | number | bigint,
  text: string,
): Promise<boolean> {
  const token = getTelegramBotToken();
  if (!token) return false;

  let idNum: bigint;
  try {
    idNum =
      typeof telegramId === "bigint"
        ? telegramId
        : BigInt(String(telegramId));
  } catch {
    return false;
  }

  // Real Telegram user IDs are positive integers; negative IDs are sample profiles.
  if (idNum <= BigInt(0)) return false;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: idNum.toString(),
        text,
        disable_web_page_preview: true,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function getAppBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(
    /\/+$/,
    "",
  );
}
