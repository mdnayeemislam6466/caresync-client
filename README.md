# CareSync Client

Next.js (App Router, TypeScript, Tailwind CSS v4) front end for **CareSync - Next-Gen Telehealth & Specialist Care Booking Platform**.

- Live site: _add after deployment_ (planned: https://caresync-health.vercel.app)
- Client repository: https://github.com/mdnayeemislam6466/caresync-client
- Server repository: _add your caresync-server URL_ (see `caresync-server/README.md` for the API)

## Features
- Responsive, role-aware navbar and footer, dark/light theme (persisted)
- Home with live specialists, departments, statistics and testimonials from the database
- Find Specialists: server-side search, department/location/fee filters, sorting, pagination
- Doctor details with reviews, slot picker, booking and redirect to SSLCommerz payment
- Patient dashboard: appointments, cancellation, payment history, PDF receipts, prescriptions, reviews
- Doctor dashboard: aggregation-based analytics, slot CRUD, patient queue, prescriptions and notes, profile for verification
- Admin dashboard: doctor verification (approve/reject with reason/revoke/suspend), users, appointments, read-only transaction audit
- AI Health Assistant with emergency banner and database doctor suggestions
- Profile with ImgBB upload (proxied through the backend), saved specialists
- Sonner toasts and accessible confirm dialogs instead of `alert()` / `confirm()`

## Stack
Next.js 15, React 19, TypeScript, Tailwind v4, Lucide, Motion, React Hook Form + Zod, Sonner, Fontsource fonts.
UI primitives are small shadcn-style components written in `src/components/ui` (the shadcn CLI was not run).

## Setup
```bash
cp .env.example .env.local
npm install
npm run dev        # http://localhost:3000  (server must run on NEXT_PUBLIC_API_URL)
npm run lint && npx tsc --noEmit && npm run build
```

### Environment
| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | CareSync server base URL. Next.js rewrites `/api/*` to it so the httpOnly auth cookie stays first-party. |
| `NEXT_PUBLIC_APP_URL` | Public URL of this client |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Optional, enables Google sign-in (same id as the server's `GOOGLE_CLIENT_ID`) |

Server `CLIENT_URL` must be this site's origin; server `API_URL` must be publicly reachable for payment callbacks.

## Deployment (Vercel)
Import the repo, set the variables above (production `NEXT_PUBLIC_API_URL` = Render URL), deploy.
Direct reloads of dashboards work: `middleware.ts` redirects unauthenticated requests to `/login` and each dashboard re-checks the role.

## Test accounts
Run `npm run seed` (and optionally `npm run seed -- --demo`) in the server repo.
Admin: `admin@caresync.com` / `Admin@1234` is created only when `ADMIN_EMAIL`/`ADMIN_PASSWORD` are unset outside production. Demo doctors/patient use `Demo@1234` and are fictional.

## Screenshots
_Add screenshots after deployment._

## Status
See `PROJECT_PROGRESS.md` for what is verified and what still needs real credentials or a database.
