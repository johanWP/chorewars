# PRD: Family Chores Points App (working title: "ChoreWars")

Status: Draft v0.7.1 | Audience: Claude Code (sole reader) | Owner: Johan (solo, non-coding; handles accounts/installs)

Conventions: MUST/SHOULD/MAY per RFC 2119. Requirement IDs (FR, NFR, PRIV, MON, METRIC) are stable; reference them in specs, plans, tasks, tests and commits. Removed requirements keep their ID with a "Removed" note. Tag **[VERIFY]** = needs legal or policy confirmation (listed in section 3 of `specs/decisions-and-risks.md`). Open product questions are listed as Q-items in section 7 of the same file. All other requirements are owner-confirmed. If a requirement is ambiguous or conflicts with another, stop and ask the owner; do not guess.

Companion files (read all before the first spec):
- `specs/data-model.md`: entities, invariants, state machines, weekly lock job, offline sync, RLS summary, join flow
- `specs/acceptance-criteria.md`: Given/When/Then cases (AC-xxx) mapped to requirement IDs
- `specs/decisions-and-risks.md`: decisions log, resolved defaults, verification items, risk register, unit economics, traceability and slice exit criteria, open product questions

---

## 1. Product summary

A mobile app (iOS + Android) for families to track household chores. Each chore is worth points. Members log completed chores; at the end of each week the app computes the household winner. The free version supports up to 4 members and shows recent history; a paid annual subscription (Premium) raises the limit to 8 members and unlocks full history and stats. The app shows no ads.

### 1.1 Goals
- G1: Make chores a lightweight weekly family competition.
- G2: Be safe for children aged 9+ (no email for kids, no ads anywhere, no third-party SDKs in kid sessions beyond the platform services in PRIV-003, minimal data).
- G3: Sustainable monetization via an annual subscription (Premium).
- G4: High engineering quality: typed, tested, reviewable by a non-coding owner through specs and acceptance criteria.

### 1.2 Non-goals (MVP)
- No chat or social features, no public leaderboards, no cross-household interaction.
- No real-money allowances or payments between members.
- No web app; no tablet-optimized layouts.
- No languages beyond English and Spanish; no EU/UK or Brazil storefronts at launch.
- No activity streaks.
- No ads in any session.

## 2. Users and roles

| Role | Description | Auth |
|---|---|---|
| Parent | Adult (18+). Creates the household, manages chores and members, can revoke completions, competes in the ranking | Email, Sign in with Apple, Google |
| Kid | Child aged 9+. Logs own chores, sees the leaderboard, competes | No email. Joins via a parent-issued code (QR or typed); display name and avatar only |

- A user belongs to exactly one household.
- Member limits per tier are defined in FR-009.

## 3. Functional requirements

### 3.1 Accounts and households
- FR-001: A parent MUST be able to sign up and sign in with email, Sign in with Apple, and Google. Sign-up MUST include the age gate in PRIV-010. (Apple requires an equivalent privacy-preserving login when a third-party login is offered, which Sign in with Apple satisfies.)
- FR-002: A parent MUST be able to create one household (name; timezone defaulting to the device timezone).
- FR-003: A parent MUST be able to invite another parent via email or share link. Invite links are single-use and expire after 7 days.
- FR-004: A parent MUST be able to create a kid member (display name; avatar chosen from a curated allowlist of kid-appropriate emoji, no photo upload) and generate a single-use join code valid for 24 hours. The code has a 4-character locator and a 6-character secret, generated server-side from an alphabet without look-alike characters, and is shown as `ABCD-7K3P9Q`. The parent's screen shows the code both as text and as a QR code. The QR encodes an app link (iOS universal link / Android App Link) on the ChoreWars web domain with the code in the URL fragment, so the code is never sent to a web server. Failed claims are counted per locator: after 3 failures the code is invalidated and the parent is notified. Each device is limited to 10 failed claims per rolling hour across all codes.
- FR-005: A kid MUST be able to join from their own device by scanning the QR code with the device's camera app (which opens ChoreWars through the app link) or by typing the code. The app MUST NOT request camera permission. If the app is not installed, the link opens a ChoreWars web page that points to the store; after installing, the kid scans again or types the code (no deferred deep linking). No email, phone, or free text beyond the display name is collected. The kid session persists until a parent removes or resets it or the kid signs out. Invalid, expired and used codes MUST return the same generic error.
- FR-006: A parent MUST be able to reissue a code for an existing kid member (kid device lost, replaced or reset); the new claim keeps all history and the previous session is invalidated. Only parents can remove a member; a kid cannot leave a household (they can only sign out). On removal, personal data is erased, locked-week results keep "Former member", and the person leaves any open-week ranking. A member removed before a week locks is excluded from that week's results. Chores assigned to a removed member become unassigned (FR-015).
- FR-007: When the last parent deletes their account, the household and all its data (including kid members) MUST be permanently deleted immediately, after an explicit confirmation step.
- FR-008: Account deletion MUST be available in-app for every parent. A non-last parent's deletion erases only their personal data (handled as in FR-006). The flow MUST warn about cancelling an active store subscription. A public web page MUST also let users request deletion of a parent account and its data, and let a parent request deletion of their kid members' data (Google Play requires a web deletion link for apps with account creation).
- FR-009: Member limits. A free household MAY have up to 4 counted members; a Premium household up to 8. Counted members = active members (parents and kids) + kid profiles not yet claimed + parent invites not yet used or expired. Adding a member, creating a kid profile or issuing a parent invite that would exceed the limit MUST be rejected with a clear message; in free households parents (never kids) also see an upgrade option. A household over its limit (for example after Premium expires) keeps all its members, who keep logging and competing; nobody can be added until the household is back within the limit.

