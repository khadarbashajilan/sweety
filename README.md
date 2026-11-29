# Sweety

A blood glucose tracker. Record up to 4 readings a day, then view daily, month-to-date and monthly reports plus a chart of the month on its own page.

**Stack:** PostgreSQL, Express, React and Node.js, written in TypeScript.

## Requirements

- Node.js 24
- Docker (runs PostgreSQL)

## Setup

From the project root:

```bash
docker compose up -d --wait        # start the database

cd server
npm install
cp .env.example .env               # then set JWT_SECRET to a long random string
npm run migrate                    # create the tables
npm run seed                       # demo account with sample readings

cd ../client
npm install
cp .env.example .env
```

## Run

In two terminals:

```bash
cd server && npm run dev           # API on http://localhost:5000
cd client && npm run dev           # app on http://localhost:5173
```

Open http://localhost:5173 and log in with:

| Email | Password |
|---|---|
| `demo@sweety.app` | `Demo@1234` |

## Run everything in Docker

This needs only Docker. Stop the dev servers first, since it uses the same ports.

```bash
docker compose --profile app up -d --build --wait
docker compose exec server sh docker-start.sh npm run seed   # demo account
```

Open http://localhost:5173. Stop it with `docker compose --profile app down`.

If ports 5000 or 5173 are taken, set others: `API_PORT=5001 WEB_PORT=5174 docker compose --profile app up -d --build`.
Without a `JWT_SECRET` variable a random one is used, so a restart logs you out.

## API

All paths start with `/api`. Except health, register and login, send `Authorization: Bearer <token>`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Server status |
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Log in |
| GET | `/auth/me` | Current user |
| GET | `/readings?date=` or `?from=&to=` | List readings |
| POST | `/readings` | Add `{ date, slot, value }` |
| PUT | `/readings/:id` | Edit a reading |
| DELETE | `/readings/:id` | Delete a reading |
| GET | `/reports/daily?date=` | One day |
| GET | `/reports/month-to-date?date=` | 1st of the month to the date |
| GET | `/reports/monthly?date=` | The previous month |

Pagination: add `page` and/or `limit` (default 20, maximum 100) to `/readings` to get
`{ data, page, limit, total, totalPages }`, oldest first. `date` or `from`/`to` are then optional.

Slots: `fasting`, `after_breakfast`, `after_lunch`, `after_dinner`.

Errors look like `{ "error": { "message": "…", "field": "value" } }`.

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

With more time: httpOnly cookie login with refresh tokens, rate limiting on login, reminders, a doctor role and CI.

## Demo

### Video

[demo/sweety-demo.mp4](demo/sweety-demo.mp4): about 1.5 minutes, 1080p, no sound.

It shows creating an account, adding readings with validation messages (value range, one reading per slot, four per day), editing and deleting, the three reports and their empty state, and the month chart with its table view. The browser's delete confirmation box is not visible in the recording.

### Screenshots

These were taken before the Chart page was added, so the chart appears only in the video.

| Screen | File |
|---|---|
| Register, with the duplicate email message | [01-register.png](demo/01-register.png) |
| Log in | [02-login.png](demo/02-login.png) |
| Readings for a day | [03-readings.png](demo/03-readings.png) |
| Validation: value out of range | [04-validation-value-range.png](demo/04-validation-value-range.png) |
| Validation: daily limit | [05-validation-daily-limit.png](demo/05-validation-daily-limit.png) |
| Editing a reading | [06-edit-reading.png](demo/06-edit-reading.png) |
| Reports | [07-reports.png](demo/07-reports.png) |
| Reports with no readings | [08-reports-empty-state.png](demo/08-reports-empty-state.png) |
| Readings on a phone-width screen | [09-mobile-readings.png](demo/09-mobile-readings.png) |
| Reports in the light theme | [10-reports-light.png](demo/10-reports-light.png) |

![Readings page](demo/03-readings.png)

![Reports page](demo/07-reports.png)
