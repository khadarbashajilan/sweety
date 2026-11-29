# Sweety – Implementation Plan

Blood glucose tracker: a patient records up to 4 readings a day and views daily, month-to-date and monthly reports.
Stack: **PostgreSQL + Express + React + Node.js**, written in **TypeScript** ("MERN" with PostgreSQL in place of MongoDB).

- **Deadline:** Tuesday, 1 December 2026
- **Budget:** originally 10–15 hours; about 16–17 with TypeScript and the agent setup
- **Priority order:** working required features → correct validation → clean code → meaningful tests → README/docs → bonus
- **Rule when stuck:** write the assumption in `README.md` → Notes, then move on.

---

## 0. Guiding Principles (also in AGENTS.md)

1. **Simple over clever.** This is a fresher-level assignment. Every file should be easy to read and explain in an interview. No unnecessary abstractions, no ORMs-of-ORMs, no premature patterns.
2. **Required before bonus.** Do not start any bonus task until Phases 1–7 are complete and all tests pass.
3. **Validate on the server, mirror on the client.** The server is the source of truth. The client also validates for good UX, using the **same error messages**.
4. **Users only ever see their own data.** Every readings and reports query is filtered by `user_id` from the JWT, never from the request body.
5. **Small, regular commits.** One logical change per commit, with a conventional message (`feat:`, `fix:`, `test:`, `docs:`, `chore:`, `refactor:`). Never one giant commit.
6. **No secrets in git.** Only `.env.example` is committed.

---

## 1. Tech Decisions

| Concern | Choice | Reason |
|---|---|---|
| Language | TypeScript, `strict` mode, server and client | Type safety |
| Runtime | Node.js LTS; server compiled to CommonJS | Standard |
| API | Express 5 | Required; handles async errors natively |
| Database | PostgreSQL 17 in a Docker container | No local install needed |
| DB driver | `pg` (node-postgres) with plain SQL | Transparent, easy to explain, no ORM magic |
| Migrations | Plain `.sql` files run by `scripts/migrate.ts` | Simple and readable |
| Validation | `zod` (request types inferred from schemas) | Clear, typed errors |
| Auth | `bcryptjs` + `jsonwebtoken` (JWT, Bearer header) | Required hashing; stateless auth |
| Backend tests | Jest + `ts-jest` + Supertest against a separate test database | Real integration tests |
| Dev runner | `tsx` (server), Vite (client) | Fast reload |
| Frontend | React + Vite (`react-ts`), React Router, Axios | Fast, minimal setup |
| Frontend styling | Plain CSS or a tiny CSS file per page | "Simple UI is fine" |
| Lint/format | ESLint (`typescript-eslint`) + Prettier | Clean code |

### Important technical gotchas (must handle)

- **DATE columns and timezones:** `pg` converts `DATE` to a JS `Date` at local midnight, which can shift the day. Override the parser so dates stay strings:
  ```js
  import { types } from 'pg';
  types.setTypeParser(1082, (val: string) => val); // DATE -> 'YYYY-MM-DD'
  ```
- **"Today" for the future-date rule:** compute it in a configured timezone (`APP_TZ=Asia/Kolkata`), not UTC:
  ```js
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: process.env.APP_TZ }).format(new Date()); // 'YYYY-MM-DD'
  ```
  Dates are compared as `YYYY-MM-DD` strings (lexical comparison works for this format). Record this as an assumption in the README.
- **AVG/ROUND return strings:** PostgreSQL `numeric` comes back as a string from `pg`. Convert with `Number()` before sending JSON.
- **Express async errors:** Express 5 handles them natively; no `asyncHandler` wrapper.
- **`23505` covers two constraints:** check `err.constraint` (`uq_reading_user_date_slot` = duplicate slot, `users_email_key` = duplicate email).
- **Client "today":** the date picker default and `max` use `VITE_APP_TZ`, matching the server's `APP_TZ`.

---

## 2. Folder Structure

