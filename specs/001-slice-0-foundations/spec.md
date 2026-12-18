# Feature Specification: Slice 0 — Foundations

**Feature Branch**: `jmarchan/joh-135-slice-0-foundations-spec-plan-tasks` (Linear JOH-135)

**Created**: 2026-12-18

**Status**: Draft

**Input**: User description: "Slice 0: Foundations (Linear JOH-135). Expo app with TypeScript strict and
Expo Router, dev builds only, npm, no over-the-air updates; only PRD §7 libraries, template extras
stripped; i18n scaffolding EN/ES plus a +30% pseudo-locale; CI running typecheck, lint, unit,
database and Edge Function tests with merge blocked on failure; local Supabase in CI, Free dev
project linked, migrations applied from CI, anonymous sign-ins off; one trivial test per test
layer; dev builds on a real Android phone, the iOS Simulator and the owner's iPhone via a free
Personal Team; no secrets in the repo. Done = decisions-and-risks §6.1 Slice 0 exit criterion."

**Sources**: `specs/PRD.md` §7, §8, §9 item 1; `specs/decisions-and-risks.md` §6.1 and DL-21,
DL-23, DL-24, DL-28, DL-31, DL-42 to DL-45, DL-48; owner decision of 2026-12-18 (strip unused
template libraries).

**ID note**: requirement IDs in this file use the prefix `S0-` (`S0-FR-001`, `S0-SC-001`) so they
are never confused with product requirement IDs in `specs/PRD.md` (`FR-001` is parent sign-up).

**Why technology names appear here**: Slice 0 builds the toolchain itself. The tools named below
are fixed by PRD §7 and its decisions, so they are requirements, not design choices. How they are
wired together is left to the plan.

## User Scenarios & Testing *(mandatory)*

Actors: **Owner** (Johan; reviews and merges, handles accounts, secrets and devices) and
**Agent** (writes the code in later slices).

### User Story 1 - Every change is checked before it can merge (Priority: P1)

The owner opens or receives a pull request. Without doing anything, he sees automated checks run
for typecheck, lint, unit tests, database tests and Edge Function tests. If any check fails, the
merge button stays blocked. This is what lets a non-coding owner trust agent-written code
(constitution principle 2).

**Why this priority**: every later slice depends on this gate; without it no other guarantee holds.

**Independent Test**: open a trivial PR and see all six checks pass; push a deliberate failure in
one check and see the merge blocked.

**Acceptance Scenarios**:

1. **Given** branch protection is on for `main`, **When** a PR is opened, **Then** typecheck, lint,
   unit, database and Edge Function checks, plus the secret scan (S0-FR-033), all run automatically
   and report a result on the PR.
2. **Given** a PR where one of those checks fails, **When** the owner tries to merge, **Then** the
   merge is blocked until the check passes.
3. **Given** a trivial PR with no failures, **When** the checks finish, **Then** all six pass and
   the PR can be merged.

---

### User Story 2 - The app runs on the family's real devices, in two languages (Priority: P2)

The owner installs a development build on his Android phone, runs it in the iOS Simulator, and
installs it on his own iPhone with his free Apple ID. On each, the app opens to a screen showing a
greeting in the device's language (English or Spanish), and an in-app control switches it between
English and Spanish. When the iPhone build expires after 7 days, he reinstalls it with one command.

**Why this priority**: proves the app can be built and installed on every target without a paid
Apple account (DL-21), and that bilingual text works from day one (NFR-005).

**Independent Test**: install on each of the three targets, change the in-app language, and see
the visible string change.

**Acceptance Scenarios**:

1. **Given** a phone set to English, **When** the app opens, **Then** the visible string is in
   English.
2. **Given** a phone set to Spanish (any Spanish region), **When** the app opens, **Then** the
   visible string is in neutral Latin American Spanish.
3. **Given** a phone set to a language other than English or Spanish, **When** the app opens,
   **Then** the visible string is in English.
4. **Given** the app is open, **When** the owner picks the other language in the app, **Then** the
   string changes immediately, and the choice is still applied after the app is closed and
   reopened.
5. **Given** a development build with the pseudo-locale selected, **When** the screen is shown,
   **Then** the string is about 30% longer, visibly marked as pseudo text, and not cut off.
6. **Given** the iPhone build has expired after 7 days, **When** the owner runs the documented
   reinstall command with the iPhone connected, **Then** a fresh build is installed and opens.
7. **Given** any of the three targets, **When** the app is inspected, **Then** it shows the
   placeholder app name "ChoreWars", taken from a single configuration value.

---

### User Story 3 - Database changes flow from code to the dev project (Priority: P3)

The agent adds a versioned migration in a PR. CI applies it to a throwaway local database and runs
the database tests. After the owner merges, CI applies the same migration to the Free dev project.
Nobody edits the schema by hand (constitution principle 3).

**Why this priority**: every later slice adds tables; the pipeline must exist before Slice 1.

**Independent Test**: merge a PR with one trivial migration and confirm it is applied to the dev
project by CI, with no manual step.