### 3.2 Chores
- FR-010: Only parents create, edit and archive chores. A chore has: name, points (whole number 1-10), daily cap, optional assignee (FR-015), optional recurring schedule, optional icon.
- FR-011: The app MUST offer a starter chore library (e.g. take out trash, walk the dog, dishes, make bed) bundled in the app in English and Spanish, with default points that parents can edit or ignore. Starter chores are created unassigned.
- FR-012: Daily cap = maximum completions per member per household-local day, default 1, parent-configurable from 1 to 5. Attempts beyond the cap MUST be rejected with a clear message.
- FR-013: Recurring schedules: daily or on selected weekdays. Scheduled chores appear as "due today" and drive reminders (FR-040). For an assigned chore, "due today" and reminders apply only to its assignee.
- FR-014: Archiving a chore does not alter past completions or points. Chores cannot be hard-deleted.
- FR-015: A parent MAY assign a chore to exactly one member (parent or kid) or leave it unassigned. Only the assignee can log an assigned chore; any member can log an unassigned chore. Parents can change or clear the assignee at any time; the change applies immediately and never alters past completions or points.

### 3.3 Logging completions
- FR-020: Any member MUST be able to log a completion of an active chore for themselves, if the chore is unassigned or assigned to them (FR-015); points are credited immediately (self-report).
- FR-021: Members MUST NOT log completions for other members.
- FR-022: A parent MUST be able to revoke a completion with an optional reason. A revoked completion subtracts its points, remains visible in an audit trail (who, when, why), and is never hard-deleted.
- FR-023: A member MUST be able to undo their own completion within 10 minutes of logging.
- FR-024: Revocation and undo are allowed until the week is locked (3.4). After lock, completions are immutable.
- FR-025: A parent's own completion can only be revoked by another parent. In single-parent households there is no check on the parent's own points; this is accepted behavior.

### 3.4 Weekly scoring and winner
- FR-030: Weeks run Monday 00:00 to the next Monday 00:00 (exclusive) in the household timezone. The start day is fixed.
- FR-031: Weekly score = sum of points of active (non-revoked, non-undone) completions in the week, for each member including parents.
- FR-032: When a week ends (Monday 00:00 local) it enters a grace window in which revocations are still allowed, and it is locked at the following Tuesday 00:00 in the household timezone. Lock times are computed with IANA timezone rules, never by adding 24-hour blocks, so weeks with a DST change are correct. Locking computes the final ranking and winner(s) server-side and stores an immutable result.
- FR-033: Ties for first place produce co-winners; there are no tie-break rules.
- FR-034: A week where every member has 0 points has no winner.
- FR-035: Locking MUST be server-side, idempotent, safe against retries and DST changes, and atomic per week (see `specs/data-model.md` section 4). A timezone change applies from the next week only.
- FR-036: During the grace window the UI MUST show the provisional winner labelled "provisional".
- FR-037: The current-week leaderboard MUST be visible to all members and update within 5 seconds under normal connectivity.
- FR-038: A parent MAY set a free-text prize (max 80 characters) shown on the leaderboard; informational only.

