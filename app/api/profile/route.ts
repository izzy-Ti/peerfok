import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  getCurrentUser,
  isSameOriginRequest,
  mapOwnerRow,
  type RawUserRow,
} from "@/lib/auth";
import { cookies } from "next/headers";
import { query } from "@/lib/db";
import { profileFormSchema } from "@/lib/validation";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ profile: user });
}

export async function PUT(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = profileFormSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Please review the highlighted profile fields.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const dedupedSkills = Array.from(new Set(data.skills.map((s) => s.trim()))).filter(
    Boolean,
  );
  const dedupedDomains = Array.from(
    new Set(data.projectDomains.map((d) => d.trim())),
  ).filter(Boolean);
  const dedupedRoles = Array.from(new Set(data.lookingForRoles));

  const res = await query<RawUserRow>(
    `UPDATE users SET
       display_name = $2,
       university = $3,
       degree_level = $4,
       major = $5,
       graduation_year = $6,
       city = $7,
       country = $8,
       timezone = $9,
       work_mode = $10,
       open_to_other_campuses = $11,
       is_technical = $12,
       primary_role = $13,
       skills = $14,
       elevator_pitch = $15,
       impressive_accomplishment = $16,
       experiences = $17::jsonb,
       github_url = $18,
       linkedin_url = $19,
       portfolio_url = $20,
       x_url = $21,
       intro_video_url = $22,
       idea_status = $23,
       project_title = $24,
       project_pitch = $25,
       project_stage = $26,
       project_domains = $27,
       looking_for_roles = $28,
       looking_for_summary = $29,
       commitment_level = $30,
       hours_per_week = $31,
       compensation_expectation = $32,
       is_active = $33,
       profile_completed = TRUE,
       updated_at = NOW()
     WHERE id = $1
     RETURNING *`,
    [
      user.id,
      data.displayName,
      data.university,
      data.degreeLevel,
      data.major,
      data.graduationYear,
      data.city,
      data.country,
      data.timezone,
      data.workMode,
      data.openToOtherCampuses,
      data.isTechnical,
      data.primaryRole,
      dedupedSkills,
      data.elevatorPitch,
      data.impressiveAccomplishment,
      JSON.stringify(data.experiences),
      data.githubUrl,
      data.linkedinUrl,
      data.portfolioUrl,
      data.xUrl,
      data.introVideoUrl,
      data.ideaStatus,
      data.ideaStatus === "have_idea" ? data.projectTitle : "",
      data.ideaStatus === "have_idea" ? data.projectPitch : "",
      data.projectStage,
      dedupedDomains,
      dedupedRoles,
      data.lookingForSummary,
      data.commitmentLevel,
      data.hoursPerWeek,
      data.compensationExpectation,
      data.isActive,
    ],
  );

  return NextResponse.json({
    ok: true,
    profile: mapOwnerRow(res.rows[0]),
  });
}

export async function DELETE(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await query(`DELETE FROM users WHERE id = $1`, [user.id]);
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);

  return NextResponse.json({ ok: true });
}
