# CLAUDE.md — Rollava BJJ Training App

This file provides guidance for AI assistants working in this codebase.

---

## Project Overview

**Rollava** is a Brazilian Jiu-Jitsu training tracker with gamification, AI coaching, injury tracking, a technique database (447 techniques), and social leaderboards. It is a full-stack TypeScript monorepo with a React frontend and an Express/tRPC backend backed by MySQL.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, TypeScript |
| Styling | Tailwind CSS 4, Radix UI, Framer Motion |
| Routing | Wouter |
| API Layer | tRPC 11 (type-safe RPC) |
| State / Data Fetching | TanStack React Query 5 |
| Forms | React Hook Form 7 + Zod 4 |
| Backend | Node.js, Express 4 |
| Auth | OAuth (Manus platform) + JWT (Jose) |
| Database | MySQL 8 + Drizzle ORM |
| File Storage | Cloud storage proxy (Forge API) / AWS S3 |
| Testing | Vitest |
| Package Manager | pnpm 10 |

---

## Repository Structure

```
rollava-app/
├── client/                  # React frontend
│   └── src/
│       ├── App.tsx           # Router & main layout
│       ├── main.tsx          # Entry point (tRPC + React Query setup)
│       ├── index.css         # Global Tailwind CSS styles
│       ├── const.ts          # Client-side constants
│       ├── components/
│       │   └── ui/           # Radix UI component wrappers (shadcn/ui style)
│       ├── pages/            # Route-level page components
│       ├── hooks/            # Custom React hooks
│       ├── contexts/         # React context providers (theme)
│       └── lib/
│           ├── trpc.ts       # tRPC client configuration
│           └── utils.ts      # Shared utilities (cn helper, etc.)
├── server/
│   ├── _core/
│   │   ├── index.ts          # Express server entry point
│   │   ├── context.ts        # tRPC context (auth extraction)
│   │   ├── trpc.ts           # tRPC procedure factories
│   │   ├── env.ts            # Environment variable access
│   │   ├── oauth.ts          # OAuth callback route handler
│   │   ├── cookies.ts        # Session cookie helpers
│   │   ├── sdk.ts            # Manus SDK integration
│   │   ├── llm.ts            # LLM API type definitions
│   │   ├── vite.ts           # Vite dev middleware setup
│   │   └── systemRouter.ts   # System-level tRPC routes
│   ├── routers.ts            # Main tRPC app router (all API endpoints)
│   ├── db.ts                 # All database query functions
│   ├── storage.ts            # File upload helpers
│   ├── rollava.test.ts       # Integration tests
│   └── auth.logout.test.ts   # Auth-specific tests
├── shared/
│   ├── const.ts              # Shared constants (cookie name, error messages)
│   ├── types.ts              # Re-exports from schema
│   └── _core/errors.ts       # HttpError class
├── drizzle/
│   ├── schema.ts             # MySQL schema (18 tables)
│   ├── relations.ts          # Drizzle table relationships
│   └── migrations/           # SQL migration files
├── assets/                   # Static media (logo, promo video)
├── patches/                  # pnpm dependency patches
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── drizzle.config.ts
└── .prettierrc
```

---

## Development Commands

```bash
# Start development server (hot reload)
pnpm dev

# Type check (no emit)
pnpm check

# Run tests
pnpm test

# Format code with Prettier
pnpm format

# Production build (Vite client + ESBuild server)
pnpm build

# Start production server
pnpm start

# Generate and run database migrations
pnpm db:push
```

---

## Environment Variables

No `.env.example` exists. Required variables:

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | MySQL connection string |
| `VITE_APP_ID` | Application ID |
| `JWT_SECRET` | Cookie signing key |
| `OAUTH_SERVER_URL` | Manus OAuth server URL |
| `OWNER_OPEN_ID` | Admin user's openId |
| `BUILT_IN_FORGE_API_URL` | Cloud storage service URL |
| `BUILT_IN_FORGE_API_KEY` | Cloud storage API credentials |
| `NODE_ENV` | `development` or `production` |
| `PORT` | Server port (default: 3000) |

---

## Path Aliases

Defined in `tsconfig.json`:

| Alias | Resolves To |
|---|---|
| `@/*` | `./client/src/*` |
| `@shared/*` | `./shared/*` |

Use these aliases for all internal imports; never use relative paths that cross directory boundaries.

---

## API Architecture (tRPC)

All API endpoints live in `server/routers.ts`. The main router (`appRouter`) uses sub-routers:

```
appRouter
├── system        — System-level operations (systemRouter)
├── auth          — me, logout
├── user          — updateProfile, completeOnboarding
├── schools       — search, create
├── techniques    — getAll, search, getUserProgress, updateProgress
├── sessions      — create, getRecent, getWeekly
├── sparring      — addRoll, getRolls, getStats
├── missions      — getActive, getUserProgress
├── injuries      — create, getAll, markHealed, addLog
├── rankings      — getLeaderboard
├── partners      — getAll
└── xp            — add
```

### Procedure Types

Defined in `server/_core/trpc.ts`:

- `publicProcedure` — No authentication required
- `protectedProcedure` — Requires a valid user session (`ctx.user` is non-null)
- `adminProcedure` — Requires `ctx.user.role === 'admin'`

### Adding a New Endpoint

