import { mapOwnerRow, type RawUserRow } from "./auth";
import { query } from "./db";
import { computeMatchScore } from "./matching";
import type {
  ChatMessage,
  CommitmentLevel,
  IdeaStatus,
  InviteRecord,
  OwnerProfile,
  PeerProfile,
  PlatformStats,
  PrimaryRole,
  ProjectStage,
  PublicProjectListing,
  WorkMode,
} from "./types";

const PUBLIC_USER_COLUMNS = `
  u.id,
  u.display_name,
  u.first_name,
  u.last_name,
  u.telegram_photo_url,
  u.university,
  u.degree_level,
  u.major,
  u.graduation_year,
  u.city,
  u.country,
  u.timezone,
  u.work_mode,
  u.open_to_other_campuses,
  u.is_technical,
  u.primary_role,
  u.skills,
  u.elevator_pitch,
  u.impressive_accomplishment,
  u.experiences,
  u.github_url,
  u.linkedin_url,
  u.portfolio_url,
  u.x_url,
  u.intro_video_url,
  u.idea_status,
  u.project_title,
  u.project_pitch,
  u.project_stage,
  u.project_domains,
  u.looking_for_roles,
  u.looking_for_summary,
  u.commitment_level,
  u.hours_per_week,
  u.compensation_expectation,
  u.is_active,
  u.is_demo,
  u.profile_completed,
  u.profile_views,
  u.created_at,
  u.updated_at
`;

interface RawPeerJoinRow extends Omit<RawUserRow, "telegram_id"> {
  telegram_username: string | null;
  invite_id: string | null;
  invite_sender_id: string | null;
  invite_status: "pending" | "accepted" | "declined" | "withdrawn" | null;
  invite_note: string | null;
  invite_created_at: Date | null;
  is_saved: boolean;
}

function mapPeerRow(viewer: OwnerProfile, row: RawPeerJoinRow): PeerProfile {
  const isMatched = row.invite_status === "accepted";
  const base = mapOwnerRow({ ...row, telegram_id: "0" });
  const scoreResult = computeMatchScore(viewer, base);

  return {
    id: base.id,
    displayName: base.displayName,
    firstName: base.firstName,
    lastName: base.lastName,
    photoUrl: base.photoUrl,
    university: base.university,
    degreeLevel: base.degreeLevel,
    major: base.major,
    graduationYear: base.graduationYear,
    city: base.city,
    country: base.country,
    timezone: base.timezone,
    workMode: base.workMode,
    openToOtherCampuses: base.openToOtherCampuses,
    isTechnical: base.isTechnical,
    primaryRole: base.primaryRole,
    skills: base.skills,
    elevatorPitch: base.elevatorPitch,
    impressiveAccomplishment: base.impressiveAccomplishment,
    experiences: base.experiences,
    githubUrl: base.githubUrl,
    linkedinUrl: base.linkedinUrl,
    portfolioUrl: base.portfolioUrl,
    xUrl: base.xUrl,
    introVideoUrl: base.introVideoUrl,
    ideaStatus: base.ideaStatus,
    projectTitle: base.projectTitle,
    projectPitch: base.projectPitch,
    projectStage: base.projectStage,
    projectDomains: base.projectDomains,
    lookingForRoles: base.lookingForRoles,
    lookingForSummary: base.lookingForSummary,
    commitmentLevel: base.commitmentLevel,
    hoursPerWeek: base.hoursPerWeek,
    compensationExpectation: base.compensationExpectation,
    isActive: base.isActive,
    isDemo: base.isDemo,
    profileCompleted: base.profileCompleted,
    profileViews: base.profileViews,
    createdAt: base.createdAt,
    updatedAt: base.updatedAt,
    // Strictly hide Telegram handle unless mutual acceptance exists!
    telegramUsername: isMatched ? row.telegram_username : null,
    isMatched,
    matchScore: scoreResult.score,
    matchReasons: scoreResult.reasons,
    isSaved: Boolean(row.is_saved),
    inviteState:
      row.invite_id && row.invite_status && row.invite_sender_id
        ? {
            id: row.invite_id,
            direction:
              row.invite_sender_id === viewer.id ? "sent" : "received",
            status: row.invite_status,
            note: row.invite_note ?? "",
            createdAt: row.invite_created_at
              ? new Date(row.invite_created_at).toISOString()
              : "",
          }
        : null,
  };
}

