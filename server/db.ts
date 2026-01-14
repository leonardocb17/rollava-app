import { eq, desc, and, sql, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  schools, InsertSchool,
  techniques, InsertTechnique,
  userTechniques, InsertUserTechnique,
  trainingSessions, InsertTrainingSession,
  lessonTechniques, InsertLessonTechnique,
  sparringRolls, InsertSparringRoll,
  missions, InsertMission,
  userMissions, InsertUserMission,
  achievements, InsertAchievement,
  userAchievements, InsertUserAchievement,
  injuries, InsertInjury,
  injuryLogs, InsertInjuryLog,
  partners, InsertPartner,
  weeklyReviews, InsertWeeklyReview,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ==================== USER FUNCTIONS ====================

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserProfile(userId: number, data: Partial<InsertUser>) {
  const db = await getDb();
  if (!db) return;

  await db.update(users).set(data).where(eq(users.id, userId));
}

export async function completeOnboarding(userId: number, data: {
  name?: string;
  ageRange?: string;
  sex?: "male" | "female";
  weightKg?: number;
  weightUnit?: "kg" | "lbs";
  trainingTime?: string;
  currentBelt?: string;
  stripes?: number;
  weeklyFrequency?: string;
  modality?: "gi" | "nogi" | "both";
  competitionParticipation?: string;
  coachPersonality?: "sensei" | "technical" | "british";
  weeklyReview?: boolean;
}) {
  const db = await getDb();
  if (!db) return;

  await db.update(users).set({
    ...data,
    onboardingCompleted: true,
  }).where(eq(users.id, userId));
}

// ==================== SCHOOL FUNCTIONS ====================

export async function searchSchools(query: string) {
  const db = await getDb();
  if (!db) return [];

  const result = await db.select().from(schools)
    .where(sql`${schools.name} LIKE ${`%${query}%`}`)
    .limit(10);
  return result;
}

export async function createSchool(data: InsertSchool) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.insert(schools).values(data);
  return result[0].insertId;
}

// ==================== TECHNIQUE FUNCTIONS ====================

export async function getAllTechniques() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(techniques).orderBy(techniques.category, techniques.title);
}

export async function searchTechniques(query: string) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(techniques)
    .where(sql`${techniques.title} LIKE ${`%${query}%`}`)
    .limit(20);
}

export async function getUserTechniques(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(userTechniques)
    .where(eq(userTechniques.userId, userId));
}

export async function updateUserTechnique(userId: number, techniqueId: number, data: Partial<InsertUserTechnique>) {
  const db = await getDb();
  if (!db) return;

  const existing = await db.select().from(userTechniques)
    .where(and(eq(userTechniques.userId, userId), eq(userTechniques.techniqueId, techniqueId)))
    .limit(1);

  if (existing.length > 0) {
    await db.update(userTechniques).set(data)
      .where(and(eq(userTechniques.userId, userId), eq(userTechniques.techniqueId, techniqueId)));
  } else {
    await db.insert(userTechniques).values({
      userId,
      techniqueId,
      ...data,
    });
  }
}

// ==================== TRAINING SESSION FUNCTIONS ====================

export async function createTrainingSession(data: InsertTrainingSession) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.insert(trainingSessions).values(data);
  return result[0].insertId;
}

export async function getUserSessions(userId: number, limit = 20) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(trainingSessions)
    .where(eq(trainingSessions.userId, userId))
    .orderBy(desc(trainingSessions.sessionDate))
    .limit(limit);
}

export async function getWeeklySessions(userId: number) {
  const db = await getDb();
  if (!db) return [];

  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);

  return await db.select().from(trainingSessions)
    .where(and(
      eq(trainingSessions.userId, userId),
      sql`${trainingSessions.sessionDate} >= ${weekAgo.toISOString().split('T')[0]}`
    ));
}

// ==================== SPARRING FUNCTIONS ====================

export async function addSparringRoll(data: InsertSparringRoll) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.insert(sparringRolls).values(data);
  return result[0].insertId;
}

export async function getUserRolls(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(sparringRolls)
    .where(eq(sparringRolls.userId, userId))
    .orderBy(desc(sparringRolls.createdAt))
    .limit(limit);
}

