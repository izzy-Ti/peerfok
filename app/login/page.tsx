import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Lock, ShieldCheck, Send } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getTelegramBotUsername, isTelegramConfigured } from "@/lib/telegram";
import { TelegramLoginButton } from "@/components/TelegramLoginButton";
import { BrandLogo } from "@/components/BrandLogo";

const ERROR_MESSAGES: Record<string, string> = {
  not_configured: "Telegram login is not configured on this server yet.",
  invalid_signature:
    "Could not verify the Telegram signature. Please try signing in again.",
  replay:
    "That Telegram sign-in link was already used. Please click the button again.",
};

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getCurrentUser();
  if (user) {
    redirect(user.profileCompleted ? "/discover" : "/onboarding");
  }

  const sp = await searchParams;
  const errorMessage = sp.error ? ERROR_MESSAGES[sp.error] : null;
  const botUsername = getTelegramBotUsername();
  const configured = isTelegramConfigured();

  return (
    <div className="grid w-full flex-1 grid-cols-1 lg:grid-cols-12">
      {/* Left bold purple editorial panel */}
      <div className="relative hidden lg:flex lg:col-span-6 flex-col justify-between overflow-hidden bg-[#0c0618] p-12 xl:p-16 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-[#7c3aed]/55 blur-[110px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 bottom-0 h-80 w-80 rounded-full bg-[#4c1d95]/70 blur-[100px]"
        />

        <div className="relative z-10 flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#c4b5fd]">
          <span className="inline-flex h-2 w-2 rounded-full bg-[#a78bfa]" aria-hidden="true" />
          <span>PeerFok · Telegram Access</span>
        </div>

        <div className="relative z-10 space-y-5">
          <h2 className="font-display text-[44px] xl:text-[54px] font-black uppercase leading-[1.0] tracking-[-0.04em]">
            Build with peers who ship.
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-[#ddd6fe]">
            One click verifies your real Telegram account. No passwords, no
            email spam, and your @username stays locked until mutual match.
          </p>
        </div>

        <p className="relative z-10 font-mono text-[11px] uppercase tracking-[0.14em] text-[#a78bfa]">
          Free · Zero equity · Student-only
        </p>
      </div>

      {/* Right clean white Telegram sign-in panel */}
      <div className="flex flex-col items-center justify-center bg-white px-5 py-14 sm:px-10 lg:col-span-6">
        <div className="w-full max-w-[460px]">
          <div className="mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#6b647d] hover:text-[#6d28d9]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to home</span>
            </Link>
          </div>

          <BrandLogo subtitle="Telegram-Only Access" />
          <h1 className="font-display mt-5 text-[28px] font-black uppercase tracking-[-0.03em] text-[#09090b]">
            Sign In
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[#3f3b4d]">
            Exclusively powered by Telegram authentication. Your handle stays
            private until you both accept a match.
          </p>

          <div className="mt-7 space-y-5">
            {errorMessage ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-[8px] border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[13px] text-[#b91c1c]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            ) : null}

            <TelegramLoginButton
              botUsername={botUsername}
              isConfigured={configured}
            />

            <div className="space-y-3 border-t border-[#e6e1f2] pt-5 text-[12.5px] text-[#3f3b4d]">
              <div className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#6d28d9]" />
                <span>
                  Your <strong className="text-[#09090b]">@username</strong>{" "}
                  stays hidden until both students accept a match.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#6d28d9]" />
                <span>
                  Verified server-side with HMAC-SHA256 &amp; single-use replay
                  protection.
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Send className="mt-0.5 h-4 w-4 shrink-0 text-[#6d28d9]" />
                <span>
                  New here? Next step is your student profile with live preview.
                </span>
              </div>
            </div>
          </div>

          <p className="mt-8 text-[12.5px] text-[#6b647d]">
            Just exploring?{" "}
            <Link
              href="/projects"
              className="font-semibold text-[#6d28d9] hover:underline"
            >
              Browse trending projects →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <div className="flex w-full flex-1 bg-white">
      <Suspense fallback={<div className="h-[540px] w-full bg-[#faf8ff]" />}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
