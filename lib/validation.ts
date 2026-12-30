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
  .transform((val) => {
    if (!val) return "";
    return val;
  });

export const experienceItemSchema = z.object({
  title: z.string().trim().min(1, "Role or project title is required.").max(100),
  org: z.string().trim().min(1, "Org, club, or course is required.").max(100),
  period: z.string().trim().max(50).default(""),
  summary: z.string().trim().max(400).default(""),
});

export const profileFormSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters.")
    .max(80, "Display name must be 80 characters or fewer."),
  university: z
    .string()
    .trim()
    .min(2, "Please enter your school or university.")
    .max(120),
  degreeLevel: z.enum([
    "high_school",
    "undergrad",
    "masters",
    "phd",
    "gap_year",
    "recent_grad",
  ]),
  major: z
    .string()
    .trim()
    .min(2, "Please enter your major or focus area.")
    .max(100),
  graduationYear: z
    .union([z.number().int().min(2020).max(2036), z.null()])
    .default(null),
  city: z.string().trim().min(1, "City is required.").max(80),
  country: z.string().trim().min(2, "Country is required.").max(80),
  timezone: z.string().trim().max(40).default(""),
  workMode: z.enum(["in_person", "remote", "hybrid"]),
  openToOtherCampuses: z.boolean().default(true),
  isTechnical: z.boolean(),
  primaryRole: z.enum([
    "engineering",
    "design",
    "product",
    "research_ml",
    "growth_business",
    "hardware",
    "other",
  ]),
  skills: z
    .array(z.string().trim().min(1).max(40))
    .min(1, "Add at least one skill.")
    .max(16, "Choose up to 16 skills."),
  elevatorPitch: z
    .string()
    .trim()
    .min(20, "Write at least 20 characters introducing yourself.")
    .max(600, "Keep your intro under 600 characters."),
  impressiveAccomplishment: z
    .string()
    .trim()
    .min(15, "Share at least one concrete thing you've built or achieved.")
    .max(1000, "Keep this under 1,000 characters."),
  experiences: z.array(experienceItemSchema).max(6).default([]),
  githubUrl: optionalUrl.default(""),
  linkedinUrl: optionalUrl.default(""),
  portfolioUrl: optionalUrl.default(""),
  xUrl: optionalUrl.default(""),
  introVideoUrl: optionalUrl.default(""),
  ideaStatus: z.enum(["have_idea", "exploring", "open_to_join"]),
  projectTitle: z.string().trim().max(120).default(""),
  projectPitch: z.string().trim().max(1000).default(""),
  projectStage: z
    .enum(["idea", "hackathon", "prototype", "mvp", "users"])
    .default("idea"),
  projectDomains: z
    .array(z.string().trim().min(1).max(40))
    .min(1, "Select at least one domain of interest.")
    .max(6, "Select up to 6 domains."),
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
    .min(1, "Pick at least one role you're looking for in a peer.")
    .max(5),
  lookingForSummary: z
    .string()
    .trim()
    .min(15, "Describe what kind of peer you want to build with.")
    .max(600),
  commitmentLevel: z.enum([
    "hackathon_weekend",
    "part_time_5_10",
    "part_time_10_20",
    "full_time_summer",
    "full_time_startup",
  ]),
  hoursPerWeek: z.number().int().min(1).max(80),
  compensationExpectation: z.enum([
    "learning_portfolio",
    "course_credit",
    "hackathon_prize",
    "equal_equity",
    "equity_discuss",
  ]),
  isActive: z.boolean().default(true),
}).superRefine((val, ctx) => {
  if (val.ideaStatus === "have_idea") {
    if (val.projectTitle.length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["projectTitle"],
        message: "Give your project idea a short title.",
      });
    }
    if (val.projectPitch.length < 20) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["projectPitch"],
        message: "Describe your project idea in at least 20 characters.",
      });
    }
  }
});

export type ProfileFormInput = z.infer<typeof profileFormSchema>;

export const inviteCreateSchema = z.object({
  receiverId: z.string().uuid("Invalid student profile ID."),
  note: z
    .string()
    .trim()
    .min(10, "Write a short personal note (at least 10 characters).")
    .max(600, "Keep your invite note under 600 characters."),
});

export const inviteRespondSchema = z.object({
  action: z.enum(["accept", "decline", "withdraw"]),
});

export const messageCreateSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Message cannot be empty.")
    .max(1000, "Keep messages under 1,000 characters."),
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

export function normalizeTelegramUsername(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^@+/, "");
  if (!/^[a-zA-Z0-9_]{3,64}$/.test(cleaned)) return null;
  return cleaned;
}
