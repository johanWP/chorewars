# Decisions, Risks and Traceability (v0.7.1)

Companion to `PRD.md`.

## 1. Confirmed decisions (owner; 2026-12-08, updated 2026-12-10)

| Area | Decision |
|---|---|
| Kids | Ages 9+; own device; join via parent-issued code (QR app link or typed); no email |
| Kid ads | No ads anywhere (2026-12-09, DL-02) |
| Credit | Self-report; parent can revoke; 10-minute self-undo; members log only for themselves |
| Chore setup | Parents only create/edit chores; points 1-10; per-day cap 1-5 (default 1); optional single assignee (only the assignee logs an assigned chore); starter library bundled EN+ES, unassigned |
| Competitors | Everyone, parents included; ties = co-winners |
| Week | Monday start (fixed); grace until local Tuesday 00:00, then lock |
| Households | One per user; member limit 4 (free) / 8 (Premium), counting active members, unclaimed kid profiles and pending invites; parent-only removal; kid recovery by parent reissuing a code for the same member |
| Last parent deletes | Household and all data deleted, immediate, explicit confirmation |
| Paid tier | Annual subscription USD 14.99; up to 8 members + full history/stats; free tier up to 4 members and 4 weeks of history |
| Ads | None in the MVP (2026-12-09, DL-02); banner ads moved to backlog |
| MVP extras | Push reminders and winner alert, winner history, parent-set prize (80 chars), recurring schedules |
| Stats | Total points + weeks won, completions per chore, weekly trend chart (no streaks) |
| Platforms | iOS 16+ and Android 8+, launched together; offline queue for logging |
| Languages | English + neutral Latin American Spanish; device language, English fallback, in-app override |
| Countries | US + Latin America except Brazil; EU/UK and Brazil excluded at launch |
| Compliance | Neutral birthdate age gate + store age signals on all devices; in-app parental consent with minimal data then counsel review |
| Age gate data | Birthdate never stored, pass or fail; only the time of a passed check is stored; retry not blocked (DL-16) |
| Analytics | No third-party analytics or crash reporting in any session (DL-46); no third-party SDKs in kid sessions except the platform services listed in PRIV-003 (DL-30); first-party aggregate counts |
| Targets | 60% first chore within 48h; 30% households active week 4; 2% Premium conversion within 90 days (goals, not release gates) |
| Premium ownership | Household keeps Premium until expiry even if the purchaser deletes their account; deletion flow warns to cancel in the store |
| Timezone edits | Apply from the next week only |
| Kid session | Persists until a parent resets it or the kid signs out; a server-created auth user per kid member with an internal identifier, no email (DL-24) |
| Avatars | Emoji picker limited to a curated kid-appropriate allowlist; no photo upload |
| Parent invite | Single-use link, 7 days |
| Kid join code | 4-char locator + 6-char secret (`ABCD-7K3P9Q`), shown as text and QR; invalidated after 3 failed attempts on its locator; parent notified; 10 failed claims per device per hour |
| Removed member | Personal data erased; locked-week results keep "Former member"; excluded from results of weeks not yet locked; their assigned chores become unassigned |
| Chores | Archive only, never hard-delete |
| Offline logging | Queue locally; server stamps receipt time in household timezone; device clock ignored; rejects go to an in-app "Not counted" list |
| Name | Undecided; placeholder "ChoreWars" kept in one config value |
| Spec paths | `specs/` in the repo and in this Project; top-level `specs/` files are read-only in the repo; Spec Kit output in its own subfolders (DL-19) |
| Store accounts | Apple Developer Program bought after the family prototype test passes, before Slice 2 (DL-21); until then a free Apple ID (Xcode Personal Team) on the owner's Mac and iPhone. Google Play Console by Slice 5 |
| Work tracking | One Linear ticket and one PR per `tasks.md` phase or user story (DL-17); branches named from the Linear ticket; no Spec Kit git extension; no `/speckit.taskstoissues` (DL-19) |
| Tech stack | All stack choices decided 2026-12-10 (DL-22 to DL-47); see PRD §7 |

### 1.1 Decisions log

