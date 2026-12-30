import Link from "next/link";
import { Globe, Lock, Plus, Send } from "lucide-react";

function GitHubIcon({ className = "h-[18px] w-[18px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02A9.56 9.56 0 0 1 12 6.84c.85 0 1.7.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

function LinkedInIcon({ className = "h-[18px] w-[18px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M6.94 8.5H3.56V19h3.38V8.5ZM5.25 3.5a1.96 1.96 0 1 0 0 3.92 1.96 1.96 0 0 0 0-3.92ZM20.44 12.68c0-3.04-1.62-4.46-3.79-4.46-1.75 0-2.53.96-2.97 1.64V8.5H10.3c.04.96 0 10.5 0 10.5h3.38v-5.86c0-.31.02-.63.11-.85.25-.63.82-1.28 1.78-1.28 1.26 0 1.76.96 1.76 2.37V19h3.38v-6.32h-.27Z" />
    </svg>
  );
}
import { Avatar } from "./Avatar";
import { PRIMARY_ROLES, getRoleShort } from "@/lib/constants";
import { normalizeExternalUrl } from "@/lib/validation";
import type { StudentProfileBase } from "@/lib/types";

export interface ProfileCardDisplayProps {
  profile: StudentProfileBase;
  matchScore?: number;
  matchReasons?: string[];
  telegramUsername?: string | null;
  isMatched?: boolean;
  isSaved?: boolean;
  detailHref?: string;
  actionHref?: string;
  actionLabel?: string;
  footerSlot?: React.ReactNode;
  compact?: boolean;
}

const BANNER_GRADIENTS = [
  "from-[#ddd6fe] via-[#ede9fe] to-[#c4b5fd]",
  "from-[#e9d5ff] via-[#f5f3ff] to-[#ddd6fe]",
  "from-[#c4b5fd] via-[#ede9fe] to-[#e9d5ff]",
  "from-[#e0e7ff] via-[#ede9fe] to-[#d8b4fe]",
];

function getBannerGradient(seed: string): string {
  let sum = 0;
  for (let i = 0; i < seed.length; i++) sum += seed.charCodeAt(i);
  return BANNER_GRADIENTS[sum % BANNER_GRADIENTS.length];
}

export function ProfileCard({
  profile,
  telegramUsername,
  isMatched = false,
  detailHref,
  actionHref,
  actionLabel = "Connect",
  footerSlot,
}: ProfileCardDisplayProps) {
  const roleShort =
    PRIMARY_ROLES.find((r) => r.value === profile.primaryRole)?.short ??
    profile.primaryRole;
  const totalTicks = 20;
  const filledTicks = Math.max(
    3,
    Math.min(totalTicks, Math.round((profile.hoursPerWeek / 35) * totalTicks)),
  );
  const buildsCount =
    (profile.experiences?.length ?? 0) +
    (profile.ideaStatus === "have_idea" ? 1 : 0);

  const githubUrl = normalizeExternalUrl(profile.githubUrl);
  const linkedinUrl = normalizeExternalUrl(profile.linkedinUrl);
  const portfolioUrl = normalizeExternalUrl(profile.portfolioUrl);

  const shortBio =
    profile.ideaStatus === "have_idea" && profile.projectTitle
      ? `Building ${profile.projectTitle}. Seeking ${profile.lookingForRoles.slice(0, 2).map(getRoleShort).join(" & ") || "a peer"}.`
      : profile.elevatorPitch || "Student builder open to collaborating.";

  const buttonNode =
    actionHref ? (
      <Link
        href={actionHref}
        className="inline-flex items-center gap-1 rounded-full bg-white/95 px-4 py-1.5 text-[12.5px] font-semibold text-[#09090b] shadow-sm backdrop-blur-sm transition-colors hover:bg-[#6d28d9] hover:text-white"
      >
        <span>{actionLabel}</span>
        <Plus className="h-3.5 w-3.5" />
      </Link>
    ) : null;

  return (
    <article className="flex flex-col overflow-hidden rounded-[24px] border border-[#e6e1f2] bg-white shadow-[0_14px_40px_-24px_rgba(76,29,149,0.22)]">
      {/* Top soft lavender banner (Instagram Post Interface style) */}
      <div className="p-2.5 pb-0">
        <div
          className={`relative h-[126px] w-full overflow-hidden rounded-[18px] bg-gradient-to-br ${getBannerGradient(profile.displayName)}`}
        >
          {/* Soft atmospheric cloud highlight */}
          <div
            aria-hidden="true"
            className="absolute -left-6 -bottom-10 h-32 w-56 rounded-full bg-white/55 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="absolute right-8 top-4 h-24 w-44 rounded-full bg-white/45 blur-xl"
          />

          {buttonNode ? (
            <div className="absolute right-3.5 top-3.5 z-10">{buttonNode}</div>
          ) : null}
        </div>
      </div>

      {/* Avatar overlapping banner + minimal vertical-bar commitment meter */}
      <div className="px-6">
        <div className="-mt-12 flex items-end justify-between gap-4">
          <div className="relative z-10 rounded-full ring-[5px] ring-white">
            <Avatar
              name={profile.displayName}
              photoUrl={profile.photoUrl}
              size="xl"
            />
          </div>

          {/* Simple tick bar meter inspired by reference `exp. |||||` */}
          <div className="mb-2 flex items-center gap-2">
            <span className="text-[11.5px] font-medium text-[#6b647d]">
              hrs.
            </span>
            <div
              className="flex items-center gap-[3px]"
              aria-label={`${profile.hoursPerWeek} hours per week`}
            >
              {Array.from({ length: totalTicks }).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-3 w-[2.5px] rounded-full ${
                    idx < filledTicks
                      ? idx < 7
                        ? "bg-[#4c1d95]"
                        : idx < 14
                          ? "bg-[#7c3aed]"
                          : "bg-[#a78bfa]"
                      : "bg-[#e6e1f2]"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Name + clean 2-line bio */}
        <div className="pb-6 pt-4">
          {detailHref ? (
            <Link
              href={detailHref}
              className="text-[22px] font-bold tracking-[-0.02em] text-[#09090b] hover:text-[#6d28d9] transition-colors"
            >
              {profile.displayName}
            </Link>
          ) : (
            <h3 className="text-[22px] font-bold tracking-[-0.02em] text-[#09090b]">
              {profile.displayName}
            </h3>
          )}
          <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-[#6b647d]">
            {shortBio}
          </p>
          <p className="mt-2 truncate text-[12.5px] font-medium text-[#3f3b4d]">
            {profile.university || "Student"} · {roleShort}
          </p>
        </div>
      </div>

      {/* Simple 3-column stat bar */}
      <div className="grid grid-cols-3 divide-x divide-[#e6e1f2] border-t border-[#e6e1f2] bg-[#faf8ff]/60">
        <div className="px-3 py-4 text-center">
          <p className="text-[18px] font-bold tracking-tight text-[#09090b]">
            {profile.hoursPerWeek}h
          </p>
          <p className="mt-0.5 text-[11.5px] text-[#6b647d]">Weekly</p>
        </div>
        <div className="px-3 py-4 text-center">
          <p className="text-[18px] font-bold tracking-tight text-[#09090b]">
            {buildsCount}
          </p>
          <p className="mt-0.5 text-[11.5px] text-[#6b647d]">Builds</p>
        </div>
        <div className="px-3 py-4 text-center">
          <p className="text-[18px] font-bold tracking-tight text-[#09090b]">
            {profile.profileViews}
          </p>
          <p className="mt-0.5 text-[11.5px] text-[#6b647d]">Views</p>
        </div>
      </div>

      {/* Clean 3-column bottom icon row (GitHub | LinkedIn/Web | Telegram) */}
      {footerSlot ? (
        <div className="border-t border-[#e6e1f2] bg-white px-5 py-3.5">
          {footerSlot}
        </div>
      ) : (
        <div className="grid grid-cols-3 divide-x divide-[#e6e1f2] border-t border-[#e6e1f2] bg-[#f5f3ff]/55">
          {githubUrl ? (
            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="flex items-center justify-center py-3.5 text-[#3f3b4d] hover:text-[#6d28d9] transition-colors"
            >
              <GitHubIcon className="h-[18px] w-[18px]" />
            </a>
          ) : (
            <span className="flex items-center justify-center py-3.5 text-[#cfc6e4]">
              <GitHubIcon className="h-[18px] w-[18px]" />
            </span>
          )}

          {linkedinUrl ? (
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="flex items-center justify-center py-3.5 text-[#3f3b4d] hover:text-[#6d28d9] transition-colors"
            >
              <LinkedInIcon className="h-[18px] w-[18px]" />
            </a>
          ) : portfolioUrl ? (
            <a
              href={portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Portfolio"
              className="flex items-center justify-center py-3.5 text-[#3f3b4d] hover:text-[#6d28d9] transition-colors"
            >
              <Globe className="h-[18px] w-[18px]" />
            </a>
          ) : (
            <span className="flex items-center justify-center py-3.5 text-[#cfc6e4]">
              <Globe className="h-[18px] w-[18px]" />
            </span>
          )}

          {isMatched && telegramUsername ? (
            <a
              href={`https://t.me/${telegramUsername}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Message @${telegramUsername} on Telegram`}
              className="flex items-center justify-center py-3.5 text-[#6d28d9] hover:bg-[#ede9fe] transition-colors"
            >
              <Send className="h-[18px] w-[18px]" />
            </a>
          ) : (
            <span
              title="Telegram unlocks on mutual match"
              className="flex items-center justify-center py-3.5 text-[#8f88a2]"
            >
              <Lock className="h-[17px] w-[17px]" />
            </span>
          )}
        </div>
      )}
    </article>
  );
}
