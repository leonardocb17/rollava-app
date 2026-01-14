import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, float, json, date } from "drizzle-orm/mysql-core";

// ==================== USERS ====================
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
  
  // Profile fields
  avatarUrl: text("avatarUrl"),
  ageRange: varchar("ageRange", { length: 32 }),
  sex: mysqlEnum("sex", ["male", "female"]),
  weightKg: float("weightKg"),
  weightUnit: mysqlEnum("weightUnit", ["kg", "lbs"]).default("kg"),
  
  // BJJ History
  trainingTime: varchar("trainingTime", { length: 32 }),
  currentBelt: varchar("currentBelt", { length: 32 }),
  stripes: int("stripes").default(0),
  weeklyFrequency: varchar("weeklyFrequency", { length: 16 }),
  modality: mysqlEnum("modality", ["gi", "nogi", "both"]).default("both"),
  
  // Competition
  competitionParticipation: varchar("competitionParticipation", { length: 32 }),
  nextCompetitionDate: date("nextCompetitionDate"),
  
  // Coach preference
  coachPersonality: mysqlEnum("coachPersonality", ["sensei", "technical", "british"]).default("technical"),
  weeklyReview: boolean("weeklyReview").default(true),
  
  // Gamification
  totalXp: int("totalXp").default(0),
  appBelt: varchar("appBelt", { length: 32 }).default("white"),
  
  // Stats
  totalSessions: int("totalSessions").default(0),
  totalHours: float("totalHours").default(0),
  
  // Onboarding
  onboardingCompleted: boolean("onboardingCompleted").default(false),
  profileShareEnabled: boolean("profileShareEnabled").default(false),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ==================== SCHOOLS ====================
export const schools = mysqlTable("schools", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  address: text("address"),
  city: varchar("city", { length: 128 }),
  country: varchar("country", { length: 64 }),
  createdBy: int("createdBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  verified: boolean("verified").default(false),
});

export type School = typeof schools.$inferSelect;
export type InsertSchool = typeof schools.$inferInsert;

// ==================== USER SCHOOLS ====================
export const userSchools = mysqlTable("userSchools", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  schoolId: int("schoolId").notNull(),
  isPrimary: boolean("isPrimary").default(true),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
});

