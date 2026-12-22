# Research: Slice 0 — Foundations

All findings were checked against official documentation on 2026-12-18 (sources listed). Items
marked **Unconfirmed** were not stated on any official page and are handled with a fallback.

## R1. Starter-template libraries: keep or remove

- **Decision**: keep only what Expo Router needs on native plus `expo-system-ui`; remove the rest
  (full list in plan.md, "Dependency register").
- **Rationale**: Expo Router's documented install list is `expo-router`,
  `react-native-safe-area-context`, `react-native-screens`, `expo-linking`, `expo-constants`,
  `expo-status-bar`. `react-native-web` and `react-dom` are only for web; `@expo/ui`,
  `expo-symbols`, gesture-handler, reanimated and worklets are optional peers. `expo-system-ui` is
  required for `userInterfaceStyle` to work on Android. `expo-splash-screen` is only needed to
  control the splash manually; the splash hides by itself without it.
- **Alternatives**: keep the template as is (rejected by owner on 2026-12-18).
- **Sources**: docs.expo.dev/router/installation; docs.expo.dev/versions/v58.0.0/config/app;
  docs.expo.dev/versions/v58.0.0/sdk/splash-screen.

## R2. Development client

- **Decision**: add `expo-dev-client`.
- **Rationale**: it is what a "dev build" is. It is included only in debug builds; release builds
  have no development tools. With `expo-updates` absent and no Expo login inside the dev build, the
  launcher only lists servers on the local network.
- **PRIV-003 note**: dev builds are only installed on the owner's own devices. Release builds do not
  contain the dev client. **Unconfirmed**: no switch exists to turn off the launcher's optional
  Expo-account features; we simply never sign in from the dev build.
- **Sources**: docs.expo.dev/versions/v58.0.0/sdk/dev-client; docs.expo.dev/eas/json;
  docs.expo.dev/develop/development-builds/use-development-builds.

## R3. Minimum OS versions (NFR-001)

- **Decision**: iOS uses Expo SDK 58's minimum, iOS 16.4 (higher than NFR-001's 16, so it applies).
  Android: set `minSdkVersion: 26` through `expo-build-properties`, because SDK 58's own minimum
  (API 24) is lower than NFR-001's API 26.
- **Sources**: docs.expo.dev/versions/v58.0.0 (support table);
  docs.expo.dev/versions/v58.0.0/sdk/build-properties.

## R4. iPhone with a free Apple ID (DL-21)

- **Decision**: build locally with `npx expo run:ios --device` (wrapped as `npm run ios:device`),
  Xcode "Automatically manage signing" with the owner's Personal Team. Reinstall after expiry is the
  same command.
- **Rationale**: Expo documents this as the only way to install a dev build on an iPhone without a
  paid account. It needs a unique bundle identifier, Developer Mode on the phone, and trusting the
  developer certificate once (Settings > General > VPN & Device Management).
- **Capabilities**: Apple's table confirms free accounts cannot use push, Sign in with Apple,
  associated domains, iCloud or In-App Purchase. Slice 0 declares none of them.
- **Unconfirmed**: the 7-day expiry and app-ID limits are not on an official page we could fetch.
  Mitigation: one fixed bundle identifier, so reinstalls reuse the same app ID.
- **Sources**: docs.expo.dev/develop/development-builds/introduction;
  docs.expo.dev/get-started/set-up-your-environment (iOS, physical, local build);
  developer.apple.com/help/account/reference/supported-capabilities-ios.

## R5. Android build

- **Decision**: EAS Build, `development` profile, internal distribution (APK). The owner installs it
  by scanning the build's QR code with the phone. Local `npx expo run:android --device` stays
  documented as a fallback.
- **Rationale**: no Android Studio needed on the owner's Mac; EAS free plan has a monthly build
  quota with no overage charges; the Expo account already exists (app config owner). EAS Build is
  named in PRD §7. Source code goes to Expo's build servers; no data flows from devices.
- **Alternatives**: local build only (needs Android Studio and SDK, about 10 GB, harder setup for a
  non-developer).
- **Sources**: docs.expo.dev/build/internal-distribution; docs.expo.dev/billing/plans.

## R6. Unit tests

- **Decision**: `jest`, `jest-expo` (preset), `@types/jest`, `@testing-library/react-native` and its
  peer `test-renderer`. Matchers are built in; `@testing-library/jest-native` is not needed.
- **Sources**: docs.expo.dev/develop/unit-testing;
  callstack.github.io/react-native-testing-library/docs/start/quick-start.

## R7. Lint and format (DL-43)

- **Decision**: flat `eslint.config.js` with `eslint-config-expo/flat` plus
  `eslint-plugin-prettier/recommended`; packages `eslint`, `eslint-config-expo`, `prettier`,
  `eslint-config-prettier`, `eslint-plugin-prettier`. The Tailwind class-order plugin from DL-43
  waits until NativeWind arrives (not in Slice 0).
- **Source**: docs.expo.dev/guides/using-eslint.

## R8. i18n (DL-28)

- **Decision**: `i18next` + `react-i18next`; device language from `expo-localization`
  `getLocales()[0].languageCode`; any `es-*` maps to `es`, anything else to `en`; in-app override
  stored with `expo-sqlite/kv-store`; typed keys through i18next's `CustomTypeOptions` (no extra
  package); pseudo-locale generated at runtime from the English catalog by a small in-repo function,
  offered only when `__DEV__` is true.