### 3.5 History and stats
- FR-050: Winner history: past locked weeks with final ranking and winner(s).
- FR-051: Stats per member: total points, weeks won, completions per chore, and a weekly points trend chart. No streaks in MVP.
- FR-052: Free tier shows the most recent 4 locked weeks of history and stats; Premium shows all. Data beyond the free window MUST be retained so upgrading restores it. [VERIFY V-12]

### 3.6 Notifications
- FR-040: Push reminders for scheduled chores due today (member-level, opt-out). Reminders for an assigned chore go only to its assignee (FR-015). Notifications to kids MUST contain no marketing content.
- FR-041: Push notification when a week locks and a winner is declared (once per member).
- FR-042: Push notification to a member when a parent revokes their completion.
- FR-043: Notification permission prompts MUST appear in context, never at first launch.

## 4. Monetization
- MON-001: Free tier: up to 4 counted members (FR-009) and the most recent 4 locked weeks of history and stats (FR-052). Premium: up to 8 counted members and full history and stats. No tier shows ads.
- MON-002: Premium is an annual auto-renewing subscription purchasable only by parents.
- MON-003: Subscriptions use RevenueCat (entitlement "premium") with restore purchases, grace/billing-retry handling, and server-verified entitlement (never client-only).
- MON-004: Removed in v0.5 (decision DL-02: no ads in the MVP; see `specs/backlog.md`).
- MON-005: Removed in v0.5 (decision DL-02: no ads in the MVP; see `specs/backlog.md`).
- MON-006: Premium price is USD 14.99 per year; other countries use store price tiers. The app MUST display the store-localized price and never hardcode prices.
- MON-007: Premium entitlement belongs to the household and persists until expiry even if the purchasing parent deletes their account.

## 5. Privacy, safety and compliance

Product requirements, not legal advice. `[VERIFY]` items are tracked in `specs/decisions-and-risks.md` section 3; budget a short privacy-professional review before store submission.

- PRIV-001: Kid members collect only display name, avatar, and chore/score data, plus a server-generated internal account identifier and session (not an email; DL-24), a push token if notifications are enabled, anonymous error reports sent only to the ChoreWars backend (PRIV-003), and a short-lived device key used only for join-code rate limiting (FR-004; deleted within 24 hours). No email, phone, location, advertising ID, or other free text. [VERIFY V-01, V-02]
- PRIV-002: Before a parent creates a kid profile, the app MUST show a consent and privacy notice that a parent who passed PRIV-010 must accept. [VERIFY V-01]
- PRIV-003: No third-party SDK may be initialized in a kid session, including analytics and crash reporting. The only exceptions are these platform services, needed for push and age signals: Apple system frameworks (including Declared Age Range), Apple Push Notification service, Firebase Cloud Messaging (messaging only; no other Firebase product), and the Google Play Age Signals library. [VERIFY V-15] No session, parent or kid, uses third-party analytics or crash reporting; error reports from all sessions go only to the ChoreWars backend and MUST contain no personal identifiers (DL-46). On parent screens the only other third-party SDKs are the purchase SDK (PRIV-011) and the Google sign-in library (initialized only when a parent chooses Google sign-in; DL-47). No device sends data to Expo services (push relay, over-the-air updates; DL-29, DL-31).
- PRIV-004: Privacy policy and terms MUST be linked in-app and in store listings, in English and Spanish, covering children's data and the data-retention policy (PRIV-012).
- PRIV-005: Store audience declarations MUST honestly include children, so Google Play Families policy requirements apply. The Apple Kids Category and Google "Designed for Families" program are not targeted. [VERIFY V-03]
- PRIV-006: Data isolation between households MUST be enforced in the database via row-level security, proven by tests.
- PRIV-007: All data encrypted in transit (TLS) and at rest (provider default). On devices, the login session is stored encrypted with a key held in the OS secure store (iOS Keychain / Android Keystore) and is excluded from cloud backups (DL-25).
- PRIV-008: Launch availability: United States and Latin American countries except Brazil; EU/UK and Brazil storefronts are excluded at launch. Each country's child-data rules MUST be reviewed before enabling its storefront. Production data is hosted in the United States (AWS us-east-1, DL-22); each launch country's rules on transferring children's data abroad MUST be reviewed. [VERIFY V-04, V-11, V-14]
- PRIV-009: Where the platforms provide age signals (Apple, Google Play), parent sign-up MUST consume them: a user the store identifies as a minor cannot create a parent account. [VERIFY V-05]
- PRIV-010: Parent sign-up MUST include a neutral birthdate screen (not a leading "are you 18?" prompt). The birthdate is used only for the check and MUST NOT be persisted (database, logs, crash reports), whether the check passes or fails. A passed check stores only the time it passed. Under-18 results block account creation without persisting personal data. Retrying the screen after a failed check is not blocked. [VERIFY V-13]
- PRIV-011: The purchase SDK MUST be initialized only in a parent session that passed PRIV-010 and MUST NOT be initialized in any kid session. The app MUST NOT include any ad SDK. Enforced in code and verified by a network and dependency test (AC-080).
- PRIV-012: A written data-retention policy MUST define how long each kind of data is kept, including kid members' chore and score history, and MUST be published in the privacy policy. Data MUST be kept no longer than reasonably necessary for the purpose it was collected for. [VERIFY V-12]
- PRIV-013: A written information-security program covering children's personal information (safeguards, access control, incident response, periodic review) MUST exist before store submission. [VERIFY V-01]
- PRIV-014: Where Apple or Google provide age signals (Declared Age Range API, Play Age Signals API), the app MUST request them on every device, parent and kid, as required by applicable state law, and apply the resulting restrictions (for example, blocking use when required parental consent is missing). The behavior for each signal state is defined once V-05 and V-10 are resolved. [VERIFY V-05, V-10]
- PRIV-015: Before each store submission, the owner MUST record whether the release is a "significant change" under applicable app-store age laws. If it is, the app MUST use the platform's consent flow (e.g. Apple's Significant Change API) before minors continue using the changed app or feature. [VERIFY V-10]