| ID | Date | Decision | Options considered | Rationale | Requirement IDs |
|---|---|---|---|---|---|
| DL-01 | 2026-12-09 | Launch in the US and Latin America except Brazil | US only; US + Argentina; US + all Latin America; Brazil with Portuguese; Brazil in EN/ES | Owner wants regional reach. Brazil excluded because it needs Portuguese and Brazil's ECA Digital (in force since 2026-03-17) | PRIV-008, V-04, V-11 |
| DL-02 | 2026-12-09 | No ads in the MVP; free tier limited to 4 members | Drop ads; keep parent-only banners | Ads gave little revenue (R-06) for most of the compliance cost (Apple kids rules, Play Families ads rules, TFAT, ATT/UMP). The member cap gives Premium a reason to exist | MON-001, MON-004, MON-005, PRIV-011, FR-009 |
| DL-03 | 2026-12-09 | Member count includes parents, unclaimed kid profiles and pending parent invites | Count kids only | Simple, matches the 8-member cap, cannot be gamed | FR-009 |
| DL-04 | 2026-12-09 | Over-limit households after a downgrade keep all members; additions blocked until within the limit. A post-launch reminder is in the backlog | Freeze members beyond 4; read-only household until a parent removes someone | Kids are not punished for a billing event; removal would erase data (FR-006) | FR-009, AC-019, R-17 |
| DL-05 | 2026-12-09 | Kids use their own device; tested as a family-test hypothesis | Shared-device profile switching now | Avoids scope until the family test shows it is needed | R-12, PRD §9 |
| DL-06 | 2026-12-09 | Join code = 4-char locator + 6-char secret; 3 failed attempts per locator; 10 failed claims per device per hour | Long code with rate limit only; 4+4 code; 5/hour; 20/day | Failures can be attributed to a code; brute force impractical; tolerant of kids mistyping | FR-004, AC-005, AC-008 |
| DL-07 | 2026-12-09 | QR code read by the phone's camera app through an app link with the code in the URL fragment; typed code as fallback; no camera permission | In-app scanner; both | No camera permission on a child's device; the code never reaches a server; reuses the web domain needed for deletion | FR-004, FR-005, AC-096, AC-097 |
| DL-08 | 2026-12-09 | Family-test pass thresholds: 60% own device, majority would use weekly with an enthusiastic kid, 80% unassisted tasks | Stricter set; qualitative only | Objective stop/redesign trigger without over-fitting a 3-5 family sample | R-12, PRD §9 |
| DL-09 | 2026-12-09 | Lock at local Tuesday 00:00 (IANA); week rows created on first completion, household creation or by the lock job; members removed before lock excluded | — (fixes internal contradictions found in review) | Removes "+24h" vs Tuesday conflict, missing week rows, and former-member scoring conflict | FR-032, FR-006, data-model §3-4, AC-052, AC-063, AC-064 |
| DL-10 | 2026-12-09 | Accept review fixes: no third-party SDKs in kid sessions, retention policy, security program, age signals on all devices, significant-change check, web deletion page, metric definitions, slice reorder | Apply as proposed; defer | Brings specs in line with amended COPPA, Texas law and Google Play deletion policy | PRIV-001, PRIV-003, PRIV-012..015, FR-008, METRIC-002..006, PRD §9 |
| DL-11 | 2026-12-09 | Spec files live under `specs/` | `docs/` | Matches this Project | All docs |
| DL-12 | 2026-12-09 | Remaining medium and low review findings go to the open list (section 7) for separate decisions | Apply now | Keeps decisions small and separate | Q-01..Q-21 |
| DL-13 | 2026-12-09 | Chores may be assigned to exactly one member or left unassigned. Only the assignee can log an assigned chore (database-enforced). Removing the assignee unassigns the chore. Parents can reassign at any time; past completions never change | Multiple assignees; assignee only highlighted (anyone can log); auto-archive on assignee removal | Matches the request with one column; cannot be gamed; consistent with "members log only for themselves"; nothing is lost on removal | FR-006, FR-010, FR-011, FR-013, FR-015 (new), FR-020, FR-040, NFR-003; AC-022, AC-023, AC-029, AC-034..039, AC-073 |
| DL-14 | 2026-12-09 | Slice exit criteria defined (section 6.1); store-account timing recorded (Apple by Slice 0, Google Play by Slice 5); FR-037 live leaderboard placed in Slice 2 | Track as Linear tickets instead | Gaps found while setting up Linear; spec text fixes, not work items | PRD §9, section 6 |
| DL-15 | 2026-12-09 | PRIV-007 gets AC-098: an automated CI test that non-TLS connections are refused, plus an owner-signed configuration record for encryption at rest | Amend constitution rule 1 to accept attestations for infrastructure requirements; move PRIV-007 to Slice 6 | Keeps rule 1 intact at low cost; the at-rest half is a provider default, so it can only be attested | PRIV-007, AC-098 |
| DL-16 | 2026-12-09 | Age gate: the birthdate is never stored, pass or fail; a pass stores only its time; retry after a failure is not blocked. Resolves Q-07 | Block retry per device; store the birthdate | Data minimization (R-01); blocking retry would need a device identifier on a possibly-minor device (new COPPA questions like V-02); a self-declared gate cannot stop false dates anyway, and store age signals (PRIV-009) are the stronger check. Counsel to confirm (V-13) | PRIV-010, AC-002, AC-099, data-model §1 (`parent_account`), §6 |
| DL-17 | 2026-12-09 | One Linear ticket and one PR per `tasks.md` phase or user story (replaces one ticket per task) | One ticket per task with a PR after each task; no per-task tickets (`tasks.md` checkboxes only) | `/speckit.implement` runs phase by phase or per user story, not one task by ID; about 3-6 reviewable PRs per slice; less manual ticket work (R-09) | PRD §8 rule 7 |
| DL-18 | 2026-12-09 | Slice-scope fixes: FR-013 belongs to Slice 4 only; AC-022 moves to Slice 2 (needs kid sessions); AC-002 narrowed to "account exists", and the purchase-SDK eligibility check becomes AC-100 in Slice 5 | — (fixes contradictions found while reviewing the Slice 1 ticket) | Each test lands in the slice where what it tests exists; removes FR-013 from both Slice 1 and Slice 4 | FR-013, FR-010, PRIV-011, AC-002, AC-022, AC-100, section 6 |
| DL-19 | 2026-12-09 | Repo conventions: top-level `specs/` files are read-only for agents, Spec Kit output lives in its own subfolders (verified after `specify init` in Slice 0); branches use the Linear ticket's branch name; Spec Kit's git extension is not installed; `/speckit.taskstoissues` is not used | Move product docs to `specs/product/`; let Spec Kit name branches | Keeps the `specs/` paths used everywhere; Linear links PRs to tickets by branch name; Linear stays the only tracker | PRD §7, §8 rules 12-13 |
| DL-20 | 2026-12-09 | Every requirement ID must be covered by at least one AC before its slice's spec is approved; each AC has an automated test or, if manual, an owner sign-off; slice exit also checks requirement coverage. Resolves Q-22 | Automated tests only; check coverage only at slice exit; relax rule 1 to ACs only | Closes the gap at the spec gate, before code exists; matches the manual ACs already in use (AC-014, 090, 093-097, half of 098); some requirements cannot be meaningfully automated (store forms, country availability, cold start on a real device) | PRD §8 rule 1, §6.1, Q-08, Q-22 |
| DL-21 | 2026-12-09 | Defer the paid Apple Developer Program until the family prototype test passes (before Slice 2). Slices 0-1 use a real Android phone, the iOS Simulator and a free Apple ID (Xcode Personal Team) on the owner's iPhone, built locally on the owner's Mac | Validate first with Android and the Simulator only; keep the Apple account by Slice 0; Android only until launch | No spend before evidence of demand; Slices 0-1 carry little iOS-specific risk; the owner has a Mac, so the real iPhone can still be used. Free signing cannot test push, associated domains (universal links) or Sign in with Apple, and builds expire after 7 days; Slice 2 needs the paid account (R-19) | PRD §9, §6.1, FR-001, R-09, R-19 |
| DL-22 | 2026-12-10 | Production Supabase region: AWS us-east-1 (N. Virginia) | São Paulo; us-east-2 (Ohio); keep an existing project's region | US is likely the largest market; latency to Latin America is well within the 5 s leaderboard target; the region cannot be changed later. Hosting Latin American kid data in the US is a cross-border transfer (V-14) | PRIV-008, FR-037, V-14 |
| DL-23 | 2026-12-10 | Environments: local Supabase (Docker) for development and CI tests; Free dev project now; Pro prod project (USD 25/month, daily backups, no pausing) created before the first outside testers | One Pro project with per-PR branching; one Free project until launch | No spend before demand (as DL-21); test and family data kept apart; CI database tests need no hosted project | PRD §7, §9 |
| DL-24 | 2026-12-10 | Kid session: the claim function validates the code, then creates a Supabase Auth user with a server-generated internal identifier (no kid email) and returns a standard session. Anonymous sign-ins disabled. Reissue rotates credentials and signs out the old session | Supabase anonymous sign-in bound at claim; own custom JWTs | No public sign-up endpoint and no orphan users; nothing is created before a valid code; CAPTCHA for anonymous sign-in would be a third-party SDK on kid devices; custom JWTs rebuild session security by hand | FR-005, FR-006, PRIV-001, AC-104 |
| DL-25 | 2026-12-10 | Device session storage: session encrypted with a key held in expo-secure-store (Keychain/Keystore), ciphertext in expo-sqlite, excluded from cloud backup | Plain expo-sqlite localStorage; expo-secure-store only | Kid sessions last indefinitely, so a stolen refresh token is valuable; secure-store alone can fail on large sessions | PRIV-007, AC-105 |
| DL-26 | 2026-12-10 | Data fetching: TanStack Query v5 with supabase-js; Realtime events refresh cached queries | Hand-written hooks; sync engine (PowerSync or similar) | Mature, makes no network calls of its own, optimistic updates fit NFR-003; a sync engine would route kid data through a third-party service | NFR-003, FR-037 |
| DL-27 | 2026-12-10 | Offline queue: an expo-sqlite table on the device, also holding the "Not counted" list | TanStack persisted mutations; MMKV | Transactional and inspectable; makes AC-040..045 testable; expo-sqlite is already in the app | NFR-003, data-model §5 |
| DL-28 | 2026-12-10 | i18n: i18next + react-i18next with expo-localization, typed keys and a pseudo-locale | Lingui; i18n-js | Most widely used, covers plurals, override and the +30% pseudo-locale (AC-088, AC-089), no network | NFR-005 |
| DL-29 | 2026-12-10 | Push: native APNs/FCM device tokens; an Edge Function sends directly to APNs and FCM v1; the Expo push service is not used | Expo push service; Expo for parents and direct for kids | The Expo relay is a third-party network call from kid devices (AC-080); direct sending is small and documented | FR-040..042, PRIV-003, AC-106 |
| DL-30 | 2026-12-10 | PRIV-003 names the platform services allowed in kid sessions: Apple system frameworks, APNs, Firebase Cloud Messaging (messaging only) and the Play Age Signals library | No exemption; blanket "OS/store services" rule | Android push and PRIV-014 need Google libraries, so the old wording contradicted FR-040..042 and PRIV-014; a named list avoids a loophole. Counsel to confirm (V-15) | PRIV-003, PRIV-014, V-15 |
| DL-31 | 2026-12-10 | No over-the-air updates in the MVP; fixes ship as store releases | EAS Update; self-hosted update server | EAS Update sends an install ID and IP to Expo from kid devices; self-hosting adds a server to secure. Self-hosted OTA moved to backlog | PRIV-003, R-22 |
| DL-32 | 2026-12-10 | Error reporting: first-party Edge Function for app errors from every session; native crashes from App Store Connect and Play Console | Sentry for parents plus own endpoint for kids; Sentry SDK pointed at a self-hosted server | One path with no third party; most usage is in kid sessions, which cannot use Sentry anyway. Accepts rougher diagnostics (R-23) | NFR-006, PRIV-003, AC-103 |
| DL-33 | 2026-12-10 | Lock alerting: Healthchecks.io dead-man switch pinged by every lock run, failing on failed or > 2 h overdue weeks; alerts on failure or a missed ping | Second database job that emails the owner; manual dashboard checks | The only option that also catches a stopped scheduler; pings are server-to-server with counts only | NFR-006, FR-035, AC-102 |
| DL-34 | 2026-12-10 | Auth and invite email: Amazon SES (us-east-1). Owner choice; Resend was recommended | Resend; Postmark | Lowest cost at scale. Needs domain verification and SES production access before outside testers (R-21) | FR-001, FR-003 |
| DL-35 | 2026-12-10 | Web: Cloudflare Registrar, Workers static assets and Email Routing (support address), deployed from GitHub Actions | Netlify with a separate registrar; GitHub Pages | One free account for domain, site, DNS and support mail; headers for app-link files can be set; GitHub Pages cannot set them | FR-004, FR-005, FR-008, PRIV-004 |
| DL-36 | 2026-12-10 | Age signals through expo-age-range (Expo module for Apple Declared Age Range and Google Play Age Signals, with significant-change prompts) | Own native module; community package | Maintained with each Expo SDK; covers PRIV-009, PRIV-014 and PRIV-015 APIs. Needs Xcode 26 and the paid Apple account. Per-signal behavior stays on V-05, V-10 | PRIV-009, PRIV-014, PRIV-015, Q-18 |
| DL-37 | 2026-12-10 | Forms: Zod + React Hook Form; Zod schemas shared with Edge Functions; the database stays the authority | Zod with plain React state; TanStack Form + Zod | Most common pairing; one rule set for app and functions; pure JS | FR-010, FR-038, PRIV-010 |
| DL-38 | 2026-12-10 | Trend chart: small custom chart on react-native-svg with a screen-reader text summary | react-native-gifted-charts; Victory Native XL | One simple chart does not justify a library; Victory pulls in Skia and Reanimated (NFR-002); full accessibility control (NFR-004) | FR-051, NFR-004 |
| DL-39 | 2026-12-10 | Dates: date-fns v4 + @date-fns/tz for formatting; the server supplies local dates, week bounds and lock times | Luxon; built-in Intl only | Time math stays in Postgres (PRD §7); the client only formats and counts down | FR-030, FR-036, NFR-005 |
| DL-40 | 2026-12-10 | Styling: NativeWind v4, pinned. Owner choice; StyleSheet with a theme file was recommended | StyleSheet with theme tokens; Unistyles 3 | Fast to write, large community. NativeWind v5 is a rewrite in preview, so a later migration is likely (R-20) | NFR-004 |
| DL-41 | 2026-12-10 | QR: react-native-qrcode-svg, drawn on the device | Own component on the `qrcode` encoder; server-rendered SVG | Widely used, no network, parent-only screen | FR-004, AC-096 |
| DL-42 | 2026-12-10 | Database tests: pgTAP through `supabase test db` against local Supabase in CI. Owner choice; pgTAP plus API tests was recommended | Jest/Vitest through supabase-js; both | Tests sit next to migrations and can switch roles for the RLS matrix; Edge Functions are covered by DL-45 | PRIV-006, AC-050..064, AC-085 |
| DL-43 | 2026-12-10 | Lint and format: ESLint (`eslint-config-expo`) + Prettier (with the Tailwind class-order plugin) | Biome; ESLint only | Matches Expo's scaffold; keeps NativeWind classes consistent | PRD §8 rule 2 |
| DL-44 | 2026-12-10 | Package manager: npm | pnpm; Bun | Single small app with no monorepo; fewest EAS build surprises | PRD §7 |
| DL-45 | 2026-12-10 | Edge Function tests: Deno's test runner against local Supabase in CI | Maestro only; Jest through supabase-js | pgTAP cannot reach the functions that hold the claim lockout, rate limits, offline sync, push and error intake; same runtime as production | AC-005..009, AC-040..045, AC-102..104, AC-106 |
| DL-46 | 2026-12-10 | Remove PRIV-003's allowance for third-party crash reporting in parent sessions | Keep it as an unused option | The spec describes what is built; avoids a loophole; adding one later is one decision. Moved to backlog | PRIV-003 |
| DL-47 | 2026-12-10 | Google sign-in: native `@react-native-google-signin/google-signin` with Supabase `signInWithIdToken`, initialized only when a parent chooses Google | Browser OAuth flow | Supabase's documented Expo path, native account picker; never runs in kid sessions; listed in PRIV-003 like the purchase SDK | FR-001, PRIV-003 |
| DL-48 | 2026-12-10 | Edge Function tests are a required merge check (PRD §8 rule 2) and part of the Slice 0 exit criterion. Slice placement of the new ACs confirmed: AC-101, AC-103, AC-105 in Slice 1; AC-104, AC-106 in Slice 2; AC-102 in Slice 3 | Leave rule 2 as is (Edge Function tests optional) | Removes the mismatch between rule 2 and the CI row in PRD §7 found in the v0.7.0 contradiction check; the functions hold security rules | PRD §8 rule 2, §6.1, AC-101..106 |

