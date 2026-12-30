import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { query } from "./db";
import type {
  CommitmentLevel,
  CompensationExpectation,
  DegreeLevel,
  ExperienceItem,
  IdeaStatus,
  OwnerProfile,
  PrimaryRole,
  ProjectStage,
  WorkMode,
} from "./types";

export const SESSION_COOKIE_NAME = "peerfok_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

function hashSessionToken(rawToken: string): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (secret) {
    return crypto.createHmac("sha256", secret).update(rawToken).digest("hex");
  }
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export interface RawUserRow {
  id: string;
  telegram_id: string;
  telegram_username: string | null;
  telegram_photo_url: string | null;
  first_name: string;
  last_name: string;
  display_name: string;
  university: string;
  degree_level: DegreeLevel;
  major: string;
  graduation_year: number | null;
  city: string;
  country: string;
  timezone: string;
  work_mode: WorkMode;
  open_to_other_campuses: boolean;
  is_technical: boolean;
  primary_role: PrimaryRole;
  skills: string[];
  elevator_pitch: string;
  impressive_accomplishment: string;
  experiences: ExperienceItem[];
  github_url: string;
  linkedin_url: string;
  portfolio_url: string;
  x_url: string;
  intro_video_url: string;
  idea_status: IdeaStatus;
  project_title: string;
  project_pitch: string;
  project_stage: ProjectStage;
  project_domains: string[];
  looking_for_roles: PrimaryRole[];
  looking_for_summary: string;
  commitment_level: CommitmentLevel;
  hours_per_week: number;
  compensation_expectation: CompensationExpectation;
  is_active: boolean;
  is_demo: boolean;
  profile_completed: boolean;
  profile_views: number;
  created_at: Date;
  updated_at: Date;
}

export function mapOwnerRow(row: RawUserRow): OwnerProfile {
  return {
    id: row.id,
    telegramId: String(row.telegram_id),
    telegramUsername: row.telegram_username,
    displayName: row.display_name,
    firstName: row.first_name,
    lastName: row.last_name,
    photoUrl: row.telegram_photo_url,
    university: row.university,
    degreeLevel: row.degree_level,
    major: row.major,
    graduationYear: row.graduation_year,
    city: row.city,
    country: row.country,
    timezone: row.timezone,
    workMode: row.work_mode,
    openToOtherCampuses: row.open_to_other_campuses,
    isTechnical: row.is_technical,
    primaryRole: row.primary_role,
    skills: Array.isArray(row.skills) ? row.skills : [],
    elevatorPitch: row.elevator_pitch,
    impressiveAccomplishment: row.impressive_accomplishment,
    experiences: Array.isArray(row.experiences) ? row.experiences : [],
    githubUrl: row.github_url,
    linkedinUrl: row.linkedin_url,
    portfolioUrl: row.portfolio_url,
    xUrl: row.x_url,
    introVideoUrl: row.intro_video_url,
    ideaStatus: row.idea_status,
    projectTitle: row.project_title,
    projectPitch: row.project_pitch,
    projectStage: row.project_stage,
    projectDomains: Array.isArray(row.project_domains) ? row.project_domains : [],
    lookingForRoles: Array.isArray(row.looking_for_roles)
      ? row.looking_for_roles
      : [],
    lookingForSummary: row.looking_for_summary,
    commitmentLevel: row.commitment_level,
    hoursPerWeek: row.hours_per_week,
    compensationExpectation: row.compensation_expectation,
    isActive: row.is_active,
    isDemo: row.is_demo,
    profileCompleted: row.profile_completed,
    profileViews: Number(row.profile_views ?? 0),
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

export async function createSession(userId: string): Promise<{
  rawToken: string;
  expiresAt: Date;
}> {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000);

  await query(
    `INSERT INTO sessions (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [userId, tokenHash, expiresAt.toISOString()],
  );

  // Best-effort cleanup of expired sessions (non-blocking).
  query(`DELETE FROM sessions WHERE expires_at < NOW()`).catch(() => {});

  return { rawToken, expiresAt };
}

export async function setSessionCookie(rawToken: string, expiresAt: Date) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function deleteCurrentSession() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const tokenHash = hashSessionToken(rawToken);
    await query(`DELETE FROM sessions WHERE token_hash = $1`, [tokenHash]);
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentUser(): Promise<OwnerProfile | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashSessionToken(rawToken);
  const result = await query<RawUserRow>(
    `SELECT u.*
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()
     LIMIT 1`,
    [tokenHash],
  );

  if (result.rows.length === 0) return null;
  return mapOwnerRow(result.rows[0]);
}

export async function requireUser(): Promise<OwnerProfile> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireOnboardedUser(): Promise<OwnerProfile> {
  const user = await requireUser();
  if (!user.profileCompleted) redirect("/onboarding");
  return user;
}

export function isSameOriginRequest(request: Request): boolean {
  const originHeader = request.headers.get("origin");
  if (!originHeader) {
    // Allow non-browser same-origin requests only when sec-fetch-site is absent or same-origin.
    const fetchSite = request.headers.get("sec-fetch-site");
    return !fetchSite || fetchSite === "same-origin";
  }

  let originHost: string;
  try {
    originHost = new URL(originHeader).host.toLowerCase();
  } catch {
    return false;
  }

  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  const host = request.headers.get("host")?.trim().toLowerCase();

  let appHost: string | null = null;
  if (process.env.NEXT_PUBLIC_APP_URL) {
    try {
      appHost = new URL(process.env.NEXT_PUBLIC_APP_URL).host.toLowerCase();
    } catch {
      appHost = null;
    }
  }

  return (
    originHost === host ||
    (Boolean(forwardedHost) && originHost === forwardedHost) ||
    (Boolean(appHost) && originHost === appHost)
  );
}