## 6. Non-functional requirements
- NFR-001: iOS 16+ and Android 8+ (API 26+), launched together; Expo's own minimum applies if higher.
- NFR-002: Cold start to usable home screen <= 2.5s on a mid-range device on a warm network.
- NFR-003: Completion logging MUST be optimistic and work offline: queue locally and sync later with idempotency keys. The server stamps each completion with its receipt time converted to the household timezone; device clocks are never used for scoring. Items the server rejects (e.g. daily cap exceeded, chore no longer assigned to the member) appear in an in-app "Not counted" list with the reason. See `specs/data-model.md` section 5.
- NFR-004: Accessibility: dynamic type, VoiceOver/TalkBack labels, minimum 44pt touch targets, sufficient contrast.
- NFR-005: Languages: English and Spanish at launch. All strings externalised via an i18n library. Locale follows the device language, falls back to English, and has an in-app override. Spanish is neutral Latin American. Starter chores, notifications, store listings, privacy policy and terms exist in both languages. Layouts tolerate ~30% longer strings.
- NFR-006: Observability: structured error reporting (app errors, failed syncs, failed weekly locks) to the ChoreWars backend; native crash data comes from App Store Connect and Google Play Console (DL-32). A failed or overdue (> 2h) lock, or a lock job that stops running, MUST alert the owner (DL-33).
- NFR-007: Success metrics (section 10) are measured with first-party aggregate counters only, at household level; no member-level analytics.

## 7. Technical constraints (decided; the plan stage honors these unless a spec review overrides them)

