# Mentor — AI-Powered Interview & Career Prep Platform

An AI-driven mock interview platform: candidates get topic-specific technical
interviews conducted and graded by Google's Gemini API in real time, with
multi-turn follow-up questioning, SQL-backed performance analytics, and
AI-based resume critique — built end to end (auth, database, AI integration,
frontend) as a solo full-stack project.

**[Live demo →](#)** *(link goes here once deployed)*
**[Repository](https://github.com/buildwithgiridhar/interview-mentor-platform)**

---

## Screenshots

*(Add 3-4 screenshots here once you have them — see "Adding screenshots" below)*

| Login | Live Interview | Analytics |
|---|---|---|
| ![Login](./docs/screenshots/login.png) | ![Interview](./docs/screenshots/interview.png) | ![Analytics](./docs/screenshots/analytics.png) |

---

## What this project demonstrates

- **LLM API integration done properly** — structured JSON output validated
  with zod, retry logic for malformed model responses, timeout handling,
  rate-limit handling, and server-side caps (a 4-turn limit per interview)
  enforced regardless of what the model itself suggests.
- **Real SQL, not just ORM defaults** — the analytics dashboard uses raw
  aggregation queries (`LEFT JOIN`, `GROUP BY`, `COUNT DISTINCT`, `AVG`,
  `COALESCE`) rather than pulling everything into application code to
  group in memory.
- **Full-stack ownership** — schema design, REST API, auth (JWT + bcrypt),
  file upload handling (PDF resume parsing via `pdf-parse` + `multer`), and
  a custom-designed React frontend, all built and wired together from
  scratch.
- **Production-minded engineering habits** — input validation on every
  endpoint (zod), centralized error handling (including provider-specific
  errors like Prisma constraint violations and Multer upload errors), startup
  environment validation (fails fast on misconfiguration instead of crashing
  on first request), and deliberate privacy choices (uploaded resumes are
  processed in memory and never persisted to disk or the database).

## Features

- **AI mock interviews** — pick a topic and difficulty, get a live,
  multi-turn technical interview. Each answer is scored 1–10 with specific
  feedback, and the AI decides whether a follow-up question is warranted
  based on what you actually said.
- **Resume review** — upload a PDF resume, get an honest AI critique: an
  ATS-readability score, strengths, weaknesses, and specific suggestions.
- **Performance analytics** — session history, score trends over time, and
  a per-topic breakdown showing where you're strong and where you're not.
- **Auth & roles** — JWT-based auth with USER/ADMIN roles; admins can manage
  the problem/topic bank.

## Tech stack

**Backend:** Node.js, Express, TypeScript, PostgreSQL, Prisma ORM, JWT, bcrypt, zod, multer, pdf-parse
**AI:** Google Gemini API (`gemini-3.5-flash`) via `@google/genai`, structured output mode
**Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router
**Infra:** Docker (local Postgres), custom design system (no UI component library)

## Architecture

```
frontend/          React + TypeScript SPA
backend/
  src/
    routes/         → thin route definitions
    controllers/     → request validation + response shaping
    services/         → business logic, all DB/AI calls live here
    middleware/         → auth, validation, centralized error handling
    config/               → env validation, Prisma client, Gemini client
  prisma/
    schema.prisma          → data model
    migrations/              → versioned schema history
```

Layering keeps routes thin and business logic in the service layer, so
services can be called directly by other services (e.g. the interview flow
calls into the same service layer the API itself uses) rather than making
internal HTTP calls to itself.

## Running it locally

**Prerequisites:** Node.js 18+, Docker (for local Postgres)

```bash
# 1. Start Postgres
docker compose up -d

# 2. Backend
cd backend
npm install
cp .env.example .env   # then fill in JWT_SECRET and GEMINI_API_KEY
npx prisma generate
npx prisma migrate dev --name init
npm run dev             # http://localhost:4000

# 3. Frontend (separate terminal)
cd frontend
npm install
npm run dev             # http://localhost:5173
```

Full API reference and setup details are in [`backend/README.md`](./backend/README.md).

---

*Built solo, end to end, as a portfolio project — from database schema
through AI integration to frontend design.*
