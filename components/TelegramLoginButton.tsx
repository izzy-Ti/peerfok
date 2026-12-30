"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Send, Terminal } from "lucide-react";

interface TelegramWidgetUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
  auth_date: number;
  hash: string;
}

declare global {
  interface Window {
    onPeerFokTelegramAuth?: (user: TelegramWidgetUser) => void;
  }
}

export function TelegramLoginButton({
  botUsername,
  isConfigured,
}: {
  botUsername: string;
  isConfigured: boolean;
}) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<"idle" | "verifying" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [widgetLoadError, setWidgetLoadError] = useState(false);

  useEffect(() => {
    if (!isConfigured || !botUsername || !containerRef.current) return;

    const container = containerRef.current;
    container.innerHTML = "";
    setWidgetLoadError(false);

    window.onPeerFokTelegramAuth = async (user: TelegramWidgetUser) => {
      setStatus("verifying");
      setErrorMsg("");
      try {
        const res = await fetch("/api/auth/telegram", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(user),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          redirectTo?: string;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          setStatus("error");
          setErrorMsg(data.error ?? "Unable to verify Telegram sign-in.");
          return;
        }
        router.push(data.redirectTo ?? "/onboarding");
        router.refresh();
      } catch {
        setStatus("error");
        setErrorMsg("Network error while verifying Telegram sign-in.");
      }
    };

    const script = document.createElement("script");
    script.src = "https://telegram.org/js/telegram-widget.js?24";
    script.async = true;
    script.setAttribute("data-telegram-login", botUsername);
    script.setAttribute("data-size", "large");
    script.setAttribute("data-radius", "99");
    script.setAttribute("data-onauth", "onPeerFokTelegramAuth(user)");
    script.setAttribute("data-request-access", "write");
    script.onerror = () => setWidgetLoadError(true);

    container.appendChild(script);

    return () => {
      container.innerHTML = "";
      delete window.onPeerFokTelegramAuth;
    };
  }, [botUsername, isConfigured, router]);

  if (!isConfigured) {
    return (
      <div className="rounded-[8px] border border-[#ddd6fe] bg-[#faf8ff] p-5 text-left">
        <div className="flex items-start gap-2.5 min-w-0">
          <Terminal className="mt-0.5 h-4 w-4 shrink-0 text-[#6d28d9]" />
          <div className="min-w-0 flex-1 space-y-2.5 text-[13px] text-[#3f3b4d]">
            <p className="font-semibold text-[#09090b]">
              Connect your Telegram bot to go live
            </p>
            <p className="leading-relaxed">
              PeerFok uses Telegram-only login with server-side HMAC-SHA256
              verification via{" "}
              <span className="font-mono font-semibold text-[#6d28d9]">
                @BotFather
              </span>
              :
            </p>
            <ol className="list-decimal space-y-1 pl-4 font-mono text-[11.5px] text-[#3f3b4d]">
              <li>Run /newbot and copy your token &amp; username</li>
              <li>Run /setdomain and link your PeerFok domain</li>
              <li>Set these variables in .env.local or Vercel:</li>
            </ol>
            <pre className="w-full max-w-full overflow-x-auto rounded-[6px] border border-[#cfc6e4] bg-white px-3 py-2.5 font-mono text-[11px] leading-relaxed text-[#09090b]">
{`NEXT_PUBLIC_TELEGRAM_BOT_USERNAME=your_bot_username
TELEGRAM_BOT_TOKEN=123456:ABC-DEF...`}
            </pre>
            <p className="text-[11.5px] text-[#6b647d]">
              Zero email/password or bypass login is enabled.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex min-h-[56px] flex-col items-center justify-center rounded-[8px] border border-[#e6e1f2] bg-[#faf8ff] px-4 py-6">
        {status === "verifying" ? (
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#09090b]">
            <Loader2 className="h-4 w-4 animate-spin text-[#6d28d9]" />
            <span>Verifying your Telegram account…</span>
          </div>
        ) : (
          <div ref={containerRef} className="flex justify-center" />
        )}

        {widgetLoadError ? (
          <div className="mt-3 flex items-center gap-2 text-xs text-[#b91c1c]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              Could not load the Telegram widget. Check if your browser blocks
              telegram.org scripts.
            </span>
          </div>
        ) : null}
      </div>

      {status === "error" && errorMsg ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[6px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[13px] text-[#b91c1c]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      ) : null}

      <div className="flex items-center justify-center gap-2 text-[12px] text-[#6b647d]">
        <Send className="h-3.5 w-3.5 text-[#6d28d9]" />
        <span>
          Signing in via{" "}
          <strong className="text-[#09090b]">@{botUsername}</strong>
        </span>
      </div>
    </div>
  );
}
