---
description: "Task list for Slice 0 — Foundations (JOH-135)"
---

# Tasks: Slice 0 — Foundations

**Input**: Design documents from `specs/001-slice-0-foundations/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: The spec requires one trivial passing test per layer (S0-FR-020) plus the key-parity
test (S0-FR-014), the RLS guard (constitution principle 4) and the secret scan (S0-FR-033). These
are deliverables, so they are included.

**Organization**: six phases, each one PR and one Linear ticket (constitution principle 7). Each PR
names its Linear ticket ID in the title and uses the ticket's branch name (principle 13).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on an unfinished task)
- **[Story]**: spec user story (US1 merge gate, US2 devices and languages, US3 database pipeline,
  US4 clean start)
- **Owner**: marks a step only Johan can do (account, secret, device); the agent gives numbered
  steps in the PR

## Path Conventions

Mobile app at the repository root (`src/`, `__tests__/`), backend under `supabase/`, CI under
`.github/workflows/`, owner guides under `docs/owner/` (plan.md, Project Structure).

---

## Phase 1: Setup — App cleanup and tooling (PR 1)

**Purpose**: strip the starter template to the approved dependency register, put the app name in
one place, and add typecheck, lint and unit-test tooling.

**CI note**: CI does not exist yet; the PR shows local command output instead.

- [X] T001 Uninstall the template libraries listed under "Removed from the starter template" in plan.md (Dependency register) with `npm uninstall`, updating `package.json` and `package-lock.json`
- [X] T002 Delete template demo code and assets: `src/app/explore.tsx`, `src/components/`, `src/constants/`, `src/hooks/`, `src/global.css`, `scripts/reset-project.js`, and images in `assets/images/` not used by the app icon or Android adaptive icon
- [X] T003 Replace `app.json` with `app.config.ts`: single `APP_NAME = 'ChoreWars'` used for `name` and `extra.appName`; placeholder `ios.bundleIdentifier` and `android.package` constants; no `web` section; keep `owner`, `extra.eas.projectId`, `scheme`, icons, `typedRoutes`; no push, associated-domain or Sign in with Apple entries (S0-FR-005, S0-FR-006)
- [X] T004 Install `expo-dev-client` and `expo-build-properties` with `npx expo install`; set Android `minSdkVersion: 26` through the `expo-build-properties` plugin in `app.config.ts` (S0-FR-002, S0-FR-007, research R3)
- [X] T005 Ensure `.gitignore` excludes generated `ios/` and `android/` folders, `.env*`, and `.claude/settings.local.json`; add `.nvmrc` with `26`
- [X] T006 [P] Create `src/config/app.ts` exporting `appName` read from `expo-constants` (`extra.appName`)
- [X] T007 Replace `src/app/_layout.tsx` with a plain Expo Router `Stack` and `src/app/index.tsx` with a screen that shows only `appName` (no other text until Phase 4, principle 10)
- [X] T008 [P] Add lint and format: `npx expo lint` to generate `eslint.config.js` (`eslint-config-expo/flat`), then install `prettier`, `eslint-config-prettier`, `eslint-plugin-prettier`; add `eslint-plugin-prettier/recommended`, `.prettierrc`, `.prettierignore`; ignore `supabase/functions/`, `.specify/`, `ios/`, `android/` (research R7)
- [X] T009 [P] Add unit testing: install `jest`, `jest-expo`, `@types/jest`, `@testing-library/react-native`, `test-renderer`; `"jest": {"preset": "jest-expo"}` in `package.json`; add `jest` to `types` in `tsconfig.json` (research R6)
- [X] T010 Add `__tests__/home.test.tsx`: renders `src/app/index.tsx` and finds the app name (unit layer, S0-FR-020)
- [X] T011 Add `package.json` scripts `start` (`expo start --dev-client`), `typecheck`, `lint`, `format`, `test` per contracts/npm-scripts.md
- [X] T012 Update the Commands section of `CLAUDE.md` with the Phase 1 commands, and rewrite `AGENTS.md` so it matches the specs: no `eas update`/over-the-air updates (DL-31), local Xcode build for the iPhone (DL-21), npm only (DL-44), stop-and-ask rule for new libraries (principle 11) (S0-FR-061)
- [X] T013 Run `npx expo-doctor`, `npm run typecheck`, `npm run lint`, `npm test`; fix issues; paste the output into the PR description

**Checkpoint**: the app builds with only approved libraries; typecheck, lint and unit test pass locally.

---

## Phase 2: Foundational — Local Supabase and backend tests (PR 2)

**Purpose**: local Supabase with a trivial migration, the database and Edge Function test layers.
CI jobs in Phase 3 depend on this.

**CI note**: CI does not exist yet; the PR shows local command output instead. Needs Docker running.

- [X] T014 Install the Supabase CLI as a dev dependency (`npm install -D supabase`) and run `npx supabase init`, creating `supabase/config.jsonc` (this CLI version no longer writes `config.toml`); keep `"auth": {"enable_anonymous_sign_ins": false}` explicit (S0-FR-042, research R11)
- [X] T015 Create migration `supabase/migrations/<timestamp>_app_meta.sql` with the schema `app_meta` and function `app_meta.schema_version()` as defined in data-model.md (`app_meta`, `app_meta.schema_version()`), in one transaction; do not add `app_meta` to the API's exposed schemas in `supabase/config.jsonc` (S0-FR-040)
- [X] T016 [P] Add pgTAP test `supabase/tests/database/app_meta.test.sql`: function exists, returns non-empty text, `anon` and `authenticated` cannot execute it (data-model.md `app_meta.schema_version()`)
- [X] T017 [P] Add pgTAP test `supabase/tests/database/rls_guard.test.sql`: fails if any table in an API-exposed schema lacks row-level security (constitution principle 4, data-model.md "pgTAP guard")
- [X] T018 [P] Create Edge Function `supabase/functions/health/index.ts` per contracts/health-function.md (exported handler; `GET` → 200 `{"ok":true}`, other methods → 405)
- [X] T019 Create `supabase/functions/deno.json` with a `test` task and the `@std/assert` import (DL-45)
- [X] T020 [P] Add `supabase/functions/tests/health/handler.test.ts` calling the handler directly
- [X] T021 Add `supabase/functions/tests/health/gateway.test.ts` calling `GET /functions/v1/health` on local Supabase per contracts/health-function.md, with URL and anon key read from environment variables (never hard-coded)
- [X] T022 Add `scripts/fn-test.sh` that exports the local URL and anon key from `supabase status -o env` and runs `deno task test`; add scripts `db:start`, `db:stop`, `db:reset`, `db:test`, `fn:test` to `package.json` per contracts/npm-scripts.md
- [X] T023 Exclude `supabase/functions/` from `tsconfig.json`, Jest (`testPathIgnorePatterns`) and ESLint, since it is Deno code
- [X] T024 Update `CLAUDE.md` Commands with the database and Edge Function commands and the Deno/Docker prerequisites
- [X] T025 Run `npm run db:start`, `npm run db:reset`, `npm run db:test`, `npm run fn:test`, plus Phase 1 checks; paste the output into the PR description

**Checkpoint**: all four automated test layers except end-to-end pass locally.

---

## Phase 3: User Story 1 — CI and merge gate (Priority: P1) 🎯 MVP (PR 3)

**Goal**: every PR runs six checks; a failing check blocks the merge.

**Independent Test**: a trivial PR shows six passing checks; a PR with a deliberate failure in each
check cannot be merged (quickstart scenarios 2–3).

**CI note**: this PR adds the workflow, so its own run is the first CI run; branch protection can
only be turned on after it merges. Local output is shown as well.

- [X] T026 [US1] Create `.github/workflows/ci.yml` triggered on `pull_request` and `push` to `main` with no path filters (documentation-only PRs run every check), no secrets used by any job (S0-FR-032), read-only `permissions`, concurrency per branch, Node from `.nvmrc` with npm cache, and jobs `typecheck`, `lint`, `unit` per contracts/ci-checks.md
- [X] T027 [US1] Add the `database` job to `.github/workflows/ci.yml`: `supabase/setup-cli@v3` (version from lockfile), `supabase start` excluding services it does not need, `supabase test db`
- [X] T028 [US1] Add the `edge-functions` job to `.github/workflows/ci.yml`: `denoland/setup-deno@v2`, `supabase start` with the Edge runtime (if the started stack does not serve local functions, run `supabase functions serve` in the background first), `npm run fn:test`
- [X] T029 [US1] Add the `secrets` job to `.github/workflows/ci.yml` using `gitleaks/gitleaks-action` with full history checkout (S0-FR-033, research R12)
- [X] T030 [P] [US1] Write `docs/owner/branch-protection.md`: numbered steps to protect `main` (require a PR, require the six checks by job name, require branches up to date, block force pushes and deletion) and to turn on GitHub secret scanning and push protection (S0-FR-031)
- [X] T031 [US1] Update `CLAUDE.md` with the CI check names and the rule that all six must pass
- [X] T032 [US1] Owner: follow `docs/owner/branch-protection.md` after the PR merges. Agent then opens a throwaway PR with one deliberate failure per check (the secret-scan failure uses an obviously fake, generated token, never a real one), confirms each is blocked, notes the duration of a full passing run (under 15 minutes, S0-SC-001), records results in the Phase 3 Linear ticket, and closes the throwaway PR (S0-SC-002)

**Checkpoint**: merge gate live; every later PR is checked by CI.

---

## Phase 4: User Story 2 (part 1) — Languages (Priority: P2) (PR 4)

**Goal**: one visible string in English or Spanish, following the device, with an in-app override
and a dev-only pseudo-locale.

**Independent Test**: in the iOS Simulator, the greeting follows the device language and the
in-app control switches it; the choice survives a restart (quickstart scenarios 10–11).

- [X] T033 [US2] Install `expo-localization`, `i18next`, `react-i18next`, `intl-pluralrules`, `expo-sqlite` with `npx expo install` (approved, plan D2)
- [X] T034 [P] [US2] Create `src/i18n/en.json` and `src/i18n/es.json` with the keys in contracts/i18n.md (data-model.md "Translation catalogs"; Spanish neutral Latin American)
- [X] T035 [P] [US2] Create `src/i18n/pseudo.ts` generating the pseudo catalog from English (data-model.md "Translation catalogs", Pseudo row)
- [X] T036 [P] [US2] Create `src/i18n/types.d.ts` declaring i18next `CustomTypeOptions` from `en.json` (typed keys)
- [X] T037 [US2] Create `src/i18n/index.ts`: import `intl-pluralrules` first; initialize i18next; resolve the language per contracts/i18n.md; read and write the override with `expo-sqlite/kv-store` (data-model.md "Language preference": key `settings.language`, values `en`/`es`/`pseudo`; `pseudo` honored only when `__DEV__`)
- [X] T038 [US2] Update `src/app/_layout.tsx` to load `src/i18n/index.ts` before rendering, and `src/app/index.tsx` to show `home.greeting` and a language control (English, Español, Pseudo in dev builds) with accessibility labels and touch targets of at least 44 pt
- [X] T039 [P] [US2] Add `__tests__/i18n-parity.test.ts`: `es.json` has exactly the keys of `en.json` (S0-FR-014)
- [X] T040 [P] [US2] Add `__tests__/pseudo.test.ts`: every key is about 30% longer, bracketed and marked (S0-FR-012)
- [X] T041 [P] [US2] Add `__tests__/locale-resolution.test.ts`: `es-MX` and `es-AR` → `es`; `fr` → `en`; stored override wins; `pseudo` ignored outside dev builds (S0-FR-011)
- [X] T042 [US2] Extend `__tests__/home.test.tsx`: pressing Español changes the greeting to Spanish
- [X] T043 [US2] Run all checks locally and in the iOS Simulator (`npx expo run:ios`); attach screenshots of EN, ES and Pseudo to the PR

**Checkpoint**: bilingual home screen works in the Simulator; all CI checks green.

---

## Phase 5: User Story 3 — Dev database pipeline (Priority: P3) (PR 5)

**Goal**: after merge to `main`, CI applies pending migrations to the Free dev project and confirms
anonymous sign-ins are off.

**Independent Test**: merging this PR applies the Phase 2 migration to the dev project with no
manual schema step (quickstart scenarios 4–5).

- [X] T044 [P] [US3] Write `docs/owner/dev-supabase-setup.md`: numbered steps to create the Free dev project in us-east-1, confirm anonymous sign-ins are off, create the access token, and create GitHub environment `dev` with secrets `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD` and variable `SUPABASE_PROJECT_ID`; how to resume a paused project (S0-FR-043, research R14)
- [X] T045 [US3] Create `.github/workflows/deploy-dev-db.yml` per contracts/ci-checks.md: on push to `main` touching `supabase/migrations/**` or the workflow file itself (so merging this PR applies the Phase 2 migration), and on manual run; first step fails with a clear message if a secret or variable is missing; environment `dev`; no cancellation of in-progress runs; `supabase link`, `supabase db push --remote --dry-run`, `supabase db push --remote --yes` (S0-FR-041)
- [X] T046 [US3] Create `scripts/check-anon-signins.sh`: read the dev project's auth settings through the Supabase Management API using `SUPABASE_ACCESS_TOKEN` (field name confirmed from the API reference) and exit non-zero if anonymous sign-ins are enabled; call it as the last step of `.github/workflows/deploy-dev-db.yml` (S0-FR-042)
- [X] T047 [US3] Owner: follow `docs/owner/dev-supabase-setup.md` before this PR merges
- [X] T048 [US3] After merge, confirm the `deploy-dev-db` run succeeded and its log lists the applied migration; record it in the Phase 5 Linear ticket (S0-SC-003)

**Checkpoint**: migration pipeline live; anonymous sign-ins verified off locally and in dev.

---

## Phase 6: User Story 2 (part 2) and exit check — Device builds and end-to-end test (Priority: P2, P4) (PR 6)

**Goal**: dev builds on a real Android phone, the iOS Simulator and the owner's iPhone; a Maestro
flow; the Slice 0 exit criterion verified.

**Independent Test**: quickstart scenarios 6–9 and 12–15.

- [X] T049 [US2] Create `eas.json` with a `development` profile (`developmentClient: true`, `distribution: "internal"`, Android APK) (research R5)
- [X] T050 [US2] Add `package.json` scripts `ios` (`expo run:ios`), `ios:device` (`expo run:ios --device`), `android:build` (`npx eas-cli build --profile development --platform android`), `e2e` (Maestro with analytics off) per contracts/npm-scripts.md
- [X] T051 [P] [US2] Add `.maestro/smoke.yaml`: launch the app, assert the English greeting, tap Español, assert the Spanish greeting (end-to-end layer, S0-FR-020)
- [X] T052 [P] [US2] Write `docs/owner/device-builds.md`: numbered steps for Android (EAS build, QR install, same Wi-Fi as the Mac, `npm start`), iOS Simulator, iPhone with the free Apple ID (Xcode account, Personal Team, Developer Mode, trusting the certificate), the 7-day reinstall command, Maestro and Java install, and troubleshooting (S0-FR-050 to S0-FR-053)
- [X] T053 [US2] Agent runs `npm run ios` and `npm run e2e` on the Mac; paste the Maestro output into the PR
- [ ] T054 [US2] Owner: install on the Android phone and the iPhone using `docs/owner/device-builds.md`, switch EN/ES on each, and confirm in the PR (S0-SC-004, S0-SC-005)
- [X] T055 [US4] Write `specs/001-slice-0-foundations/exit-check.md` recording each Slice 0 exit criterion with its evidence: CI run links, deploy run link, device confirmations, gitleaks result, empty diff of the six top-level spec files against commit `eabeaa9`, and `package.json` compared with the plan's dependency register (S0-SC-006, S0-SC-007)
- [X] T056 Update `CLAUDE.md` Commands with the device and end-to-end commands

**Checkpoint**: Slice 0 exit criterion met; owner signs off in the PR.

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → Phase 3 (CI needs the scripts and tests from Phases 1–2).
- Phases 4 and 5 both need Phase 3 merged (so CI checks them); they do not depend on each other.
- Phase 6 needs Phase 4 (languages to show on devices); its exit check (T055) also needs Phase 5.
- Owner steps: T032 after PR 3 merges; T047 before PR 5 merges; T054 during PR 6.

## Parallel Opportunities

- Phase 1: T006, T008, T009 touch different files.
- Phase 2: T016, T017, T018, T020 after T014–T015.
- Phase 4: T034, T035, T036, then T039, T040, T041 in parallel after T037.
- Phase 6: T051 and T052 in parallel.
- PR 4 and PR 5 can be reviewed in either order.

## Implementation Strategy

1. MVP = Phases 1–3: the merge gate (US1) protects everything after it.
2. Then US2 languages (Phase 4) and US3 database pipeline (Phase 5).
3. Phase 6 brings the devices and closes Slice 0 with the exit check (US4).
4. Stop after each PR; the owner reviews and merges, then provides the next Linear ticket.

## Requirement coverage

| Spec requirement | Tasks |
|---|---|
| S0-FR-001 to S0-FR-007 | T001–T005, T007 |
| S0-FR-010 to S0-FR-014 | T033–T042 |
| S0-FR-020 to S0-FR-022 | T010, T016–T022, T051 |
| S0-FR-030 to S0-FR-033 | T026–T030, T032 |
| S0-FR-040 to S0-FR-043 | T014, T015, T044–T046 |
| S0-FR-050 to S0-FR-053 | T049–T054 |
| S0-FR-060 to S0-FR-062 | T012, T055 (and scope of all phases) |
