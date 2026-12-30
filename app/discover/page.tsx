import { Suspense } from "react";
import { requireOnboardedUser } from "@/lib/auth";
import { listPeersForViewer } from "@/lib/queries";
import { DiscoverClient } from "@/components/DiscoverClient";

async function DiscoverContent() {
  const user = await requireOnboardedUser();
  const initialPeers = await listPeersForViewer(user, { includeDemo: false });
  return (
    <div className="w-full px-8 py-12 sm:px-14 lg:px-20 xl:px-28">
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
          <div className="w-full px-8 py-12 sm:px-14 lg:px-20 xl:px-28">
            <div className="pf-card h-[480px] bg-white" />
          </div>
        }
      >
        <DiscoverContent />
      </Suspense>
    </div>
  );
}
