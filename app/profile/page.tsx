import { Suspense } from "react";
import { requireUser } from "@/lib/auth";
import { getProfileActivityCounts } from "@/lib/queries";
import { ProfileEditor } from "@/components/ProfileEditor";

async function ProfileContent() {
  const user = await requireUser();
  const stats = await getProfileActivityCounts(user.id);
  return (
    <div className="w-full px-8 py-12 sm:px-14 lg:px-20 xl:px-28">
      <ProfileEditor
        initialProfile={user}
        mode={user.profileCompleted ? "edit" : "onboarding"}
        stats={stats}
      />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <div className="w-full flex-1 bg-[#faf8ff]">
      <Suspense
        fallback={
          <div className="w-full px-8 py-12 sm:px-14 lg:px-20 xl:px-28">
            <div className="h-[440px] rounded-[18px] border border-[#e6e1f2] bg-white" />
          </div>
        }
      >
        <ProfileContent />
      </Suspense>
    </div>
  );
}
