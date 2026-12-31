import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  ExternalLink,
  Eye,
  GraduationCap,
  MapPin,
} from "lucide-react";
import { requireOnboardedUser } from "@/lib/auth";
import { getPeerDetailForViewer, incrementProfileViews } from "@/lib/queries";
import { normalizeExternalUrl } from "@/lib/validation";
import {
  IDEA_STATUSES,
  PRIMARY_ROLES,
  getLabel,
  getRoleShort,
} from "@/lib/constants";
import { Avatar } from "@/components/Avatar";
import { StudentDetailActions } from "@/components/StudentDetailActions";

async function StudentDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const viewer = await requireOnboardedUser();
  const { id } = await params;
  const peer = await getPeerDetailForViewer(viewer, id);
  if (!peer) notFound();

  const isSelf = peer.id === viewer.id;
  if (!isSelf) {
    void incrementProfileViews(peer.id, viewer.id);
  }

  const links = [
    { label: "GitHub", url: normalizeExternalUrl(peer.githubUrl) },
    { label: "LinkedIn", url: normalizeExternalUrl(peer.linkedinUrl) },
    { label: "Portfolio", url: normalizeExternalUrl(peer.portfolioUrl) },
  ].filter((l) => l.url);

  const roleLabel = getLabel(PRIMARY_ROLES, peer.primaryRole);
  const buildsCount =
    (peer.experiences?.length ?? 0) + (peer.ideaStatus === "have_idea" ? 1 : 0);

  return (
    <div className="w-full px-8 py-12 sm:px-14 lg:px-20 xl:px-28">
      <Link
        href="/discover"
        className="mb-6 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#6b647d] hover:text-[#6d28d9]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back</span>
      </Link>

      <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left sticky identity card (Parallel UI) */}
        <aside className="rounded-[18px] border border-[#e6e1f2] bg-white p-6 lg:sticky lg:top-24 lg:col-span-4 space-y-5">
          <div className="rounded-full w-fit ring-[3px] ring-[#ede9fe]">
            <Avatar
              name={peer.displayName}
              photoUrl={peer.photoUrl}
              size="xl"
            />
          </div>

          <div>
            <h1 className="text-[22px] font-extrabold tracking-[-0.02em] text-[#09090b]">
              {peer.displayName}
            </h1>
            <p className="mt-1 text-[13.5px] text-[#6b647d]">
              {roleLabel}
              {peer.university ? ` @ ${peer.university}` : ""}
            </p>
          </div>

          <StudentDetailActions peer={peer} isSelf={isSelf} />

          {links.length > 0 ? (
            <div className="flex flex-wrap gap-3 border-t border-[#e6e1f2] pt-4 text-[13px] font-semibold text-[#6d28d9]">
              {links.map((l) => (
                <a
                  key={l.label}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:underline"
                >
                  <span>{l.label}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          ) : null}
        </aside>

        {/* Right clean Parallel stacked cards */}
        <div className="space-y-5 lg:col-span-8">
          <div className="grid grid-cols-3 divide-x divide-[#e6e1f2] rounded-[18px] border border-[#e6e1f2] bg-white">
            <div className="flex items-center gap-3 p-5 sm:p-6">
              <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f5f3ff] text-[#6d28d9] sm:inline-flex">
                <Eye className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[20px] font-extrabold text-[#09090b]">
                  {peer.profileViews}
                </p>
                <p className="text-[12px] text-[#6b647d]">Views</p>
              </div>
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-[20px] font-extrabold text-[#09090b]">
                {peer.hoursPerWeek}h
              </p>
              <p className="text-[12px] text-[#6b647d]">Weekly</p>
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-[20px] font-extrabold text-[#09090b]">
                {buildsCount}
              </p>
              <p className="text-[12px] text-[#6b647d]">Builds</p>
            </div>
          </div>

          <section className="overflow-hidden rounded-[18px] border border-[#e6e1f2] bg-white">
            <div className="p-6 sm:p-7">
              <h2 className="text-[16px] font-bold text-[#09090b]">About me</h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#3f3b4d]">
                {peer.elevatorPitch || "No bio yet."}
              </p>
              {peer.impressiveAccomplishment ? (
                <p className="mt-3 text-[13.5px] text-[#6b647d]">
                  <strong className="text-[#09090b]">Best build:</strong>{" "}
                  {peer.impressiveAccomplishment}
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#e6e1f2] bg-[#faf8ff] px-6 py-4 text-[13px] text-[#3f3b4d] sm:px-7">
              {peer.city ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#6d28d9]" />
                  {peer.city}
                </span>
              ) : null}
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#6d28d9]" />
                {peer.hoursPerWeek} hrs/wk
              </span>
              {peer.major ? (
                <span className="inline-flex items-center gap-1.5">
                  <GraduationCap className="h-3.5 w-3.5 text-[#6d28d9]" />
                  {peer.major}
                </span>
              ) : null}
            </div>
          </section>

          <section className="rounded-[18px] border border-[#e6e1f2] bg-white p-6 sm:p-7">
            <h2 className="text-[16px] font-bold text-[#09090b]">
              {peer.ideaStatus === "have_idea" && peer.projectTitle
                ? `Building: ${peer.projectTitle}`
                : "Project status"}
            </h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[#3f3b4d]">
              {peer.ideaStatus === "have_idea" && peer.projectPitch
                ? peer.projectPitch
                : getLabel(IDEA_STATUSES, peer.ideaStatus)}
            </p>
          </section>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <section className="rounded-[18px] border border-[#e6e1f2] bg-white p-6">
              <h2 className="text-[15px] font-bold text-[#09090b]">Skills</h2>
              {peer.skills.length > 0 ? (
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {peer.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-[#e6e1f2] bg-white px-3 py-1 text-[12.5px] font-medium text-[#3f3b4d]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-[13px] text-[#6b647d]">None listed.</p>
              )}
            </section>

            <section className="rounded-[18px] border border-[#e6e1f2] bg-white p-6">
              <h2 className="text-[15px] font-bold text-[#09090b]">
                Looking for
              </h2>
              {peer.lookingForRoles.length > 0 ? (
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {peer.lookingForRoles.map((r) => (
                    <span
                      key={r}
                      className="rounded-full border border-[#ddd6fe] bg-[#f5f3ff] px-3 py-1 text-[12.5px] font-semibold text-[#6d28d9]"
                    >
                      {getRoleShort(r)}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-2 text-[13px] text-[#6b647d]">
                  Open to any teammate.
                </p>
              )}
            </section>
          </div>

          <section className="rounded-[18px] border border-[#e6e1f2] bg-white p-6 sm:p-7">
            <h2 className="text-[15px] font-bold text-[#09090b]">Education</h2>
            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#6d28d9] text-[15px] font-extrabold text-white">
                  {(peer.university || "S").slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-bold text-[#09090b]">
                    {peer.university}
                  </p>
                  <p className="truncate text-[13px] text-[#6b647d]">
                    {peer.major || roleLabel}
                  </p>
                </div>
              </div>
              {peer.graduationYear ? (
                <span className="shrink-0 text-[13px] font-medium text-[#6b647d]">
                  {peer.graduationYear}
                </span>
              ) : null}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function StudentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="w-full flex-1 bg-[#faf8ff]">
      <Suspense
        fallback={
          <div className="w-full px-8 py-12 sm:px-14 lg:px-20 xl:px-28">
            <div className="h-[440px] rounded-[18px] border border-[#e6e1f2] bg-white" />
          </div>
        }
      >
        <StudentDetailContent params={params} />
      </Suspense>
    </div>
  );
}