| Area | Decision |
|---|---|
| App | Expo (React Native), TypeScript strict, Expo Router, EAS Build/Submit; dev builds (not Expo Go) because of purchases and app links. Package manager: npm (DL-44). Release builds contain no over-the-air update client; fixes ship as store releases (DL-31) |
| Backend | Supabase: Postgres, Auth, Row Level Security, Realtime, Edge Functions (Deno), pg_cron (or equivalent scheduler). Region: AWS us-east-1, N. Virginia; cannot be changed later (DL-22). Environments: local Supabase (Docker) for development and CI tests; a Free "dev" project; a Pro "prod" project created before the first outside testers (DL-23) |
| Kid auth | Parent-issued code (QR app link or typed). After the claim function validates the code, it creates a Supabase Auth user for the kid member with a server-generated internal identifier (no kid email; nothing is ever sent to it) and returns a standard Supabase session. Anonymous sign-ins stay disabled. Reissuing a code rotates the credentials and signs out the previous session (DL-24) |
| Parent auth | Email through Supabase Auth with Amazon SES as SMTP (DL-34); Sign in with Apple (Apple system framework); Google through the native Google sign-in library (`@react-native-google-signin/google-signin`) and Supabase `signInWithIdToken` (DL-47) |
| Session storage | Supabase session encrypted with a key held in expo-secure-store; ciphertext in expo-sqlite; excluded from Android cloud backup (DL-25) |
| Data fetching | TanStack Query v5 with supabase-js; Realtime events refresh cached queries (DL-26) |
| Offline queue | An expo-sqlite table on the device holds pending completions and the "Not counted" list (DL-27) |
| i18n | i18next + react-i18next, expo-localization for the device language, typed keys, pseudo-locale for the +30% test; the plan checks whether Hermes needs an `Intl.PluralRules` polyfill (DL-28) |
| Purchases | RevenueCat (parent sessions only) |
| Ads | None |
| Push | expo-notifications for permissions and native device tokens; an Edge Function sends directly to APNs and FCM v1. The Expo push service is not used (DL-29) |
| Error reporting | First-party only: an Edge Function receives app errors (no personal identifiers) from every session; native crashes come from App Store Connect and Play Console; source maps kept per build. No third-party crash or analytics SDK (DL-32, DL-46) |
| Alerting | The lock job pings a Healthchecks.io dead-man switch on every run and signals failure when any week failed or is more than 2 h past `locks_at`; the owner is alerted on a failure or a missed ping. Pings carry counts only, no user data (DL-33) |
| Email | Amazon SES (us-east-1) for Supabase Auth email and parent invites; parents only (DL-34) |
| Web | Static site on the ChoreWars domain, on Cloudflare (Registrar, Workers static assets, Email Routing for the support address; deployed from GitHub Actions): app-link files (`apple-app-site-association`, `assetlinks.json`), join fallback page, deletion request page (posts to an Edge Function), privacy policy, terms, support contact (DL-35) |
| Age signals | expo-age-range (Apple Declared Age Range, Google Play Age Signals, significant-change prompts); behavior per signal state is set by V-05 and V-10 (DL-36) |
| UI | Styling: NativeWind v4, pinned (DL-40). Forms: Zod + React Hook Form; Zod schemas shared with Edge Functions; the database stays the authority (DL-37). Trend chart: small custom chart on react-native-svg with a screen-reader text summary (DL-38). Dates: date-fns v4 + @date-fns/tz, formatting only; the server supplies local dates and week bounds (DL-39). QR: react-native-qrcode-svg, drawn on the device (DL-41) |
| Testing | Jest + React Native Testing Library; Maestro (E2E); pgTAP through `supabase test db` for RLS, scoring and lock functions (DL-42); Deno's test runner for Edge Functions (DL-45) |
| CI | GitHub Actions: typecheck, lint (ESLint with `eslint-config-expo`, Prettier; DL-43), unit, database and Edge Function tests on every PR; migrations applied from CI |
| Spec workflow | GitHub Spec Kit with the Claude integration; Spec Kit's git extension is not installed; `/speckit.taskstoissues` is not used (Linear is the only tracker) |

Scoring, week-lock, daily-cap, chore-assignment, member-limit and authorization logic MUST live in the database/server layer. Client logic is for display and optimism only.

## 8. Quality standards (seed for the Spec Kit constitution)
1. Every requirement ID is covered by at least one AC before the spec of the slice that contains it is approved. Every AC has at least one automated test referencing its ID, or is a manual AC (layer M) signed off by the owner.
2. No merge without passing typecheck, lint, unit, database (RLS and SQL functions) and Edge Function tests.
3. All schema changes via versioned migrations; no manual schema edits.
4. RLS on every table with tests proving cross-household access is denied (AC-085).
5. Scoring and lock functions have edge-case tests: DST, timezone change, ties, empty weeks, revocation at the boundary, retries, concurrency, week-row creation, removed members (AC-050..064).
6. Secrets never committed; use EAS/Supabase secrets.
7. Small tasks; one PR per `tasks.md` phase or user story, each tracked by one Linear ticket; each task independently verifiable.
8. The agent stops and asks the owner when a requirement is ambiguous or a `[VERIFY]` item blocks the work.
9. Owner-reviewed gates: spec, plan, tasks. No implementation before tasks are approved.
10. All user-facing strings go through i18n; no hardcoded English.
11. No new third-party SDK without an owner-approved entry in the plan and a check against PRIV-003 and PRIV-011.
12. The top-level files in `specs/` (`PRD.md`, `data-model.md`, `acceptance-criteria.md`, `decisions-and-risks.md`, `changelog.md`, `backlog.md`) are read-only copies of the owner's source of truth. Agents never edit them; changes go through the owner. Spec Kit output lives only in its own subfolders.
13. Every branch uses the branch name of its Linear ticket.

