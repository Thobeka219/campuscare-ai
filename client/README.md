# CampusCare AI — Frontend

Student Wellness and Support Agent. Students describe a concern, the system classifies it and routes them to the correct university support service with clear next steps. Urgent cases are flagged for human review. This is a routing tool — not a medical, counselling or emergency service.

## Tech stack

React 18 · TypeScript · Vite · Tailwind CSS · React Router · TanStack React Query · React Hook Form · Zod · Lucide React · Framer Motion

## Getting started

```bash
cd client
npm install
npm run dev        # start dev server at http://localhost:5173
```

Other commands:

```bash
npm run build      # typecheck + production build (output in dist/)
npm run preview    # serve the production build locally
npm run typecheck  # TypeScript check only
```

No environment variables are needed yet — the app currently runs entirely against a typed mock API.

## Pages

| Route | Page |
|---|---|
| `/` | Landing page |
| `/find-support` | Find Support form |
| `/recommendation/:requestId` | Recommendation result + feedback |
| `/services` | Support services directory (filter + search) |
| `/history` | Student request history |
| `/admin` | Admin dashboard (stats + review queue) |
| `/admin/services` | Admin service management (CRUD) |
| `/privacy-emergency` | Privacy and emergency information |

## Project structure

```
src/
├── components/   # Reusable UI (Navbar, Footer, cards, badges, dialogs, states)
├── hooks/        # React Query hooks — pages never call services directly
├── lib/          # Constants (categories, urgency, emergency contacts) + utils
├── pages/        # One component per route (admin pages under pages/admin)
├── schemas/      # Zod schemas for all forms
├── services/     # Typed mock API — the ONLY place data access happens
├── types/        # Shared TypeScript types
├── router.tsx    # Route definitions
└── main.tsx      # Entry point (QueryClient + Router providers)
```

## Mock API and backend integration

All data access lives in `src/services`:

- `api.ts` — shared helpers (latency simulation, deep-clone, errors)
- `store.ts` — in-memory data store (resets on page refresh)
- `mockData.ts` — realistic seed services, requests and recommendations
- `classifier.ts` — mock of the backend AI pipeline: deterministic emergency keyword check → category/urgency classification → recommendation grounded only in retrieved services
- `concernService.ts`, `supportServiceService.ts`, `adminService.ts` — the typed API surface used by hooks

Pages never import mock data directly; they use hooks from `src/hooks`, which call the service functions. To integrate the real Express backend later, replace the bodies of the service functions with `fetch` calls — signatures, types and every component stay unchanged.

## Safety behaviour built into the UI

- A deterministic emergency keyword check runs on every submission; flagged requests show emergency contacts first and are marked for human review.
- The emergency banner (campus protection, SADAG, crisis lines) appears on the Find Support form, flagged results and the Privacy & Emergency page.
- Recommendations only ever reference services from the directory.
- Disclaimers on every page make clear the tool does not diagnose or replace counselling.

## Notes

- Admin pages are currently open (no authentication) — auth arrives with the backend phase.
- Mock data resets on refresh because it is held in memory; the real backend will persist to PostgreSQL.
