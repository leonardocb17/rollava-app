# Rollava - Project TODO

## Core Setup
- [x] Configure Glassmorphism design system (colors, gradients, blur effects)
- [x] Setup database schema for all entities
- [x] Configure mobile-first responsive layout

## Authentication & Onboarding
- [x] Welcome screen with Get Started and Sign In buttons
- [x] Email/password authentication (via Manus OAuth)
- [ ] Sign in with Apple integration
- [ ] Sign in with Google integration
- [ ] Email validation with code
- [x] Onboarding survey - Personal data (name, age range, sex, weight)
- [x] Onboarding survey - School selection/creation
- [x] Onboarding survey - BJJ history (time, belt, stripes, frequency)
- [x] Onboarding survey - Competition participation
- [x] Onboarding survey - Modality (Gi/No-Gi/Both)
- [x] Coach personality selection (80s Sensei, Technical, British Uncle)
- [x] Weekly review preference
- [x] Profile creation loading screens (4 stages)

## Dashboard (Home)
- [x] User profile header with avatar
- [x] XP level animation
- [x] BJJ belt with stripes illustration
- [x] Weekly summary (Monday-Sunday sessions)
- [x] Missions for XP section
- [x] Discover section (Technique Database, Lessons History, Sparring History, Refer a Friend)
- [x] Bottom navigation bar (Home, Rankings, Log, Analytics, Injuries)

## Rankings
- [x] Leaderboard with time filters (This week, This month, All time)
- [x] Metric filters (Total XP, Subs per roll, Submissions, Sweeps)
- [x] Top 3 podium display
- [x] Infinite scroll list for remaining users

## Log de Treinos
- [x] Session info expandable row (school, date, gi/no-gi, time)
- [x] Audio input for techniques (Whisper transcription UI)
- [x] Manual technique input with search
- [x] Technique details (nickname, notes, golden tips)
- [x] Sparring log with audio/manual input
- [x] Roll timer (1-15 min)
- [x] Partner selection (history, anonymous, time only)
- [x] Opponent belt selection
- [x] Counters: By me (subs, sweeps, passes, takedowns, escapes, dominant positions)
- [x] Counters: Against me (same fields)
- [ ] Session result with chart (you vs opponents)
- [ ] Coach analysis after session
- [ ] Achievements unlocked display

## Analytics
- [x] Lessons analytics section
- [x] Sparring analytics section
- [x] Partners analytics section
- [x] Technique success hexagonal chart
- [x] Technique Database progress (X/447 learned)

## Gamification
- [x] XP system
- [x] Missions (Core, Belt, Specialist categories)
- [x] Achievements system
- [x] App belts progression
- [x] Mission examples (Sweepstorm, Pass Train)
- [ ] Admin mission creation interface

## Technique Database
- [x] 447 techniques database structure (admin-only creation)
- [x] Technique details (title, aliases, category)
- [x] Learning progress (times learned, last practiced, mastery 0-50)
- [x] Sparring progress (attempts, successes, success rate, last attempt)
- [x] User content (notes, golden tips, lessons learned)

## Injuries
- [x] New injury registration
- [x] Hierarchical injury form (common BJJ injuries)
- [x] Daily tracking
- [x] Visual evolution
- [x] Treatment recommendations

## User Profile
- [x] Profile photo (gallery/camera)
- [x] BJJ rank card (belt + stripes)
- [x] App rank card (XP)
- [x] Total sessions card
- [x] Total hours card
- [x] Monthly calendar with logged days
- [x] Training days vs rest days
- [x] Achievements list with dates
- [x] Sign out
- [x] Delete account

## Coach AI
- [x] 80s Tough Love Sensei personality
- [x] Technical (Danaher style) personality
- [x] British Savage Uncle personality
- [x] Session analysis
- [x] Strategy tips
- [ ] Weekly review emails

## Admin Features
- [ ] Mission creation interface
- [ ] Technique database management
- [ ] Free vs Premium feature definition

## GitHub & Google Drive
- [ ] Create GitHub repository
- [ ] Organize assets in Google Drive folder

## Presentation Page
- [ ] Interactive web page showcasing the app
- [ ] Visual demonstrations of features
- [ ] Interactive charts and elements

## Backend
- [x] Database schema with all tables
- [x] tRPC routers for all features
- [x] Vitest tests (17 passing)
