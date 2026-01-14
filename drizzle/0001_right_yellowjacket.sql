CREATE TABLE `achievements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(128) NOT NULL,
	`description` text,
	`iconName` varchar(64),
	`requirement` varchar(128),
	`xpReward` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `achievements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `injuries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`bodyPart` varchar(64) NOT NULL,
	`injuryType` varchar(64) NOT NULL,
	`severity` enum('mild','moderate','severe') DEFAULT 'mild',
	`occurredAt` date NOT NULL,
	`healedAt` date,
	`isHealed` boolean DEFAULT false,
	`notes` text,
	`treatmentRecommendations` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `injuries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `injuryLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`injuryId` int NOT NULL,
	`logDate` date NOT NULL,
	`painLevel` int DEFAULT 5,
	`mobility` enum('none','limited','moderate','full') DEFAULT 'limited',
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `injuryLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `lessonTechniques` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` int NOT NULL,
	`techniqueId` int,
	`techniqueName` varchar(255),
	`notes` text,
	`goldenTips` json,
	`audioTranscript` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `lessonTechniques_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `missions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(128) NOT NULL,
	`description` text,
	`category` enum('core','belt','specialist') NOT NULL,
	`activationParameter` varchar(64) NOT NULL,
	`targetCount` int NOT NULL,
	`xpReward` int NOT NULL,
	`iconName` varchar(64),
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `missions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `partners` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(128) NOT NULL,
	`belt` varchar(32),
	`schoolId` int,
	`totalRolls` int DEFAULT 0,
	`lastRolledAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `partners_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `referrals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`referrerId` int NOT NULL,
	`referredId` int NOT NULL,
	`referralCode` varchar(32) NOT NULL,
	`xpAwarded` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `referrals_id` PRIMARY KEY(`id`),
	CONSTRAINT `referrals_referralCode_unique` UNIQUE(`referralCode`)
);
--> statement-breakpoint
CREATE TABLE `schools` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`address` text,
	`city` varchar(128),
	`country` varchar(64),
	`createdBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`verified` boolean DEFAULT false,
	CONSTRAINT `schools_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sparringRolls` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` int NOT NULL,
	`userId` int NOT NULL,
	`partnerId` int,
	`partnerName` varchar(128),
	`partnerBelt` varchar(32),
	`isAnonymous` boolean DEFAULT false,
	`durationMinutes` int DEFAULT 5,
	`mySubmissions` int DEFAULT 0,
	`mySweeps` int DEFAULT 0,
	`myPasses` int DEFAULT 0,
	`myTakedowns` int DEFAULT 0,
	`myEscapes` int DEFAULT 0,
	`myDominantPositions` int DEFAULT 0,
	`theirSubmissions` int DEFAULT 0,
	`theirSweeps` int DEFAULT 0,
	`theirPasses` int DEFAULT 0,
	`theirTakedowns` int DEFAULT 0,
	`theirEscapes` int DEFAULT 0,
	`theirDominantPositions` int DEFAULT 0,
	`notes` text,
	`audioTranscript` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sparringRolls_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `techniques` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`aliases` json,
	`category` varchar(64) NOT NULL,
	`subcategory` varchar(64),
	`description` text,
	`videoUrl` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `techniques_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `trainingSessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`schoolId` int,
	`sessionDate` date NOT NULL,
	`startTime` varchar(8),
	`endTime` varchar(8),
	`modality` enum('gi','nogi') DEFAULT 'gi',
	`coachAnalysis` text,
	`totalRolls` int DEFAULT 0,
	`totalMinutes` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `trainingSessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userAchievements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`achievementId` int NOT NULL,
	`unlockedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `userAchievements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userMissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`missionId` int NOT NULL,
	`currentCount` int DEFAULT 0,
	`completed` boolean DEFAULT false,
	`completedAt` timestamp,
	`xpAwarded` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userMissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userSchools` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`schoolId` int NOT NULL,
	`isPrimary` boolean DEFAULT true,
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `userSchools_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userTechniques` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`techniqueId` int NOT NULL,
	`timesLearned` int DEFAULT 0,
	`lastPracticed` timestamp,
	`masteryProgress` int DEFAULT 0,
	`timesAttempted` int DEFAULT 0,
	`timesSucceeded` int DEFAULT 0,
	`lastAttempt` timestamp,
	`nickname` varchar(128),
	`generalNotes` text,
	`goldenTips` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userTechniques_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `weeklyReviews` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`weekStartDate` date NOT NULL,
	`weekEndDate` date NOT NULL,
	`totalSessions` int DEFAULT 0,
	`totalRolls` int DEFAULT 0,
	`totalMinutes` int DEFAULT 0,
	`techniquesLearned` int DEFAULT 0,
	`submissionsLanded` int DEFAULT 0,
	`coachReview` text,
	`sentAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `weeklyReviews_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `avatarUrl` text;--> statement-breakpoint
ALTER TABLE `users` ADD `ageRange` varchar(32);--> statement-breakpoint
ALTER TABLE `users` ADD `sex` enum('male','female');--> statement-breakpoint
ALTER TABLE `users` ADD `weightKg` float;--> statement-breakpoint
ALTER TABLE `users` ADD `weightUnit` enum('kg','lbs') DEFAULT 'kg';--> statement-breakpoint
ALTER TABLE `users` ADD `trainingTime` varchar(32);--> statement-breakpoint
ALTER TABLE `users` ADD `currentBelt` varchar(32);--> statement-breakpoint
ALTER TABLE `users` ADD `stripes` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `users` ADD `weeklyFrequency` varchar(16);--> statement-breakpoint
ALTER TABLE `users` ADD `modality` enum('gi','nogi','both') DEFAULT 'both';--> statement-breakpoint
ALTER TABLE `users` ADD `competitionParticipation` varchar(32);--> statement-breakpoint
ALTER TABLE `users` ADD `nextCompetitionDate` date;--> statement-breakpoint
ALTER TABLE `users` ADD `coachPersonality` enum('sensei','technical','british') DEFAULT 'technical';--> statement-breakpoint
ALTER TABLE `users` ADD `weeklyReview` boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE `users` ADD `totalXp` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `users` ADD `appBelt` varchar(32) DEFAULT 'white';--> statement-breakpoint
ALTER TABLE `users` ADD `totalSessions` int DEFAULT 0;--> statement-breakpoint
ALTER TABLE `users` ADD `totalHours` float DEFAULT 0;--> statement-breakpoint
ALTER TABLE `users` ADD `onboardingCompleted` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `users` ADD `profileShareEnabled` boolean DEFAULT false;