## 2. Resolved defaults (owner, 2026-12-08)

| ID | Question | Resolution | Differs from the draft proposal? |
|---|---|---|---|
| P-01 | Premium after purchaser deletes | Household keeps until expiry | No |
| P-02 | Timezone change timing | From next week | No |
| P-03 | Kid session length | Until reset or sign-out | No |
| P-04 | Avatars | Emoji picker (curated allowlist) | Yes (draft: fixed avatar set) |
| P-05 | Parent invite validity | 7 days, single-use | No |
| P-06 | Failed code attempts | 3 | Yes (draft: 5) |
| P-07 | Removed member data | Erase personal data, keep "Former member" results | No |
| P-08 | Chore deletion | Archive only | No |
| P-09 | Offline sync | Server receipt time in household timezone; late-sync and clock-trust questions become moot | Yes (draft: client timestamps with validation) |

## 3. Verification items (need legal or policy confirmation, not product decisions)

Findings from the 2026-12-09 review are summaries of public sources, not legal advice.

| ID | Item | Status |
|---|---|---|
| V-01 | Whether in-app parental consent with minimal data satisfies COPPA verifiable parental consent; whether a display name counts as personal information. The amended COPPA Rule's compliance date passed on 2026-04-22 (new duties: published retention policy, written security program, notice for the internal-operations exception). Ask whether "email plus" fits, since kid data is not disclosed to third parties; an in-app checkbox alone is likely not a recognized method (unverified) | Counsel review before store submission |
| V-02 | Push token and the join-code device key on kid devices: both are persistent identifiers. The internal-operations exception exists but now requires specific notice disclosures; the FTC did not adopt the proposed bar on using it for push engagement Also covers the server-generated internal account identifier and session stored on kid devices (DL-24) | Counsel review |
| V-03 | Google Play target-audience declaration and Families policy (children included in audience, so the policy applies). The neutral age screen (PRIV-010) matches the mixed-audience rule; the ads requirements no longer apply (no ads). Remaining: target-audience form, Data safety form, content rating. Apple Kids Category not targeted | Verify in Play Console / App Store Connect during Slice 6 |
| V-04 | Each launch country's child-data rules. Argentina: parental consent before processing data of children under 13. Mexico: see V-11. Brazil: out of scope (backlog) | Review before enabling each storefront |
| V-05 | State app-store age-assurance laws. Texas: in force since June 2026 (5th Circuit stay of the injunction on 2026-05-28; penalties up to USD 10,000 per violation). Alabama: 2027-01-01. California AB 1043: 2027-01-01 (a received age signal counts as actual knowledge). Utah: 2027-05-06. Louisiana: 2027-07-01. Status changes with litigation | Re-check before submission and at each effective date |
| V-06 | Closed 2026-12-09: no ads (DL-02) | Closed |
| V-07 | Closed 2026-12-09: no ads (DL-02) | Closed |
| V-08 | Resolved 2026-12-09: Apple requires in-app deletion; Google Play requires an in-app path plus a web deletion link. Captured in FR-008 | Resolved |
| V-09 | Resolved 2026-12-09: both stores charge 15% to developers under USD 1M per year, but only after enrolling (Apple Small Business Program; Google Play 15% tier). Owner task: enroll before launch | Resolved |
| V-10 | Texas "significant change" criteria, and the required app behavior for each age-signal state on parent and kid devices (PRIV-014, PRIV-015) | Counsel review before Slice 6 |
| V-11 | Applicability of Mexico's Decree on Safe Digital Environments for Children and Adolescents (in force 2026-10-14) | Review before enabling the Mexico storefront |
| V-12 | How long kid chore/score history may be kept when FR-052 retains all history so that upgrading restores it | Counsel review before store submission |
| V-13 | Whether a neutral age gate that stores no birthdate and does not block retries is acceptable (PRIV-010, DL-16) | Ask in the counsel review; does not block Slice 1 |
| V-14 | Production data, including Latin American kid data, is hosted in the US (AWS us-east-1, DL-22). Whether each launch country (for example Argentina, which restricts transfers to countries without adequate protection) needs contractual clauses, consent wording or notice for this transfer | Review before enabling each storefront, with V-04 |
| V-15 | Whether the platform services allowed in kid sessions (Firebase Cloud Messaging, Google Play Age Signals, APNs, Apple frameworks; PRIV-003, DL-30) are acceptable under COPPA and the Google Play Families policy, and how to disclose them | Counsel review before store submission |

