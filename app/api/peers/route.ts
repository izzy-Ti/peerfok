import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listPeersForViewer } from "@/lib/queries";
import type {
  CommitmentLevel,
  IdeaStatus,
  PrimaryRole,
  WorkMode,
} from "@/lib/types";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!user.profileCompleted) {
    return NextResponse.json(
      { error: "Complete your student profile first." },
      { status: 403 },
    );
  }

  const sp = request.nextUrl.searchParams;
  const technicalParam = sp.get("technical");
  const peers = await listPeersForViewer(user, {
    q: sp.get("q") ?? "",
    technical:
      technicalParam === "technical" || technicalParam === "non_technical"
        ? technicalParam
        : "all",
    role: (sp.get("role") as PrimaryRole | "all") || "all",
    ideaStatus: (sp.get("ideaStatus") as IdeaStatus | "all") || "all",
    commitment: (sp.get("commitment") as CommitmentLevel | "all") || "all",
    workMode: (sp.get("workMode") as WorkMode | "all") || "all",
    domain: sp.get("domain") || "all",
    sameUniversity: sp.get("sameUniversity") === "true",
    includeDemo: sp.get("includeDemo") !== "false",
    includeSkipped: sp.get("includeSkipped") === "true",
    savedOnly: sp.get("savedOnly") === "true",
  });

  return NextResponse.json({ peers });
}
