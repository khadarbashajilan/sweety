# AGENTS.md

Rules for any coding agent working in this repo. Full detail: `docs/implementation_plan.md`.

**Start here:** read `docs/progress.md`. Update it after each phase.

## Overview

Sweety is a blood glucose tracker. A patient records up to 4 readings a day and views daily, month-to-date and monthly reports. Deadline: Tuesday, 1 December 2026. It is a fresher-level assignment, so keep code simple and easy to explain.

## Stack

- TypeScript (`strict`) on server and client
- Server: Node.js LTS, Express 5, `pg` with plain SQL, `zod`, `bcryptjs`, `jsonwebtoken`; compiled to CommonJS
- Database: PostgreSQL 17 in Docker
- Client: React, Vite, React Router, Axios, plain CSS
- Tests and tooling: Jest, `ts-jest`, Supertest, `tsx`, ESLint, Prettier

## Structure

- `server/src/`: `app.ts`, `server.ts`, `config.ts`, `db/`, `constants/`, `middleware/`, `utils/`, `modules/{auth,readings,reports}/`
- `server/scripts/` (migrate, seed), `server/tests/{unit,integration}/`
- `client/src/`: `api/`, `context/`, `constants/`, `utils/`, `components/`, `pages/`
- `scripts/`, `.githooks/`, `.agents/skills/`: checks, hooks and skills

## Commands

These work once Phase 0 has created the project.

```bash
git config core.hooksPath .githooks   # once per clone
docker compose up -d --wait           # database

cd server && npm run migrate          # also: seed, dev, build, test, typecheck, lint
cd client && npm run dev              # also: typecheck, lint
```

## Domain rules

**Do not change the wording of any error message.**

Slots, in display order:

| Key | Label |
|---|---|
| `fasting` | Morning (fasting) |
| `after_breakfast` | After breakfast |
| `after_lunch` | After lunch |
| `after_dinner` | After dinner |

Reading validation. Check in this order and return the first failure:

| # | Rule | Message | HTTP |
|---|---|---|---|
| 1 | Value is required | `Please enter a glucose value.` | 400 |
| 2 | Whole number from 40 to 600 | `Value must be between 40 and 600 mg/dl.` | 400 |
| 3 | Date is a valid `YYYY-MM-DD` | `Please enter a valid date.` | 400 |
| 4 | Date is not after today (`APP_TZ`) | `Date cannot be in the future.` | 400 |
| 5 | Slot is one of the 4 keys | `Please choose a valid time slot.` | 400 |
| 6 | Fewer than 4 readings on that date | `You can add only 4 readings per day.` | 409 |
| 7 | Slot not already used on that date | `You already have an <Label> reading for this date.` | 409 |

- Rules 6 and 7 exclude the reading being edited.
- The client mirrors rules 1–5 with identical messages.

Reports for a selected date `D`:

| Report | Range |
|---|---|
| Daily | `D` only, plus the list of readings |
| Month-to-date | 1st of `D`'s month to `D` |
| Monthly | The whole previous calendar month |

Each returns `from`, `to`, `count`, `highest`, `lowest`, `average` (1 decimal). Empty range: `count` 0, the rest `null`. A future `D` is rejected with `Date cannot be in the future.`

## API basics

- Base `/api`; auth is `Authorization: Bearer <token>`. Endpoint list: plan Section 5.
- Error shape: `{ "error": { "message": "…", "field": "value" | null } }`
- Another user's reading returns 404 `Reading not found.`

## Coding conventions

- Routes → controllers (HTTP only) → services (SQL and business rules). No SQL in controllers.
- Parameterised SQL only (`$1`, `$2`). Never build SQL by joining strings with input.
- Every readings and reports query filters by `req.user.id`, never by an id from the request.
- camelCase in TypeScript and JSON, snake_case in SQL.
- Errors use `AppError(status, message, field)`. Never send stack traces to the client.
- Avoid `any`. Infer request types from `zod` schemas.
- Functional React components and hooks; no state library.

## Gotchas

- Keep `DATE` values as strings: set the `pg` type parser for OID 1082.
- Compute "today" in `APP_TZ` on the server and `VITE_APP_TZ` on the client.
- `AVG` and `ROUND` come back as strings; convert with `Number()`.
- Postgres `23505`: check `err.constraint`. `uq_reading_user_date_slot` is a duplicate slot, `users_email_key` a duplicate email.

## Testing

- Write or update tests with every backend feature.
- Tests use only `DATABASE_URL_TEST`, and refuse to truncate unless the database name ends in `_test`.
- Tests, type check and lint must pass before each commit.

## Git

- Small conventional commits on `main` (`feat:`, `fix:`, `test:`, `docs:`, `chore:`, `refactor:`).
- Use the user's Git name and email.
- **Never name an agent or AI tool in commit or PR details:** no `Co-Authored-By`, no "Generated with", nothing in message, author or committer.
- **Never push.** Do not run `git push`, create the remote repo, or set `ALLOW_PUSH`. The user does that.
- Never commit `.env`. Never bypass hooks with `--no-verify`.

## Workflow

- Do one phase at a time, in order, then stop for the user's review.
- No Phase 8 (bonus) until the Definition of Done (plan Section 10) is complete.
- When unsure, take the simplest option and record the assumption in `README.md` → Notes.
- A question from the user is not a request to change files.

## Skills

Plain instructions in `.agents/skills/<name>/SKILL.md` (created in Phase 0). Read them directly if your tool does not load skills.

- `run-tests`: start the database, run tests, read failures.
- `phase-check`: verify the phase checklist, test, lint, commit, stop.

## Don'ts

No ORM. No UI framework. No new dependency without a clear reason. No changes to validation messages.