1. Define input schema using Zod in `server/routers.ts`
2. Use the appropriate procedure type
3. Call database functions from `server/db.ts`
4. The TypeScript types automatically propagate to the client via tRPC

---

## Database (Drizzle ORM + MySQL)

Schema is in `drizzle/schema.ts`. Key tables:

| Table | Purpose |
|---|---|
| `users` | User accounts, BJJ profile, XP, belt, stats |
| `schools` | BJJ academies |
| `trainingSessions` | Individual training sessions with AI coach notes |
| `techniques` | Technique library (447 entries) |
| `userTechniques` | Per-user technique progress |
| `sparringRolls` | Sparring session records with counters |
| `partners` | Sparring partner history |
| `missions` | Gamification mission definitions |
| `userMissions` | User mission progress |
| `achievements` | Achievement definitions |
| `userAchievements` | User achievement progress |
| `injuries` | Injury records |
| `injuryLogs` | Daily pain/mobility log entries |
| `weeklyReviews` | AI coach weekly review messages |

All database query functions are centralized in `server/db.ts`. When adding features, add new query functions there rather than writing inline SQL in routers.

To apply schema changes:
```bash
pnpm db:push  # runs drizzle-kit generate && drizzle-kit migrate
```

---

## Authentication Flow

1. User is redirected to the Manus OAuth server
2. OAuth callback hits `/api/oauth/callback` (handled in `server/_core/oauth.ts`)
3. Code is exchanged for a user token via the Manus SDK (`server/_core/sdk.ts`)
4. A JWT session is created and stored in the `app_session_id` cookie
5. On each request, `server/_core/context.ts` extracts and verifies the cookie to populate `ctx.user`
6. Unauthenticated requests to `protectedProcedure` endpoints throw `UNAUTHORIZED` (error code 10001)

---

## Frontend Conventions

### Component Organization

- **`client/src/components/ui/`** — Low-level UI primitives (Radix UI wrappers, shadcn/ui pattern). Do not add business logic here.
- **`client/src/components/`** — Feature-level components (e.g., `AIChatBox`, `DashboardLayout`)
- **`client/src/pages/`** — Route-level components. One file per page/route.

### Routing

Routing is handled by **Wouter** (lightweight React Router alternative). Routes are defined in `client/src/App.tsx`.

### Styling

- Use **Tailwind CSS utility classes** exclusively; do not write custom CSS unless adding to `index.css` for global styles
- Follow the existing **glassmorphism** design pattern (backdrop blur, semi-transparent backgrounds)
- Dark theme is the default
- Use the `cn()` helper from `@/lib/utils` to conditionally merge class names
- Component variants use `class-variance-authority` (CVA)

### Data Fetching

Use tRPC hooks from `@/lib/trpc`:

```typescript
// Query
const { data } = trpc.sessions.getRecent.useQuery();

// Mutation
const mutation = trpc.user.updateProfile.useMutation();
```

Do not use raw `fetch` or `axios` for internal API calls — always use tRPC.

### Forms

Use **React Hook Form** with **Zod** resolvers:

```typescript
const form = useForm<z.infer<typeof schema>>({
  resolver: zodResolver(schema),
});
```

---

## Testing

- **Framework:** Vitest
- **Test files:** `server/**/*.test.ts` and `server/**/*.spec.ts`
- Tests cover tRPC router logic and database operations
- Context is mocked using helper functions in test files (see `server/rollava.test.ts`)

Run tests:
```bash
pnpm test
```

Type check (runs separately from tests):
```bash
pnpm check
```

---

## Code Style & Formatting

Enforced by **Prettier** (`.prettierrc`):

- 2-space indentation, no tabs
- Double quotes (`"`) — not single quotes
- Semicolons required
- Trailing commas in ES5 positions
- 80-character print width
- LF line endings
- Arrow function parentheses omitted for single parameters

Run before committing:
```bash
pnpm format
```

TypeScript is in **strict mode**. Avoid `any`; use proper types or `unknown`.

---

## Key Conventions for AI Assistants

1. **Always use tRPC for API calls** — never add raw Express routes for app features
2. **Database functions belong in `server/db.ts`** — do not write queries inline in routers
3. **Input validation uses Zod** — define schemas in routers before calling db functions
4. **Shared types live in `shared/`** — types used by both client and server go there
5. **Use path aliases** — `@/` for client code, `@shared/` for shared code
6. **Do not bypass authentication** — use `protectedProcedure` for any endpoint accessing user data
7. **Keep UI components in `ui/`** pure — no tRPC calls or business logic inside `components/ui/`
8. **Run `pnpm format` and `pnpm check`** before committing to catch type errors and style issues
9. **Tests are server-side only** — Vitest is configured for the `node` environment

---

## Gamification System

- Users earn **XP** for training sessions, sparring, and completing techniques
- **Belt progression** is tracked with XP thresholds
- **Missions** have 3 categories: `core`, `belt`, `specialist`
- **Achievements** are awarded for milestones (stored with timestamps)
- XP is added via the `xp.add` tRPC endpoint, which should update relevant mission/achievement progress

## AI Coaching

- 3 personality options: `sensei` (80s motivational), `technical` (Danaher-style), `british` (supportive uncle)
- Coach personality is set during onboarding (`completeOnboarding` mutation)
- Session analysis and weekly review emails are powered by an LLM integration (types in `server/_core/llm.ts`)
