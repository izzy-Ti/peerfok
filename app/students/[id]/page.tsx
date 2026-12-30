import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { requireOnboardedUser } from "@/lib/auth";
import { getPeerDetailForViewer, incrementProfileViews } from "@/lib/queries";
import { getSafeVideoEmbedUrl } from "@/lib/video";
import { normalizeExternalUrl } from "@/lib/validation";
import {
  COMMITMENT_LEVELS,
  COMPENSATION_EXPECTATIONS,
  DEGREE_LEVELS,
  PRIMARY_ROLES,
  PROJECT_STAGES,
  WORK_MODES,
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
  const video = getSafeVideoEmbedUrl(peer.introVideoUrl);
  const links = [
    { label: "GitHub", url: normalizeExternalUrl(peer.githubUrl) },
    { label: "LinkedIn", url: normalizeExternalUrl(peer.linkedinUrl) },
    { label: "Portfolio", url: normalizeExternalUrl(peer.portfolioUrl) },
    { label: "X", url: normalizeExternalUrl(peer.xUrl) },
  ].filter((l) => l.url);

  return (
    <div className="w-full px-8 py-12 sm:px-14 lg:px-20 xl:px-28">
      <Link
        href="/discover"
        className="mb-6 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#6b647d] hover:text-[#6d28d9]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Discover</span>
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="pf-card p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <Avatar
                name={peer.displayName}
                photoUrl={peer.photoUrl}
                size="xl"
              />
              <div className="min-w-0">
                <h1 className="text-[28px] font-bold tracking-tight text-[#09090b]">
                  {peer.displayName}
                </h1>
                <p className="mt-1 text-[14px] text-[#6b647d]">
                  {peer.university} · {peer.major} (
                  {getLabel(DEGREE_LEVELS, peer.degreeLevel)}
                  {peer.graduationYear ? `, ${peer.graduationYear}` : ""})
                </p>
                <p className="mt-1.5 text-[13.5px] font-medium text-[#6d28d9]">
                  {peer.isTechnical ? "Technical" : "Non-technical"} ·{" "}
                  {getLabel(PRIMARY_ROLES, peer.primaryRole)} ·{" "}
                  {[peer.city, peer.country].filter(Boolean).join(", ")} ·{" "}
                  {getLabel(WORK_MODES, peer.workMode)}
                </p>
              </div>
            </div>
          </div>

          <div className="pf-card divide-y divide-[#e6e1f2]">
            <section className="p-6 sm:p-8">
              <h2 className="text-[12px] font-semibold text-[#6b647d]">About</h2>
              <p className="mt-2.5 max-w-3xl text-[15px] leading-relaxed text-[#09090b] whitespace-pre-wrap">
                {peer.elevatorPitch}
              </p>
            </section>

            <section className="p-6 sm:p-8">
              <h2 className="text-[12px] font-semibold text-[#6b647d]">
                Best build
              </h2>
              <p className="mt-2.5 max-w-3xl text-[15px] leading-relaxed text-[#09090b] whitespace-pre-wrap">
                {peer.impressiveAccomplishment}
              </p>
            </section>

            <section className="p-6 sm:p-8">
              <h2 className="text-[12px] font-semibold text-[#6b647d]">
                Project
              </h2>
              {peer.ideaStatus === "have_idea" && peer.projectTitle ? (
                <div className="mt-2.5 space-y-1.5">
                  <p className="text-[18px] font-bold text-[#09090b]">
                    {peer.projectTitle}{" "}
                    <span className="text-[13px] font-medium text-[#6d28d9]">
                      · {getLabel(PROJECT_STAGES, peer.projectStage)}
                    </span>
                  </p>
                  <p className="max-w-3xl text-[15px] leading-relaxed text-[#3f3b4d] whitespace-pre-wrap">
                    {peer.projectPitch}
                  </p>
                </div>
              ) : (
                <p className="mt-2.5 text-[15px] text-[#3f3b4d]">
                  {peer.ideaStatus === "open_to_join"
                    ? "Ready to join an existing project."
                    : "Exploring ideas and open to building together."}
                </p>
              )}
            </section>

            <section className="p-6 sm:p-8">
              <h2 className="text-[12px] font-semibold text-[#6b647d]">
                Looking for
              </h2>
              <p className="mt-2 text-[14px] font-semibold text-[#6d28d9]">
                {peer.lookingForRoles.map(getRoleShort).join(" · ")}
              </p>
              <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-[#3f3b4d] whitespace-pre-wrap">
                {peer.lookingForSummary}
              </p>
            </section>

            {peer.experiences.length > 0 ? (
              <section className="p-6 sm:p-8">
                <h2 className="text-[12px] font-semibold text-[#6b647d]">
                  Experience
                </h2>
                <div className="mt-4 space-y-4">
                  {peer.experiences.map((ex, i) => (
                    <div key={`${ex.title}-${i}`} className="border-l-2 border-[#ddd6fe] pl-4">
                      <p className="text-[14.5px] font-bold text-[#09090b]">
                        {ex.title} ·{" "}
                        <span className="font-normal text-[#3f3b4d]">
                          {ex.org}
                        </span>
                        {ex.period ? (
                          <span className="text-[12.5px] font-normal text-[#6b647d]">
                            {" "}
                            · {ex.period}
                          </span>
                        ) : null}
                      </p>
                      {ex.summary ? (
                        <p className="mt-1 text-[14px] text-[#3f3b4d]">
                          {ex.summary}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {video ? (
              <section className="p-6 sm:p-8">
                <h2 className="text-[12px] font-semibold text-[#6b647d]">
                  Intro video
                </h2>
                {video.embedUrl ? (
                  <div className="mt-3 aspect-video overflow-hidden rounded-[8px] border border-[#e6e1f2] bg-black">
                    <iframe
                      src={video.embedUrl}
                      title={`${peer.displayName} intro video`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full"
                    />
                  </div>
                ) : (
                  <a
                    href={video.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#6d28d9] hover:underline"
                  >
                    <span>Watch intro video</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </section>
            ) : null}
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="pf-card sticky top-24 space-y-6 p-6 sm:p-7">
            <StudentDetailActions peer={peer} isSelf={isSelf} />

            <dl className="divide-y divide-[#e6e1f2] border-t border-[#e6e1f2] text-[13.5px]">
              <div className="flex justify-between gap-3 py-3">
                <dt className="text-[#6b647d]">Commitment</dt>
                <dd className="text-right font-medium text-[#09090b]">
                  {getLabel(COMMITMENT_LEVELS, peer.commitmentLevel)}
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-3">
                <dt className="text-[#6b647d]">Weekly hours</dt>
                <dd className="font-medium text-[#09090b]">
                  {peer.hoursPerWeek} hrs/wk
                </dd>
              </div>
              <div className="flex justify-between gap-3 py-3">
                <dt className="text-[#6b647d]">Goal</dt>
                <dd className="text-right font-medium text-[#09090b]">
                  {getLabel(
                    COMPENSATION_EXPECTATIONS,
                    peer.compensationExpectation,
                  )}
                </dd>
              </div>
              {peer.skills.length > 0 ? (
                <div className="py-3">
                  <dt className="text-[#6b647d]">Skills</dt>
                  <dd className="mt-1 leading-relaxed text-[#09090b]">
                    {peer.skills.join(", ")}
                  </dd>
                </div>
              ) : null}
            </dl>

            {links.length > 0 ? (
              <div className="flex flex-wrap gap-4 border-t border-[#e6e1f2] pt-4 text-[13.5px] font-semibold text-[#6d28d9]">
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
          </div>
        </aside>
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
            <div className="pf-card h-[480px] bg-white" />
          </div>
        }
      >
        <StudentDetailContent params={params} />
      </Suspense>
    </div>
  );
}