- **Plurals**: Hermes does not implement `Intl.PluralRules` (Hermes Intl API list), and i18next's
  React Native page says to load the `intl-pluralrules` polyfill first. DL-28 asked the plan to
  check this: **a polyfill is needed** and is listed for approval.
- **expo-sqlite**: named in PRD §7 (DL-27) and offers a key-value store with `getItemSync` /
  `setItemSync`, so the preference can be read before the first render without a new library.
- **Sources**: docs.expo.dev/versions/v58.0.0/sdk/localization;
  docs.expo.dev/versions/v58.0.0/sdk/sqlite; github.com/facebook/hermes/blob/main/doc/IntlAPIs.md;
  i18next.com/react/react-native.

## R9. Local Supabase, pgTAP and Edge Function tests (DL-42, DL-45)

- **Decision**: Supabase CLI as an npm dev dependency (`supabase`), so local and CI use the same
  pinned version; CI uses `supabase/setup-cli@v3`, which reads that version from the lockfile.
  pgTAP tests live in `supabase/tests/database/*.sql` and run with `supabase test db`. Edge Function
  tests live in `supabase/functions/tests/` and run with `deno test` (`denoland/setup-deno@v2`):
  one test imports the handler directly (Supabase's documented approach), one calls the function
  through the local Supabase gateway, as DL-45 requires.
- **CI speed**: `supabase start -x` excludes services the job does not use (for example studio,
  imgproxy, storage-api, logflare, vector).
- **Sources**: github.com/supabase/setup-cli; supabase.com/docs/reference/cli/supabase-start;
  supabase.com/docs/guides/database/testing; supabase.com/docs/guides/functions/unit-test;
  github.com/denoland/setup-deno.

## R10. Migrations to the dev project (rule 3)

- **Decision**: a workflow on push to `main` (and manual run) does `supabase link --project-ref`,
  `supabase db push --remote --dry-run`, then `supabase db push --remote --yes`. Secrets: `SUPABASE_ACCESS_TOKEN`,
  `SUPABASE_DB_PASSWORD`; project ref as a GitHub variable `SUPABASE_PROJECT_ID`.
- **Failure behavior — Unconfirmed**: the docs say migrations apply in order and each is recorded
  only after it succeeds, but do not state transaction behavior. Mitigation: every migration is
  first applied to a fresh local database in the PR's database check, so a broken migration cannot
  be merged; migrations are written as single transactional units.
- **Sources**: supabase.com/docs/guides/deployment/managing-environments;
  supabase.com/docs/reference/cli/supabase-db-push;
  supabase.com/docs/guides/deployment/database-migrations.

## R11. Anonymous sign-ins (DL-24)

- **Decision**: set `"enable_anonymous_sign_ins": false` explicitly in `supabase/config.jsonc` (Supabase CLI 3.x writes `config.jsonc`, not `config.toml`) (also
  the default). For the dev project, the owner confirms the setting is off in the dashboard once,
  and the deploy workflow reads the project's auth settings through the Supabase Management API
  with the same access token and fails if anonymous sign-ins are on. The exact field name is
  confirmed during implementation.
- **Rejected**: `supabase config push` from CI. It would push the whole local config (for example
  local URLs) over the dev project's settings.
- **Source**: supabase.com/docs/guides/local-development/cli/config;
  supabase.com/docs/reference/cli/supabase-config-push.

## R12. Secret scanning (S0-FR-033)

- **Decision**: `gitleaks/gitleaks-action` (no license needed for repositories owned by a personal
  account), running on every PR and on `main`. Gitleaks is MIT-licensed; it runs only in CI.
- **Note**: gitleaks is in maintenance mode (security patches only). Sufficient for this purpose.
- **Rejected**: GitHub secret scanning (free only for public repositories).
- **Source**: github.com/gitleaks/gitleaks-action; github.com/gitleaks/gitleaks;
  docs.github.com/en/code-security/secret-scanning.

## R13. Branch protection — decided: public repository (plan D1)

- **Finding**: GitHub documents protected branches (and required status checks) for public
  repositories on GitHub Free, and for private repositories only on GitHub Pro or higher. The
  repository does not exist on GitHub yet.
- **Impact**: with a private repository on GitHub Free, CI still runs and reports on every PR, but
  it cannot block a merge, which the Slice 0 exit criterion requires.
- **Decision**: public repository on GitHub Free (owner, 2026-12-18).
- **Source**: docs.github.com/en/get-started/learning-about-github/githubs-plans;
  docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches.

## R14. Free dev project pausing

- **Finding**: a Free project with little database activity over 7 days may be paused; the owner
  resumes it from the dashboard. A deploy to a paused project fails with a clear error.
- **Source**: supabase.com/docs/guides/platform/free-project-pausing.

## R15. End-to-end tests

- **Decision**: Maestro CLI on the owner's Mac (not a required CI check, per spec Assumptions),
  one flow in `.maestro/` that checks the English string, switches to Spanish and checks the
  Spanish string. Run with analytics turned off through Maestro's environment setting (variable
  name confirmed during implementation). Maestro needs Java on the Mac.