export async function getUserSparringStats(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const rolls = await db.select().from(sparringRolls)
    .where(eq(sparringRolls.userId, userId));

  const stats = {
    totalRolls: rolls.length,
    totalSubmissions: rolls.reduce((sum, r) => sum + (r.mySubmissions || 0), 0),
    totalSweeps: rolls.reduce((sum, r) => sum + (r.mySweeps || 0), 0),
    totalPasses: rolls.reduce((sum, r) => sum + (r.myPasses || 0), 0),
    totalTakedowns: rolls.reduce((sum, r) => sum + (r.myTakedowns || 0), 0),
    totalEscapes: rolls.reduce((sum, r) => sum + (r.myEscapes || 0), 0),
    submissionsAgainst: rolls.reduce((sum, r) => sum + (r.theirSubmissions || 0), 0),
  };

  return stats;
}

// ==================== MISSION FUNCTIONS ====================

export async function getActiveMissions() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(missions)
    .where(eq(missions.isActive, true));
}

export async function getUserMissions(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(userMissions)
    .where(eq(userMissions.userId, userId));
}

export async function updateMissionProgress(userId: number, missionId: number, progress: number) {
  const db = await getDb();
  if (!db) return;

  const mission = await db.select().from(missions).where(eq(missions.id, missionId)).limit(1);
  if (mission.length === 0) return;

  const completed = progress >= mission[0].targetCount;

  await db.update(userMissions).set({
    currentCount: progress,
    completed,
    completedAt: completed ? new Date() : null,
  }).where(and(eq(userMissions.userId, userId), eq(userMissions.missionId, missionId)));
}

// ==================== INJURY FUNCTIONS ====================

export async function createInjury(data: InsertInjury) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.insert(injuries).values(data);
  return result[0].insertId;
}

export async function getUserInjuries(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(injuries)
    .where(eq(injuries.userId, userId))
    .orderBy(desc(injuries.occurredAt));
}

export async function markInjuryHealed(injuryId: number) {
  const db = await getDb();
  if (!db) return;

  await db.update(injuries).set({
    isHealed: true,
    healedAt: new Date(),
  }).where(eq(injuries.id, injuryId));
}

export async function addInjuryLog(data: InsertInjuryLog) {
  const db = await getDb();
  if (!db) return null;

  const result = await db.insert(injuryLogs).values(data);
  return result[0].insertId;
}

// ==================== RANKING FUNCTIONS ====================

export async function getLeaderboard(metric: string = "xp", limit = 50) {
  const db = await getDb();
  if (!db) return [];

  let orderBy;
  switch (metric) {
    case "xp":
      orderBy = desc(users.totalXp);
      break;
    case "sessions":
      orderBy = desc(users.totalSessions);
      break;
    default:
      orderBy = desc(users.totalXp);
  }

  return await db.select({
    id: users.id,
    name: users.name,
    avatarUrl: users.avatarUrl,
    totalXp: users.totalXp,
    currentBelt: users.currentBelt,
    totalSessions: users.totalSessions,
    profileShareEnabled: users.profileShareEnabled,
  }).from(users)
    .where(eq(users.profileShareEnabled, true))
    .orderBy(orderBy)
    .limit(limit);
}

// ==================== PARTNER FUNCTIONS ====================

export async function getUserPartners(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(partners)
    .where(eq(partners.userId, userId))
    .orderBy(desc(partners.totalRolls));
}

export async function upsertPartner(userId: number, name: string, belt?: string) {
  const db = await getDb();
  if (!db) return null;

  const existing = await db.select().from(partners)
    .where(and(eq(partners.userId, userId), eq(partners.name, name)))
    .limit(1);

  if (existing.length > 0) {
    await db.update(partners).set({
      totalRolls: sql`${partners.totalRolls} + 1`,
      lastRolledAt: new Date(),
      belt: belt || existing[0].belt,
    }).where(eq(partners.id, existing[0].id));
    return existing[0].id;
  } else {
    const result = await db.insert(partners).values({
      userId,
      name,
      belt,
      totalRolls: 1,
      lastRolledAt: new Date(),
    });
    return result[0].insertId;
  }
}

// ==================== XP FUNCTIONS ====================

export async function addXp(userId: number, amount: number) {
  const db = await getDb();
  if (!db) return;

  await db.update(users).set({
    totalXp: sql`${users.totalXp} + ${amount}`,
  }).where(eq(users.id, userId));
}

export async function incrementSessionCount(userId: number, minutes: number) {
  const db = await getDb();
  if (!db) return;

  await db.update(users).set({
    totalSessions: sql`${users.totalSessions} + 1`,
    totalHours: sql`${users.totalHours} + ${minutes / 60}`,
  }).where(eq(users.id, userId));
}