## 9. Delivery slicing
Each slice goes through spec -> plan -> tasks -> implement, with an exit criterion in `specs/decisions-and-risks.md` section 6.1.

1. **Slice 0: Foundations.** Repo, Expo + TS, i18n scaffolding (EN/ES), CI, local Supabase in CI and the Free dev Supabase project (DL-23), migrations pipeline, constitution, test harness, dev builds. No paid Apple account yet (DL-21): the Android dev build runs on a real Android phone; the iOS dev build is built locally with Xcode on the owner's Mac and installed on the owner's iPhone with a free Apple ID (Personal Team; reinstall every 7 days), and also runs in the iOS Simulator.
2. **Slice 1: Walking skeleton.** Parent sign-up with age gate, household, one chore, log completion, see own score. Includes week-row creation for the current week (`specs/data-model.md` section 4). Proves auth, RLS, DB, realtime. Sign in with Apple (FR-001) is built here but can only be tested on a device once the paid Apple account exists (before Slice 2, DL-21).
3. **Slice 2: Family.** Kid creation and join code (QR app link plus typed fallback), kid device flow, live leaderboard (FR-037), caps, chore assignment (FR-015), revoke/undo, offline queue, kid recovery, member limits (FR-009), push infrastructure with revoke and failed-code notifications (FR-042, FR-004). Requires the web domain with app-link files (Cloudflare, DL-35), the paid Apple Developer account (universal links and push need it), bought only after the family prototype test passes (DL-21), an APNs key and a Firebase project for FCM (DL-29).
4. **Slice 3: Weekly cycle.** Lock job, grace, winners, ties, prize, history, first-party metric counters.
5. **Slice 4: Schedules and notifications.** Recurring chores, reminders, winner push.
6. **Slice 5: Monetization.** RevenueCat, entitlement gating for history/stats and member limits. The Google Play Console account is needed by this slice.
7. **Slice 6: Hardening and release.** Accessibility, English/Spanish QA, privacy docs and consent screen, retention policy and security program (PRIV-012, PRIV-013), store declarations, deletion flows including the web deletion page, age signals on all devices (PRIV-009, PRIV-014), significant-change check (PRIV-015), TestFlight and Play internal testing, privacy review. Before the first outside testers: the Pro production Supabase project (DL-23) and Amazon SES production access (DL-34).

Before Slice 2, the owner SHOULD test a clickable prototype with 3-5 real families (risk R-12). The test passes only if all three hold:
1. At least 60% of kids aged 9+ have a phone or tablet they use daily.
2. Most families say they would use the app weekly, with at least one enthusiastic kid in each family.
3. At least 80% of tasks (log a chore, read the leaderboard, understand the winner) are completed without help.

If any fails, redesign before Slice 2.

## 10. Success metrics
Targets are goals to evaluate after launch, not release gates. Measured via first-party aggregate counters (NFR-007).

Definition: an **active household** in a given household-local week is one where at least 2 members logged at least one counted (active) completion.

- METRIC-001 Activation: 60% of new households log a first chore within 48 hours.
- METRIC-002 Retention: 30% of households are active in week 4 after creation.
- METRIC-003 Conversion: 2% of households start Premium within 90 days.
- METRIC-004 Multi-member play: share of new households that are active in their first week. Target set after the family pilot (Q-10).
- METRIC-005 Guardrail, revocations: revoked completions / all completions per week. Monitored; no target (Q-10).
- METRIC-006 Guardrail, "Not counted": server-rejected offline items / all synced offline items. Monitored; no target (Q-10).

MVP release criteria:
- A family of 2 parents + 2 kids completes a full week on four real devices (iOS and Android mix) and gets a correct winner.
- Zero cross-household access in RLS tests; no ad SDK in the app; zero purchase SDK initialization in kid sessions.
- Both stores approve the app.

## 11. Open items
- App name: undecided; keep "ChoreWars" as a single config value; check trademark, store-name and web-domain availability before Slice 2 (the domain is needed for app links).
- Verification items V-01 to V-05 and V-10 to V-13 (`specs/decisions-and-risks.md` section 3).
- Open product questions in section 7 of the same file (Q-07 resolved 2026-12-09).
- Owner to fill the unit-economics worksheet (same file, section 5).
