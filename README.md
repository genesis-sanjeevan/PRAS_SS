# Synergy Squad — Placement Readiness Assessment System

A unified **Next.js** application (frontend + API) deployable on **Vercel**. It replaces the previous split between `synergy_squad_app.html` (client-only demo) and `backend/` (Express API).

## What's included

- **Student registration** — full PRD fields with validation
- **10-category interview** — 50 questions, scoring guides, trainer observations
- **Overall interviewer ratings** — grooming, eye contact, body language, etc.
- **Scoring engine** — weighted employability score, readiness indices, classification bands
- **Career mapping** — degree/specialization-aware role recommendations
- **One-page report** — printable PDF via browser print
- **Role switcher** — Trainer / Placement Officer / Admin / Student views
- **Admin panel** — per-specialization category weight configuration
- **API routes** — auth, assessments, dashboard, weights (ready for PostgreSQL)

## Project structure

```
app/
  page.tsx                  Dashboard
  register/page.tsx         Student registration
  assessment/page.tsx       Interview wizard (10 categories)
  overall-ratings/page.tsx  Holistic interviewer ratings
  review/page.tsx           Review & submit
  report/[id]/page.tsx      One-page report
  admin/page.tsx            Weight configuration
  api/
    auth/login, auth/me      JWT authentication
    assessments              Save/list assessments
    dashboard/summary        Analytics summary
    weights                  Admin weight profiles
    health                   Health check
lib/
  data.ts                   Categories, careers, weights (source of truth)
  scoring.ts                Scoring engine (mirrors original HTML logic)
  db.ts                     PostgreSQL pool (when DATABASE_URL is set)
  auth.ts                   JWT helpers
  store.ts                  In-memory API store (demo mode)
context/AppContext.tsx      App state + localStorage persistence
components/Topbar.tsx       Navigation shell
backend/                    Legacy Express scaffold (reference only)
database/schema.sql         PostgreSQL DDL (in backend/database/)
```

## Quick start (local)

```bash
npm install
cp .env.example .env.local   # optional — works without DB in demo mode
npm run dev                  # http://localhost:3000
```

Open the app, switch roles from the top bar, and run a full assessment end-to-end. Data persists in **localStorage** for the session.

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Add environment variables:
   - `JWT_SECRET` — a long random string (required)
   - `DATABASE_URL` — optional; connect [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres) or [Neon](https://neon.tech)
4. Deploy. Vercel auto-detects Next.js — no extra config needed.

### With PostgreSQL (production)

```bash
# Apply schema (from Vercel Postgres console or psql)
psql "$DATABASE_URL" -f backend/database/schema.sql

# Seed categories, questions, weight_profiles, career_mappings
# from lib/data.ts (fastest path: write a one-off seed script)
```

When `DATABASE_URL` is set, `/api/auth/login` uses real user credentials from the `users` table. Without it, the API runs in **demo mode** (any login accepted, in-memory store).

## API endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/auth/login` | Login → JWT |
| GET | `/api/auth/me` | Current user |
| GET/POST | `/api/assessments` | List / save assessments |
| GET | `/api/dashboard/summary` | Band counts, averages, at-risk |
| GET/PUT | `/api/weights` | Weight profiles |

## Legacy files

- `synergy_squad_app.html` — original standalone reference (kept for comparison)
- `backend/` — original Express scaffold; logic now lives in `app/api/` and `lib/`

## Scripts

```bash
npm run dev      # Development server
npm run build    # Production build
npm run start    # Start production server
```
