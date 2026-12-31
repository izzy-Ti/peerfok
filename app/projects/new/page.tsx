import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { NewProjectForm } from "@/components/NewProjectForm";

async function NewProjectContent() {
  const user = await requireUser();
  return (
    <div className="w-full px-8 py-12 sm:px-14 lg:px-20 xl:px-28">
      <NewProjectForm
        initialTitle={user.projectTitle}
        initialPitch={user.projectPitch}
        initialStage={user.projectStage}
        initialLookingFor={user.lookingForRoles}
        initialDomains={user.projectDomains}
        initialHours={user.hoursPerWeek}
      />
    </div>
  );
}

export default function NewProjectPage() {
  return (
    <div className="w-full flex-1 bg-[#faf8ff]">
      <Suspense
        fallback={
          <div className="w-full px-8 py-12 sm:px-14 lg:px-20 xl:px-28">
            <div className="mx-auto h-[460px] max-w-[680px] rounded-[18px] border border-[#e6e1f2] bg-white" />
          </div>
        }
      >
        <NewProjectContent />
      </Suspense>
    </div>
  );
}
