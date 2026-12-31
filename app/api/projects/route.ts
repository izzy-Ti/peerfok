import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getCurrentUser, isSameOriginRequest } from "@/lib/auth";
import { query } from "@/lib/db";
import { listPublicProjects } from "@/lib/queries";
import { checkRateLimit } from "@/lib/rate-limit";
import type { PrimaryRole, ProjectStage } from "@/lib/types";

const createProjectSchema = z.object({
  title: z.string().trim().min(2, "Give your project a name.").max(120),
  pitch: z
    .string()
    .trim()
    .min(10, "Write a short pitch (at least 10 characters).")
    .max(1000),
  stage: z
    .enum(["idea", "hackathon", "prototype", "mvp", "users"])
    .default("idea"),
  lookingForRoles: z
    .array(
      z.enum([
        "engineering",
        "design",
        "product",
        "research_ml",
        "growth_business",
        "hardware",
        "other",
      ]),
    )
    .min(1, "Pick at least one role you need.")
    .max(5),
  domains: z.array(z.string().trim().min(1).max(40)).max(6).default([]),
  hoursPerWeek: z.number().int().min(1).max(80).default(10),
});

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

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 },
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = checkRateLimit(`project-post:${user.id}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Please wait a moment before updating again." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please fill in the required project details.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  await query(
    `UPDATE users SET
       idea_status = 'have_idea',
       project_title = $2,
       project_pitch = $3,
       project_stage = $4,
       looking_for_roles = $5,
       project_domains = $6,
       hours_per_week = $7,
       profile_completed = TRUE,
       is_active = TRUE,
       updated_at = NOW()
     WHERE id = $1`,
    [
      user.id,
      data.title,
      data.pitch,
      data.stage,
      Array.from(new Set(data.lookingForRoles)),
      Array.from(new Set(data.domains)),
      data.hoursPerWeek,
    ],
  );

  return NextResponse.json({ ok: true }, { status: 201 });
}
