# Sweety

A blood glucose tracker. A patient records up to four readings a day and sees daily, month-to-date and monthly reports, plus a chart of the month.

Built with **PostgreSQL, Express, React and Node.js**, written in **TypeScript**.

## Demo

<!-- VIDEO: on GitHub, edit this file, drag demo/sweety-demo.mp4 onto the empty line below this comment, then commit. -->

[Watch the demo video](demo/sweety-demo.mp4) (1.5 minutes, 1080p, no sound)

Demo login, after running the seed script:

| Email | Password |
|---|---|
| `demo@sweety.app` | `Demo@1234` |

## Features

- Register and log in. Passwords are stored as bcrypt hashes, and sessions use JSON Web Tokens.
- Add, edit and delete readings in four slots: Morning (fasting), After breakfast, After lunch, After dinner.
- The same validation messages on the client and the server, with the server as the final check.
- Daily, month-to-date and previous-month reports: highest, lowest, average and count.
- Month chart with one line per slot, per-slot averages and a table view.
- Each user sees only their own data.
- Light and dark themes, following the system setting, and a layout that works on phones.
- Paginated readings in the API, and an optional all-in-Docker setup.

## Screenshots

| Readings | Reports |
|---|---|
| ![Readings for one day](demo/03-readings.png) | ![Daily, month-to-date and monthly reports](demo/07-reports.png) |
| **Month chart** | **Table view** |
| ![Line chart of the month](demo/11-chart.png) | ![Month readings as a table](demo/12-chart-table.png) |

<details>
<summary>More screenshots: sign in, validation, editing, empty state, phone and light theme</summary>

| Register | Log in |
|---|---|
| ![Register with duplicate email message](demo/01-register.png) | ![Log in](demo/02-login.png) |
| **Value out of range** | **Daily limit** |
| ![Value must be between 40 and 600](demo/04-validation-value-range.png) | ![Only 4 readings per day](demo/05-validation-daily-limit.png) |
| **Editing a reading** | **Reports with no readings** |
| ![Editing a reading](demo/06-edit-reading.png) | ![Empty reports](demo/08-reports-empty-state.png) |
| **Phone width** | **Light theme** |
| <img src="demo/09-mobile-readings.png" alt="Readings on a phone" width="260"> | ![Reports in the light theme](demo/10-reports-light.png) |

</details>

## Tech stack

| Part | Used |
|---|---|
| Server | Node.js 24, Express 5, `pg` with plain SQL (no ORM), `zod`, `bcryptjs`, `jsonwebtoken` |
| Database | PostgreSQL 17 |
| Client | React 19, Vite, React Router, Axios, Recharts, plain CSS |
| Tooling | TypeScript (strict), ESLint, Prettier, Docker |

```text
React (5173)  ->  Express API (5000)  ->  PostgreSQL (5432)
```

## Getting started

You need Node.js 24 and Docker. Run these from the project root.

### 1. Database

```bash
docker compose up -d --wait
```

### 2. Server

```bash
cd server
npm install
cp .env.example .env     # then set JWT_SECRET to a long random string
npm run migrate          # create the tables
npm run seed             # demo account with sample readings
npm run dev              # http://localhost:5000
```

### 3. Client (second terminal)

```bash
cd client
npm install
cp .env.example .env
npm run dev              # http://localhost:5173
```

Open http://localhost:5173.

### Or run everything in Docker

Stop the dev servers first, since this uses the same ports.

```bash
docker compose --profile app up -d --build --wait
docker compose exec server sh docker-start.sh npm run seed
docker compose --profile app down     # to stop
```

If ports 5000 or 5173 are taken, put `API_PORT=5001 WEB_PORT=5174` before the first command. Without a `JWT_SECRET` variable a random one is used, so a restart logs you out.

### Environment variables

| File | Variable | Meaning |
|---|---|---|
| `server/.env` | `PORT` | API port |
| | `DATABASE_URL` | PostgreSQL connection string |
| | `JWT_SECRET` | Secret that signs login tokens |
| | `JWT_EXPIRES_IN` | Token lifetime, such as `1d` |
| | `APP_TZ` | Time zone that decides "today" |
| | `CLIENT_ORIGIN` | Web address allowed to call the API |
| `client/.env` | `VITE_API_URL` | API base address |
| | `VITE_APP_TZ` | Same time zone as `APP_TZ` |

## Rules

### Reading validation

Checked in this order; the first failure is returned.