export interface PeerFilters {
  q?: string;
  technical?: "all" | "technical" | "non_technical";
  role?: PrimaryRole | "all";
  ideaStatus?: IdeaStatus | "all";
  commitment?: CommitmentLevel | "all";
  workMode?: WorkMode | "all";
  domain?: string;
  sameUniversity?: boolean;
  includeDemo?: boolean;
  includeSkipped?: boolean;
  savedOnly?: boolean;
}

export async function listPeersForViewer(
  viewer: OwnerProfile,
  filters: PeerFilters = {},
): Promise<PeerProfile[]> {
  const params: unknown[] = [viewer.id];
  const conditions: string[] = [
    `u.id <> $1`,
    `u.profile_completed = TRUE`,
    `u.is_active = TRUE`,
  ];

  if (filters.includeDemo !== true) {
    conditions.push(`u.is_demo = FALSE`);
  }

  if (!filters.includeSkipped && !filters.savedOnly) {
    conditions.push(
      `NOT EXISTS (SELECT 1 FROM skipped_profiles sk WHERE sk.user_id = $1 AND sk.target_user_id = u.id)`,
    );
  }

  if (filters.savedOnly) {
    conditions.push(
      `EXISTS (SELECT 1 FROM saved_profiles sv WHERE sv.user_id = $1 AND sv.target_user_id = u.id)`,
    );
  }

  if (filters.technical === "technical") {
    conditions.push(`u.is_technical = TRUE`);
  } else if (filters.technical === "non_technical") {
    conditions.push(`u.is_technical = FALSE`);
  }

  if (filters.role && filters.role !== "all") {
    params.push(filters.role);
    conditions.push(`u.primary_role = $${params.length}`);
  }

  if (filters.ideaStatus && filters.ideaStatus !== "all") {
    params.push(filters.ideaStatus);
    conditions.push(`u.idea_status = $${params.length}`);
  }

  if (filters.commitment && filters.commitment !== "all") {
    params.push(filters.commitment);
    conditions.push(`u.commitment_level = $${params.length}`);
  }

  if (filters.workMode && filters.workMode !== "all") {
    params.push(filters.workMode);
    conditions.push(`u.work_mode = $${params.length}`);
  }

  if (filters.domain && filters.domain !== "all") {
    params.push(filters.domain);
    conditions.push(`$${params.length} = ANY(u.project_domains)`);
  }

  if (filters.sameUniversity && viewer.university.trim()) {
    params.push(viewer.university.trim().toLowerCase());
    conditions.push(`LOWER(u.university) = $${params.length}`);
  }

  if (filters.q && filters.q.trim()) {
    const pattern = `%${filters.q.trim().replace(/[%_\\]/g, "\\$&")}%`;
    params.push(pattern);
    const idx = params.length;
    conditions.push(`(
      u.display_name ILIKE $${idx} ESCAPE '\\'
      OR u.university ILIKE $${idx} ESCAPE '\\'
      OR u.major ILIKE $${idx} ESCAPE '\\'
      OR u.city ILIKE $${idx} ESCAPE '\\'
      OR u.country ILIKE $${idx} ESCAPE '\\'
      OR u.elevator_pitch ILIKE $${idx} ESCAPE '\\'
      OR u.project_title ILIKE $${idx} ESCAPE '\\'
      OR u.project_pitch ILIKE $${idx} ESCAPE '\\'
      OR array_to_string(u.skills, ' ') ILIKE $${idx} ESCAPE '\\'
    )`);
  }

  const sql = `
    SELECT
      ${PUBLIC_USER_COLUMNS},
      CASE WHEN i.status = 'accepted' THEN u.telegram_username ELSE NULL END AS telegram_username,
      i.id AS invite_id,
      i.sender_id AS invite_sender_id,
      i.status AS invite_status,
      i.note AS invite_note,
      i.created_at AS invite_created_at,
      EXISTS (
        SELECT 1 FROM saved_profiles sv
        WHERE sv.user_id = $1 AND sv.target_user_id = u.id
      ) AS is_saved
    FROM users u
    LEFT JOIN LATERAL (
      SELECT id, sender_id, status, note, created_at
      FROM invites
      WHERE (sender_id = $1 AND receiver_id = u.id)
         OR (receiver_id = $1 AND sender_id = u.id)
      ORDER BY
        CASE status WHEN 'accepted' THEN 0 WHEN 'pending' THEN 1 ELSE 2 END,
        created_at DESC
      LIMIT 1
    ) i ON TRUE
    WHERE ${conditions.join(" AND ")}
    ORDER BY u.is_demo ASC, u.updated_at DESC
    LIMIT 120
  `;

  const result = await query<RawPeerJoinRow>(sql, params);
  return result.rows
    .map((row) => mapPeerRow(viewer, row))
    .sort((a, b) => b.matchScore - a.matchScore);
}

