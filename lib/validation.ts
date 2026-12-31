import { z } from "zod";

export function isSafeHttpUrl(url: string): boolean {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const optionalUrl = z
  .string()
  .trim()
  .max(300, "URL must be 300 characters or fewer.")
  .refine((val) => val === "" || isSafeHttpUrl(val), {
    message: "Please enter a valid http:// or https:// URL.",
  })
  .transform((val) => val || "");

export const experienceItemSchema = z.object({
  title: z.string().trim().min(1).max(100),
  org: z.string().trim().min(1).max(100),
  period: z.string().trim().max(50).default(""),
  summary: z.string().trim().max(400).default(""),
});

/**
 * Streamlined low-friction profile schema: only 4 quick essentials are required
 * so students finish onboarding in ~20 seconds. Everything else is optional.
 */
export const profileFormSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Enter your name (at least 2 characters).")
    .max(80),
  university: z
    .string()
    .trim()
    .min(2, "Enter your school or university.")
    .max(120),
  degreeLevel: z
    .enum([
      "high_school",
      "undergrad",
      "masters",
      "phd",
      "gap_year",
      "recent_grad",
    ])
    .default("undergrad"),
  major: z.string().trim().max(100).default(""),
  graduationYear: z
    .union([z.number().int().min(2020).max(2036), z.null()])
    .default(null),
  city: z.string().trim().max(80).default(""),
  country: z.string().trim().max(80).default(""),
  timezone: z.string().trim().max(40).default(""),
  workMode: z.enum(["in_person", "remote", "hybrid"]).default("hybrid"),
  openToOtherCampuses: z.boolean().default(true),
  isTechnical: z.boolean().default(true),
  primaryRole: z.enum([
    "engineering",
    "design",
    "product",
    "research_ml",
    "growth_business",
    "hardware",
    "other",
  ]),
  skills: z.array(z.string().trim().min(1).max(40)).max(16).default([]),
  elevatorPitch: z
    .string()
    .trim()
    .min(5, "Write a short one-line bio.")
    .max(600),
  impressiveAccomplishment: z.string().trim().max(1000).default(""),
  experiences: z.array(experienceItemSchema).max(6).default([]),
  githubUrl: optionalUrl.default(""),
  linkedinUrl: optionalUrl.default(""),
  portfolioUrl: optionalUrl.default(""),
  xUrl: optionalUrl.default(""),
  introVideoUrl: optionalUrl.default(""),
  ideaStatus: z
    .enum(["have_idea", "exploring", "open_to_join"])
    .default("exploring"),
  projectTitle: z.string().trim().max(120).default(""),
  projectPitch: z.string().trim().max(1000).default(""),
  projectStage: z
    .enum(["idea", "hackathon", "prototype", "mvp", "users"])
    .default("idea"),
  projectDomains: z.array(z.string().trim().min(1).max(40)).max(6).default([]),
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
    .max(5)
    .default([]),
  lookingForSummary: z.string().trim().max(600).default(""),
  commitmentLevel: z
    .enum([
      "hackathon_weekend",
      "part_time_5_10",
      "part_time_10_20",
      "full_time_summer",
      "full_time_startup",
    ])
    .default("part_time_10_20"),
  hoursPerWeek: z.number().int().min(1).max(80).default(10),
  compensationExpectation: z
    .enum([
      "learning_portfolio",
      "course_credit",
      "hackathon_prize",
      "equal_equity",
      "equity_discuss",
    ])
    .default("learning_portfolio"),
  isActive: z.boolean().default(true),
});

export type ProfileFormInput = z.infer<typeof profileFormSchema>;

export const inviteCreateSchema = z.object({
  receiverId: z.string().uuid("Invalid student profile ID."),
  note: z
    .string()
    .trim()
    .min(5, "Write a short note (at least 5 characters).")
    .max(600),
});

export const inviteRespondSchema = z.object({
  action: z.enum(["accept", "decline", "withdraw"]),
});

export const messageCreateSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Message cannot be empty.")
    .max(1000),
});

export function normalizeExternalUrl(raw: string): string {
  if (!raw) return "";
  try {
    const u = new URL(raw);
    if (u.protocol === "https:" || u.protocol === "http:") {
      return u.toString();
    }
    return "";
  } catch {
    return "";
  }
}

export function normalizeTelegramUsername(
  raw: string | null | undefined,
): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^@+/, "");
  if (!/^[a-zA-Z0-9_]{3,64}$/.test(cleaned)) return null;
  return cleaned;
}
