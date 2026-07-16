# CampusCare AI — Architecture & Design Document

Student Wellness and Support Agent. Classifies student concerns, retrieves matching university support services, generates referral guidance, and flags urgent cases for human follow-up. **Not** a medical, counselling, or emergency-response system.

---

## 1. Architecture Proposal

A simple three-tier monolith:

```
React SPA (Vercel)  ──HTTPS/JSON──►  Express API (Render)  ──Prisma──►  PostgreSQL
                                          │
                                          └──► OpenAI API (2 structured calls per request)
```

Key decisions:

- **Single Express API**, layered internally (routes → controllers → services → Prisma). No microservices.
- **AI is a bounded step, not the pipeline.** Deterministic code owns validation, the emergency keyword check, DB retrieval, response validation, and persistence. OpenAI is called only for (a) classification and (b) referral composition, both with JSON-schema-constrained outputs validated by Zod.
- **Grounded generation ("retrieval-first")**: the referral prompt receives only services retrieved from PostgreSQL, keyed by ID. The backend rejects any AI output referencing an unknown service ID. The AI cannot invent services.
- **Auth**: minimal JWT (email + password, bcrypt) with roles `STUDENT` and `ADMIN`. Needed for the history dashboard and admin pages. Anonymous submissions are out of scope for MVP.
- **Frontend**: Vite + React SPA. React Query for server state, React Hook Form + Zod for forms (shared schema shapes with backend), React Router for the 8 pages, Tailwind + Lucide + Framer Motion for UI.
- **Config via env vars** only: `DATABASE_URL`, `OPENAI_API_KEY`, `JWT_SECRET`, `CORS_ORIGIN`, `PORT`.

---

## 2. Folder Structures

### Backend (`/server`)

```
server/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts                 # seed support services + admin user
├── src/
│   ├── index.ts                # bootstrap: helmet, cors, rate limit, routes
│   ├── config/env.ts           # zod-validated process.env
│   ├── routes/                 # auth, concerns, services, feedback, admin
│   ├── controllers/            # thin HTTP handlers
│   ├── services/
│   │   ├── concern.service.ts  # orchestrates the 10-step workflow
│   │   ├── service.service.ts  # support-service queries
│   │   ├── auth.service.ts
│   │   └── ai/
│   │       ├── classifier.ts   # call 1: category + urgency
│   │       ├── referral.ts     # call 2: grounded recommendation
│   │       ├── prompts.ts
│   │       └── schemas.ts      # zod schemas for AI outputs
│   ├── safety/
│   │   ├── emergencyKeywords.ts# deterministic keyword/regex list
│   │   └── emergencyCheck.ts
│   ├── middleware/             # auth, requireAdmin, errorHandler, validate(zod)
│   ├── schemas/                # zod request/response schemas
│   ├── lib/prisma.ts
│   └── types/
├── .env.example
├── package.json
└── tsconfig.json
```

### Frontend (`/client`)

```
client/
├── src/
│   ├── main.tsx / App.tsx      # providers: Router, QueryClient, Auth
│   ├── api/                    # axios/fetch client + typed endpoint wrappers
│   ├── pages/
│   │   ├── Landing.tsx
│   │   ├── FindSupport.tsx     # concern form
│   │   ├── Recommendation.tsx  # result view
│   │   ├── ServicesDirectory.tsx
│   │   ├── HistoryDashboard.tsx
│   │   ├── PrivacyEmergency.tsx
│   │   ├── auth/ (Login, Register)
│   │   └── admin/ (AdminDashboard, ServiceManagement)
│   ├── components/
│   │   ├── ui/                 # Button, Card, Badge, Spinner…
│   │   ├── EmergencyBanner.tsx # always-visible crisis contacts on relevant pages
│   │   ├── ServiceCard.tsx
│   │   ├── UrgencyBadge.tsx
│   │   └── FeedbackWidget.tsx
│   ├── hooks/                  # useAuth, useConcerns, useServices (React Query)
│   ├── schemas/                # zod form schemas
│   ├── lib/                    # constants (categories), utils
│   └── router.tsx              # incl. ProtectedRoute / AdminRoute
├── .env.example                # VITE_API_URL
├── package.json
└── vite.config.ts
```

---

## 3. Database Entities & Relationships

```
User 1──* ConcernRequest 1──1 Recommendation 1──* RecommendationService *──1 SupportService
              │
              └──1 Feedback (optional)
```

