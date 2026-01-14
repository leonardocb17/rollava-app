import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // User Profile
  user: router({
    updateProfile: protectedProcedure
      .input(z.object({
        name: z.string().optional(),
        avatarUrl: z.string().optional(),
        ageRange: z.string().optional(),
        sex: z.enum(["male", "female"]).optional(),
        weightKg: z.number().optional(),
        weightUnit: z.enum(["kg", "lbs"]).optional(),
        profileShareEnabled: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateUserProfile(ctx.user.id, input);
        return { success: true };
      }),

    completeOnboarding: protectedProcedure
      .input(z.object({
        name: z.string().optional(),
        ageRange: z.string().optional(),
        sex: z.enum(["male", "female"]).optional(),
        weightKg: z.number().optional(),
        weightUnit: z.enum(["kg", "lbs"]).optional(),
        trainingTime: z.string().optional(),
        currentBelt: z.string().optional(),
        stripes: z.number().optional(),
        weeklyFrequency: z.string().optional(),
        modality: z.enum(["gi", "nogi", "both"]).optional(),
        competitionParticipation: z.string().optional(),
        coachPersonality: z.enum(["sensei", "technical", "british"]).optional(),
        weeklyReview: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.completeOnboarding(ctx.user.id, input);
        return { success: true };
      }),
  }),

  // Schools
  schools: router({
    search: publicProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ input }) => {
        return await db.searchSchools(input.query);
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        address: z.string().optional(),
        city: z.string().optional(),
        country: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createSchool({
          ...input,
          createdBy: ctx.user.id,
        });
        return { id };
      }),
  }),

  // Techniques
  techniques: router({
    getAll: publicProcedure.query(async () => {
      return await db.getAllTechniques();
    }),

    search: publicProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ input }) => {
        return await db.searchTechniques(input.query);
      }),

    getUserProgress: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserTechniques(ctx.user.id);
    }),

    updateProgress: protectedProcedure
      .input(z.object({
        techniqueId: z.number(),
        timesLearned: z.number().optional(),
        masteryProgress: z.number().optional(),
        timesAttempted: z.number().optional(),
        timesSucceeded: z.number().optional(),
        nickname: z.string().optional(),
        generalNotes: z.string().optional(),
        goldenTips: z.array(z.string()).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { techniqueId, ...data } = input;
        await db.updateUserTechnique(ctx.user.id, techniqueId, data);
        return { success: true };
      }),
  }),

  // Training Sessions
  sessions: router({
    create: protectedProcedure
      .input(z.object({
        schoolId: z.number().optional(),
        sessionDate: z.string(),
        startTime: z.string().optional(),
        endTime: z.string().optional(),
        modality: z.enum(["gi", "nogi"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { sessionDate, ...rest } = input;
        const id = await db.createTrainingSession({
          userId: ctx.user.id,
          sessionDate: new Date(sessionDate),
          ...rest,
        });
        
        // Increment session count
        const minutes = input.startTime && input.endTime 
          ? calculateMinutes(input.startTime, input.endTime)
          : 60;
        await db.incrementSessionCount(ctx.user.id, minutes);
        await db.addXp(ctx.user.id, 50); // Base XP for logging a session
        
        return { id };
      }),

    getRecent: protectedProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        return await db.getUserSessions(ctx.user.id, input.limit);
      }),

    getWeekly: protectedProcedure.query(async ({ ctx }) => {
      return await db.getWeeklySessions(ctx.user.id);
    }),
  }),

  // Sparring
  sparring: router({
    addRoll: protectedProcedure
      .input(z.object({
        sessionId: z.number(),
        partnerName: z.string().optional(),
        partnerBelt: z.string().optional(),
        isAnonymous: z.boolean().optional(),
        durationMinutes: z.number(),
        mySubmissions: z.number().optional(),
        mySweeps: z.number().optional(),
        myPasses: z.number().optional(),
        myTakedowns: z.number().optional(),
        myEscapes: z.number().optional(),
        myDominantPositions: z.number().optional(),
        theirSubmissions: z.number().optional(),
        theirSweeps: z.number().optional(),
        theirPasses: z.number().optional(),
        theirTakedowns: z.number().optional(),
        theirEscapes: z.number().optional(),
        theirDominantPositions: z.number().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.addSparringRoll({
          ...input,
          userId: ctx.user.id,
        });

        // Track partner
        if (input.partnerName && !input.isAnonymous) {
          await db.upsertPartner(ctx.user.id, input.partnerName, input.partnerBelt);
        }

        // Award XP for submissions
        const subXp = (input.mySubmissions || 0) * 25;
        if (subXp > 0) {
          await db.addXp(ctx.user.id, subXp);
        }

        return { id };
      }),

    getRolls: protectedProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        return await db.getUserRolls(ctx.user.id, input.limit);
      }),

    getStats: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserSparringStats(ctx.user.id);
    }),
  }),

  // Missions
  missions: router({
    getActive: publicProcedure.query(async () => {
      return await db.getActiveMissions();
    }),

    getUserProgress: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserMissions(ctx.user.id);
    }),
  }),

  // Injuries
  injuries: router({
    create: protectedProcedure
      .input(z.object({
        bodyPart: z.string(),
        injuryType: z.string(),
        severity: z.enum(["mild", "moderate", "severe"]).optional(),
        occurredAt: z.string(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createInjury({
          userId: ctx.user.id,
          bodyPart: input.bodyPart,
          injuryType: input.injuryType,
          severity: input.severity,
          occurredAt: new Date(input.occurredAt),
          notes: input.notes,
        });
        return { id };
      }),

    getAll: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserInjuries(ctx.user.id);
    }),

    markHealed: protectedProcedure
      .input(z.object({ injuryId: z.number() }))
      .mutation(async ({ input }) => {
        await db.markInjuryHealed(input.injuryId);
        return { success: true };
      }),

    addLog: protectedProcedure
      .input(z.object({
        injuryId: z.number(),
        logDate: z.string(),
        painLevel: z.number(),
        mobility: z.enum(["none", "limited", "moderate", "full"]).optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.addInjuryLog({
          injuryId: input.injuryId,
          logDate: new Date(input.logDate),
          painLevel: input.painLevel,
          mobility: input.mobility,
          notes: input.notes,
        });
        return { id };
      }),
  }),

  // Rankings
  rankings: router({
    getLeaderboard: publicProcedure
      .input(z.object({
        metric: z.string().optional(),
        limit: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return await db.getLeaderboard(input.metric, input.limit);
      }),
  }),

  // Partners
  partners: router({
    getAll: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserPartners(ctx.user.id);
    }),
  }),

  // XP
  xp: router({
    add: protectedProcedure
      .input(z.object({ amount: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.addXp(ctx.user.id, input.amount);
        return { success: true };
      }),
  }),
});

// Helper function
function calculateMinutes(start: string, end: string): number {
  const [startH, startM] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);
  return (endH * 60 + endM) - (startH * 60 + startM);
}

export type AppRouter = typeof appRouter;