export async function getPeerDetailForViewer(
  viewer: OwnerProfile,
  targetId: string,
): Promise<PeerProfile | null> {
  if (!/^[0-9a-f-]{36}$/i.test(targetId)) return null;

  const result = await query<RawPeerJoinRow>(
    `SELECT
       ${PUBLIC_USER_COLUMNS},
       CASE WHEN i.status = 'accepted' THEN u.telegram_username ELSE NULL END AS telegram_username,
       i.id AS invite_id,
       i.sender_id AS invite_sender_id,
       i.status AS invite_status,
       i.note AS invite_note,
       i.created_at AS invite_created_at,
       EXISTS (
         SELECT 1 FROM saved_profiles sv
         WHERE sv.user_id = $1 AND sv.target_user_id = u.id
       ) AS is_saved
     FROM users u
     LEFT JOIN LATERAL (
       SELECT id, sender_id, status, note, created_at
       FROM invites
       WHERE (sender_id = $1 AND receiver_id = u.id)
          OR (receiver_id = $1 AND sender_id = u.id)
       ORDER BY
         CASE status WHEN 'accepted' THEN 0 WHEN 'pending' THEN 1 ELSE 2 END,
         created_at DESC
       LIMIT 1
     ) i ON TRUE
     WHERE u.id = $2
       AND (u.profile_completed = TRUE OR u.id = $1)
     LIMIT 1`,
    [viewer.id, targetId],
  );

  if (result.rows.length === 0) return null;
  const row = result.rows[0];
  if (row.id === viewer.id) {
    const base = mapOwnerRow({ ...row, telegram_id: "0" });
    return {
      ...base,
      telegramUsername: viewer.telegramUsername,
      isMatched: false,
      matchScore: 100,
      matchReasons: ["Your profile preview"],
      isSaved: false,
      inviteState: null,
    };
  }
  return mapPeerRow(viewer, row);
}