// ==================== TECHNIQUES ====================
export const techniques = mysqlTable("techniques", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  aliases: json("aliases").$type<string[]>(),
  category: varchar("category", { length: 64 }).notNull(),
  subcategory: varchar("subcategory", { length: 64 }),
  description: text("description"),
  videoUrl: text("videoUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Technique = typeof techniques.$inferSelect;
export type InsertTechnique = typeof techniques.$inferInsert;

// ==================== USER TECHNIQUES ====================
export const userTechniques = mysqlTable("userTechniques", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  techniqueId: int("techniqueId").notNull(),
  
  // Learning progress
  timesLearned: int("timesLearned").default(0),
  lastPracticed: timestamp("lastPracticed"),
  masteryProgress: int("masteryProgress").default(0), // 0-50
  
  // Sparring progress
  timesAttempted: int("timesAttempted").default(0),
  timesSucceeded: int("timesSucceeded").default(0),
  lastAttempt: timestamp("lastAttempt"),
  
  // User content
  nickname: varchar("nickname", { length: 128 }),
  generalNotes: text("generalNotes"),
  goldenTips: json("goldenTips").$type<string[]>(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserTechnique = typeof userTechniques.$inferSelect;
export type InsertUserTechnique = typeof userTechniques.$inferInsert;

// ==================== TRAINING SESSIONS ====================
export const trainingSessions = mysqlTable("trainingSessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  schoolId: int("schoolId"),
  
  sessionDate: date("sessionDate").notNull(),
  startTime: varchar("startTime", { length: 8 }),
  endTime: varchar("endTime", { length: 8 }),
  modality: mysqlEnum("modality", ["gi", "nogi"]).default("gi"),
  
  // AI Analysis
  coachAnalysis: text("coachAnalysis"),
  
  // Stats
  totalRolls: int("totalRolls").default(0),
  totalMinutes: int("totalMinutes").default(0),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TrainingSession = typeof trainingSessions.$inferSelect;
export type InsertTrainingSession = typeof trainingSessions.$inferInsert;

// ==================== LESSON TECHNIQUES ====================
export const lessonTechniques = mysqlTable("lessonTechniques", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("sessionId").notNull(),
  techniqueId: int("techniqueId"),
  techniqueName: varchar("techniqueName", { length: 255 }),
  notes: text("notes"),
  goldenTips: json("goldenTips").$type<string[]>(),
  audioTranscript: text("audioTranscript"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type LessonTechnique = typeof lessonTechniques.$inferSelect;
export type InsertLessonTechnique = typeof lessonTechniques.$inferInsert;

// ==================== SPARRING ROLLS ====================
export const sparringRolls = mysqlTable("sparringRolls", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: int("sessionId").notNull(),
  userId: int("userId").notNull(),
  
  // Partner info
  partnerId: int("partnerId"),
  partnerName: varchar("partnerName", { length: 128 }),
  partnerBelt: varchar("partnerBelt", { length: 32 }),
  isAnonymous: boolean("isAnonymous").default(false),
  
  // Roll details
  durationMinutes: int("durationMinutes").default(5),
  
  // By me
  mySubmissions: int("mySubmissions").default(0),
  mySweeps: int("mySweeps").default(0),
  myPasses: int("myPasses").default(0),
  myTakedowns: int("myTakedowns").default(0),
  myEscapes: int("myEscapes").default(0),
  myDominantPositions: int("myDominantPositions").default(0),
  
  // Against me
  theirSubmissions: int("theirSubmissions").default(0),
  theirSweeps: int("theirSweeps").default(0),
  theirPasses: int("theirPasses").default(0),
  theirTakedowns: int("theirTakedowns").default(0),
  theirEscapes: int("theirEscapes").default(0),
  theirDominantPositions: int("theirDominantPositions").default(0),
  
  notes: text("notes"),
  audioTranscript: text("audioTranscript"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SparringRoll = typeof sparringRolls.$inferSelect;
export type InsertSparringRoll = typeof sparringRolls.$inferInsert;

// ==================== MISSIONS ====================
export const missions = mysqlTable("missions", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 128 }).notNull(),
  description: text("description"),
  category: mysqlEnum("category", ["core", "belt", "specialist"]).notNull(),
  
  // Activation
  activationParameter: varchar("activationParameter", { length: 64 }).notNull(),
  targetCount: int("targetCount").notNull(),
  xpReward: int("xpReward").notNull(),
  
  // Display
  iconName: varchar("iconName", { length: 64 }),
  isActive: boolean("isActive").default(true),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Mission = typeof missions.$inferSelect;
export type InsertMission = typeof missions.$inferInsert;

// ==================== USER MISSIONS ====================
export const userMissions = mysqlTable("userMissions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  missionId: int("missionId").notNull(),
  
  currentCount: int("currentCount").default(0),
  completed: boolean("completed").default(false),
  completedAt: timestamp("completedAt"),
  xpAwarded: boolean("xpAwarded").default(false),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserMission = typeof userMissions.$inferSelect;
export type InsertUserMission = typeof userMissions.$inferInsert;

// ==================== ACHIEVEMENTS ====================
export const achievements = mysqlTable("achievements", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 128 }).notNull(),
  description: text("description"),
  iconName: varchar("iconName", { length: 64 }),
  requirement: varchar("requirement", { length: 128 }),
  xpReward: int("xpReward").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = typeof achievements.$inferInsert;

// ==================== USER ACHIEVEMENTS ====================
export const userAchievements = mysqlTable("userAchievements", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  achievementId: int("achievementId").notNull(),
  unlockedAt: timestamp("unlockedAt").defaultNow().notNull(),
});

export type UserAchievement = typeof userAchievements.$inferSelect;
export type InsertUserAchievement = typeof userAchievements.$inferInsert;

// ==================== INJURIES ====================
export const injuries = mysqlTable("injuries", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  bodyPart: varchar("bodyPart", { length: 64 }).notNull(),
  injuryType: varchar("injuryType", { length: 64 }).notNull(),
  severity: mysqlEnum("severity", ["mild", "moderate", "severe"]).default("mild"),
  
  occurredAt: date("occurredAt").notNull(),
  healedAt: date("healedAt"),
  isHealed: boolean("isHealed").default(false),
  
  notes: text("notes"),
  treatmentRecommendations: json("treatmentRecommendations").$type<string[]>(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Injury = typeof injuries.$inferSelect;
export type InsertInjury = typeof injuries.$inferInsert;

// ==================== INJURY LOGS ====================
export const injuryLogs = mysqlTable("injuryLogs", {
  id: int("id").autoincrement().primaryKey(),
  injuryId: int("injuryId").notNull(),
  
  logDate: date("logDate").notNull(),
  painLevel: int("painLevel").default(5), // 1-10
  mobility: mysqlEnum("mobility", ["none", "limited", "moderate", "full"]).default("limited"),
  notes: text("notes"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type InjuryLog = typeof injuryLogs.$inferSelect;
export type InsertInjuryLog = typeof injuryLogs.$inferInsert;

// ==================== PARTNERS ====================
export const partners = mysqlTable("partners", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  name: varchar("name", { length: 128 }).notNull(),
  belt: varchar("belt", { length: 32 }),
  schoolId: int("schoolId"),
  
  // Stats
  totalRolls: int("totalRolls").default(0),
  lastRolledAt: timestamp("lastRolledAt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Partner = typeof partners.$inferSelect;
export type InsertPartner = typeof partners.$inferInsert;

// ==================== REFERRALS ====================
export const referrals = mysqlTable("referrals", {
  id: int("id").autoincrement().primaryKey(),
  referrerId: int("referrerId").notNull(),
  referredId: int("referredId").notNull(),
  
  referralCode: varchar("referralCode", { length: 32 }).notNull().unique(),
  xpAwarded: boolean("xpAwarded").default(false),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = typeof referrals.$inferInsert;

// ==================== WEEKLY REVIEWS ====================
export const weeklyReviews = mysqlTable("weeklyReviews", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  weekStartDate: date("weekStartDate").notNull(),
  weekEndDate: date("weekEndDate").notNull(),
  
  totalSessions: int("totalSessions").default(0),
  totalRolls: int("totalRolls").default(0),
  totalMinutes: int("totalMinutes").default(0),
  
  techniquesLearned: int("techniquesLearned").default(0),
  submissionsLanded: int("submissionsLanded").default(0),
  
  coachReview: text("coachReview"),
  sentAt: timestamp("sentAt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WeeklyReview = typeof weeklyReviews.$inferSelect;
export type InsertWeeklyReview = typeof weeklyReviews.$inferInsert;
