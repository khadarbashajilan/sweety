# Progress

Last updated: 29 November 2026

## Done
- Phase 0: server (health route), client (placeholder page), PostgreSQL in Docker, `scripts/check.sh`, `scripts/guard-env.sh` and Git hooks.
- Phase 1: `server/src/db/pool.ts`, `001_init.sql` and `npm run migrate`. Checked by hand: migration runs twice without error; `users` and `readings` exist; duplicate slot, value 601 and unknown slot are rejected; deleting a user deletes their readings; dates come back as strings.

## Next
- Phase 2: Auth API.

## Phases
- [x] 0. Setup (see Skipped)
- [x] 1. Database
- [ ] 2. Auth API
- [ ] 3. Readings API
- [ ] 4. Reports API
- [ ] 5. Seed
- [ ] 6. Frontend
- [ ] 7. Docs and submission
- [ ] 8. Bonus (optional)

## Skipped or moved
- Claude Code hooks and the `phase-check` skill: skipped. `AGENTS.md` and the plan still mention them.
- `README.md`: moved to phase 7.

## Pending for the user
- Create the GitHub repo and push.
- Rename `master` to `main`.

## Decisions
- Features are checked by hand; the project has no tests.

## Open questions
- Does the assignment allow TypeScript, and agent files in the repo?