export async function listInvitesForUser(userId: string): Promise<{
  matches: InviteRecord[];
  incoming: InviteRecord[];
  sent: InviteRecord[];
}> {
  const result = await query<{
    id: string;
    sender_id: string;
    receiver_id: string;
    note: string;
    status: "pending" | "accepted" | "declined" | "withdrawn";
    created_at: Date;
    responded_at: Date | null;
    peer_id: string;
    peer_display_name: string;
    peer_photo_url: string | null;
    peer_university: string;
    peer_major: string;
    peer_graduation_year: number | null;
    peer_primary_role: PrimaryRole;
    peer_is_technical: boolean;
    peer_city: string;
    peer_country: string;
    peer_idea_status: IdeaStatus;
    peer_project_title: string;
    peer_commitment_level: CommitmentLevel;
    peer_hours_per_week: number;
    peer_skills: string[];
    peer_is_demo: boolean;
    peer_telegram_username: string | null;
    last_message_body: string | null;
    last_message_sender_id: string | null;
    last_message_created_at: Date | null;
  }>(
    `SELECT
       i.id,
       i.sender_id,
       i.receiver_id,
       i.note,
       i.status,
       i.created_at,
       i.responded_at,
       u.id AS peer_id,
       u.display_name AS peer_display_name,
       u.telegram_photo_url AS peer_photo_url,
       u.university AS peer_university,
       u.major AS peer_major,
       u.graduation_year AS peer_graduation_year,
       u.primary_role AS peer_primary_role,
       u.is_technical AS peer_is_technical,
       u.city AS peer_city,
       u.country AS peer_country,
       u.idea_status AS peer_idea_status,
       u.project_title AS peer_project_title,
       u.commitment_level AS peer_commitment_level,
       u.hours_per_week AS peer_hours_per_week,
       u.skills AS peer_skills,
       u.is_demo AS peer_is_demo,
       CASE WHEN i.status = 'accepted' THEN u.telegram_username ELSE NULL END AS peer_telegram_username,
       lm.body AS last_message_body,
       lm.sender_id AS last_message_sender_id,
       lm.created_at AS last_message_created_at
     FROM invites i
     INNER JOIN users u ON u.id = CASE WHEN i.sender_id = $1 THEN i.receiver_id ELSE i.sender_id END
     LEFT JOIN LATERAL (
       SELECT body, sender_id, created_at
       FROM messages m
       WHERE m.invite_id = i.id
       ORDER BY m.created_at DESC
       LIMIT 1
     ) lm ON i.status = 'accepted'
     WHERE i.sender_id = $1 OR i.receiver_id = $1
     ORDER BY COALESCE(lm.created_at, i.responded_at, i.created_at) DESC`,
    [userId],
  );

  const matches: InviteRecord[] = [];
  const incoming: InviteRecord[] = [];
  const sent: InviteRecord[] = [];

  for (const row of result.rows) {
    const rec: InviteRecord = {
      id: row.id,
      senderId: row.sender_id,
      receiverId: row.receiver_id,
      note: row.note,
      status: row.status,
      createdAt: new Date(row.created_at).toISOString(),
      respondedAt: row.responded_at
        ? new Date(row.responded_at).toISOString()
        : null,
      peer: {
        id: row.peer_id,
        displayName: row.peer_display_name,
        photoUrl: row.peer_photo_url,
        university: row.peer_university,
        major: row.peer_major,
        graduationYear: row.peer_graduation_year,
        primaryRole: row.peer_primary_role,
        isTechnical: row.peer_is_technical,
        city: row.peer_city,
        country: row.peer_country,
        ideaStatus: row.peer_idea_status,
        projectTitle: row.peer_project_title,
        commitmentLevel: row.peer_commitment_level,
        hoursPerWeek: row.peer_hours_per_week,
        skills: Array.isArray(row.peer_skills) ? row.peer_skills : [],
        isDemo: row.peer_is_demo,
        telegramUsername:
          row.status === "accepted" ? row.peer_telegram_username : null,
      },
      lastMessage: row.last_message_body
        ? {
            body: row.last_message_body,
            senderId: row.last_message_sender_id ?? "",
            createdAt: row.last_message_created_at
              ? new Date(row.last_message_created_at).toISOString()
              : "",
          }
        : null,
    };

    if (row.status === "accepted") {
      matches.push(rec);
    } else if (row.receiver_id === userId && row.status === "pending") {
      incoming.push(rec);
    } else if (row.sender_id === userId && row.status !== "withdrawn") {
      sent.push(rec);
    }
  }

  return { matches, incoming, sent };
}