**Acceptance Scenarios**:

1. **Given** a PR containing a new migration, **When** CI runs, **Then** the migration is applied
   to a fresh local database and the database tests run against it.
2. **Given** that PR is merged to `main`, **When** CI runs on `main`, **Then** the migration is
   applied to the dev project and the run reports success.
3. **Given** a migration that fails to apply, **When** CI runs, **Then** the run fails visibly and
   the dev project is left unchanged.
4. **Given** the local and dev projects, **When** their auth settings are checked, **Then**
   anonymous sign-ins are disabled in both (DL-24).

---

### User Story 4 - A clean, safe starting point (Priority: P4)

The owner can check that the repository holds no secrets, contains only libraries he approved, and
that the six source spec files were not changed. The agent finds accurate instructions in the repo
(commands, conventions) that do not contradict the specs.

**Why this priority**: protects children's data and the owner's accounts (PRIV-003, PRIV-011,
constitution principles 6, 11, 12) before any product code exists.

**Independent Test**: run the secret check and the dependency review; compare the six spec files
with the owner's committed version.

**Acceptance Scenarios**:

1. **Given** the repository, **When** it is scanned for secrets, **Then** none are found, and
   every secret the project needs is listed by name with where the owner enters it.
2. **Given** the app's dependency list, **When** it is reviewed, **Then** every library is named in
   PRD §7 or approved by the owner in the Slice 0 plan; the starter-template extras are gone; there
   is no over-the-air update client.
3. **Given** the commit where the owner added the specs, **When** the six top-level files in
   `specs/` are compared with it, **Then** they are unchanged, and Spec Kit files exist only in its
   own folders.
4. **Given** the repository's agent instructions, **When** they are read, **Then** they list the
   real install, typecheck, lint, test and run commands and do not recommend anything the specs
   forbid (for example over-the-air updates).

---

### Edge Cases

- The iPhone build stops opening after 7 days (free signing). Reinstall is one command; the owner's
  guide says so.
- The free Apple ID allows only a few apps and app IDs per week; the app uses one fixed identifier
  so reinstalls do not use up new IDs.
- A Free dev project pauses after a period of inactivity; the CI deploy then fails with a clear
  message and the owner's guide explains how to resume it.
- Device language is Spanish with a region (for example es-MX, es-AR, es-ES): all show the one
  neutral Latin American Spanish text.
- A translation key exists in English but is missing in Spanish: English is shown, and the missing
  key is caught by an automated check rather than at runtime.
- A required CI secret is missing (for example in a PR from a branch without access): the dev-project
  deploy step reports that the secret is missing; the six PR checks do not need any secret.
- Docker is not running on the owner's Mac: local database commands fail with a clear message;
  CI is unaffected.
- A PR changes only documentation: all six checks still run and must pass.

## Requirements *(mandatory)*

### Functional Requirements

**App foundation**

- **S0-FR-001**: The app MUST be an Expo (React Native) app with TypeScript in strict mode and Expo
  Router, managed with npm (PRD §7, DL-44).
- **S0-FR-002**: The app MUST run only as a development build; it MUST NOT rely on Expo Go
  (PRD §7).
- **S0-FR-003**: The app MUST NOT contain an over-the-air update client (DL-31).
- **S0-FR-004**: Every app dependency MUST be named in PRD §7 or approved by the owner in the
  Slice 0 plan, each checked against PRIV-003 and PRIV-011. Starter-template libraries and web
  configuration not covered by either MUST be removed (owner decision 2026-12-18).
- **S0-FR-005**: The app's display name MUST come from one configuration value, set to "ChoreWars"
  (PRD §11).
- **S0-FR-006**: The app MUST NOT declare push notifications, associated domains (universal links)
  or Sign in with Apple capabilities in Slice 0 (DL-21).
- **S0-FR-007**: The app's minimum OS versions MUST be iOS 16 and Android 8 (API 26), or Expo's own
  minimum if higher (NFR-001).

**Languages**

- **S0-FR-010**: Every user-facing string MUST come from translation catalogs for English and
  neutral Latin American Spanish, using i18next, react-i18next and expo-localization with typed
  keys (DL-28, constitution principle 10).
- **S0-FR-011**: The app language MUST follow the device language, fall back to English for
  unsupported languages, and offer an in-app override that takes effect immediately and persists
  across restarts (NFR-005).
- **S0-FR-012**: A pseudo-locale MUST be available in development builds that makes each string
  about 30% longer and visibly marked, so layouts can be checked for longer text (NFR-005). It MUST
  NOT be selectable in release builds.
- **S0-FR-013**: The home screen MUST show at least one visible translated string and the language
  control.
- **S0-FR-014**: An automated test MUST fail when a key in one language catalog is missing from the
  other.

**Testing**

- **S0-FR-020**: The repo MUST have one trivial passing test in each layer: unit/component (Jest +
  React Native Testing Library), end-to-end (Maestro), database (pgTAP via `supabase test db`,
  DL-42) and Edge Function (Deno test runner, DL-45).
