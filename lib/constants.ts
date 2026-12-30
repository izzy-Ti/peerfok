export const BRAND = {
  name: "PeerFok",
  tagline: "Find a peer for the project you want to build.",
  shortTagline: "Student project peer matching",
  description:
    "A free matching platform for students to find complementary project peers—engineers, designers, researchers, and builders—using verified Telegram accounts.",
} as const;

export const DEGREE_LEVELS = [
  { value: "high_school", label: "High school" },
  { value: "undergrad", label: "Undergraduate" },
  { value: "masters", label: "Master's" },
  { value: "phd", label: "PhD / Research" },
  { value: "gap_year", label: "Gap year" },
  { value: "recent_grad", label: "Recent grad" },
] as const;

export const PRIMARY_ROLES = [
  { value: "engineering", label: "Engineering", short: "Eng" },
  { value: "design", label: "Design & UI/UX", short: "Design" },
  { value: "product", label: "Product", short: "Product" },
  { value: "research_ml", label: "AI / ML Research", short: "AI / ML" },
  { value: "growth_business", label: "Growth & Business", short: "Growth" },
  { value: "hardware", label: "Hardware & Robotics", short: "Hardware" },
  { value: "other", label: "Other", short: "Other" },
] as const;

export const IDEA_STATUSES = [
  {
    value: "have_idea",
    label: "Have a project idea",
    description: "I'm pitching a specific project and looking for teammates.",
  },
  {
    value: "exploring",
    label: "Have ideas, open to others",
    description: "I have a few directions in mind and want to brainstorm together.",
  },
  {
    value: "open_to_join",
    label: "Ready to join an idea",
    description: "I want to team up on an existing student project or prototype.",
  },
] as const;

export const PROJECT_STAGES = [
  { value: "idea", label: "Idea stage" },
  { value: "hackathon", label: "Hackathon sprint" },
  { value: "prototype", label: "Early prototype" },
  { value: "mvp", label: "Working MVP" },
  { value: "users", label: "Has live users" },
] as const;

export const WORK_MODES = [
  { value: "in_person", label: "In-person on campus" },
  { value: "hybrid", label: "Hybrid" },
  { value: "remote", label: "Remote-friendly" },
] as const;

export const COMMITMENT_LEVELS = [
  { value: "hackathon_weekend", label: "Hackathon / weekend sprint" },
  { value: "part_time_5_10", label: "Part-time (5–10 hrs/wk)" },
  { value: "part_time_10_20", label: "Part-time (10–20 hrs/wk)" },
  { value: "full_time_summer", label: "Full-time during break / summer" },
  { value: "full_time_startup", label: "Full-time / building a startup" },
] as const;

export const COMPENSATION_EXPECTATIONS = [
  { value: "learning_portfolio", label: "Learning & portfolio" },
  { value: "course_credit", label: "Course / capstone credit" },
  { value: "hackathon_prize", label: "Hackathon prize split" },
  { value: "equal_equity", label: "Equal co-founder equity" },
  { value: "equity_discuss", label: "Open to discuss equity" },
] as const;

export const PROJECT_DOMAINS = [
  "AI / ML",
  "EdTech",
  "FinTech",
  "Health & Bio",
  "Climate & Energy",
  "Developer Tools",
  "Campus Life",
  "Consumer Apps",
  "Hardware & Robotics",
  "Civic & Social Impact",
  "Cybersecurity",
  "Design & Creator Tools",
  "Mobile",
  "Open Source",
] as const;

export const SUGGESTED_SKILLS = [
  "TypeScript",
  "React",
  "Next.js",
  "Node.js",
  "Python",
  "PyTorch",
  "Go",
  "Rust",
  "Java",
  "C++",
  "SQL / Postgres",
  "Swift / iOS",
  "Kotlin / Android",
  "Flutter",
  "Figma",
  "UI/UX Design",
  "User Research",
  "Product Strategy",
  "Growth / Marketing",
  "Sales / Outreach",
  "Data Science",
  "Computer Vision",
  "NLP / LLMs",
  "CAD / SolidWorks",
  "Embedded / Arduino",
  "PCB Design",
  "Video / Storytelling",
  "Pitching / Finance",
] as const;

export const TIMEZONES = [
  "UTC-08:00 (PT)",
  "UTC-07:00 (MT)",
  "UTC-06:00 (CT)",
  "UTC-05:00 (ET)",
  "UTC-03:00 (BRT)",
  "UTC+00:00 (GMT / UTC)",
  "UTC+01:00 (CET)",
  "UTC+02:00 (EET)",
  "UTC+03:00 (EAT / MSK)",
  "UTC+04:00 (GST)",
  "UTC+05:30 (IST)",
  "UTC+07:00 (ICT)",
  "UTC+08:00 (SGT / CST)",
  "UTC+09:00 (JST / KST)",
  "UTC+10:00 (AEST)",
] as const;

export function getLabel<T extends readonly { value: string; label: string }[]>(
  options: T,
  value: string,
): string {
  return options.find((opt) => opt.value === value)?.label ?? value;
}

export function getRoleShort(role: string): string {
  return PRIMARY_ROLES.find((r) => r.value === role)?.short ?? role;
}
