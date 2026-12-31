import assert from "node:assert/strict";
import crypto from "node:crypto";
import { describe, it } from "node:test";
import { verifyTelegramAuthPayload } from "../lib/telegram.ts";
import { getSafeVideoEmbedUrl } from "../lib/video.ts";
import { computeMatchScore } from "../lib/matching.ts";
import { profileFormSchema } from "../lib/validation.ts";
import type { OwnerProfile, StudentProfileBase } from "../lib/types.ts";

function signTelegramPayload(
  data: Record<string, string | number>,
  botToken: string,
): Record<string, string | number> {
  const dcs = Object.keys(data)
    .sort()
    .map((k) => `${k}=${data[k]}`)
    .join("\n");
  const secretKey = crypto.createHash("sha256").update(botToken).digest();
  const hash = crypto
    .createHmac("sha256", secretKey)
    .update(dcs, "utf8")
    .digest("hex");
  return { ...data, hash };
}

describe("verifyTelegramAuthPayload", () => {
  const botToken = "123456:TEST_BOT_TOKEN_FOR_UNIT_TESTS";
  const now = 1_767_000_000;

  it("accepts a valid HMAC-SHA256 signed Telegram payload", () => {
    const payload = signTelegramPayload(
      {
        auth_date: now - 30,
        first_name: "Selam",
        id: 987654321,
        last_name: "Bekele",
        username: "selam_builder",
      },
      botToken,
    );
    const result = verifyTelegramAuthPayload(payload, botToken, {
      nowSeconds: now,
    });
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.user.id, BigInt(987654321));
      assert.equal(result.user.username, "selam_builder");
      assert.equal(result.user.firstName, "Selam");
    }
  });

  it("rejects a tampered field", () => {
    const payload = signTelegramPayload(
      {
        auth_date: now - 30,
        first_name: "Selam",
        id: 987654321,
      },
      botToken,
    );
    payload.id = 111111;
    const result = verifyTelegramAuthPayload(payload, botToken, {
      nowSeconds: now,
    });
    assert.equal(result.ok, false);
  });

  it("rejects an expired auth_date", () => {
    const payload = signTelegramPayload(
      {
        auth_date: now - 100_000,
        first_name: "Selam",
        id: 987654321,
      },
      botToken,
    );
    const result = verifyTelegramAuthPayload(payload, botToken, {
      nowSeconds: now,
      maxAgeSeconds: 86_400,
    });
    assert.equal(result.ok, false);
  });

  it("rejects wrong secret key derivation (Mini App WebAppData)", () => {
    const data = {
      auth_date: now - 10,
      first_name: "Selam",
      id: 987654321,
    };
    const dcs = Object.keys(data)
      .sort()
      .map((k) => `${k}=${data[k as keyof typeof data]}`)
      .join("\n");
    const wrongKey = crypto
      .createHmac("sha256", "WebAppData")
      .update(botToken)
      .digest();
    const wrongHash = crypto
      .createHmac("sha256", wrongKey)
      .update(dcs)
      .digest("hex");
    const result = verifyTelegramAuthPayload(
      { ...data, hash: wrongHash },
      botToken,
      { nowSeconds: now },
    );
    assert.equal(result.ok, false);
  });
});