```
sweety/
├── README.md
├── AGENTS.md                     # rules for any coding agent (source of truth)
├── CLAUDE.md                     # only imports AGENTS.md
├── .gitignore
├── docker-compose.yml            # postgres container
├── docker/init-test-db.sql       # creates sweety_test
├── docs/
│   ├── implementation_plan.md
│   └── progress.md               # done / next / open questions
├── .agents/skills/               # run-tests/, phase-check/
├── .claude/
│   ├── settings.json             # Claude Code hooks, push denied
│   ├── hooks/                    # thin wrappers around scripts/
│   └── skills -> ../.agents/skills
├── .githooks/                    # pre-commit, commit-msg, pre-push
├── scripts/                      # check.sh, guard-env.sh
├── server/
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example
│   ├── jest.config.js
│   ├── src/
│   │   ├── app.ts                # express app (exported for tests)
│   │   ├── server.ts             # app.listen only
│   │   ├── config.ts             # reads + validates env vars
│   │   ├── db/
│   │   │   ├── pool.ts           # pg Pool + DATE type parser
│   │   │   └── migrations/001_init.sql
│   │   ├── constants/slots.ts    # slot keys + labels
│   │   ├── middleware/           # auth.ts, validate.ts, errorHandler.ts
│   │   ├── utils/                # dates.ts, AppError.ts
│   │   └── modules/
│   │       ├── auth/       (routes, controller, service, schema)
│   │       ├── readings/   (routes, controller, service, schema)
│   │       └── reports/    (routes, controller, service, schema)
│   ├── scripts/                  # migrate.ts, seed.ts
│   └── tests/
│       ├── unit/                 # dates.test.ts, readingSchema.test.ts
│       └── integration/          # auth, readings, reports .test.ts
└── client/
    ├── package.json
    ├── tsconfig.json
    ├── .env.example
    ├── index.html
    └── src/
        ├── main.tsx
        ├── App.tsx               # routes
        ├── api/client.ts         # axios instance + token header
        ├── context/AuthContext.tsx
        ├── constants/slots.ts    # same keys/labels as server
        ├── utils/validateReading.ts
        ├── components/           # ProtectedRoute, ReadingForm, ReadingList, ReportCard, EmptyState (.tsx)
        └── pages/                # LoginPage, RegisterPage, ReadingsPage, ReportsPage (.tsx)
```

---

## 3. Domain Rules (single source of truth)

### Slots

| Key | Label |
|---|---|
| `fasting` | Morning (fasting) |
| `after_breakfast` | After breakfast |
| `after_lunch` | After lunch |
| `after_dinner` | After dinner |

### Reading validation (server and client, exact messages)

Check in this order and return the **first** failure:

| # | Rule | Message | HTTP |
|---|---|---|---|
| 1 | Value is required | `Please enter a glucose value.` | 400 |
| 2 | Value is a whole number between 40 and 600 | `Value must be between 40 and 600 mg/dl.` | 400 |
| 3 | Date is valid `YYYY-MM-DD` | `Please enter a valid date.` | 400 |
| 4 | Date is not after today (`APP_TZ`) | `Date cannot be in the future.` | 400 |
| 5 | Slot is one of the 4 keys | `Please choose a valid time slot.` | 400 |
| 6 | Fewer than 4 readings on that date | `You can add only 4 readings per day.` | 409 |
| 7 | Slot not already used on that date | `You already have an <Label> reading for this date.` e.g. `You already have an After lunch reading for this date.` | 409 |

Notes:
- Rule 6 is checked **before** rule 7. If a day already has 4 readings, every slot is taken, so the user should see the "only 4 readings" message.
- On **edit**, rules 6 and 7 exclude the reading being edited (`AND id <> $id`).
- Non-integers (e.g. `120.5`) and numeric strings that aren't whole numbers fail rule 2. Decide whether `"120"` (string) is accepted; recommended: coerce with `z.coerce.number()` but reject non-integers. Note the choice in README.
- The DB unique constraint is the safety net for race conditions: catch Postgres error code `23505` and map it to the rule 7 message.