## 4. Risk register

| ID | Risk | Likelihood | Impact | Mitigation | Validate |
|---|---|---|---|---|---|
| R-01 | Kid-data compliance failure (COPPA, store policy) | Medium | High (removal, fines) | Data minimization, no ads, no third-party SDKs in kid sessions except listed platform services, first-party error reporting, no Expo relay or OTA traffic, retention policy, counsel review | V-01 to V-05, V-10 to V-13 |
| R-02 | Store rejection (kids audience, login rules, deletion) | Medium | High | No ad SDK, honest audience declarations, Apple sign-in, in-app and web deletion, pre-submission checklist | Slice 6 dry run |
| R-03 | Weekly lock bug (timezone/DST, retries) produces wrong winner | Medium | High (trust) | DB-level logic, exhaustive tests AC-050..064, alerting | CI, staging soak |
| R-04 | Score gaming by kids (log spam) | Medium | Medium | Caps, parent revoke, audit trail, optional chore assignment | Family pilot, METRIC-005 |
| R-05 | Low retention after week 2-3 (novelty fades) | High | High | Prizes, reminders, winner notifications; measure week-4 retention | METRIC-002 |
| R-06 | Ad revenue too low to matter | — | — | Closed 2026-12-09: no ads (DL-02) | Closed |
| R-07 | Subscription/entitlement sync errors | Medium | Medium | Server-verified webhook, restore purchases tests | AC-083 |
| R-08 | Agent-built code drifts from spec | Medium | Medium | Traceability, tests per requirement ID, owner review gates, read-only spec copies in the repo (PRD §8 rule 12) | Per slice |
| R-09 | Solo-builder bandwidth (accounts, reviews, legal) | Medium | Medium | Defer accounts until needed (Apple after the family test passes and before Slice 2, Google Play by Slice 5; DL-21); slice scope; tickets per phase, not per task (DL-17) | Per slice |
| R-10 | Bilingual scope inflates QA | Medium | Low | i18n from day one, pseudo-locale test | AC-088/089 |
| R-11 | Single-parent households have no check on parent points | Certain | Low | Accepted (FR-025) | n/a |
| R-12 | Product assumptions wrong (do kids have their own device? is the competition fun? are rules clear?) | Medium | High | Clickable-prototype test with 3-5 families before Slice 2, with pass thresholds (PRD §9) | Owner |
| R-13 | Offline stamping at server receipt: Sunday-night offline chores count for the new week; multi-day offline items collapse onto one day and the cap may reject some | Low | Low | Accepted limitation; "Not counted" list explains rejections; revisit with elapsed-time offsets if users complain | Family pilot, METRIC-006 |
| R-14 | Emoji rendering differs by OS version, and some emoji are unsuitable for kids | Medium | Low | Curated allowlist limited to widely supported emoji; test on oldest supported OS versions | AC-017, Slice 6 |
| R-15 | The 4-member free cap blocks activation for families of 5 or more | Medium | Medium | Watch activation and conversion; revisit the cap after launch | METRIC-001, METRIC-003 |
| R-16 | Texas age-assurance law is in force for minors on parent and kid devices | Medium | High (penalties per violation) | PRIV-014, PRIV-015, counsel | V-05, V-10 |
| R-17 | Over-limit households keep all members after a downgrade, weakening the reason to renew | Medium | Low | Accepted for MVP (DL-04); post-launch reminder in backlog | METRIC-003 |
| R-18 | Misconfigured app links break QR joining | Low | Low | Typed code fallback; E2E and manual tests | AC-096, AC-097 |
| R-19 | iOS-only capabilities (Sign in with Apple, push, universal links) stay untested on a device until the paid Apple account exists, so iOS problems surface later | Medium | Low | Free Personal Team builds on the owner's iPhone and the Simulator for everything else; buy the account before Slice 2 and test Sign in with Apple first (DL-21) | Before Slice 2 |
| R-20 | NativeWind v5 (a rewrite, in preview) forces a styling migration after launch | Medium | Low | Pin v4; migrate only when v5 is stable and a slice has room (DL-40) | Per Expo SDK upgrade |
| R-21 | Amazon SES setup (domain verification, sandbox exit) delays or blocks parent emails for testers | Medium | Medium | Start SES verification and request production access well before the first outside testers; local Supabase captures email in development (DL-34) | Before Slice 6 testers |
| R-22 | Without over-the-air updates, urgent fixes wait for store review | Medium | Medium | Request expedited store review for urgent fixes; self-hosted OTA in backlog (DL-31) | After launch |
| R-23 | First-party error reports give rougher diagnostics than a hosted crash tool | Medium | Low | Keep source maps per build; store vitals for native crashes; revisit with backlog item (DL-32, DL-46) | Slice 6 dry run |
| R-24 | Apple and Google age-signal APIs are still changing; expo-age-range may need breaking updates | Medium | Medium | Upgrade with each Expo SDK; AC-092 runs on the oldest and newest OS versions (DL-36) | Before submission |

