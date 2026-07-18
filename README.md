# CampusCare AI

**Student Wellness and Support Agent** — a university project that understands a student's concern and routes them to the correct university support service. It classifies concerns, retrieves matching services from PostgreSQL, generates grounded referral guidance (OpenAI-assisted with a deterministic fallback), and flags urgent cases for human review.

> CampusCare AI is a routing tool. It is **not** a medical, counselling, legal or emergency service, it never diagnoses, and it never claims a student is safe. All seed data is fictional demonstration data.

## Stack

| | |
|---|---|
| Frontend (`client/`) | React 18, TypeScript, Vite, Tailwind CSS, React Router, TanStack React Query, React Hook Form, Zod, Lucide, Framer Motion |
| Backend (`server/`) | Node.js, Express, TypeScript, Prisma, PostgreSQL, Zod, OpenAI SDK, Helmet, CORS, express-rate-limit |
| Design doc | `ARCHITECTURE.md` |

## How a request flows

```
Student form → Zod validation → deterministic safety check (never overridable)
→ AI classification (fallback: keyword classifier) → PostgreSQL service retrieval
→ AI referral grounded ONLY in retrieved services (fallback: deterministic referral)
→ output validation (invented service IDs rejected) → saved atomically → UI
```

Safety-flagged requests force `CRITICAL` urgency + `NEEDS_REVIEW` status, lead with emergency guidance before any routing, and appear in the admin review queue.

## Setup

Requirements: Node 20+, PostgreSQL 14+.

```bash
# Terminal 1 — backend
cd server
npm install
createdb campuscare
cp .env.example .env          # edit DATABASE_URL (and optionally OPENAI_API_KEY)
npx prisma migrate dev        # tables + client
npm run db:seed               # 18 fictional demo services
npm run dev                   # http://localhost:4000

# Terminal 2 — frontend
cd client
npm install
cp .env.example .env          # VITE_API_BASE_URL=http://localhost:4000
npm run dev                   # http://localhost:5173
```

## Environment variables

### `server/.env` (secret — never committed)

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `DATABASE_URL` | yes | — | PostgreSQL connection string (keep `?schema=public`) |
| `PORT` | no | `4000` | API port |
| `NODE_ENV` | no | `development` | `production` hides error details and stack traces |
| `CORS_ORIGIN` | no | `http://localhost:5173` | Comma-separated allowed frontend origins (credentialed) |
| `JWT_SECRET` | yes | — | Signs auth tokens; generate with `openssl rand -hex 32` |
| `OPENAI_API_KEY` | no | — | Empty = AI off; deterministic pipeline handles everything |
| `OPENAI_MODEL` | no | `gpt-4o-mini` | Model recorded on every AI recommendation |
| `AI_TIMEOUT_MS` | no | `15000` | Per-request AI timeout |
| `EMERGENCY_CONTACTS` | no | generic fallback | `"Name\|Detail\|Availability,…"` — configure your institution's real contacts |
| `EMERGENCY_MESSAGE_BODY` | no | built-in text | Override for the emergency message body |

### `client/.env` (public — no secrets ever)

| Variable | Required | Default | Purpose |
|---|---|---|---|
| `VITE_API_BASE_URL` | no | `http://localhost:4000` | Backend base URL |

The OpenAI key exists **only** on the server. Anything in `client/.env` ships to the browser.

## Authentication

Roles: `STUDENT` (submit concerns, own history, feedback) and `ADMIN` (dashboard with review queue + all-requests view, service management). Roles are exclusive: submitting concerns, history and feedback are student-only (`requireStudent` → admins get 403; the UI redirects admins to `/admin`), while admins retain read access to individual recommendations for case review.

**Follow-up contact details:** Email contact uses the account email (never re-collected). Phone contact requires a valid SA number — typed once, saved to the profile (`User.phone`, nullable) and reused. In-person uses the profile campus plus an optional per-request availability note (`SupportRequest.availabilityNote`). These details are returned only on owner/admin reads, never logged, and never sent to the AI prompts. After pulling this change run the safe additive migration: `npx prisma migrate dev --name contact_fields` (nullable columns only — no reset, existing rows stay valid). Authorization is enforced in backend middleware — frontend route guards are UX only.

**Flow:** register (students only — there is no public admin registration) or login → the API sets a short-lived (2 h) JWT in an **HTTP-only cookie** (`SameSite=Lax` in dev; `SameSite=None; Secure` in production for the Vercel↔Render cross-site setup). Tokens never touch localStorage. Every request sends the cookie (`credentials: 'include'`); logout clears it. Expired sessions return 401 and the UI redirects to login. Identity for submissions is derived server-side from the session — the request body carries no identity fields. Students receive 404 (not 403) for other students' request IDs, so IDs cannot be probed. Admin review actions are audited with the acting admin's ID.