### Reports

| Report | Range (selected date `D`) | Example (D = 2026-10-15) |
|---|---|---|
| Daily | `D` to `D` | 15 Oct 2026 |
| Month-to-date | 1st of D's month → `D` | 1 Oct – 15 Oct 2026 |
| Monthly | Whole previous month | 1 Sep – 30 Sep 2026 |

- Each report returns: `from`, `to`, `count`, `highest`, `lowest`, `average` (rounded to 1 decimal).
- Empty range → `count: 0`, others `null`. The UI shows a friendly empty state.
- Daily report also returns `readings: [{ id, slot, slotLabel, value }]` ordered by slot order.
- Edge cases to test: January (previous month = December of previous year), March (previous month = February, incl. leap year 2028), selected date = 1st of month.
- Future `D` → 400 `Date cannot be in the future.`

---

## 4. Database Schema (`001_init.sql`)

```sql
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,      -- store lowercased
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS readings (
  id           SERIAL PRIMARY KEY,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reading_date DATE NOT NULL,
  slot         VARCHAR(20) NOT NULL
               CHECK (slot IN ('fasting','after_breakfast','after_lunch','after_dinner')),
  value_mgdl   INTEGER NOT NULL CHECK (value_mgdl BETWEEN 40 AND 600),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_reading_user_date_slot UNIQUE (user_id, reading_date, slot)
);

CREATE INDEX IF NOT EXISTS idx_readings_user_date ON readings (user_id, reading_date);
```

---

## 5. API Contract

Base URL: `/api`. Auth: `Authorization: Bearer <token>`.
Error shape (always): `{ "error": { "message": "…", "field": "value" | null } }`

### Auth
| Method | Path | Body | Success |
|---|---|---|---|
| POST | `/auth/register` | `{ name, email, password }` | 201 `{ user, token }` |
| POST | `/auth/login` | `{ email, password }` | 200 `{ user, token }` |
| GET | `/auth/me` | – | 200 `{ user }` |

- Password min length 8. Email lowercased and trimmed. Duplicate email → 409 `An account with this email already exists.`
- Wrong email or password → 401 `Invalid email or password.` (same message for both).
- `user` never includes `password_hash`.

### Readings (all require auth)
| Method | Path | Notes |
|---|---|---|
| GET | `/readings?date=YYYY-MM-DD` | Readings for one date, ordered by slot |
| GET | `/readings?from=&to=` | Range query (for charts/list) |
| POST | `/readings` | `{ date, slot, value }` → 201 |
| PUT | `/readings/:id` | `{ date, slot, value }` → 200 |
| DELETE | `/readings/:id` | 204 |

