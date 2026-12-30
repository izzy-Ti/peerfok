import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { ProfileEditor } from "@/components/ProfileEditor";

async function ProfileContent() {
  const user = await requireUser();
  return (
    <div className="w-full px-6 py-12 sm:px-10 lg:px-16 xl:px-20">
      <ProfileEditor
        initialProfile={user}
        mode={user.profileCompleted ? "edit" : "onboarding"}
      />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <div className="w-full flex-1 bg-[#faf8ff]">
      <Suspense
        fallback={
          <div className="w-full px-6 py-12 sm:px-10 lg:px-16 xl:px-20">
            <div className="pf-card h-[480px] bg-white" />
          </div>
        }
      >
        <ProfileContent />
      </Suspense>
    </div>
  );
}
