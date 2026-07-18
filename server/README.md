# CampusCare AI — Backend

Express + TypeScript + Prisma + PostgreSQL API for the CampusCare AI Student Wellness and Support Agent. This phase implements the full non-AI pipeline: validation, a deterministic emergency keyword check, keyword-based classification, database-grounded referrals, persistence and the admin dashboard. The `classification.service.ts` module is the seam where OpenAI calls are added in the next phase.

All seed data is fictional demonstration data — `.example` domains and non-dialable phone numbers, labelled as such in every service description.

## Architecture

```
route → controller → service → Prisma → PostgreSQL
```

- `src/routes` — endpoint wiring, per-route rate limits, body validation
- `src/controllers` — thin HTTP handlers (parse params/query, call service, shape response)
- `src/services` — business logic: classification, referrals, persistence, audit, admin stats
- `src/safety` — deterministic emergency keyword check (runs before everything else)
- `src/middleware` — logging, validation, rate limiting, central error handler
- `src/schemas` — Zod schemas for every request body/params/query
- `prisma/` — schema (User, SupportService, SupportRequest, Recommendation, Feedback, AuditLog) and seed

## Setup

Requirements: Node 20+, PostgreSQL 14+.

```bash
cd server
npm install

# 1. Create a database, e.g.:
#    createdb campuscare

# 2. Configure environment (never commit .env)
cp .env.example .env
#    → edit DATABASE_URL

# 3. Create tables and generate the Prisma client
npx prisma migrate dev --name init

# 4. Seed demonstration data (17 fictional services + demo admin)
npm run db:seed

# 5. Run
npm run dev          # development with reload (http://localhost:4000)
npm run build && npm start   # production
```

Other scripts: `npm run typecheck`, `npm run prisma:studio` (DB browser), `npm run prisma:deploy` (production migrations).

## API

Base URL: `http://localhost:4000/api`. All responses are structured:

```json
{ "success": true,  "data": { } }
{ "success": false, "error": { "code": "…", "message": "…", "details": { } } }
```

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health + DB connectivity check |
| GET | `/services` | List active services (`?category=`, `?search=`, `?includeInactive=true`) |
| GET | `/services/:id` | Get one service |
| POST | `/services` | Create a service |
| PUT | `/services/:id` | Update a service |
| DELETE | `/services/:id` | Deactivate a service (soft delete) |
| POST | `/support-requests` | Submit a concern → classification + recommendation (rate-limited 5/15 min) |
| GET | `/support-requests/:id` | Request with recommendation, services and feedback |
| GET | `/users/:userId/support-requests` | Paginated history (`?page=`, `?pageSize=`) |
| POST | `/support-requests/:id/feedback` | One-time feedback for a request |
| GET | `/admin/dashboard` | Totals, urgency/category breakdowns, feedback averages, recent requests |
| GET | `/admin/requests` | Latest requests for review (`?status=`, `?urgency=`) |
| PATCH | `/admin/requests/:id/review` | Mark a request as reviewed |

## Example requests

```bash
# Health
curl http://localhost:4000/api/health

# List mental wellness services
curl "http://localhost:4000/api/services?category=MENTAL_WELLNESS"

# Create a service
curl -X POST http://localhost:4000/api/services \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Peer Mentoring Programme",
    "category": "ACADEMIC",
    "description": "Senior students mentor first-years through their first semester. [Fictional demonstration service.]",
    "contactEmail": "mentoring@campuscare-demo.example",
    "phone": "010 000 0103",
    "location": "Student Centre, Level 2, Main Campus",
    "hours": "Mon-Fri 09:00-15:00"
  }'

# Submit a support request (the core workflow)
curl -X POST http://localhost:4000/api/support-requests \
  -H "Content-Type: application/json" \
  -d '{
    "studentName": "Naledi Mokoena",
    "studentNumber": "22103456",
    "campus": "Main Campus",
    "programme": "BSc Computer Science",
    "concernText": "My funding allowance has not been paid for two months and I am skipping meals to make my money last.",
    "studentUrgency": "HIGH",
    "preferredContact": "PHONE",
    "consent": true
  }'
# → returns the request with categories, urgency, status and a
#   recommendation grounded in seeded services. Note the "user.id" and
#   request "id" in the response for the next two calls.

# Request detail
curl http://localhost:4000/api/support-requests/REQUEST_ID

# A user's history
curl "http://localhost:4000/api/users/USER_ID/support-requests?page=1&pageSize=10"

# Feedback
curl -X POST http://localhost:4000/api/support-requests/REQUEST_ID/feedback \
  -H "Content-Type: application/json" \
  -d '{ "rating": 5, "wasHelpful": true, "comment": "Pointed me to the right office." }'

# Admin dashboard
curl http://localhost:4000/api/admin/dashboard
```

## Safety classification layer

The safety layer (`src/safety/`) runs before any AI request and before ordinary routing. It is deterministic triage for a routing tool — it makes no medical or psychological diagnosis, and a non-match never asserts that a student is safe (it only means no indicator matched).