export async function listMessagesForMatch(
  userId: string,
  inviteId: string,
): Promise<{ allowed: boolean; messages: ChatMessage[] }> {
  if (!/^[0-9a-f-]{36}$/i.test(inviteId)) {
    return { allowed: false, messages: [] };
  }

  const check = await query<{ status: string }>(
    `SELECT status FROM invites
     WHERE id = $1 AND (sender_id = $2 OR receiver_id = $2)
     LIMIT 1`,
    [inviteId, userId],
  );

  if (check.rows.length === 0 || check.rows[0].status !== "accepted") {
    return { allowed: false, messages: [] };
  }

  const res = await query<{
    id: string;
    invite_id: string;
    sender_id: string;
    body: string;
    created_at: Date;
  }>(
    `SELECT id, invite_id, sender_id, body, created_at
     FROM messages
     WHERE invite_id = $1
     ORDER BY created_at ASC
     LIMIT 200`,
    [inviteId],
  );

  return {
    allowed: true,
    messages: res.rows.map((r) => ({
      id: r.id,
      inviteId: r.invite_id,
      senderId: r.sender_id,
      body: r.body,
      createdAt: new Date(r.created_at).toISOString(),
    })),
  };
}

export async function listPublicProjects(filters?: {
  domain?: string;
  stage?: ProjectStage | "all";
  q?: string;
  role?: PrimaryRole | "all";
}): Promise<PublicProjectListing[]> {
  const params: unknown[] = [];
  const conditions: string[] = [
    `u.profile_completed = TRUE`,
    `u.is_active = TRUE`,
    `u.is_demo = FALSE`,
    `u.idea_status = 'have_idea'`,
    `u.project_title <> ''`,
  ];

  if (filters?.domain && filters.domain !== "all") {
    params.push(filters.domain);
    conditions.push(`$${params.length} = ANY(u.project_domains)`);
  }

  if (filters?.stage && filters.stage !== "all") {
    params.push(filters.stage);
    conditions.push(`u.project_stage = $${params.length}`);
  }

  if (filters?.role && filters.role !== "all") {
    params.push(filters.role);
    conditions.push(`$${params.length} = ANY(u.looking_for_roles)`);
  }

  if (filters?.q && filters.q.trim()) {
    const pattern = `%${filters.q.trim().replace(/[%_\\]/g, "\\$&")}%`;
    params.push(pattern);
    const idx = params.length;
    conditions.push(`(
      u.project_title ILIKE $${idx} ESCAPE '\\'
      OR u.project_pitch ILIKE $${idx} ESCAPE '\\'
      OR u.university ILIKE $${idx} ESCAPE '\\'
      OR array_to_string(u.project_domains, ' ') ILIKE $${idx} ESCAPE '\\'
    )`);
  }

  const res = await query<{
    id: string;
    display_name: string;
    university: string;
    major: string;
    graduation_year: number | null;
    primary_role: PrimaryRole;
    is_technical: boolean;
    telegram_photo_url: string | null;
    project_title: string;
    project_pitch: string;
    project_stage: ProjectStage;
    project_domains: string[];
    looking_for_roles: PrimaryRole[];
    looking_for_summary: string;
    commitment_level: CommitmentLevel;
    hours_per_week: number;
    work_mode: WorkMode;
    city: string;
    country: string;
    is_demo: boolean;
    updated_at: Date;
  }>(
    `SELECT
       u.id,
       u.display_name,
       u.university,
       u.major,
       u.graduation_year,
       u.primary_role,
       u.is_technical,
       u.telegram_photo_url,
       u.project_title,
       u.project_pitch,
       u.project_stage,
       u.project_domains,
       u.looking_for_roles,
       u.looking_for_summary,
       u.commitment_level,
       u.hours_per_week,
       u.work_mode,
       u.city,
       u.country,
       u.is_demo,
       u.updated_at
     FROM users u
     WHERE ${conditions.join(" AND ")}
     ORDER BY u.is_demo ASC, u.updated_at DESC
     LIMIT 80`,
    params,
  );

  return res.rows.map((r) => ({
    ownerId: r.id,
    ownerDisplayName: r.display_name,
    ownerUniversity: r.university,
    ownerMajor: r.major,
    ownerGradYear: r.graduation_year,
    ownerRole: r.primary_role,
    ownerIsTechnical: r.is_technical,
    ownerPhotoUrl: r.telegram_photo_url,
    projectTitle: r.project_title,
    projectPitch: r.project_pitch,
    projectStage: r.project_stage,
    projectDomains: Array.isArray(r.project_domains) ? r.project_domains : [],
    lookingForRoles: Array.isArray(r.looking_for_roles)
      ? r.looking_for_roles
      : [],
    lookingForSummary: r.looking_for_summary,
    commitmentLevel: r.commitment_level,
    hoursPerWeek: r.hours_per_week,
    workMode: r.work_mode,
    city: r.city,
    country: r.country,
    isDemo: r.is_demo,
    updatedAt: new Date(r.updated_at).toISOString(),
  }));
}

