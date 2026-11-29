# Progress

Last updated: 29 November 2026

**Status:** development is complete. Only submission steps remain.

## Done
- Phase 0: server (health route), client (placeholder page), PostgreSQL in Docker, `scripts/check.sh`, `scripts/guard-env.sh` and Git hooks.
- Phase 1: `server/src/db/pool.ts`, `001_init.sql` and `npm run migrate`. Checked by hand: migration runs twice without error; `users` and `readings` exist; duplicate slot, value 601 and unknown slot are rejected; deleting a user deletes their readings; dates come back as strings.
- Phase 2: register, login and `GET /api/auth/me`. Checked with curl, including duplicate email, wrong password, missing and tampered tokens, and that the database stores a bcrypt hash.
- Phase 3: readings add, list, edit and delete with all 7 rules. Checked by script against the running API (63 checks: rules and their order, boundaries, ownership, full-day edits, simultaneous requests).
- Phase 4: daily, month-to-date and monthly reports. Checked by script against the running API (31 checks: date ranges incl. January and leap year, figures, empty ranges, other users excluded, future dates).
- Phase 5: `npm run seed` creates `demo@sweety.app` with readings from the 1st of last month to today. Checked: runs twice, no future dates, some days under 4 readings, high and low outliers, demo login and all three reports work.
- Phase 6a: login and register pages, protected routes and nav bar. Checked in a headless browser (15 checks).
- Phase 6b: readings page with add, edit, delete (with confirmation), all 7 messages, loading, empty and error states. Checked in a headless browser (33 checks).
- Phase 6c: reports page with three report cards and empty states. Checked in a headless browser (11 checks).
- `README.md` written.
- UI redesigned with light and dark themes.
- Phase 8 (bonus): `?page=&limit=` on `GET /api/readings`; month trend chart with tooltip and table view (on its own `/chart` page); Docker for server and client behind the `app` profile. Checked: pagination limits and errors, chart in both themes and at phone width, full stack in containers.

## Next
- Review, commit and push `demo/` and the README demo section.
- Submit the repository link (due 1 December 2026).

## Phases
- [x] 0. Setup (see Skipped)
- [x] 1. Database
- [x] 2. Auth API
- [x] 3. Readings API
- [x] 4. Reports API
- [x] 5. Seed
- [x] 6. Frontend
- [ ] 7. Docs done; submission pending
- [x] 8. Bonus (Docker, pagination, chart)

## Skipped or moved
- Claude Code hooks and the `phase-check` skill: skipped. The plan still mentions them.
- Frontend tests, Redis, reminders and the doctor role.
- `demo/` holds the demo video and screenshots; `demo/source/` (raw recordings) is ignored. The screenshots include the Chart page.

## Decisions
- Features are checked by hand; the project has no tests.
- For the README notes: messages for invalid name, email and password and for a broken request body are our own wording (the plan did not set them).
- For the README notes: a digit string such as "120" is accepted as a value; list endpoints return `{ readings: [...] }`; rule 7 follows the plan template, so it reads "an Morning (fasting) reading".
- For the README notes: dates before 1900 are rejected as invalid.

## Open questions
- Does the assignment allow TypeScript, and agent files in the repo?
- Does the assignment require automated tests? There are none.
