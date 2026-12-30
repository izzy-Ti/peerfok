import { Suspense } from "react";
import { requireOnboardedUser } from "@/lib/auth";
import { listInvitesForUser, listPeersForViewer } from "@/lib/queries";
import { MatchesClient } from "@/components/MatchesClient";

async function MatchesContent() {
  const user = await requireOnboardedUser();
  const [invitesData, savedPeers] = await Promise.all([
    listInvitesForUser(user.id),
    listPeersForViewer(user, { savedOnly: true, includeSkipped: true }),
  ]);

  return (
    <div className="w-full px-6 py-10 sm:px-10 lg:px-16 xl:px-20">
      <MatchesClient
        currentUserId={user.id}
        initialMatches={invitesData.matches}
        initialIncoming={invitesData.incoming}
        initialSent={invitesData.sent}
        initialSaved={savedPeers}
      />
    </div>
  );
}

export default function MatchesPage() {
  return (
    <div className="w-full flex-1 bg-[#faf8ff]">
      <Suspense
        fallback={
          <div className="w-full px-6 py-10 sm:px-10 lg:px-16 xl:px-20">
            <div className="pf-card h-[420px] bg-white" />
          </div>
        }
      >
        <MatchesContent />
      </Suspense>
    </div>
  );
}
