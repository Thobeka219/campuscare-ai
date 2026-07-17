# CampusCare AI

Student Wellness and Support Agent — a university project that routes student concerns to the correct support service. React + Vite frontend (`client/`), Express + Prisma + PostgreSQL backend with a deterministic safety layer and OpenAI-assisted classification/referrals (`server/`). See `ARCHITECTURE.md` for the full design.

CampusCare AI is a routing tool. It is not a medical, counselling, legal or emergency service.

## Development setup (both apps)

Requirements: Node 20+, PostgreSQL 14+.

**1. Backend** (terminal 1):

```bash
cd server
npm install
createdb campuscare                      # or create the DB your own way
cp .env.example .env                     # then edit DATABASE_URL;
                                         # OPENAI_API_KEY optional — leave
                                         # empty to run without AI
npx prisma migrate dev                   # creates tables + Prisma client
npm run db:seed                          # 18 fictional demo services
npm run dev                              # API on http://localhost:4000
```

**2. Frontend** (terminal 2):

```bash
cd client
npm install
cp .env.example .env                     # VITE_API_BASE_URL=http://localhost:4000
npm run dev                              # app on http://localhost:5173
```

The backend's default `CORS_ORIGIN` already allows `http://localhost:5173`.

## Verifying the complete flow

1. Open http://localhost:5173/find-support.
2. Submit a concern (e.g. "My funding allowance has not been paid for two months and I am skipping meals"), tick consent.
3. You are redirected to the recommendation page: classified categories, urgency, recommended services with reasons, next steps — and, when AI is enabled, documents to bring plus appointment guidance.
4. Submit feedback on that page.
5. "My Requests" shows the saved request (per browser, keyed by your submitted student number).
6. `/admin` shows the dashboard; high-urgency or safety-flagged requests appear in the review queue and can be marked reviewed; `/admin/services` manages the directory used for recommendations.
7. Backend checks: `npm test` and `npm run typecheck` in `server/`; requests are visible in `npx prisma studio`.

## Secrets

The OpenAI key lives ONLY in `server/.env` (gitignored) and is used server-side. The frontend receives `VITE_API_BASE_URL` only — never put keys in `client/.env`, everything there is public.