## 5. Unit economics worksheet (owner to fill in)

Net revenue per Premium subscriber per year = 14.99 x (1 - store fee) - taxes the store deducts in some countries. Store fee: 15% on both stores after enrolling in their small-business programs (V-09); without enrolling, Apple charges up to 30% in a subscriber's first year.
Annual fixed costs = Apple Developer fee + Supabase plan + domain/web hosting/email + other (owner to enter). Stack choices of 2026-12-10: Supabase Pro production project USD 25/month (dev project free), Cloudflare domain at cost with free hosting and mail forwarding, Amazon SES pay-per-use, Healthchecks.io free tier. Google Play registration is a one-time fee.
Break-even subscribers = annual fixed costs / net revenue per subscriber.
Example: at 15% fee, net is about 12.74 before taxes; if fixed costs were 400 per year, break-even is about 32 subscribers. At the 2% conversion target, that needs about 1,600 households. These numbers illustrate the formula only. Premium is the only revenue source (no ads).

## 6. Traceability (requirement group to slice to primary test layer)

| Requirement group | Slice | Primary tests |
|---|---|---|
| FR-001..009 accounts, households, kid join, member limits | 1-2 | DB, E (AC-001..019, 096, 097) |
| FR-010..012, FR-014 chores | 1 | DB, C (AC-020, 021, 023, 024) |
| FR-010 kid write denial on chores | 2 (needs kid sessions) | DB (AC-022) |
| FR-013 recurring schedules | 4 | C, E (AC-038; base schedule behavior has no AC yet, Q-08) |
| FR-015 chore assignment | 2 | DB, C, E (AC-034..039) |
| FR-020..025 logging, revoke | 1-2 | DB, E (AC-025..033) |
| NFR-003 offline | 2 | DB, E (AC-040..045, AC-037) |
| FR-037 live leaderboard | 2 | E (AC-061) |
| FR-030..036, FR-038 weekly cycle | 1 (week rows), 3 | DB (AC-050..060, AC-062..064) |
| FR-050..052 history/stats | 3, 5 | C, E (AC-070..072) |
| FR-042 revoke push; FR-004 failed-code push | 2 | E (AC-031, AC-075, AC-008) |
| FR-040, FR-041, FR-043 notifications | 4 | E (AC-060, AC-073, AC-074, AC-038) |
| MON-001..003, MON-006, MON-007, PRIV-011 | 5 | DB, E (AC-018, 019, 072, 080, 083, 084, 100) |
| PRIV-001..010, PRIV-012..015 | 1, 2, 6 | DB, E, M (AC-001..003, 085..087, 092..095, 098, 099) |
| NFR-004, NFR-005 | 6 (plus i18n from slice 0) | C, M (AC-088..090) |
| NFR-007, METRIC-001..006 | 3-5 | DB (AC-091) |
| NFR-006 observability | 1 (error intake), 3 (lock alerting) | F, DB, M (AC-058, AC-102, AC-103) |
| Stack constraints: PRIV-003, PRIV-007, kid auth, push | 1-2 | U, F, E (AC-101 and AC-105 in Slice 1; AC-104 and AC-106 in Slice 2) |

