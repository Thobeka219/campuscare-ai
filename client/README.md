# CampusCare AI — Frontend

React + Vite frontend for the CampusCare AI Student Wellness and Support Agent. Students register, sign in, describe a concern and receive a routed recommendation grounded in the university's registered support services. Urgent safety cases lead with emergency guidance. This is a routing tool — not a medical, counselling or emergency service.

## Tech stack

React 18 · TypeScript · Vite · Tailwind CSS · React Router · TanStack React Query · React Hook Form · Zod · Lucide React · Framer Motion

## Getting started

Requires the backend running (see `../server/README.md` and the root README).

```bash
cd client
npm install
cp .env.example .env    # VITE_API_BASE_URL=http://localhost:4000
npm run dev             # http://localhost:5173
```

Other commands: `npm run build` (typecheck + production build), `npm run preview`, `npm run typecheck`.

`client/.env` holds public configuration only — never secrets. The OpenAI key and JWT secret live exclusively in `server/.env`.

## Pages

| Route | Page | Access |
|---|---|---|
| `/` | Landing | public |
| `/services` | Support services directory | public |
| `/privacy-emergency` | Privacy & emergency information | public |
| `/login`, `/register` | Sign in / student registration | public |
| `/find-support` | Concern submission form | students only (admins redirected to `/admin`) |
| `/recommendation/:id` | Recommendation + feedback | owner (feedback) or admin (read) |
| `/history` | My requests | students only |
| `/admin`, `/admin/services` | Dashboard, review queue, service management | admins |

## Architecture

```
src/
├── components/   # UI (Navbar, cards, badges, dialogs, skeletons,
│                 #     ProtectedRoute/AdminRoute, EmergencyBanner)
├── hooks/        # useAuth (session context) + React Query hooks
├── lib/          # Constants (categories, urgency, contacts) + utils
├── pages/        # One component per route
├── schemas/      # Zod form schemas
├── services/     # THE ONLY data-access layer:
│   ├── http.ts             # fetch client: envelope handling, timeouts,
│   │                       #  credentialed cookies, 401 session handling
│   ├── mappers.ts          # backend DTO → frontend domain types
│   ├── authService.ts      # register/login/logout/me
│   ├── concernService.ts   # submit, read, history, feedback
│   ├── supportServiceService.ts
│   └── adminService.ts
├── types/        # Shared TypeScript types
└── router.tsx    # Routes incl. protected/admin groups
```

Authentication uses a short-lived JWT in an HTTP-only cookie set by the API — tokens are never stored in localStorage/sessionStorage and never touched by JavaScript. `useAuth` exposes the session (`GET /auth/me`); any 401 from a protected endpoint drops the session and routes back to login.

## Safety behaviour in the UI

Safety-flagged results show an emergency banner first, an "Immediate Safety Support" badge, and a supportive summary instead of echoing the student's exact words (original text available behind a disclosure). Emergency contacts appear on the form, flagged results, the footer and the Privacy & Emergency page. Recommendations only ever contain services returned by the backend, which itself only recommends database-registered services.