- A reading belonging to another user → **404** (don't reveal it exists).
- Response shape: `{ id, date, slot, slotLabel, value }` (camelCase in JSON, snake_case in DB).

### Reports (all require auth)
| Method | Path |
|---|---|
| GET | `/reports/daily?date=YYYY-MM-DD` |
| GET | `/reports/month-to-date?date=YYYY-MM-DD` |
| GET | `/reports/monthly?date=YYYY-MM-DD` |

Report SQL (one parameterised query reused by all three):
```sql
SELECT COUNT(*)::int AS count,
       MAX(value_mgdl) AS highest,
       MIN(value_mgdl) AS lowest,
       ROUND(AVG(value_mgdl)::numeric, 1) AS average
FROM readings
WHERE user_id = $1 AND reading_date BETWEEN $2 AND $3;
```

---

## 6. Phases

Each phase ends with: code runs, tests (where relevant) pass, and at least one commit. Check off tasks as you go.

### Phase 0 – Project Setup (~3–4 h) · Sunday
- [ ] `git init`, add `.gitignore` (node_modules, .env, coverage, dist). The user creates the public GitHub repo and pushes.
- [ ] Create `server/` in TypeScript (express, pg, zod, bcryptjs, jsonwebtoken, cors, dotenv; dev: typescript, tsx, jest, ts-jest, supertest, `@types/*`, eslint, typescript-eslint, prettier).
- [ ] Create `client/` with the Vite `react-ts` template; add react-router-dom and axios.
- [ ] `server/.env.example` and `client/.env.example` (see Section 8).
- [ ] `config.ts` fails fast with a clear message if required env vars are missing.
- [ ] `GET /api/health` → `{ status: "ok" }`.
- [ ] `docker-compose.yml`: `postgres:17` with volume and healthcheck on `127.0.0.1:5432`, database `sweety`; `docker/init-test-db.sql` creates `sweety_test`.
- [ ] Add npm scripts (Section 7).
- [ ] Skeleton `README.md` with headings only.
- [ ] `scripts/check.sh` (lint, type check, tests) and `scripts/guard-env.sh` (refuse `.env` in a commit).
- [ ] Git hooks in `.githooks/`, enabled with `git config core.hooksPath .githooks`:
  - `pre-commit` runs both scripts.
  - `commit-msg` refuses agent attribution lines.
  - `pre-push` refuses unless `ALLOW_PUSH=1` (set by the user only).
- [ ] `.claude/settings.json`: lint after edits, checks on stop (guarded by `stop_hook_active`), block `.env` edits, deny `git push`.
- [ ] Skills in `.agents/skills/`: `run-tests` and `phase-check`; link `.claude/skills` to them.
- [ ] Scripts and hooks pass quietly while the things they check do not exist yet.
- **Done when:** both apps start; health check returns ok; the database is healthy with both databases; lint and type check pass; a commit containing `.env` or an attribution line is refused; an unapproved push is refused.
- **Commits:** `chore: scaffold server and client`, `chore: add env config and health route`, `chore: add postgres container`, `chore: add checks, hooks and skills`

### Phase 1 – Database (~1 h) · Sunday
- [ ] `db/pool.ts` with the DATE type parser.
- [ ] `001_init.sql` from Section 4.
- [ ] `scripts/migrate.ts` runs all `.sql` files in order (idempotent thanks to `IF NOT EXISTS`).
- [ ] Confirm both `sweety` and `sweety_test` exist in the container (the init script runs only on an empty volume).
- **Done when:** `npm run migrate` creates tables in dev and test DBs.
- **Commits:** `feat(db): add schema and migration script`

### Phase 2 – Auth API (~1.5 h) · Sunday
- [ ] zod schemas for register and login.
- [ ] `validate` middleware → 400 with the first error message.
- [ ] `AppError` + central `errorHandler` (maps zod errors, `AppError`, pg `23505`; unknown → 500 `Something went wrong.` and logs the real error server-side).
- [ ] Register: hash with bcrypt (cost 10), insert, return token.
- [ ] Login: compare hash, return token (`JWT_EXPIRES_IN`, e.g. `1d`).
- [ ] `auth` middleware: verify token, set `req.user = { id }`; missing/invalid → 401 `Please log in again.`
- [ ] `GET /auth/me`.
- [ ] Integration tests: register success, duplicate email, login success, wrong password, protected route without token, and **assert the DB stores a hash, not the plain password**.
- **Commits:** `feat(auth): register and login with bcrypt and JWT`, `test(auth): integration tests`

### Phase 3 – Readings API (~2.5 h) · Sunday
- [ ] `constants/slots.ts` (keys, labels, order).
- [ ] `utils/dates.ts`: `todayInAppTz()`, `isValidIsoDate()`, `isFuture()`.
- [ ] Reading zod schema implementing rules 1–5 with exact messages.
- [ ] Service functions: `listByDate`, `listByRange`, `create`, `update`, `remove`. All take `userId` as the first argument.
- [ ] Rules 6–7 in the service, inside a transaction for create/update.
- [ ] Map `23505` on `uq_reading_user_date_slot` to the rule 7 message.
- [ ] Ownership: `WHERE id = $1 AND user_id = $2`; no row → 404 `Reading not found.`
- [ ] Unit tests for the schema (each rule, boundaries 39/40/600/601, decimals, empty, future date, today allowed).
- [ ] Integration tests: create, list, edit, delete, duplicate slot, 5th reading message, edit that moves into a full day, user B cannot see/edit/delete user A's reading.
- **Commits:** `feat(readings): CRUD with validation`, `test(readings): validation and ownership tests`

### Phase 4 – Reports API (~1.5 h) · Monday
- [ ] Date range helpers in `utils/dates.ts`: `monthToDateRange(d)`, `previousMonthRange(d)` (pure functions, no DB).
- [ ] One `getSummary(userId, from, to)` service + daily readings list.
- [ ] Three routes; response `{ from, to, count, highest, lowest, average }` (+ `readings` for daily); `average` as a number.
- [ ] Unit tests for range helpers: mid-month, 1st of month, January → December of previous year, March → February (28 and 29 days).
- [ ] Integration test with known data: e.g. values 100, 150, 201 → highest 201, lowest 100, average 150.3, count 3; empty range → count 0, nulls.
- **Commits:** `feat(reports): daily, month-to-date and monthly summaries`, `test(reports): range and aggregation tests`

### Phase 5 – Seed Script (~0.5 h) · Monday
- [ ] `scripts/seed.ts`: deletes and recreates demo user `demo@sweety.app` / `Demo@1234`.
- [ ] Inserts readings for the whole previous month and the current month up to today: realistic values (fasting ~80–130, post-meal ~110–220), a few days with fewer than 4 readings, one or two high/low outliers.
- [ ] Never inserts future dates (use `todayInAppTz()`).
- [ ] Safe to run repeatedly.
- **Commits:** `feat(seed): demo user with sample readings`

### Phase 6 – Frontend (~3.5 h) · Monday
- [ ] `api/client.ts`: axios with `VITE_API_URL`, attaches token, on 401 clears auth and redirects to login.
- [ ] `AuthContext`: user, token (localStorage), login, register, logout.
- [ ] Pages:
  - **Register / Login:** forms, show server error message, redirect to Readings on success.
  - **Readings:** date picker (defaults to today, `max` = today), `ReadingForm` (slot select, value input), `ReadingList` for that date with Edit and Delete (confirm before delete). Already-used slots can be disabled in the select, but the server error must still display if it happens.
  - **Reports:** date picker, three `ReportCard`s (Daily, Month-to-date, Monthly) each showing the date range label, highest, lowest, average (`toFixed(1)`), count; Daily card also lists readings with slot labels; `EmptyState` when count is 0.
- [ ] `utils/validateReading.ts` mirrors rules 1–5 with identical messages; show errors next to the field.
- [ ] Simple nav bar: Readings, Reports, user name, Logout.
- [ ] Loading and error states on every request.
- [ ] Format dates for display as `15 Oct 2026`.
- **Commits:** one per page/component group, e.g. `feat(client): auth pages and context`, `feat(client): readings page`, `feat(client): reports page`

### Phase 7 – Docs, Polish, Submission Prep (~1.5 h) · Monday night / Tuesday morning
- [ ] Run ESLint/Prettier on both apps; remove dead code and console logs.
- [ ] Fresh-clone test: follow README from scratch on a clean DB. Fix anything that breaks.
- [ ] README complete (Section 9).
- [ ] Screenshots: login, readings page with a validation error, reports with data, empty state. Or a 2–3 min screen recording.
- [ ] Confirm commit history is spread out and messages are clear.
- **Commits:** `docs: complete README`, `chore: lint and cleanup`

### Phase 8 – Bonus (optional) · Tuesday, only if Phases 0–7 are done
Recommended order (cheapest and most visible first):
1. [ ] **Docker for the apps:** add server and client services to `docker-compose.yml`.
2. [ ] **Pagination:** `GET /readings?page=1&limit=20` → `{ data, page, limit, total, totalPages }`; validate `limit` max 100; test it.
3. [ ] **Chart:** Recharts line chart of the selected month on the Reports page, one line per slot or one line of all readings.
4. [ ] **Frontend tests:** React Testing Library + Vitest for `ReadingForm` (empty value, out of range, valid submit calls API).
5. Redis caching, BullMQ reminder job, Doctor role: skip unless time is truly left; mention as "would add with more time" in Notes.

### Submission · Tuesday, 1 Dec 2026
- [ ] Repo is public; README renders correctly on GitHub.
- [ ] Reply to the Kenpath email thread with repo link + screenshots/recording.

---

## 7. Commands (also in AGENTS.md)

```bash
# once per clone (project root)
git config core.hooksPath .githooks

# database (project root)
docker compose up -d --wait
docker compose down        # keeps data; add -v to wipe it

# server
cd server
npm install
npm run migrate            # dev DB
npm run seed               # demo user + readings
npm run dev                # tsx watch, port from PORT
npm run build              # tsc
npm test                   # migrates the test DB, then jest --runInBand
npm run typecheck
npm run lint

# client
cd client
npm install
npm run dev                # Vite
npm test                   # bonus: Vitest + RTL
npm run typecheck
npm run lint
```

Integration tests run with `--runInBand` and truncate tables (`TRUNCATE readings, users RESTART IDENTITY CASCADE`) in `beforeEach`. They must only ever use `DATABASE_URL_TEST`; add a guard that refuses to truncate if the DB name doesn't end in `_test`.

---

## 8. Environment Variables

`server/.env.example`
```
PORT=5000
DATABASE_URL=postgres://postgres:postgres@localhost:5432/sweety
DATABASE_URL_TEST=postgres://postgres:postgres@localhost:5432/sweety_test
JWT_SECRET=change-me-to-a-long-random-string
JWT_EXPIRES_IN=1d
APP_TZ=Asia/Kolkata
CLIENT_ORIGIN=http://localhost:5173
```

`client/.env.example`
```
VITE_API_URL=http://localhost:5000/api
VITE_APP_TZ=Asia/Kolkata
```

---

## 9. README Checklist

- Project summary + screenshots / recording link
- Tech stack
- Prerequisites (Node LTS, Docker)
- Install steps (server and client)
- Database setup (`docker compose up`, `npm run migrate`, `npm run seed`, demo login)
- Run server, run client, run tests
- API endpoint summary (short table)
- **Notes**
  - Assumptions: timezone for "today" (`APP_TZ`), "Monthly" = previous calendar month relative to the selected date, edits re-run all validation rules, numeric-string handling, JWT in localStorage (simplicity over httpOnly cookie)
  - What I'd improve with more time: httpOnly cookie auth + refresh tokens, rate limiting on login, Redis caching, BullMQ reminders, doctor role, more frontend tests, accessibility pass, CI with GitHub Actions

---

## 10. Definition of Done (required scope)

- [ ] Register, login, logout work; passwords stored as bcrypt hashes.
- [ ] A user only sees and changes their own readings (tested).
- [ ] Add, view, edit, delete readings work in the UI.
- [ ] All 7 validation rules (Section 3) show the exact messages in the UI.
- [ ] Daily, month-to-date and monthly reports show correct highest/lowest/average (1 dp)/count and an empty state.
- [ ] Daily report lists readings with slot labels.
- [ ] Seed script creates a usable demo account.
- [ ] Backend tests pass: auth, validation, ownership, report math, date ranges.
- [ ] README, `.env.example`, screenshots, regular commits.

---

## 11. Agent and Git Rules

- `AGENTS.md` holds the rules for any coding agent; `CLAUDE.md` only imports it.
- Read `docs/progress.md` before starting and update it after each phase.
- One phase at a time; stop after each for the user's review.
- Small conventional commits on `main`, under the user's Git name and email.
- No agent or AI tool is named in commit or PR details (message, author, committer, co-author trailers).
- Agents never push.