### 6.1 Slice exit criteria

Every slice also requires owner approval of its spec, plan and tasks (PRD §8 rule 9).

| Slice | Exit criterion |
|---|---|
| 0 Foundations | A PR runs typecheck, lint, unit, database and Edge Function tests in CI and blocks merge on failure; a migration applies cleanly from CI; the dev build runs on a real Android phone, in the iOS Simulator, and on the owner's iPhone through a free Apple ID (Personal Team), and switches between English and Spanish (DL-21); no secrets in the repo |
| 1 to 5 | Every in-scope requirement ID is covered by at least one AC; every in-scope AC has a passing automated test that references its ID, in CI, or is a manual AC signed off by the owner (PRD §8 rule 1) |
| 6 Hardening and release | Every in-scope requirement ID is covered by at least one AC; every in-scope AC passes (automated where possible, manual ones signed off by the owner); and the MVP release criteria in PRD §10 are met |

## 7. Open product questions

Not decided. Do not build these into specs as fact; ask the owner.

| ID | Question | Related |
|---|---|---|
| Q-01 | When the purchasing parent leaves and their store subscription keeps renewing, does the household keep Premium? How does a second parent on a different store account restore? | MON-007 |
| Q-02 | What happens when the invited parent already has a household? Confirm invitees pass the PRIV-010 age gate | FR-003 |
| Q-03 | Reminder time setting (AC-073 mentions one; no FR defines it) and which members get reminders for unassigned scheduled chores. Assigned chores remind only the assignee (FR-015, answered 2026-12-09) | FR-040, FR-013 |
| Q-04 | Inactive households: keep creating and locking weeks forever? Send a push for no-winner weeks? | FR-034, FR-041 |
| Q-05 | Age fairness: kids and adults compete on the same point scale; also tested in the family test | FR-031, R-12 |
| Q-06 | AC-003 mentions a "supervised flow" that does not exist: block only, or something else? | PRIV-009 |
| Q-07 | Resolved 2026-12-09 (DL-16): birthdates are never stored; retry is not blocked | PRIV-010 |
| Q-08 | Requirements without ACs (constitution rule 1). Each needs an AC before its slice's spec is approved (DL-20): Slice 2: FR-022 (audit-trail viewing). Slice 4: FR-013 (base schedule behavior; AC-038 covers only the assignee rule). Slice 5: MON-006. Slice 6: PRIV-004, PRIV-005, PRIV-008, NFR-001, NFR-002. METRIC targets are post-launch goals, not testable behavior; measurement is covered by AC-091. PRIV-007 resolved by AC-098 (DL-15) | §8 rule 1 |
| Q-09 | Is "up to 8 members + full history" enough Premium value for 2% conversion? | MON-001, METRIC-003 |
| Q-10 | Targets for METRIC-004..006 | PRD §10 |
| Q-11 | AC-017 lets a kid pick an avatar, but RLS gives kids read-only access to `member`. Can a kid change their own avatar? | FR-004, AC-017 |
| Q-12 | FR-022 says the revoke reason is optional; invariant 7 says audit fields are mandatory. Which fields are mandatory? | FR-022 |
| Q-13 | Prize scope: per week? Does it carry over to the next week? | FR-038 |
| Q-14 | Lowering a chore's daily cap mid-day below today's completed count | FR-012 |
| Q-15 | Kid display name: maximum length and "nickname, not full name" guidance | FR-004, PRIV-001 |
| Q-16 | Supabase backups vs "permanently deleted immediately": wording for the privacy policy and backup retention | FR-007, PRIV-012 |
| Q-17 | Store reviewers need access to the kid join flow (demo household and codes) | Slice 6 |
| Q-18 | iOS 16-25 devices get no Declared Age Range signal (needs iOS 26). Acceptable? With expo-age-range (DL-36), older iOS returns a lower bound of 18, so it must be treated as "no signal", not as an adult | PRIV-009, PRIV-014, NFR-001 |
| Q-19 | Latin American price tiers vs USD 14.99 | MON-006 |
| Q-20 | Removed members: `week_result.member_label` snapshots the display name and rows are write-once, but removal must erase personal data and show "Former member". Drop the snapshot and derive the label from member status? | FR-006, data-model §1-2 |
| Q-21 | The join-code device key is collected from a kid device before a member is claimed. Confirm install ID vs IP, and the disclosure wording | FR-004, PRIV-001, V-02 |
| Q-22 | Resolved 2026-12-09 (DL-20): requirements need an AC before their slice's spec is approved; exit criteria check requirement coverage | §6.1, PRD §8 rule 1 |
| Q-23 | How long `client_error` rows (first-party error reports, DL-32) are kept; feeds the retention policy | PRIV-012, NFR-006 |
