# AI-Powered Interview & Career Mentor Platform — Backend (Phase 1)

Phase 1 scope: project foundation, auth, DB schema, and a basic problems/topics API.
No AI calls or code judging yet — that's Phase 2+.

## Stack
Node.js + Express + TypeScript, PostgreSQL via Prisma, JWT auth, zod validation.

## Prerequisites
- Node.js 18+
- Docker (for local Postgres) — or point `DATABASE_URL` at any Postgres instance you already have

## Setup

```bash
# 1. Start Postgres (from the repo root)
docker compose up -d

# 2. Install dependencies (from backend/)
cd backend
npm install

# 3. Configure environment
cp .env.example .env
# then edit .env — at minimum set a real JWT_SECRET:
#   openssl rand -base64 32

# 4. Generate the Prisma client + run the initial migration
npx prisma generate
npx prisma migrate dev --name init
# this also runs prisma/seed.ts automatically, which creates:
#   - 8 starter topics (arrays, trees, DP, etc.)
#   - an admin user: admin@example.com / ChangeMe123!  (change immediately)

# 5. Run the dev server
npm run dev
```

Server runs on `http://localhost:4000` by default. Check `GET /health` — it should
report `{ "status": "ok", "db": "connected" }` once Postgres is reachable.

## API surface (Phase 1)

| Method | Route | Auth | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | — | email, password (8-72 chars), name |
| POST | `/api/auth/login` | — | returns `{ token, user }` |
| GET | `/api/problems` | optional | `?page&limit&difficulty&topic`; admins also see drafts |
| GET | `/api/problems/:id` | optional | hidden test cases only visible to admins |
| POST | `/api/problems` | ADMIN | creates problem + topics + test cases in one call |
| GET | `/api/topics` | — | list all topics |
| POST | `/api/topics` | ADMIN | create a topic |

Auth header format: `Authorization: Bearer <token>`.

### Quick manual test

```bash
# Register
curl -X POST localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"me@example.com","password":"password123","name":"Me"}'

# Login as the seeded admin
curl -X POST localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"ChangeMe123!"}'

# Create a problem (replace TOKEN with the admin token from above)
curl -X POST localhost:4000/api/problems \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "title": "Two Sum",
    "slug": "two-sum",
    "description": "Given an array of integers, return indices of two numbers that add up to a target.",
    "difficulty": "EASY",
    "isPublished": true,
    "topicSlugs": ["arrays"],
    "testCases": [
      { "input": "[2,7,11,15]\n9", "expectedOutput": "[0,1]", "isSample": true }
    ]
  }'
```

## Project structure

```
backend/
  prisma/
    schema.prisma      # DB schema
    seed.ts             # dev seed data
  src/
    config/             # env validation, Prisma client singleton
    middleware/          # auth, validation, error handling
    routes/               # route definitions (thin)
    controllers/           # request/response glue + zod schemas
    services/               # business logic, all DB access
    utils/                   # jwt, password hashing, ApiError, asyncHandler
    app.ts                     # Express app assembly
    server.ts                   # entrypoint + graceful shutdown
```

Layering: routes → controllers (validate, call service, shape response) → services
(business logic + Prisma calls). Keeping Prisma calls out of controllers makes the
service layer reusable later (e.g. the AI evaluation pipeline in Phase 2 will call
`problems.service.ts` directly, not go through HTTP).

## Edge cases already handled

- **Auth**: duplicate email → 409; wrong password/unknown email → same generic 401
  (no user enumeration); passwords capped at 72 chars (bcrypt's own limit);
  expired/malformed JWTs → 401, not a crash.
- **Validation**: every route validates body/query/params with zod before touching
  the DB; invalid pagination params (negative page, oversized limit) are rejected,
  not silently clamped.
- **Problems**: draft (`isPublished: false`) problems 404 for non-admins instead of
  403, so their existence isn't leaked; hidden test cases are never serialized to
  non-admins; unknown topic slugs on creation fail with one clear error instead of
  a partial write.
- **Infra**: startup fails fast (not on first request) if env vars are missing or
  malformed; request bodies capped at 1MB; unique-constraint and record-not-found
  Prisma errors are caught centrally and turned into 409/404 instead of a raw 500;
  unhandled promise rejections and SIGTERM/SIGINT are handled for clean shutdowns.

## What's deliberately NOT in Phase 1
Code execution/judging (Judge0), AI question generation/evaluation, resume parsing,
and analytics dashboards. The schema already has hooks for these (`UserTopicProgress`
is defined but unused) so those phases won't require destructive migrations.