- **S0-FR-021**: Database and Edge Function tests MUST run against a local Supabase instance in
  Docker, never against the dev project (DL-23).
- **S0-FR-022**: The repo MUST include at least one trivial Edge Function for the Edge Function
  test to exercise. It MUST NOT implement any product behavior.

**CI and merge gate**

- **S0-FR-030**: On every PR, CI MUST run five checks: typecheck, lint (ESLint with
  `eslint-config-expo` plus Prettier, DL-43), unit tests, database tests and Edge Function tests
  (constitution principle 2, DL-48).
- **S0-FR-031**: The owner MUST receive step-by-step instructions to turn on branch protection for
  `main` that requires all six checks (the five above plus the secret scan of S0-FR-033) to pass before merging.
- **S0-FR-032**: The six PR checks MUST NOT need any secret.
- **S0-FR-033**: CI MUST fail when a secret-like value is committed (constitution principle 6).

**Database pipeline**

- **S0-FR-040**: All schema changes MUST be versioned migrations in the repo; the repo MUST include
  one trivial migration that creates no product tables (constitution principle 3).
- **S0-FR-041**: After a merge to `main`, CI MUST apply pending migrations to the Free dev project.
  A failed migration MUST fail the run and leave the dev project unchanged.
- **S0-FR-042**: Anonymous sign-ins MUST be disabled in the local configuration and in the dev
  project (DL-24).
- **S0-FR-043**: The owner MUST receive the exact name of every secret CI needs and where to enter
  it. No secret value is written in the repo, chat, logs or fixtures.

**Device builds**

- **S0-FR-050**: The owner MUST be able to install the development build on a real Android phone.
- **S0-FR-051**: The development build MUST run in the iOS Simulator.
- **S0-FR-052**: The owner MUST be able to build the app locally with Xcode on his Mac and install it
  on his iPhone with a free Apple ID (Personal Team), and reinstall it later with one command
  (DL-21).
- **S0-FR-053**: The owner MUST receive numbered steps for each device setup, written for a
  non-developer, including the one-time steps (developer mode, trusting the developer profile).

**Repository hygiene**

- **S0-FR-060**: The six top-level files in `specs/` MUST stay unchanged; Spec Kit output MUST live
  only in its own subfolders (constitution principle 12).
- **S0-FR-061**: The repo's agent instruction files (`CLAUDE.md`, `AGENTS.md`) MUST list the real
  commands and MUST NOT contradict the specs.
- **S0-FR-062**: No product feature (sign-up, households, chores, scoring) is built in this slice.

### Key Entities

- **Translation catalog**: the set of user-facing strings for one language (English, Spanish,
  pseudo), keyed by the same typed keys.
- **Migration**: a versioned, ordered database change kept in the repo and applied by CI.
- **Language preference**: the user's in-app language choice, stored on the device only.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **S0-SC-001**: On a trivial PR, 6 of 6 required checks run and pass, and the full PR run
  finishes in under 15 minutes.
- **S0-SC-002**: For each of the 6 checks, a PR with a deliberate failure in that check cannot be
  merged (6 of 6 blocked).
- **S0-SC-003**: One migration merged to `main` is applied to the dev project by CI with 0 manual
  schema steps.
- **S0-SC-004**: The app opens on 3 of 3 targets (real Android phone, iOS Simulator, owner's
  iPhone) and switches between English and Spanish on each.
- **S0-SC-005**: The owner reinstalls the expired iPhone build with 1 command, in under 10 minutes
  after the first setup.
- **S0-SC-006**: 0 secrets found in the repository; 0 changes to the six top-level spec files.
- **S0-SC-007**: 100% of app dependencies are named in PRD §7 or approved in the plan.
- **S0-SC-008**: With the pseudo-locale on, the visible string is shown in full, with no cut-off
  or overlap.

## Assumptions

- The Slice 0 exit criterion in `specs/decisions-and-risks.md` §6.1 is the definition of done.
  Slice 0 has no product acceptance criteria (AC-xxx) of its own; AC-088 and AC-089 (languages)
  belong to Slice 6, and this slice only lays their groundwork.
- The end-to-end (Maestro) test runs on the owner's Mac against a simulator or emulator. It is not
  one of the required CI checks, which are the five from PRD §8 rule 2 plus the secret scan.
- Migrations reach the dev project only after a merge to `main`, not from open PRs, so unreviewed
  schema changes never reach a shared database.
- The language preference is stored on the device only, never on a server.
- The app's bundle and package identifiers are placeholders that can still change before Slice 2,
  when store and domain setup begins.
- The owner has already created the Expo account (the app config names one) and will create the
  GitHub repository, the Free Supabase dev project (region us-east-1, DL-22) and any secrets. The
  agent never creates accounts or signs in.
- The owner's Mac has Docker, Xcode and Node installed; the plan lists any other local tools
  (Supabase CLI, Deno, Maestro, Android tooling) with install steps.
- Whether the Android build is made in the cloud (EAS) or locally is a plan decision; both are
  allowed.
