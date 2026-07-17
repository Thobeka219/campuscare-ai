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
| `CORS_ORIGIN` | no | `http://localhost:5173` | Comma-separated allowed frontend origins |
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
| GET | `/admin/requests` | Review queue (`?status=`, `?urgency=`) |
| PATCH | `/admin/requests/:id/review` | Mark reviewed |

## Testing

Automated (run in `server/`): `npm run typecheck && npm test` — 41 tests: safety layer (normal/ambiguous/urgent/obfuscated), AI pipeline against a mocked OpenAI client (invalid output, invented service IDs, transport failures, emergency priority), and the routing scenarios below. Frontend: `npm run typecheck` in `client/`.

### Manual testing checklist

Submit each concern at `/find-support` and verify the routing:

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
- [ ] Admin: dashboard counts match Prisma Studio; mark-reviewed moves item out of queue
- [ ] Mobile (≤390 px): all pages stack, no horizontal scroll, menus and buttons usable
- [ ] Keyboard: tab through form/dialogs — visible focus rings, Escape closes dialog

## Known limitations

- **No authentication** — admin routes are open; history is per-browser (localStorage user id), not account-based. First candidate for future work.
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
- [ ] Env vars: `DATABASE_URL`, `NODE_ENV=production`, `CORS_ORIGIN=https://<your-app>.vercel.app`, `OPENAI_API_KEY`, `EMERGENCY_CONTACTS` (real numbers!)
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
