import { Suspense } from "react";
import { requireOnboardedUser } from "@/lib/auth";
import { listPeersForViewer } from "@/lib/queries";
import { DiscoverClient } from "@/components/DiscoverClient";

async function DiscoverContent() {
  const user = await requireOnboardedUser();
  const initialPeers = await listPeersForViewer(user, { includeDemo: true });
  return (
    <div className="w-full px-6 py-10 sm:px-10 lg:px-16 xl:px-20">
      <DiscoverClient
        initialPeers={initialPeers}
        viewerUniversity={user.university}
      />
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <div className="w-full flex-1 bg-[#faf8ff]">
      <Suspense
        fallback={
          <div className="w-full px-6 py-10 sm:px-10 lg:px-16 xl:px-20">
            <div className="pf-card h-[480px] bg-white" />
          </div>
        }
      >
        <DiscoverContent />
      </Suspense>
    </div>
  );
}
