import { Suspense } from "react";
import { getCurrentUser } from "@/lib/auth";
import { listPublicProjects } from "@/lib/queries";
import { ProjectsBoardClient } from "@/components/ProjectsBoardClient";

async function ProjectsContent() {
  const [user, projects] = await Promise.all([
    getCurrentUser(),
    listPublicProjects(),
  ]);

  return (
    <div className="w-full px-8 py-12 sm:px-14 lg:px-20 xl:px-28 space-y-8">
      <div className="border-b border-[#e6e1f2] pb-6">
        <h1 className="font-display text-[28px] font-black uppercase tracking-[-0.03em] text-[#09090b] sm:text-[40px]">
          Projects
        </h1>
        <p className="mt-2 max-w-xl text-[14.5px] text-[#6b647d]">
          Open student project pitches. Telegram handles unlock after mutual
          match.
        </p>
      </div>

      <ProjectsBoardClient
        initialProjects={projects}
        isAuthenticated={Boolean(user)}
      />
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <div className="w-full flex-1 bg-[#faf8ff]">
      <Suspense
        fallback={
          <div className="w-full px-8 py-12 sm:px-14 lg:px-20 xl:px-28">
            <div className="pf-card h-[420px] bg-white" />
          </div>
        }
      >
        <ProjectsContent />
      </Suspense>
    </div>
  );
}