describe("getSafeVideoEmbedUrl", () => {
  it("converts YouTube watch and short links to nocookie embed URLs", () => {
    assert.equal(
      getSafeVideoEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")?.embedUrl,
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
    assert.equal(
      getSafeVideoEmbedUrl("https://youtu.be/dQw4w9WgXcQ")?.embedUrl,
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
  });

  it("converts Loom share links to embed URLs", () => {
    assert.equal(
      getSafeVideoEmbedUrl(
        "https://www.loom.com/share/1234567890abcdef1234567890abcdef",
      )?.embedUrl,
      "https://www.loom.com/embed/1234567890abcdef1234567890abcdef",
    );
  });

  it("rejects javascript: URLs", () => {
    assert.equal(getSafeVideoEmbedUrl("javascript:alert(1)"), null);
  });
});

describe("computeMatchScore", () => {
  const baseProfile: StudentProfileBase = {
    id: "1",
    displayName: "A",
    firstName: "A",
    lastName: "",
    photoUrl: null,
    university: "MIT",
    degreeLevel: "undergrad",
    major: "CS",
    graduationYear: 2027,
    city: "Cambridge",
    country: "USA",
    timezone: "UTC-05:00 (ET)",
    workMode: "hybrid",
    openToOtherCampuses: true,
    isTechnical: true,
    primaryRole: "engineering",
    skills: ["TypeScript"],
    elevatorPitch: "Building fast tools.",
    impressiveAccomplishment: "Won hackathon.",
    experiences: [],
    githubUrl: "",
    linkedinUrl: "",
    portfolioUrl: "",
    xUrl: "",
    introVideoUrl: "",
    ideaStatus: "have_idea",
    projectTitle: "CampusSync",
    projectPitch: "Campus study matching.",
    projectStage: "prototype",
    projectDomains: ["EdTech"],
    lookingForRoles: ["design"],
    lookingForSummary: "Need a designer.",
    commitmentLevel: "part_time_10_20",
    hoursPerWeek: 12,
    compensationExpectation: "equal_equity",
    isActive: true,
    isDemo: false,
    profileCompleted: true,
    profileViews: 0,
    createdAt: "",
    updatedAt: "",
  };

  it("scores a complementary, same-campus match higher", () => {
    const viewer: OwnerProfile = {
      ...baseProfile,
      telegramId: "123",
      telegramUsername: "viewer",
    };
    const strongCandidate: StudentProfileBase = {
      ...baseProfile,
      id: "2",
      isTechnical: false,
      primaryRole: "design",
      ideaStatus: "open_to_join",
      lookingForRoles: ["engineering"],
    };
    const weakCandidate: StudentProfileBase = {
      ...baseProfile,
      id: "3",
      university: "Other U",
      timezone: "UTC+08:00 (SGT / CST)",
      primaryRole: "hardware",
      projectDomains: ["Cybersecurity"],
      commitmentLevel: "hackathon_weekend",
      hoursPerWeek: 40,
      isDemo: true,
    };

    const strong = computeMatchScore(viewer, strongCandidate);
    const weak = computeMatchScore(viewer, weakCandidate);
    assert.ok(strong.score > weak.score);
    assert.ok(strong.reasons.length > 0);
  });
});

describe("profileFormSchema", () => {
  const validPayload = {
    displayName: "Selam Bekele",
    university: "Addis Ababa University",
    degreeLevel: "undergrad" as const,
    major: "Computer Science",
    graduationYear: 2027,
    city: "Addis Ababa",
    country: "Ethiopia",
    timezone: "UTC+03:00 (EAT / MSK)",
    workMode: "hybrid" as const,
    openToOtherCampuses: true,
    isTechnical: true,
    primaryRole: "engineering" as const,
    skills: ["TypeScript", "Next.js"],
    elevatorPitch: "I am a CS student building campus web apps in TypeScript.",
    impressiveAccomplishment:
      "Shipped an exam search portal serving 2,400+ students.",
    experiences: [],
    githubUrl: "https://github.com/selam",
    linkedinUrl: "",
    portfolioUrl: "",
    xUrl: "",
    introVideoUrl: "",
    ideaStatus: "have_idea" as const,
    projectTitle: "CampusSwap",
    projectPitch:
      "Peer-to-peer textbook and calculator exchange for verified students.",
    projectStage: "prototype" as const,
    projectDomains: ["EdTech"],
    lookingForRoles: ["design" as const],
    lookingForSummary:
      "Looking for a product designer who wants to launch next month.",
    commitmentLevel: "part_time_10_20" as const,
    hoursPerWeek: 14,
    compensationExpectation: "equal_equity" as const,
    isActive: true,
  };

  it("accepts a complete valid student profile", () => {
    const res = profileFormSchema.safeParse(validPayload);
    assert.equal(res.success, true);
  });

  it("accepts a minimal 4-field student profile", () => {
    const res = profileFormSchema.safeParse({
      displayName: "Selam",
      university: "Addis Ababa University",
      primaryRole: "engineering",
      elevatorPitch: "Building fast campus tools.",
    });
    assert.equal(res.success, true);
  });

  it("rejects javascript: URLs", () => {
    const res = profileFormSchema.safeParse({
      ...validPayload,
      githubUrl: "javascript:alert(1)",
    });
    assert.equal(res.success, false);
  });
});