**User** — id, email (unique), passwordHash, name, role (`STUDENT` | `ADMIN`), createdAt.

**SupportService** — id, name, category (enum below), description, contactEmail, phone, location, url, hours, isActive, createdAt, updatedAt. *Managed by admins; the retrieval source for the AI.*

**ConcernRequest** — id, userId FK, concernText, categories (enum[], from classifier), urgency (`LOW` | `MEDIUM` | `HIGH` | `CRITICAL`), emergencyFlagged (bool, from keyword check), status (`COMPLETED` | `NEEDS_REVIEW` | `REVIEWED`), createdAt.

**Recommendation** — id, requestId FK (unique), summary (student-facing guidance text), nextSteps (string[]), aiModel, createdAt.

**RecommendationService** (join) — id, recommendationId FK, serviceId FK, reason (why this service fits), rank.

**Feedback** — id, requestId FK (unique), rating (1–5), wasHelpful (bool), comment (optional), createdAt.

**Category enum**: `ACADEMIC`, `FINANCIAL`, `MENTAL_WELLNESS`, `DISABILITY`, `ACCOMMODATION`, `FOOD_INSECURITY`, `CAREER_WIL`, `REGISTRATION`, `TECH_LMS`, `SAFETY_HARASSMENT`, `OTHER`.

Emergency keywords live in code (`safety/emergencyKeywords.ts`), not the DB — deterministic, versioned, reviewable. DB-managed keywords are a possible extension.

---

## 4. API Endpoints

All under `/api`, JSON, Zod-validated. 🔒 = JWT required, 👑 = admin only.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Health check (Render) |
| POST | `/auth/register` | Create student account |
| POST | `/auth/login` | Login → JWT |
| GET | `/auth/me` 🔒 | Current user |
| POST | `/concerns` 🔒 | **Core workflow**: submit concern → recommendation (strict rate limit, e.g. 5/15min) |
| GET | `/concerns` 🔒 | Own history (paginated) |
| GET | `/concerns/:id` 🔒 | Own request + recommendation |
| POST | `/concerns/:id/feedback` 🔒 | Submit feedback (once per request) |
| GET | `/services` | Public directory (filter: `?category=`, `?search=`) |
| GET | `/services/:id` | Service detail |
| GET | `/admin/stats` 👑 | Counts by category/urgency, feedback averages |
| GET | `/admin/concerns` 👑 | All requests; filter `?status=NEEDS_REVIEW`, `?urgency=` |
| PATCH | `/admin/concerns/:id` 👑 | Mark reviewed |
| POST | `/admin/services` 👑 | Create service |
| PUT | `/admin/services/:id` 👑 | Update service |
| DELETE | `/admin/services/:id` 👑 | Soft-delete (`isActive = false`) |

Global middleware: Helmet, CORS (allowlist to Vercel origin), express-rate-limit (general ~100/15min per IP; `/concerns` POST tighter), central error handler (no stack traces in prod).

---

## 5. AI Workflow Design

`POST /api/concerns` pipeline (all in `concern.service.ts`):

```
1. Zod validation        → concernText 10–2000 chars, strip control chars
2. Emergency check       → deterministic regex/keyword scan (self-harm, suicide,
   (BEFORE any AI call)    assault, "in danger" …). If hit: emergencyFlagged=true,
                           urgency=CRITICAL, status=NEEDS_REVIEW; response carries
                           emergency contacts FIRST. AI still runs for routing,
                           but cannot lower the flag.
3. AI Call 1 — Classify  → gpt-4o-mini, temperature 0, JSON schema output:
                           { categories: Category[] (1–3), urgency, reasoning }
                           Zod-parse; 1 retry; on failure → category OTHER,
                           urgency HIGH, status NEEDS_REVIEW (fail safe, not open).
4. Retrieval             → Prisma: active SupportServices WHERE category IN
                           classified categories (fallback: OTHER/general services).
5. AI Call 2 — Referral  → prompt contains ONLY retrieved services (id, name,
                           description, contact). JSON schema output:
                           { summary, recommendedServices:[{serviceId, reason}],
                             nextSteps[] }. System prompt forbids diagnosis,
                           treatment advice, and services outside the list.
6. Validate AI output    → Zod-parse; every serviceId must be in the retrieved
                           set (drop unknown IDs; if none survive → deterministic
                           fallback template listing retrieved services).
7. Persist               → ConcernRequest + Recommendation + join rows (transaction).
8. Respond               → recommendation + emergency block if flagged.
```