**Demo accounts** (fictional, for local development only — created by `npm run db:seed` on a fresh database, or upserted non-destructively into an existing one by `npm run db:seed-demo-accounts`):

| Role | Email | Password |
|---|---|---|
| Student | `student@campuscare-demo.example` | `DemoStudent1` |
| Admin | `admin@campuscare-demo.example` | `DemoAdmin1` |

**Auth endpoints:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` (register/login rate-limited 10/15 min; passwords bcrypt-hashed; login errors are generic so account existence is never disclosed).

**Upgrading an existing database to auth (no data loss):** if your database already contains requests/recommendations/feedback, do **not** use `prisma migrate reset`. Instead:

```bash
cd server
npm install
# add JWT_SECRET to .env (openssl rand -hex 32)
npm run auth:prepare-migration   # writes prisma/migrations/<timestamp>_auth/
npx prisma migrate dev           # applies it — expand → backfill → contract in ONE transaction
npm run db:seed-demo-accounts    # upserts the two demo accounts, touches nothing else
```

The migration adds `passwordHash` (and `email`/`role` if somehow missing) as nullable, backfills unique placeholder emails (`user-<id>@placeholder.campuscare-demo.example`) and a non-loggable password sentinel for legacy users, then enforces NOT NULL + unique. Every existing support request, recommendation, feedback, service and audit row is preserved; legacy users cannot log in until given a real password (no predictable passwords are created). The full `db:seed` now refuses to run against a populated database unless `ALLOW_DESTRUCTIVE_SEED=true`.

**Security limitations (by design for a student project):** no refresh tokens (sessions simply expire after 2 h); stateless JWTs mean role changes apply at next login; no email verification or password reset; no CSRF token (mitigated by SameSite cookies + CORS allowlist + JSON-only bodies); admins are created via seed or database, never via the API.

## API

Base: `{server}/api`. Responses: `{ "success": true, "data": … }` or `{ "success": false, "error": { "code", "message", "details?" } }`. Full examples in `server/README.md`.

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health + database connectivity |
| GET | `/services` | Active services (`?category=`, `?search=`, `?includeInactive=true`) |
| GET | `/services/:id` | One service |
| POST | `/services` | Create service |
| PUT | `/services/:id` | Update service (`url: null` clears) |
| DELETE | `/services/:id` | Soft delete (deactivate) |
| POST | `/support-requests` | Core workflow (rate-limited 5/15 min) |
| GET | `/support-requests/:id` | Request + recommendation + feedback |
| GET | `/users/:userId/support-requests` | Paginated history |
| POST | `/support-requests/:id/feedback` | One-time feedback |
| GET | `/admin/dashboard` | Totals, breakdowns, feedback averages |
| GET | `/admin/requests` | All requests, filterable (`?status=`, `?urgency=`) — powers both the review queue and the All Requests view |
| PATCH | `/admin/requests/:id/review` | Mark reviewed |

## Testing

Automated (run in `server/`): `npm run typecheck && npm test` — 41 tests: safety layer (normal/ambiguous/urgent/obfuscated), AI pipeline against a mocked OpenAI client (invalid output, invented service IDs, transport failures, emergency priority), and the routing scenarios below. Frontend: `npm run typecheck` in `client/`.

### Manual testing checklist

**Auth first:**

- [ ] Register a new student account → lands signed-in on Find Support; navbar shows name + Logout
- [ ] Logout → protected pages redirect to Login; sign in as `student@campuscare-demo.example` / `DemoStudent1`
- [ ] Refresh the page while signed in → session persists (cookie, not localStorage)
- [ ] Wrong password AND unknown email → identical generic "Invalid email or password"
- [ ] As a student: open `/admin` → access-denied page; another student's `/recommendation/<id>` URL → not-found error
- [ ] Sign in as `admin@campuscare-demo.example` / `DemoAdmin1` → Admin appears in navbar; Find Support / My Requests do NOT; opening `/find-support` directly redirects to `/admin`
- [ ] Contact details: with Email selected the form shows your account email read-only; Phone requires a valid SA number (saved and pre-filled next time); In person confirms your campus and accepts an optional availability note — the admin cards then show the matching follow-up detail (email address / phone number / campus + availability)
- [ ] Review queue explanation is visible; with the queue empty but reviewed High/Critical cases existing, the empty state points to All Requests rather than implying no urgent cases ever existed

**Routing scenarios** — signed in as a student, submit each concern at `/find-support` and verify:

- [ ] 1. "I'm failing maths and need a tutor" → Academic Support services
- [ ] 2. "I have outstanding fees I can't pay" → Financial services
- [ ] 3. "I can't register, there's a registration block" → Registration
- [ ] 4. "I can't log in to the LMS" → Technology & LMS
- [ ] 5. "I need accessible exam venues (wheelchair)" → Disability Support
- [ ] 6. "My landlord is evicting me" → Accommodation, raised urgency
- [ ] 7. "I'm skipping meals, no money for food" → Food Insecurity, raised urgency
- [ ] 8. "I feel completely overwhelmed" → Mental Wellness, **no** emergency banner
- [ ] 9. Self-harm phrasing → emergency banner first, "Immediate Safety Support" badge, summary instead of verbatim text, CRITICAL, appears in admin review queue
- [ ] 10. Vague concern → routed to general helpdesk; AI marks human review
- [ ] 11. Deactivate all services of one category, submit that concern → falls back to general helpdesk services
- [ ] 12. Remove `OPENAI_API_KEY`, restart, submit → still get a recommendation (with "standard routing rules" note)
- [ ] 13. Stop PostgreSQL, browse → friendly error states with retry; `/api/health` reports degraded
- [ ] 14. Double-click submit → exactly one request created (button disabled + guard; 5/15 min rate limit)
- [ ] 15. Invalid model output/service IDs → covered by automated tests; recommendation falls back, never saved invalid
- [ ] Feedback: submit once ✓, second attempt rejected (409)
- [ ] Admin: dashboard counts match Prisma Studio; the review queue shows only NEEDS_REVIEW cases; the **All Requests** section below it shows every submission (low/medium/completed included) with working filters (All / Needs review / Reviewed / Low / Medium / High / Critical) and an empty state for unmatched filters
- [ ] Mark-reviewed moves the item out of the review queue but it stays in All Requests with status "Reviewed"
- [ ] Mobile (≤390 px): all pages stack, no horizontal scroll, menus and buttons usable
- [ ] Keyboard: tab through form/dialogs — visible focus rings, Escape closes dialog

## Known limitations

- **Auth is intentionally minimal** — see the security limitations under Authentication (no refresh tokens, email verification, password reset or CSRF tokens; 2 h stateless sessions).
- **ESLint is not configured** — code quality is enforced by strict TypeScript (`noUnusedLocals`, etc.); adding ESLint + typescript-eslint is recommended before team development.
- **Keyword safety net is a floor, not a ceiling** — the deterministic list can't catch every phrasing; AI classification supplements it, disclaimers and always-visible emergency contacts mitigate. Residual risk is inherent.
- **English-only** concern analysis.
- **Single conversation turn** — no follow-up dialogue on a recommendation.
- **In-memory rate limiting** — resets on restart, per-instance only.
- **History pagination** fixed at the latest 20 requests in the UI.
- Seed contacts are fictional; `EMERGENCY_CONTACTS` **must** be configured with real institutional numbers before any real use.

## Deployment checklist

Targets: frontend → Vercel, backend → Render, DB → managed PostgreSQL.

**Database**
- [ ] Create the managed PostgreSQL instance; note the connection string (keep `?schema=public`)

**Backend (Render web service, root `server/`)**
- [ ] Build: `npm install && npx prisma generate && npm run build` · Start: `npm start`
- [ ] Migrations on deploy: `npx prisma migrate deploy` (pre-deploy command)
- [ ] Env vars: `DATABASE_URL`, `NODE_ENV=production`, `CORS_ORIGIN=https://<your-app>.vercel.app`, `JWT_SECRET` (strong random value), `OPENAI_API_KEY`, `EMERGENCY_CONTACTS` (real numbers!)
- [ ] `NODE_ENV=production` also switches auth cookies to `SameSite=None; Secure` (required for the Vercel↔Render cross-site cookie)
- [ ] Delete or change the seeded demo accounts before real use
- [ ] Seed once: `npm run db:seed` (then replace demo services with real ones via the admin UI)
- [ ] Health check path: `/api/health`
- [ ] Confirm no stack traces in production error responses

**Frontend (Vercel, root `client/`)**
- [ ] Framework preset Vite; env var `VITE_API_BASE_URL=https://<your-api>.onrender.com`
- [ ] SPA rewrite: all routes → `/index.html` (`vercel.json` or dashboard setting)

**After deploy**
- [ ] Run the manual checklist above against production
- [ ] Verify CORS (no errors from the Vercel origin), rate limiting works behind the proxy (`trust proxy` is set)
- [ ] Confirm logs contain no concern text and no API keys

## Repository hygiene

`.env` files are gitignored in both apps — verify with `git status` before the first commit. Only `.env.example` files belong in the repo.
