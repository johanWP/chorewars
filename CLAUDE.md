# ChoreWars (working name)

<!-- Maintainer notes (stripped before Claude reads the file):
     Keep under 200 lines. Add a line only if Claude cannot learn it from the code,
     or after correcting the same mistake twice.
     After Slice 0: fill in the Commands section with the real commands.
     When the paid Apple account is bought (DL-21): delete the Apple bullet. -->

Family chores points app. Expo (React Native) + Supabase. The owner, Johan, does not write code: he reviews specs, plans and PRs, and handles accounts, secrets and devices.

## Source of truth

- The six top-level files in `specs/` (`PRD.md`, `data-model.md`, `acceptance-criteria.md`, `decisions-and-risks.md`, `changelog.md`, `backlog.md`) are read-only copies. Never edit them; describe the change and Johan will make it.
- Spec Kit output goes only in subfolders of `specs/`.
- Before changing product behavior, read the matching requirement and its acceptance criteria. Name their IDs in tests and PRs.
- Before implementing, read `.specify/memory/constitution.md`.
- `backlog.md` items are not in scope.

## Rules the code may not show yet

- Scoring, week lock, daily cap, chore assignment, member limits and authorization live in the database/server layer. The client only displays.
- Schema changes go through versioned migrations. No manual schema edits.
- Every table has RLS, with a test proving cross-household access is denied.
- Every user-facing string goes through i18n, in English and neutral Latin American Spanish.
- Users include children. No new third-party SDK or service without Johan's approval in the plan, checked against PRIV-003 and PRIV-011.
- "ChoreWars" is a placeholder name. Keep it in one config value.
- Use dev builds, not Expo Go.
- There is no paid Apple Developer account until the family prototype test passes (DL-21). Do not suggest buying it earlier. Free signing cannot use push notifications, universal links or Sign in with Apple.

## Git and tracking

- Linear is the only tracker. Do not use `/speckit.taskstoissues` or Spec Kit's git extension.
- Use the Linear ticket's branch name exactly, and put the ticket ID in the PR title.
- One PR per `tasks.md` phase or user story. Stop after opening it.

## Commands

Node 26 (`nvm use` reads `.nvmrc`). npm only.

| Task | Command |
|---|---|
| Install | `npm install` |
| Typecheck | `npm run typecheck` |
| Lint (ESLint + Prettier rules; fails on any warning) | `npm run lint` |
| Format | `npm run format` |
| Unit tests | `npm test` |
| One test file | `npm test -- __tests__/home.test.tsx` |
| One test by name | `npm test -- -t "shows the app name"` |
| Start the dev server (for dev builds, not Expo Go) | `npm start` |
| Project health check | `npx expo-doctor` |
| Start local Supabase (needs Docker running) | `npm run db:start` |
| Stop local Supabase | `npm run db:stop` |
| Recreate the local database from migrations | `npm run db:reset` |
| Database tests (pgTAP) | `npm run db:test` |
| One database test file | `npx supabase test db supabase/tests/database/app_meta.test.sql` |
| Edge Function tests (Deno; local Supabase must be running) | `npm run fn:test` |
| Build and run in the iOS Simulator | `npm run ios` |
| Build and install on the iPhone (also the 7-day reinstall) | `npm run ios:device` |
| Android dev build in the cloud (EAS) | `npm run android:build` |
| End-to-end test (Simulator app and dev server running) | `npm run e2e` |
| New migration | `npx supabase migration new <name>` |

Database and Edge Function tests need Docker Desktop running and Deno installed (`brew install deno`). They only ever use local Supabase, never the dev project. The Supabase config file is `supabase/config.jsonc` (this CLI version no longer uses `config.toml`).

Device setup, including Maestro and Java, is in `docs/owner/device-builds.md`. CI does not run the end-to-end test.

Adding a library: only after the owner approves it in the plan (PRD §8 rule 11). Use `npx expo install <package>`. `.npmrc` sets `legacy-peer-deps=true`, so npm does **not** install peer dependencies on its own: if a library needs a peer, add it by name and list it in the PR.

## Done means

Typecheck, lint, unit tests and database tests pass, and you show the command output. If something could not be run, say so.

CI (`.github/workflows/ci.yml`) runs six checks on every PR: `typecheck`, `lint`, `unit`, `database`, `edge-functions` and `secrets`. All six must pass before a merge. Do not rename the jobs: branch protection refers to them by name.

## Secrets and accounts

Never write a secret into the repo, chat, logs or fixtures. Give Johan the secret's name and where to enter it. Never create accounts or sign in for him.

## Stop and ask when

- A requirement is ambiguous, two spec files disagree, or a `[VERIFY]` item blocks the work.
- A step needs a secret, account, paid plan, store console or physical device.
- A check fails twice for the same reason.

## Reporting to Johan

Plain language, no filler. At each stop: what you did and what he must decide or check. For decisions, give 2-3 options, recommendation first, with pros, cons and confidence (high, moderate, low). For manual work, give numbered steps.
