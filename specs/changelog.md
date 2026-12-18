# ChoreWars Spec Changelog

Newest first. One entry per spec version. Record what changed, why, and which requirement IDs were touched.

## v0.7.1 (2026-12-10)
- Edge Function tests are now a required merge check (PRD §8 rule 2) and part of the Slice 0 exit criterion (DL-48). Slice placement of AC-101 to AC-106 confirmed by the owner.
- acceptance-criteria and data-model unchanged (still v0.7.0).
- Touched: PRD §8 rule 2; decisions-and-risks §1.1 (DL-48), §6.1.

## v0.7.0 (2026-12-10)
- Tech stack completed (DL-22 to DL-47). PRD §7 rewritten: region us-east-1; local + Free dev + Pro prod Supabase environments; kid sessions via a server-created auth user per kid member (anonymous sign-ins disabled); encrypted device session storage; TanStack Query; expo-sqlite offline queue; i18next; direct APNs/FCM push (no Expo push service); no over-the-air updates; first-party error reporting; Healthchecks.io lock alerting; Amazon SES email; Cloudflare web hosting, domain and support mail; expo-age-range; Zod + React Hook Form; custom svg chart; date-fns; NativeWind v4; react-native-qrcode-svg; pgTAP and Deno tests; ESLint + Prettier; npm; native Google sign-in.
- PRIV-003 rewritten: named platform services allowed in kid sessions (DL-30); no third-party crash reporting or analytics in any session (DL-46); Google sign-in library allowed on parent screens (DL-47); no device traffic to Expo services.
- PRIV-001 lists the kid's internal account identifier. PRIV-007 adds encrypted device session storage. PRIV-008 records US hosting and cross-border review. NFR-006 names first-party reporting and the stopped-job alert.
- PRD §9: Slice 0 uses local Supabase and the dev project; Slice 2 needs an APNs key and a Firebase project; the Pro prod project and SES production access come before the first outside testers.
- New ACs AC-101 to AC-106; AC-080 and AC-086 updated; new test layer F (Edge Function tests).
- Data model: kid auth user note, native push tokens, new `client_error` entity (service role only), lock-job ping, expo-sqlite queue, claim returns a session.
- New V-14 (cross-border transfer of kid data to the US), V-15 (platform services in kid sessions); V-02 extended. New risks R-20 to R-24. New Q-23 (error-report retention); Q-18 annotated.
- Backlog: self-hosted OTA; third-party crash reporting for parents.
- Touched: G2, PRIV-001, PRIV-003, PRIV-007, PRIV-008, NFR-006, PRD §7, §9; AC-080, AC-086, AC-101 to AC-106; data-model §1, §4, §5, §6, §7; decisions-and-risks §1, §1.1, §3, §4, §5, §6, §7; backlog.

## v0.6.4 (2026-12-09)
- Apple account timing (DL-21): the paid Apple Developer Program is bought only after the family prototype test passes, before Slice 2. Slices 0-1 use a real Android phone, the iOS Simulator and a free Apple ID (Xcode Personal Team) on the owner's iPhone, built locally on the owner's Mac.
- Slice 0 exit criterion updated to match. Slice 1 notes that Sign in with Apple can only be device-tested once the paid account exists. Slice 2 now requires the paid account.
- New risk R-19 (iOS-only capabilities untested until the paid account); R-09 mitigation updated.
- No requirement or AC changed; acceptance-criteria stays v0.6.3 and data-model v0.6.2.
- Touched: PRD §9 (Slices 0, 1, 2); decisions-and-risks §1 (store accounts), §1.1 (DL-21), §4 (R-09, R-19), §6.1.

## v0.6.3 (2026-12-09)
- Requirement coverage (DL-20, resolves Q-22): every requirement ID must be covered by at least one AC before its slice's spec is approved. Each AC has an automated test or, if manual, an owner sign-off. This aligns rule 1 with the manual ACs already in use. Slice exit criteria now also check requirement coverage.
- Q-08 regrouped by the slice that must add each missing AC; METRIC targets removed from it (post-launch goals; measurement covered by AC-091).
- data-model unchanged (still v0.6.2).
- Touched: PRD §8 rule 1; acceptance-criteria header; decisions-and-risks §1.1 (DL-20), §6.1, §7 (Q-08, Q-22).

## v0.6.2 (2026-12-09)
- Review of the Slice 1 ticket and of the Spec Kit workflow. Decisions DL-15 to DL-19.
- PRIV-007 now has AC-098: a CI test that non-TLS connections are refused, plus an owner-signed record that encryption at rest is enabled (DL-15). Removed from the Q-08 list.
- Age gate (DL-16, resolves Q-07): the birthdate is never stored, pass or fail; a pass stores only its time; retry is not blocked. New `parent_account` entity in the data model. New AC-099. Counsel to confirm (V-13, new).
- Work tracking (DL-17): one Linear ticket and one PR per `tasks.md` phase or user story, replacing one ticket per task. PRD §8 rule 7 reworded.
- Slice scope fixes (DL-18): FR-013 belongs to Slice 4 only (it was also in Slice 1 through the traceability row). AC-022 moves to Slice 2 because it needs kid sessions. AC-002 narrowed to "account exists and the pass time is recorded"; purchase-SDK eligibility moved to new AC-100 (Slice 5).
- Repo conventions (DL-19): top-level `specs/` files are read-only for agents and Spec Kit output stays in its own subfolders (PRD §8 rule 12, new); branches use the Linear ticket's branch name (rule 13, new); Spec Kit's git extension and `/speckit.taskstoissues` are not used (PRD §7, new "Spec workflow" row).
- New open question Q-22: slice exit criteria check only ACs, not every requirement ID.
- All four companion docs aligned to v0.6.2.
- Touched: PRIV-007, PRIV-010, FR-013 (slice only), PRD §7, §8 rules 7, 12, 13, §11; AC-002, AC-022 (slice only), AC-098 to AC-100 (new); data-model §1 (`parent_account`), §6; decisions-and-risks §1, §1.1 (DL-15 to DL-19), §3 (V-13), §4 (R-01, R-08, R-09), §6, §7 (Q-07, Q-08, Q-22).

