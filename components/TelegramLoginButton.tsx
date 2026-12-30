"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Send } from "lucide-react";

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
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => {
            setStatus("error");
            setErrorMsg(
              "Telegram sign-in is being connected by the site owner. Check back shortly.",
            );
          }}
          className="pf-btn-primary w-full py-3.5 text-[14.5px]"
        >
          <Send className="h-4 w-4" />
          <span>Continue with Telegram</span>
        </button>

        {status === "error" && errorMsg ? (
          <p
            role="status"
            className="text-center text-[12.5px] text-[#6b647d]"
          >
            {errorMsg}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex min-h-[56px] flex-col items-center justify-center rounded-[12px] border border-[#e6e1f2] bg-[#faf8ff] px-4 py-6">
        {status === "verifying" ? (
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#09090b]">
            <Loader2 className="h-4 w-4 animate-spin text-[#6d28d9]" />
            <span>Signing you in…</span>
          </div>
        ) : (
          <div ref={containerRef} className="flex justify-center" />
        )}

        {widgetLoadError ? (
          <div className="mt-3 flex items-center gap-2 text-xs text-[#b91c1c]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              Could not load Telegram login. Make sure telegram.org is not
              blocked by your browser.
            </span>
          </div>
        ) : null}
      </div>

      {status === "error" && errorMsg ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[8px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[13px] text-[#b91c1c]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      ) : null}
    </div>
  );
}