export async function getPlatformStats(): Promise<PlatformStats> {
  const res = await query<{
    total_builders: string;
    real_builders: string;
    active_projects: string;
    universities_count: string;
    matches_count: string;
  }>(`
    SELECT
      (SELECT COUNT(*) FROM users WHERE profile_completed = TRUE AND is_active = TRUE AND is_demo = FALSE) AS total_builders,
      (SELECT COUNT(*) FROM users WHERE profile_completed = TRUE AND is_active = TRUE AND is_demo = FALSE) AS real_builders,
      (SELECT COUNT(*) FROM users WHERE profile_completed = TRUE AND is_active = TRUE AND is_demo = FALSE AND idea_status = 'have_idea' AND project_title <> '') AS active_projects,
      (SELECT COUNT(DISTINCT LOWER(university)) FROM users WHERE profile_completed = TRUE AND is_active = TRUE AND is_demo = FALSE AND university <> '') AS universities_count,
      (SELECT COUNT(*) FROM invites WHERE status = 'accepted') AS matches_count
  `);

  const row = res.rows[0];
  return {
    totalBuilders: Number(row?.total_builders ?? 0),
    realBuilders: Number(row?.real_builders ?? 0),
    activeProjects: Number(row?.active_projects ?? 0),
    universitiesCount: Number(row?.universities_count ?? 0),
    matchesCount: Number(row?.matches_count ?? 0),
  };
}

export async function getPendingIncomingCount(userId: string): Promise<number> {
  const res = await query<{ count: string }>(
    `SELECT COUNT(*) AS count FROM invites WHERE receiver_id = $1 AND status = 'pending'`,
    [userId],
  );
  return Number(res.rows[0]?.count ?? 0);
}

export async function incrementProfileViews(
  targetId: string,
  viewerId: string,
): Promise<void> {
  if (!/^[0-9a-f-]{36}$/i.test(targetId) || targetId === viewerId) return;
  await query(
    `UPDATE users SET profile_views = profile_views + 1 WHERE id = $1`,
    [targetId],
  ).catch(() => {});
}

export async function getProfileActivityCounts(userId: string): Promise<{
  invitesSent: number;
  matchesCount: number;
}> {
  const res = await query<{ invites_sent: string; matches_count: string }>(
    `SELECT
       COUNT(*) FILTER (WHERE sender_id = $1 AND status <> 'withdrawn') AS invites_sent,
       COUNT(*) FILTER (WHERE status = 'accepted' AND (sender_id = $1 OR receiver_id = $1)) AS matches_count
     FROM invites`,
    [userId],
  );
  return {
    invitesSent: Number(res.rows[0]?.invites_sent ?? 0),
    matchesCount: Number(res.rows[0]?.matches_count ?? 0),
  };
}
