# Implementation Plan: Slice 0 — Foundations

**Branch**: `jmarchan/joh-135-slice-0-foundations-spec-plan-tasks` (Linear JOH-135) | **Date**: 2026-12-18 | **Spec**: [spec.md](./spec.md)

## Summary

Turn the Expo starter app into the project's foundation: strip unused template libraries, add a
bilingual (EN/ES + pseudo) home screen, add one trivial test per layer, add local Supabase with a
trivial migration and Edge Function, run five required checks plus a secret scan on every PR, push
migrations to the Free dev project after merge, and produce dev builds for a real Android phone, the
iOS Simulator and the owner's iPhone (free Personal Team). Every choice follows PRD §7; the
research behind each is in [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript ~6.0 (strict), Node 26 (owner's Mac; pinned in `.nvmrc`), Deno 2.x
for Edge Functions, SQL (Postgres via Supabase)

**Primary Dependencies**: Expo SDK 58, Expo Router 58, React Native 0.88, i18next, react-i18next,
expo-localization, expo-sqlite, expo-dev-client (full list: Dependency register below)

**Storage**: device: `expo-sqlite/kv-store` for the language preference only. Server: local
Supabase (Docker) for tests; Free dev project (us-east-1) for applied migrations. No product tables.

**Testing**: Jest + jest-expo + React Native Testing Library (unit/component); pgTAP via
`supabase test db` (database); Deno test runner (Edge Functions); Maestro (end-to-end, local)

**Target Platform**: iOS 16.4+ (Expo SDK 58 minimum, above NFR-001's iOS 16); Android 8+ (API 26,
set explicitly). Development builds only.

**Project Type**: mobile app + Supabase backend in one repository

**Performance Goals**: full PR check run under 15 minutes (S0-SC-001)

**Constraints**: no secrets in repo; the six PR checks need no secrets; no over-the-air update
client; no push, associated domains or Sign in with Apple capabilities; nothing sent from devices
to Expo services (PRIV-003)

**Scale/Scope**: one screen, one translated string plus a language control; one migration; one Edge
Function; one test per layer

## Constitution Check

*Gate before Phase 0 and re-checked after Phase 1: **PASS**. Owner decisions D1–D3 recorded below.*

| # | Principle | How this plan complies |
|---|---|---|
| 1 | Requirement and AC coverage | Slice 0 has no product requirement IDs or ACs (spec Assumptions). Each `S0-` requirement maps to a task and a check. |
| 2 | Merge gate | Five required checks on every PR (contracts/ci-checks.md). Merges blocked by branch protection on the public repository (D1). |
| 3 | Versioned migrations only | `supabase/migrations/` is the only schema path; CI applies it; no dashboard edits. |
| 4 | RLS everywhere | No tables yet. A pgTAP test fails if any table in an exposed schema lacks RLS, so the guard exists before the first table. |
| 5 | Scoring/lock edge cases | Not applicable (no scoring in Slice 0). |
| 6 | No committed secrets | gitleaks on every PR; secrets only in GitHub Actions secrets; named in quickstart.md. |
| 7 | Small, tracked work | Six phases, one PR each (below). |
| 8 | Stop and ask | Decisions D1–D3 resolved by the owner; no `[VERIFY]` item touches Slice 0. |
| 9 | Owner gates | This is gate 2. |
| 10 | i18n | The only user-facing strings live in EN/ES catalogs; a key-parity test. |
| 11 | SDK approval | Every package listed below with a PRIV-003 / PRIV-011 check; approved by the owner (D2). |
| 12 | Read-only specs | Output only under `specs/001-slice-0-foundations/`; diff check in quickstart.md. |
| 13 | Linear branch names | Each phase PR uses its Linear ticket's branch. |

## Dependency register (for owner approval — principle 11)

PRIV-003: no third-party SDK in kid sessions except listed platform services; no analytics or crash
reporting; no device traffic to Expo services. PRIV-011: no ad SDK; purchase SDK parent-only.
"Runtime" packages ship inside the app; "Dev" packages only run on the Mac or in CI.

### Kept from the starter template (runtime)

| Package | Why | Named in PRD §7? | PRIV-003 / PRIV-011 |
|---|---|---|---|
| expo | The Expo SDK itself | Yes (App) | Expo modules; no network by themselves. OK |
| expo-router | Navigation | Yes (App) | No network. OK |
| react, react-native | The UI framework | Yes (React Native) | OK |
| expo-constants | Required by Expo Router; reads app config (app name) | Router dependency | No network. OK |
| expo-linking | Required by Expo Router | Router dependency | No network. OK |
| expo-status-bar | In Expo Router's required install list | Router dependency | No network. OK |
| react-native-safe-area-context | Required by Expo Router | Router dependency | No network. OK |
| react-native-screens | Required by Expo Router | Router dependency | No network. OK |
| expo-system-ui | Needed for light/dark appearance on Android | Expo module | No network. OK |

### Removed from the starter template

Removed from our direct dependencies and from the app: `@expo/ui`, `expo-device`, `expo-image`,
`expo-splash-screen`, `expo-symbols`, `expo-web-browser`, `react-dom`, `react-native-web`,
`react-native-gesture-handler`, `react-native-reanimated`, `react-native-worklets`; the `web`
section of `app.json`; the template's demo screens, components and assets.

Removed from our direct dependencies but **still in the app**, because they are hard dependencies
of libraries we keep (corrected in JOH-156 after checking the installed packages):
`expo-glass-effect` (required by `expo-router`; an Apple visual-effect module, no network calls)
and `expo-font` (required by `expo`).

`react-native-gesture-handler`, `react-native-reanimated`, `react-native-worklets` and `react-dom`
are peers of Expo Router's own drawer and web-tab dependencies, and npm installs peers on its own.
`.npmrc` sets `legacy-peer-deps=true` to keep them out (owner-approved, D4). Native libraries
linked on iOS and Android after this: `expo`, `react-native-safe-area-context`,
`react-native-screens`.

### Added — runtime (ships in the app)

| Package | Why | Named in PRD §7? | PRIV-003 / PRIV-011 |
|---|---|---|---|
| expo-dev-client | Makes the dev build (debug builds only; not in release builds) | No — approved (D2) | Debug builds on owner's devices only; we never sign in to Expo from it; not in release builds. OK |
| expo-localization | Device language | Yes (DL-28) | No network. OK |
| i18next | Translations | Yes (DL-28) | Pure JS, no network. OK |
| react-i18next | React bindings for i18next | Yes (DL-28) | Pure JS, no network. OK |
| intl-pluralrules | Polyfill: Hermes lacks `Intl.PluralRules` (research R8) | No — approved (D2) (DL-28 asked the plan to check) | Pure JS, no network. OK |
| expo-sqlite | Store the language choice (`kv-store`); later the offline queue | Yes (DL-27) | Local database only. OK |

### Added — build configuration only (no runtime code)

| Package | Why | Named in PRD §7? | PRIV-003 / PRIV-011 |
|---|---|---|---|
| expo-build-properties | Set Android minimum to API 26 (NFR-001) | No — approved (D2) | Config plugin; nothing runs in the app. OK |

### Added — development and CI only (never in the app)

| Package / tool | Why | Named in PRD §7? |
|---|---|---|
| jest, jest-expo, @types/jest | Unit test runner and Expo preset | Yes (Jest) |
| @testing-library/react-native, test-renderer | Component tests (`test-renderer` is its required peer) | Yes (RNTL) |
| eslint, eslint-config-expo, prettier, eslint-config-prettier, eslint-plugin-prettier | Lint and format | Yes (DL-43) |
| @react-native/jest-preset | Required peer of `jest-expo`; must be added by hand because of `legacy-peer-deps` (D4) | No — approved (D4) |
| eslint, pinned to version 9 | Version 10 crashes `eslint-plugin-react`, which Expo's lint config uses | Yes (DL-43) |
| supabase (CLI, npm dev dependency) | Local Supabase, migrations, `supabase test db`; pins one CLI version for Mac and CI | Yes (Supabase, DL-42) |
| Deno + `@std/assert` (Deno standard library) | Edge Function tests | Yes (DL-45) |
| Maestro CLI (on the Mac) | End-to-end test | Yes (Maestro) |
| eas-cli (run with `npx`, not installed) | Android dev build | Yes (EAS Build) |
| gitleaks (GitHub Action) | Secret scan in CI | No — approved (D2); runs only in CI |
| GitHub Actions: `actions/checkout`, `actions/setup-node`, `supabase/setup-cli@v3`, `denoland/setup-deno@v2`, `gitleaks/gitleaks-action` | CI building blocks | Yes (GitHub Actions) |

No analytics, crash reporting, ad, purchase or over-the-air update package is added.

## Owner decisions (2026-12-18, gate 2)

**D1. Public GitHub repository on the free plan (option B).** Branch protection with required checks
is free for public repositories (research R13). Accepted consequences: specs, code and commit author
emails are public. Before the first push, the agent checks every tracked file for personal data.
GitHub's own secret scanning and push protection are also turned on (free for public repositories).

**D2. Approved** outside PRD §7: `expo-dev-client`, `intl-pluralrules`, `expo-build-properties`,
gitleaks (CI only), `test-renderer` (test-only peer).

**D3. Android dev build through EAS cloud build** (research R5); local build documented as fallback.

**D4 (JOH-156, 2026-12-21). Approved by the owner:** keep `.npmrc` with `legacy-peer-deps=true`
(see the removal list above); add `@react-native/jest-preset` and pin ESLint to 9 as dev-only
dependencies; record that `expo-glass-effect` cannot be removed.

## Design overview

- **App name in one place**: `app.config.ts` holds `APP_NAME = 'ChoreWars'` and passes it to the
  native display name and to `extra.appName`; the app reads it through `expo-constants`. Bundle and
  package identifiers are placeholders in the same file.
- **i18n**: `src/i18n/` holds `en.json`, `es.json`, a `pseudo.ts` generator, locale resolution and
  the stored override (contracts/i18n.md). `intl-pluralrules` is imported before i18next.
- **Home screen**: `src/app/index.tsx` shows the greeting and the language control (English,
  Español, and Pseudo in dev builds).
- **Supabase**: `supabase/config.jsonc` (anonymous sign-ins off), one migration creating a tiny
  `app_meta.schema_version()` function (no tables), pgTAP tests in `supabase/tests/database/`
  including the "every table has RLS" guard, a `health` Edge Function
  (contracts/health-function.md) with Deno tests.
- **CI**: `.github/workflows/ci.yml` (six PR jobs, contracts/ci-checks.md) and
  `.github/workflows/deploy-dev-db.yml` (after merge to `main`).
- **Docs**: `CLAUDE.md` and `AGENTS.md` updated with real commands and spec-aligned rules;
  [quickstart.md](./quickstart.md) holds the owner's numbered steps.

## Project Structure

### Documentation (this feature)

```text
specs/001-slice-0-foundations/
├── spec.md
├── plan.md              # this file
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── ci-checks.md
│   ├── npm-scripts.md
│   ├── i18n.md
│   └── health-function.md
├── checklists/requirements.md
└── tasks.md             # next step (/speckit-tasks)
```

### Source Code (repository root)

```text
app.config.ts            # replaces app.json; APP_NAME and identifiers live here
eas.json                 # development profile (Android APK)
eslint.config.js
.prettierrc
.nvmrc
src/
├── app/
│   ├── _layout.tsx      # loads i18n, renders a Stack
│   └── index.tsx        # greeting + language control
├── i18n/
│   ├── index.ts         # i18next setup, locale resolution, override
│   ├── en.json
│   ├── es.json
│   ├── pseudo.ts
│   └── types.d.ts       # typed keys
└── config/app.ts        # reads appName from expo-constants
__tests__/               # Jest tests (app, i18n parity, pseudo)
.maestro/smoke.yaml      # end-to-end flow
supabase/
├── config.jsonc
├── migrations/<timestamp>_app_meta.sql
├── tests/database/*.sql # pgTAP
└── functions/
    ├── health/index.ts
    └── tests/health/*.ts
.github/workflows/
├── ci.yml
└── deploy-dev-db.yml
```

**Structure Decision**: one repository, mobile app at the root (Expo's standard layout with
`src/app`), backend under `supabase/` (the Supabase CLI's standard layout). `ios/` and `android/`
are generated by Expo and not committed.

## Proposed phases (one PR each; finalized in tasks.md)

Ordered so the merge gate exists before most product-facing work (finalized in tasks.md):

1. **App cleanup and tooling**: strip template, `app.config.ts`, TypeScript strict, ESLint +
   Prettier, Jest with one test, `CLAUDE.md`/`AGENTS.md` commands. (No CI yet; local output.)
2. **Local Supabase and backend tests**: config, migration, pgTAP tests, `health` function, Deno
   tests. (No CI yet; local output.)
3. **CI and merge gate**: `ci.yml`, gitleaks, branch-protection steps. (This PR's own run is the
   first CI run; protection is turned on after it merges.)
4. **Languages**: i18n, home screen, pseudo-locale, key-parity test.
5. **Dev database pipeline**: `deploy-dev-db.yml`, secrets list, anonymous sign-in check.
6. **Device builds and end-to-end test**: `eas.json`, iOS Simulator, iPhone Personal Team,
   reinstall command, Maestro flow; final exit-criterion check.

## Complexity Tracking

No constitution violations to justify.
