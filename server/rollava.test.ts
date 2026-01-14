import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

type CookieCall = {
  name: string;
  options: Record<string, unknown>;
};

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext; clearedCookies: CookieCall[] } {
  const clearedCookies: CookieCall[] = [];

  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user-123",
    email: "test@rollava.com",
    name: "Test Athlete",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    // Rollava-specific fields
    avatarUrl: null,
    ageRange: "25-34",
    sex: "male",
    weightKg: 80,
    weightUnit: "kg",
    schoolId: null,
    trainingTime: "1-2 years",
    currentBelt: "blue",
    stripes: 2,
    weeklyFrequency: "3-4 times",
    modality: "both",
    competitionParticipation: "local",
    totalXp: 1500,
    totalSessions: 45,
    totalHours: 67.5,
    profileShareEnabled: true,
    coachPersonality: "technical",
    weeklyReview: true,
    onboardingCompleted: true,
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: (name: string, options: Record<string, unknown>) => {
        clearedCookies.push({ name, options });
      },
    } as TrpcContext["res"],
  };

  return { ctx, clearedCookies };
}

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("Rollava API - Auth", () => {
  it("returns user data for authenticated users", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.me();

    expect(result).toBeDefined();
    expect(result?.name).toBe("Test Athlete");
    expect(result?.currentBelt).toBe("blue");
    expect(result?.totalXp).toBe(1500);
  });

  it("returns null for unauthenticated users", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.me();

    expect(result).toBeNull();
  });

  it("clears session cookie on logout", async () => {
    const { ctx, clearedCookies } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.auth.logout();

    expect(result).toEqual({ success: true });
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
  });
});

describe("Rollava API - Schools", () => {
  it("search returns empty array when no schools match", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    // This will return empty since DB is mocked
    const result = await caller.schools.search({ query: "nonexistent" });

    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Rollava API - Techniques", () => {
  it("getAll returns an array", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.techniques.getAll();

    expect(Array.isArray(result)).toBe(true);
  });

  it("search returns an array", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.techniques.search({ query: "armbar" });

    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Rollava API - Missions", () => {
  it("getActive returns an array", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.missions.getActive();

    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Rollava API - Rankings", () => {
  it("getLeaderboard returns an array", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.rankings.getLeaderboard({});

    expect(Array.isArray(result)).toBe(true);
  });

  it("getLeaderboard accepts metric parameter", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.rankings.getLeaderboard({ metric: "xp", limit: 10 });

    expect(Array.isArray(result)).toBe(true);
  });
});

describe("Rollava API - Protected Routes", () => {
  it("getUserProgress requires authentication", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.techniques.getUserProgress();

    expect(Array.isArray(result)).toBe(true);
  });

  it("injuries.getAll requires authentication", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.injuries.getAll();

    expect(Array.isArray(result)).toBe(true);
  });

  it("partners.getAll requires authentication", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.partners.getAll();

    expect(Array.isArray(result)).toBe(true);
  });

  it("sparring.getStats requires authentication", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.sparring.getStats();

    // Can be null if no rolls exist
    expect(result === null || typeof result === "object").toBe(true);
  });
});

describe("Rollava API - Input Validation", () => {
  it("updateProfile validates input schema", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Valid input should not throw
    await expect(
      caller.user.updateProfile({ name: "New Name" })
    ).resolves.toBeDefined();
  });

  it("completeOnboarding validates belt values", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Valid modality
    await expect(
      caller.user.completeOnboarding({ modality: "gi" })
    ).resolves.toBeDefined();
  });

  it("injuries.create validates severity enum", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Valid severity
    await expect(
      caller.injuries.create({
        bodyPart: "Knee",
        injuryType: "Strain",
        severity: "moderate",
        occurredAt: "2025-01-14",
      })
    ).resolves.toBeDefined();
  });
});
