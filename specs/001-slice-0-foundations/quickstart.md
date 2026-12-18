# Quickstart: validating Slice 0

Steps for the owner and the agent to prove the Slice 0 exit criterion
(`specs/decisions-and-risks.md` §6.1). Commands are defined in
[contracts/npm-scripts.md](./contracts/npm-scripts.md); CI jobs in
[contracts/ci-checks.md](./contracts/ci-checks.md).

## Prerequisites on the owner's Mac (one time)

1. Docker Desktop running; Node 26 (`nvm use`); Xcode 26.4+ with an iOS Simulator.
2. Deno: `brew install deno`.
3. Maestro and Java: install steps given in the phase 6 PR.
4. `npm install` (also installs the pinned Supabase CLI).

## Accounts and secrets (owner creates; the agent never sees values)

| Name | Kind | Where to create / enter |
|---|---|---|
| GitHub repository | account item | github.com, public repository on the free plan (plan D1) |
| Supabase dev project | account item | supabase.com, Free plan, region us-east-1 (DL-22) |
| `SUPABASE_ACCESS_TOKEN` | secret | Supabase: Account > Access Tokens. GitHub: repo > Settings > Environments > `dev` > secrets |
| `SUPABASE_DB_PASSWORD` | secret | Set when creating the dev project. GitHub: environment `dev` secrets |
| `SUPABASE_PROJECT_ID` | variable (not secret) | Supabase project URL/settings. GitHub: environment `dev` variables |
| Expo account | account item | Already exists (app config owner); needed for the Android EAS build |
| Apple ID (free) | account item | Owner's own; added to Xcode > Settings > Accounts |

## Validation scenarios

| # | Scenario | How | Expected |
|---|---|---|---|
| 1 | Local checks pass | `npm run typecheck && npm run lint && npm test && npm run db:start && npm run db:test && npm run fn:test` | All pass |
| 2 | PR checks run | Open a trivial PR | Six checks run and pass; under 15 minutes |
| 3 | Failing check blocks merge | Push a deliberate failure for each check type on a test PR, then revert | Merge blocked each time |
| 4 | Migration reaches dev | Merge the phase 5 PR | `deploy-dev-db` run succeeds; `app_meta.schema_version()` exists in the dev project |
| 5 | Anonymous sign-ins off | `deploy-dev-db` verify step; dashboard Authentication > Sign In / Providers | Off in both local and dev |
| 6 | Android phone | `npm run android:build`, scan the QR code on the phone, install, `npm start` | App opens; language switch works |
| 7 | iOS Simulator | `npm run ios` | App opens; language switch works |
| 8 | iPhone (Personal Team) | Connect the iPhone, `npm run ios:device` | App opens; language switch works |
| 9 | 7-day reinstall | Same command after expiry | Fresh build installs and opens |
| 10 | Languages | Device in Spanish; device in French; in-app switch; restart | ES; EN; switches; choice kept |
| 11 | Pseudo-locale | Dev build, select Pseudo | Longer bracketed text, not cut off |
| 12 | End-to-end | Simulator running, `npm run e2e` | Maestro flow passes |
| 13 | No secrets | `secrets` CI job | Pass |
| 14 | Specs untouched | `git diff --stat eabeaa9 -- specs/PRD.md specs/data-model.md specs/acceptance-criteria.md specs/decisions-and-risks.md specs/changelog.md specs/backlog.md` | Empty output |
| 15 | Approved libraries only | Compare `package.json` with the plan's dependency register | Every entry listed and approved |