- `indicators.ts` — the configurable indicator set, separate from matching logic so it can be reviewed and extended on its own. Covers suicide, self-harm, immediate physical danger, abuse, violence, medical emergency and danger to another person. Two severities: `URGENT` (first-person intent or ongoing danger → full emergency interrupt) and `ELEVATED` (bare topic mentions, e.g. an essay about suicide → flagged for human review without the interrupt). Negated statements ("I am not suicidal, just…") are downgraded to `ELEVATED`, never cleared.
- `normalize.ts` — text normalisation before matching: unicode/diacritic folding, quote unification, lowercase, whitespace collapse; plus an aggressive condensed form (leet-mapping, letters only) used against a small set of obfuscation-resistant patterns (`k!ll my$3lf`, `s u i c i d e`). Normalised text lives only in memory.
- `safety.service.ts` — `evaluateSafety(text)` returns `{ safetyFlag, matchedIndicators, suggestedUrgency, requiresEmergencyMessage }`. Only indicator IDs/categories are returned and audited — matched text is never captured or stored.
- `src/config/emergency.ts` — generic emergency message with **no hard-coded institutional numbers**; real contacts come from the `EMERGENCY_CONTACTS` env var (`"Name|Detail|Availability,…"`, see `.env.example`) with a generic "dial your national emergency number" fallback, ready to move to an admin-settings table later.
- When `requiresEmergencyMessage` is true, the response and recommendation **lead with immediate human support** (emergency message + contacts first), urgency is forced to `CRITICAL`, status to `NEEDS_REVIEW`, and ordinary routing follows only after. Downstream code can raise but never lower the safety result.

Run the safety unit tests (normal, ambiguous and urgent cases):

```bash
npm test
```

## Security notes
- Recommendations only ever reference service IDs retrieved from the database.
- Helmet, configured CORS allowlist (`CORS_ORIGIN`, comma-separated), JSON body limit (50 kB), global rate limit (100/15 min) plus a strict submission limit (5/15 min).
- Central error handler: Zod issues become 400s with field details; unexpected errors return a generic message in production — stack traces are never exposed there.
- Structured JSON request logging with duration and status.
- Every significant mutation writes an `AuditLog` row.
- Secrets live only in `.env` (gitignored); `.env.example` documents the required variables.

## AI layer (`src/ai/`)

Two controlled OpenAI tasks run inside the existing pipeline — always AFTER the deterministic safety check, never instead of it:

1. **Classification** (`classifyWithAi`) → `{ category, urgency, summary, supportNeeds, confidence, requiresHumanReview }`. It may refine categories and *raise* urgency, never lower the deterministic result. Low confidence (< 0.4) or `requiresHumanReview` forces `NEEDS_REVIEW`.
2. **Referral** (`recommendWithAi`) → `{ primaryServiceId, reason, immediateSteps, documentsNeeded, alternativeServiceIds, appointmentGuidance, escalationMessage, disclaimer }`, grounded strictly in the services retrieved from PostgreSQL: an invented `primaryServiceId` fails validation (after one corrective retry) and invented alternative IDs are silently dropped. Prompts forbid diagnosis, treatment and outcome guarantees, and require stating when information is insufficient.

Operational properties:

- **Prompts are versioned files** (`src/ai/prompts/classification.v1.ts`, `referral.v1.ts`); each stored recommendation records `aiModel` + `promptVersion` (plus `source`: `ai-v1` or `deterministic-v1`).
- **Structured output + Zod**: JSON mode, schema-validated; invalid output is never persisted as a successful recommendation.
- **Timeout & retries**: per-request timeout (`AI_TIMEOUT_MS`, default 15 s) and SDK-level retries for transient failures (`maxRetries: 2`), plus one corrective retry for invalid output.
- **Fallback**: if the key is unset, the API is unreachable, or output stays invalid, the deterministic pipeline produces the recommendation — students always get an answer, and the audit log records `aiFallbackReason`.
- **Privacy**: the API key is never logged; production logs never contain concern text (only its length). Safety-flagged requests keep emergency-first output regardless of what the model returns (`applyEmergencyPriority`).

After pulling this change, run the migration for the new recommendation fields:

```bash
npx prisma migrate dev --name recommendation_ai_fields
```

Tests (`npm test`) cover the safety layer plus the AI pipeline against a mocked OpenAI client (valid output, corrective retries, invented service IDs, missing disclaimer, transport failures, emergency priority).

## Authentication & authorization

Implemented: JWT in HTTP-only cookies (2 h, `SameSite=Lax` dev / `None; Secure` production), bcrypt password hashing, generic login errors, student self-registration only (no public admin registration). Middleware: `requireAuth` and `requireAdmin` (`src/middleware/auth.ts`). Ownership rules: students receive 404 for other students' request IDs (no existence probing); history is self-or-admin; feedback is owner-only; all `/admin` routes and service mutations require ADMIN. Admin review actions are audited with the acting admin's id. Full flow, demo accounts and the data-preserving migration path are documented in the root README.

| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Student registration (rate-limited) |
| POST | `/auth/login` | Login → HTTP-only cookie (rate-limited) |
| POST | `/auth/logout` | Clears the auth cookie |
| GET | `/auth/me` | Current safe user profile |

Access levels for the endpoint table above: services GET are public; service mutations and `/admin/*` require ADMIN; creating requests, feedback and history require STUDENT (`requireStudent` — admins receive 403); reading a single request requires a signed-in user and is owner-or-admin scoped. Setup additionally requires `JWT_SECRET` in `.env` (see `.env.example`).
