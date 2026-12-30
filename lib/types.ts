export type DegreeLevel =
  | "high_school"
  | "undergrad"
  | "masters"
  | "phd"
  | "gap_year"
  | "recent_grad";

export type PrimaryRole =
  | "engineering"
  | "design"
  | "product"
  | "research_ml"
  | "growth_business"
  | "hardware"
  | "other";

export type IdeaStatus = "have_idea" | "exploring" | "open_to_join";

export type ProjectStage =
  | "idea"
  | "hackathon"
  | "prototype"
  | "mvp"
  | "users";

export type WorkMode = "in_person" | "remote" | "hybrid";

export type CommitmentLevel =
  | "hackathon_weekend"
  | "part_time_5_10"
  | "part_time_10_20"
  | "full_time_summer"
  | "full_time_startup";

export type CompensationExpectation =
  | "learning_portfolio"
  | "course_credit"
  | "equal_equity"
  | "equity_discuss"
  | "hackathon_prize";

export type InviteStatus = "pending" | "accepted" | "declined" | "withdrawn";

export interface ExperienceItem {
  title: string;
  org: string;
  period: string;
  summary: string;
}

export interface StudentProfileBase {
  id: string;
  displayName: string;
  firstName: string;
  lastName: string;
  photoUrl: string | null;
  university: string;
  degreeLevel: DegreeLevel;
  major: string;
  graduationYear: number | null;
  city: string;
  country: string;
  timezone: string;
  workMode: WorkMode;
  openToOtherCampuses: boolean;
  isTechnical: boolean;
  primaryRole: PrimaryRole;
  skills: string[];
  elevatorPitch: string;
  impressiveAccomplishment: string;
  experiences: ExperienceItem[];
  githubUrl: string;
  linkedinUrl: string;
  portfolioUrl: string;
  xUrl: string;
  introVideoUrl: string;
  ideaStatus: IdeaStatus;
  projectTitle: string;
  projectPitch: string;
  projectStage: ProjectStage;
  projectDomains: string[];
  lookingForRoles: PrimaryRole[];
  lookingForSummary: string;
  commitmentLevel: CommitmentLevel;
  hoursPerWeek: number;
  compensationExpectation: CompensationExpectation;
  isActive: boolean;
  isDemo: boolean;
  profileCompleted: boolean;
  profileViews: number;
  createdAt: string;
  updatedAt: string;
}

/** Private owner view: includes Telegram identity for the authenticated owner. */
export interface OwnerProfile extends StudentProfileBase {
  telegramId: string;
  telegramUsername: string | null;
}

/** Public-to-authenticated-peer view: Telegram username is only unlocked after mutual match. */
export interface PeerProfile extends StudentProfileBase {
  telegramUsername: string | null; // null unless matched!
  isMatched: boolean;
  matchScore: number;
  matchReasons: string[];
  isSaved: boolean;
  inviteState: {
    id: string;
    direction: "sent" | "received";
    status: InviteStatus;
    note: string;
    createdAt: string;
  } | null;
}

/** Anonymized project board entry: exposes NO Telegram handle or personal links. */
export interface PublicProjectListing {
  ownerId: string;
  ownerDisplayName: string;
  ownerUniversity: string;
  ownerMajor: string;
  ownerGradYear: number | null;
  ownerRole: PrimaryRole;
  ownerIsTechnical: boolean;
  ownerPhotoUrl: string | null;
  projectTitle: string;
  projectPitch: string;
  projectStage: ProjectStage;
  projectDomains: string[];
  lookingForRoles: PrimaryRole[];
  lookingForSummary: string;
  commitmentLevel: CommitmentLevel;
  hoursPerWeek: number;
  workMode: WorkMode;
  city: string;
  country: string;
  isDemo: boolean;
  updatedAt: string;
}

export interface InviteRecord {
  id: string;
  senderId: string;
  receiverId: string;
  note: string;
  status: InviteStatus;
  createdAt: string;
  respondedAt: string | null;
  peer: {
    id: string;
    displayName: string;
    photoUrl: string | null;
    university: string;
    major: string;
    graduationYear: number | null;
    primaryRole: PrimaryRole;
    isTechnical: boolean;
    city: string;
    country: string;
    ideaStatus: IdeaStatus;
    projectTitle: string;
    commitmentLevel: CommitmentLevel;
    hoursPerWeek: number;
    skills: string[];
    isDemo: boolean;
    /** Only populated when status === 'accepted'! */
    telegramUsername: string | null;
  };
  lastMessage?: {
    body: string;
    senderId: string;
    createdAt: string;
  } | null;
}

export interface ChatMessage {
  id: string;
  inviteId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export interface PlatformStats {
  totalBuilders: number;
  realBuilders: number;
  activeProjects: number;
  universitiesCount: number;
  matchesCount: number;
}
