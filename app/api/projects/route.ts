import { NextResponse, type NextRequest } from "next/server";
import { listPublicProjects } from "@/lib/queries";
import type { PrimaryRole, ProjectStage } from "@/lib/types";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const projects = await listPublicProjects({
    q: sp.get("q") ?? "",
    domain: sp.get("domain") || "all",
    stage: (sp.get("stage") as ProjectStage | "all") || "all",
    role: (sp.get("role") as PrimaryRole | "all") || "all",
  });
  return NextResponse.json({ projects });
}
