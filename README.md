# Sweety

A blood glucose tracker. Record up to 4 readings a day, then view daily, month-to-date and monthly reports.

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

With more time: httpOnly cookie login with refresh tokens, rate limiting on login, pagination, a chart, Docker for the app itself, and CI.