| # | Rule | Message | Status |
|---|---|---|---|
| 1 | A value is given | Please enter a glucose value. | 400 |
| 2 | Whole number from 40 to 600 | Value must be between 40 and 600 mg/dl. | 400 |
| 3 | Valid date | Please enter a valid date. | 400 |
| 4 | Not in the future | Date cannot be in the future. | 400 |
| 5 | One of the four slots | Please choose a valid time slot. | 400 |
| 6 | At most 4 readings a day | You can add only 4 readings per day. | 409 |
| 7 | One reading per slot a day | You already have an `<slot>` reading for this date. | 409 |

The client checks rules 1 to 5 before sending. Rules 6 and 7 need saved data, so only the server checks them; a unique database constraint also covers simultaneous requests.

### Reports for a selected date

| Report | Range | Example for 15 October 2026 |
|---|---|---|
| Daily | That day, with its readings | 15 October |
| Month-to-date | 1st of the month to the date | 1 to 15 October |
| Monthly | The whole previous month | 1 to 30 September |

The average has one decimal. A range with no readings has a count of 0 and no figures.

## API

All paths start with `/api`. Everything except health, register and login needs `Authorization: Bearer <token>`.

| Method | Path | Body or query |
|---|---|---|
| GET | `/health` | |
| POST | `/auth/register` | `{ name, email, password }` |
| POST | `/auth/login` | `{ email, password }` |
| GET | `/auth/me` | |
| GET | `/readings` | `?date=` or `?from=&to=` |
| POST | `/readings` | `{ date, slot, value }` |
| PUT | `/readings/:id` | `{ date, slot, value }` |
| DELETE | `/readings/:id` | |
| GET | `/reports/daily` | `?date=` |
| GET | `/reports/month-to-date` | `?date=` |
| GET | `/reports/monthly` | `?date=` |

Slot keys: `fasting`, `after_breakfast`, `after_lunch`, `after_dinner`.

Pagination: add `page` and/or `limit` (default 20, maximum 100) to `/readings` to get `{ data, page, limit, total, totalPages }`, oldest first. `date` or `from` and `to` are then optional.

Example:

```bash
TOKEN=$(curl -s http://localhost:5000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"demo@sweety.app","password":"Demo@1234"}' |
  node -pe 'JSON.parse(require("fs").readFileSync(0)).token')

curl -s "http://localhost:5000/api/reports/month-to-date?date=$(date +%F)" \
  -H "Authorization: Bearer $TOKEN"
```

Errors always look like this:

```json
{ "error": { "message": "Value must be between 40 and 600 mg/dl.", "field": "value" } }
```

## Project structure

```text
server/
  src/
    modules/        auth, readings, reports: routes, controller, service, schema
    middleware/     token check, input validation, error handling
    db/             connection pool and SQL migration
    utils/          dates and errors
  scripts/          migrate and seed
client/
  src/
    pages/          login, register, readings, reports, chart
    components/     form, list, report card, chart and more
    api/            HTTP client and session
scripts/            lint and type check, environment file guard
.githooks/          checks that run on commit and push
demo/               video and screenshots
docs/               implementation plan and progress
```

Requests go from routes to controllers (HTTP only) to services (SQL and rules).

## Database

| Table | Columns |
|---|---|
| `users` | `id`, `name`, `email` (unique), `password_hash`, `created_at` |
| `readings` | `id`, `user_id`, `reading_date`, `slot`, `value_mgdl`, `created_at`, `updated_at` |

One user has many readings. `(user_id, reading_date, slot)` is unique, and the database also restricts the slot names and the 40 to 600 range.

## Development

```bash
git config core.hooksPath .githooks   # once per clone: enables the Git hooks
./scripts/check.sh                    # lint and type check
```

The hooks run the checks before a commit, refuse `.env` files and AI tool names in commit messages, and block pushes unless you run `ALLOW_PUSH=1 git push`.

## Notes

Assumptions:

- "Today" is calculated in `Asia/Kolkata` (`APP_TZ` on the server, `VITE_APP_TZ` on the client).
- "Monthly" means the calendar month before the selected date.
- Editing a reading applies the same rules as adding one.
- A value sent as a digit string, such as `"120"`, is accepted.
- Dates before 1900 are rejected.
- The duplicate slot message follows one template, so it reads "an Morning (fasting) reading".
- The login token is kept in `localStorage`, which is simpler than an httpOnly cookie but less secure.

With more time: automated tests, httpOnly cookie login with refresh tokens, rate limiting on login, reminders, a doctor role and CI.