## v0.6.1 (2026-12-09)
- Gaps found while setting up Linear (DL-14); spec text fixes only, no behavior change.
- Slice exit criteria added (decisions-and-risks §6.1); PRD §9 now points there.
- Store-account timing recorded: Apple Developer by Slice 0 (dev builds on iPhone, Team ID for universal links); Google Play Console by Slice 5 (PRD §9, decisions §1, R-09).
- FR-037 (live leaderboard) placed in Slice 2 in the traceability table; weekly-cycle row narrowed to FR-030..036 and FR-038.
- Touched: PRD §9; decisions-and-risks §1, §1.1 (DL-14), §4 (R-09), §6, §6.1 (new). data-model and acceptance-criteria unchanged (still v0.6).

## v0.6 (2026-12-09)
- Chore assignment (DL-13): a chore may be assigned to exactly one member or left unassigned. Only the assignee can log an assigned chore (database-enforced, invariant 14). Parents can reassign at any time; past completions never change. Removing the assignee unassigns the chore. Starter chores are created unassigned. "Due today" and reminders for an assigned chore go only to its assignee. Offline items rejected after reassignment show "not assigned to you" in the "Not counted" list. Assignment lands in Slice 2.
- Q-03 partly answered (assigned chores); reminders for unassigned chores remain open.
- Backlog: multiple assignees; automatic assignee rotation.
- Touched: FR-006, FR-010, FR-011, FR-013, FR-015 (new), FR-020, FR-040, NFR-003; AC-022, AC-023, AC-029, AC-034 to AC-039 (new), AC-073; data-model sections 1, 2 (invariants 2, 14), 3 (member), 5, 6; R-04; traceability.

## v0.5 (2026-12-09)
- PRD review (what/why/success) and compliance check of all V-items against current sources. Decisions DL-01 to DL-12.
- Monetization: no ads in the MVP; free tier up to 4 members, Premium up to 8 members plus full history. MON-004 and MON-005 removed (IDs kept). Over-limit households keep all members; additions blocked.
- Launch countries: US and Latin America except Brazil.
- Join flow: 4-char locator + 6-char secret, shown as text and as a QR app link (code in the URL fragment, no camera permission); 3 failed attempts per locator; 10 failed claims per device per hour.
- Weekly cycle fixes: lock at local Tuesday 00:00 (IANA), week rows created on first completion, members removed before the lock excluded.
- Compliance: no third-party SDKs in kid sessions (crash reports first-party only); retention policy; security program; age signals on all devices; significant-change check; web deletion page.
- Metrics: "active household" defined (>= 2 members with a counted completion); cohort counters; new multi-member and guardrail metrics.
- Slices: week rows in Slice 1; push infrastructure, member limits and QR join in Slice 2; web domain needed before Slice 2.
- V-items: V-06, V-07 closed; V-08, V-09 resolved; V-01 to V-05 updated; V-10 to V-12 added. Risks: R-06 closed; R-15 to R-18 added. Open product questions Q-01 to Q-21 added (decisions-and-risks section 7).
- Spec paths switched from `docs/` to `specs/`; companion docs aligned to v0.5.
- Touched: FR-004, FR-005, FR-006, FR-008, FR-009 (new), FR-032, FR-052, MON-001, MON-004, MON-005, PRIV-001, PRIV-002, PRIV-003, PRIV-004, PRIV-008, PRIV-011, PRIV-012 to PRIV-015 (new), METRIC-002, METRIC-004 to METRIC-006 (new); AC-002, AC-003, AC-005, AC-006, AC-008, AC-016, AC-017, AC-018, AC-019 (new), AC-031, AC-052, AC-063, AC-064 (new), AC-073, AC-080, AC-081, AC-082 (removed), AC-086, AC-091, AC-092 to AC-097 (new); data-model sections 1-7.

## v0.4 (2026-12-08)
- Resolved proposed defaults P-01 to P-09. Avatars became an emoji picker with a curated allowlist (P-04); join codes invalidate after 3 failed attempts (P-06); offline chores are stamped with server receipt time in the household timezone and the device clock is ignored (P-09).
- Touched: FR-003, FR-004, FR-005, FR-006, FR-014, FR-035, MON-007, NFR-003; AC-008, AC-017, AC-040 to AC-045; risks R-13, R-14.

## v0.3 (2026-12-08)
- Added companion docs (data model and state machines, acceptance criteria, decisions and risks).
- Resolved all `[ASSUMPTION]` tags from owner answers. Applied research findings: SDK gating (PRIV-011), neutral age gate (PRIV-010), store age signals (PRIV-009), AdMob age-treatment setting (MON-005), analytics policy (PRIV-003), success metrics (section 10).

## v0.2 (2026-12-08)
- Owner decisions: price USD 14.99/year, English + Spanish, fixed Monday week start, member cap 8, launch in US + Latin America, parent-only member removal, 4-week free history.

## v0.1 (2026-12-08)
- First draft PRD from the product discussion: scoring rules, kid privacy posture, monetization, stack (Expo, Supabase, RevenueCat, AdMob), delivery slices.