Why two calls: classification stays cheap/deterministic-ish and drives DB retrieval; generation is grounded in retrieved rows only. This is simple RAG with SQL as the retriever — no vector DB needed since categories are a closed set.

---

## 6. Safety Rules

1. **Deterministic before probabilistic**: the emergency keyword check runs before, and independently of, the AI. AI output can raise urgency but never clear an emergency flag.
2. **Fail safe**: any AI failure (timeout, invalid JSON, bad service IDs) degrades to `OTHER`/`HIGH`/`NEEDS_REVIEW` plus a generic directory listing — never a blocked or fabricated response.
3. **Grounding**: recommendations may reference only DB-retrieved service IDs; enforced in code, not just in the prompt.
4. **No diagnosis language**: system prompts forbid diagnostic, therapeutic, or medication content; output is routing guidance only.
5. **Human in the loop**: `HIGH`/`CRITICAL`/keyword-flagged requests appear in the admin dashboard as `NEEDS_REVIEW` until an admin marks them reviewed.
6. **Always-visible escape hatch**: emergency contacts (campus security, SADAG 0800 567 567, Suicide Crisis Line, 10111/112) shown on the Find Support form, any flagged result, and the Privacy & Emergency page.
7. **Disclaimers**: persistent notice that this is a routing tool, not counselling or emergency response.
8. **Abuse controls**: rate limiting (tight on the AI endpoint), input length caps, prompt-injection resistance (concern text is data inside a delimited block; schema-constrained outputs).
9. **Privacy**: store the minimum (concern text, classification, recommendation); no sharing beyond admin review; students see only their own history; passwords bcrypt-hashed; POPIA-aligned privacy page explaining what is stored and why.

---

## 7. Phased Implementation Plan

**Phase 0 — Scaffolding (½ day)**: monorepo (`client/`, `server/`), TS configs, Express skeleton with helmet/cors/rate-limit/health, Vite app with Tailwind + Router shell, Prisma init, `.env.example`s.

**Phase 1 — Data layer & directory (1 day)**: Prisma schema + migrations, seed ~20–30 services across all 11 categories, `GET /services`, Services Directory page + Landing page.

**Phase 2 — Core AI workflow (2 days)**: emergency keyword module (+ unit tests), classifier, retrieval, referral generator, output validation + fallbacks, `POST /concerns` (initially without auth), Find Support form + Recommendation result page with emergency banner.

**Phase 3 — Auth & history (1 day)**: register/login/JWT middleware, tie concerns to users, History Dashboard, protected routes, feedback endpoint + widget.

**Phase 4 — Admin (1 day)**: role middleware, stats + review queue endpoints, Admin Dashboard, Service Management CRUD.

**Phase 5 — Safety polish & deploy (1 day)**: Privacy & Emergency page, disclaimers everywhere, prompt-injection tests, Render (API + Postgres, run migrations/seed) and Vercel deploys, CORS/env wiring, end-to-end smoke test.

Total: roughly 6–7 focused days.

---

## 8. Assumptions & Risks

**Assumptions**
- Single university; service data seeded/maintained by admins (no live integration with university systems).
- Email/password auth is acceptable (no SSO at this stage); any email may register.
- English-language concerns for MVP.
- One concern → one recommendation (no conversational follow-up).
- gpt-4o-mini (or similar) is sufficient; costs are low at student-project volume.
- Admin review of flagged cases is a dashboard queue, not real-time alerting.

**Risks & mitigations**
- **Missed emergencies** (keyword list can't catch everything) → keyword check is a floor, not the whole net: AI urgency also flags; disclaimers + always-visible emergency contacts; fail-safe defaults. Acknowledge residual risk in the report.
- **Misclassification** → student sees full directory link on every result; feedback loop surfaces bad routing; `OTHER` fallback.
- **AI output drift/invalid JSON** → schema-constrained outputs, Zod validation, retry, deterministic fallback.
- **Prompt injection** → user text treated as data, closed output schema, grounded service list, no tool access from the model.
- **Render free-tier cold starts** → health-check ping; note latency in demo.
- **Sensitive data exposure** → minimal storage, access control, HTTPS everywhere, no logging of concern text in plaintext logs.
- **Scope creep** → categories, pages, and stack are fixed; extensions (SSO, multilingual, chat follow-ups, vector search) deferred and listed as future work.
