import type { OwnerProfile, StudentProfileBase } from "./types";

export interface MatchScoreResult {
  score: number;
  reasons: string[];
}

export function computeMatchScore(
  viewer: OwnerProfile,
  candidate: StudentProfileBase,
): MatchScoreResult {
  let score = 40;
  const reasons: string[] = [];

  // Complementary roles (strongest YC-style signal)
  if (viewer.lookingForRoles.includes(candidate.primaryRole)) {
    score += 20;
    reasons.push("Matches role you seek");
  }
  if (candidate.lookingForRoles.includes(viewer.primaryRole)) {
    score += 12;
    if (reasons.length === 0) reasons.push("Seeks your role");
  }

  // Idea stage synergy (have_idea + open_to_join)
  if (
    (viewer.ideaStatus === "have_idea" && candidate.ideaStatus === "open_to_join") ||
    (viewer.ideaStatus === "open_to_join" && candidate.ideaStatus === "have_idea")
  ) {
    score += 12;
    reasons.push("Idea + ready to join");
  } else if (
    viewer.ideaStatus === "exploring" &&
    candidate.ideaStatus === "exploring"
  ) {
    score += 6;
  }

  // Overlapping project domains
  const sharedDomains = candidate.projectDomains.filter((d) =>
    viewer.projectDomains.includes(d),
  );
  if (sharedDomains.length > 0) {
    score += Math.min(12, sharedDomains.length * 5);
    reasons.push(`Shared ${sharedDomains[0]} focus`);
  }

  // Commitment level match
  if (viewer.commitmentLevel === candidate.commitmentLevel) {
    score += 8;
    reasons.push("Same commitment");
  } else if (Math.abs(viewer.hoursPerWeek - candidate.hoursPerWeek) <= 6) {
    score += 4;
  }

  // University / Campus / Timezone
  if (
    viewer.university &&
    candidate.university &&
    viewer.university.toLowerCase() === candidate.university.toLowerCase()
  ) {
    score += 10;
    reasons.push("Same campus");
  } else if (
    viewer.timezone &&
    candidate.timezone &&
    viewer.timezone === candidate.timezone
  ) {
    score += 5;
    reasons.push("Same timezone");
  }

  // Technical complementarity bonus
  if (viewer.isTechnical !== candidate.isTechnical) {
    score += 4;
  }

  // Slightly deprioritize sample profiles behind real Telegram-verified builders
  if (candidate.isDemo) {
    score = Math.max(10, score - 5);
  }

  return {
    score: Math.min(99, score),
    reasons: reasons.slice(0, 3),
  };
}
