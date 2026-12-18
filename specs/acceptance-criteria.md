# Acceptance Criteria (v0.7.0)

Companion to `PRD.md`. Format: Given / When / Then. Each AC maps to one or more requirement IDs. Every requirement ID MUST be covered by at least one AC before the spec of its slice is approved. Each AC MUST have at least one automated test referencing its ID, or, for manual ACs (layer M only), an owner sign-off (constitution rule 1). Requirements still missing an AC are listed in Q-08. Removed ACs keep their ID with a "Removed" note. Test layer: U = unit, DB = database/RLS/function test, C = component, E = end-to-end (Maestro), F = Edge Function test (Deno test runner, DL-45), M = manual. The slice each AC belongs to is in `specs/decisions-and-risks.md` section 6.

## A. Accounts, age gate, households

| ID | Req | Scenario | Layer |
|---|---|---|---|
| AC-001 | FR-001, PRIV-010 | Given a new parent signup, when the birthdate shows age < 18, then no account is created, a neutral message is shown, and no personal data is persisted | C, E |
| AC-002 | FR-001, PRIV-010 | Given birthdate >= 18, when signup completes, then the account exists and the time the age check passed is recorded (the purchase-SDK eligibility check moved to AC-100 in v0.6.2) | C, E |
| AC-003 | PRIV-009 | Given the store age signal says the user is a minor, when they start parent signup, then signup is blocked or redirected to supervised flow (see Q-06) | U, M |
| AC-004 | FR-002 | Given a parent with no household, when they create one, then the timezone defaults to the device's and they are a member; a second household cannot be created | DB, E |
| AC-005 | FR-004, FR-005 | Given a parent creates a kid member, when a code is generated, then it has a 4-character locator and a 6-character secret without look-alike characters (`ABCD-7K3P9Q`), is shown as text and as a QR code, is single-use and expires in 24h | DB, C |
| AC-006 | FR-005 | Given a valid unused code, when a kid scans it with the device camera or types it on their own device, then a kid session is created, the member is claimed, the code is marked used, no email or phone is requested, and the app never requests camera permission | DB, E |
| AC-007 | FR-005 | Given an expired, used or unknown code, when entered, then the same generic error appears (no hint which case) | DB |
| AC-008 | FR-004 | Given 3 failed attempts on a code's locator, then the code is invalidated and the parent is notified; given 10 failed claims from one device within an hour, then further claims from that device are rejected until the window passes | DB |
| AC-009 | FR-006 | Given a kid's device is lost, when a parent reissues a code for the same member and the kid claims it, then history is intact and the old session is rejected on its next request | DB, E |
| AC-010 | FR-006, FR-005 | Given a kid signs out, when they reopen the app, then they must re-enter a new code from a parent; a kid cannot leave the household | E |
| AC-011 | FR-006 | Given a parent removes a kid, then personal fields and push tokens are erased, locked-week results show "Former member", and the kid is excluded from any open/grace week ranking | DB |
| AC-012 | FR-007 | Given the last parent chooses to delete their account, when they pass the explicit confirmation, then the household and all its data (including kid members) are permanently deleted and kid sessions fail | DB, E |
| AC-013 | FR-008 | Given a non-last parent deletes their account, then only that parent's personal data is erased and the household continues; completions are handled per AC-011 | DB |
| AC-014 | FR-008 | Given a parent with an active subscription deletes their account, then the flow warns them to cancel the store subscription; entitlement persists for the household until expiry | M |
| AC-015 | FR-003 | Given a parent invite link older than 7 days or already used, when opened, then it is rejected | DB |
| AC-016 | FR-009 | Given a Premium household with 8 counted members, when a parent adds another member, creates a kid profile or issues an invite, then it is rejected with a clear message | DB, C |
| AC-017 | FR-004 | Given a parent or kid picks an avatar, then only emoji from the curated allowlist are accepted; any other value is rejected by the database (see Q-11) | DB, C |
| AC-018 | FR-009, MON-001 | Given a free household with 4 counted members (any mix of active members, unclaimed kid profiles and pending parent invites), when a parent adds a member, creates a kid profile or issues an invite, then it is rejected with a clear message and parents (never kids) see an upgrade option | DB, C |
| AC-019 | FR-009, FR-052 | Given Premium expires in a household with 6 active members, then all 6 keep logging and competing, history shows the most recent 4 locked weeks, and adding any member is rejected until the count is 4 or fewer | DB, E |

## B. Chores and logging

| ID | Req | Scenario | Layer |
|---|---|---|---|
| AC-020 | FR-010 | Given a parent creates a chore, when points = 0 or 11, then rejected; 1 and 10 accepted | DB, C |
| AC-021 | FR-010, FR-012 | Given a chore, then daily cap defaults to 1; setting 0 or 6 is rejected; 1 to 5 accepted | DB |
| AC-022 | FR-010 | Given a kid session, when creating or editing a chore (including its assignee), then denied by RLS | DB |
| AC-023 | FR-011, NFR-005 | Given a new household, then the starter library is offered in the active language (EN or ES), starter chores are created unassigned, and parents can edit points or skip it | C |
| AC-024 | FR-014 | Given a chore is archived, then it can no longer be logged and past completions and points are unchanged | DB |
| AC-025 | FR-012 | Given a chore with cap 1 already logged today by the member, when logged again, then rejected with a clear message and no points change | DB, E |
| AC-026 | FR-012, FR-030 | Given a cap of 1, when the household-local date rolls over midnight, then the member can log the chore again | DB |
| AC-027 | FR-012 | Given two simultaneous log requests that would exceed the cap, then exactly the allowed number succeed | DB |
| AC-028 | FR-021 | Given any member, when attempting to insert a completion for another member, then denied by RLS | DB |
| AC-029 | FR-020 | Given an online member logs a chore that is unassigned or assigned to them, then points appear immediately (optimistic) and are confirmed by the server | C, E |
| AC-030 | FR-023 | Given a completion logged 9 minutes ago, when the member undoes it, then it becomes `undone` and points are removed; at 11 minutes the undo is unavailable | DB, C |
| AC-031 | FR-022, FR-042 | Given a kid's completion, when a parent revokes it with a reason, then it becomes `revoked` (not deleted), audit fields are set, points are removed, and the kid gets a notification | DB, E |
| AC-032 | FR-025 | Given a parent's own completion past the undo window, then only another parent can revoke it; in a one-parent household it cannot be revoked | DB |
| AC-033 | FR-024 | Given a locked week, when a revoke or undo is attempted, then rejected | DB |
| AC-034 | FR-015, FR-020 | Given a chore assigned to member A, when member B logs it, then the database rejects it with a clear message and no points change | DB, C |
| AC-035 | FR-015, FR-020 | Given an unassigned chore, then any member can log it | DB |
| AC-036 | FR-015 | Given a chore with past completions, when a parent changes or clears its assignee, then past completions and points are unchanged and the new assignment applies to the next log | DB |
| AC-037 | FR-015, NFR-003 | Given a member queues an assigned chore offline and a parent reassigns it to someone else before sync, then on sync the item is rejected and appears in "Not counted" with the reason "not assigned to you" | DB, E |
| AC-038 | FR-013, FR-015, FR-040 | Given a scheduled chore assigned to member A, then only A sees it as "due today" and only A receives its reminder | C, E |
| AC-039 | FR-006, FR-015 | Given a member with assigned chores is removed, then those chores become unassigned and remain active | DB |

## C. Offline

| ID | Req | Scenario | Layer |
|---|---|---|---|
| AC-040 | NFR-003 | Given no connectivity, when a member logs a chore, then it shows as pending immediately and syncs when connectivity returns | C, E |
| AC-041 | NFR-003 | Given a chore queued offline on Sunday 23:50 and received by the server Monday 08:00 (household time), then it counts for Monday's week and day | DB |
| AC-042 | NFR-003 | Given the same `client_op_id` synced twice, then exactly one completion exists | DB |
| AC-043 | NFR-003, FR-012 | Given offline items that together exceed the daily cap at receipt, then items are accepted in queue order up to the cap and the rest are rejected | DB |
| AC-044 | NFR-003 | Given a member changes the device clock before syncing, then scoring, day and week are unaffected (server receipt time is used) | DB, E |
| AC-045 | NFR-003 | Given a rejected offline item, then it appears in the in-app "Not counted" list with the chore and the reason, can be dismissed, and no push is sent | C, E |

## D. Weekly cycle

| ID | Req | Scenario | Layer |
|---|---|---|---|
| AC-050 | FR-030 | Given a household in America/Argentina/Buenos_Aires, then a completion logged Sunday 23:30 local counts for the ending week and Monday 00:05 counts for the next | DB |
| AC-051 | FR-030, FR-035 | Given a week containing a DST change in the household's timezone, then the week still runs local Monday 00:00 to next Monday 00:00 and scoring is correct | DB |
| AC-052 | FR-032 | Given a week that ended, then it is in `grace` until the following local Tuesday 00:00 and `locked` at that time, including when the week or the grace day contains a DST change | DB |
| AC-053 | FR-036 | Given a week in `grace`, then the leaderboard shows the provisional winner labelled "provisional" | C |
| AC-054 | FR-033 | Given two members tied for the top score, when the week locks, then both are winners | DB |
| AC-055 | FR-034 | Given a week where everyone has 0 points, when it locks, then there is no winner | DB |
| AC-056 | FR-024, FR-032 | Given a revoke during grace that changes the top scorer, then the provisional winner changes and the final result reflects it | DB |
| AC-057 | FR-035 | Given the lock job runs twice for the same week, then exactly one result set exists | DB |
| AC-058 | FR-035, NFR-006 | Given a failure while locking a week, then no partial results are written, other weeks still lock, an alert fires, and the next run retries | DB, M |
| AC-059 | FR-035 | Given the household timezone changes mid-week, then the current week keeps its original timezone and the change applies from the next week | DB |
| AC-060 | FR-041 | Given a week locks, then each member receives exactly one winner notification | DB, E |
| AC-061 | FR-037 | Given a completion by another member, then the leaderboard updates on other devices within 5 seconds under normal connectivity | E |
| AC-062 | FR-038 | Given a parent sets a prize, then text > 80 characters is rejected; the prize shows on the current leaderboard | DB, C |
| AC-063 | FR-030, FR-031 | Given no row exists yet for the current week, when the first completion of the week is received, then the week row is created and the completion is attached to it; concurrent first completions create exactly one row | DB |
| AC-064 | FR-006, FR-032 | Given a member removed during a week's grace window, when the week locks, then they have no row in that week's results and the ranking excludes them | DB |

## E. History, notifications

| ID | Req | Scenario | Layer |
|---|---|---|---|
| AC-070 | FR-050 | Given locked weeks, then history lists each with final ranking and winner(s) | C |
| AC-071 | FR-051 | Then stats show total points, weeks won, completions per chore and a weekly points trend chart; no streak is shown | C |
| AC-072 | FR-052 | Given a free household with 10 locked weeks, then 4 are visible; after upgrade all 10; after expiry again 4; no data is ever deleted | DB, E |
| AC-073 | FR-040, FR-015 | Given a scheduled chore due today and not done, then one reminder is sent at the member's reminder time unless opted out; for an assigned chore only the assignee receives it (see Q-03 for unassigned chores) | E |
| AC-074 | FR-043 | Then the notification permission prompt appears in context, never on first launch | E |
| AC-075 | FR-042 | Given a revoke, then the affected member is notified | E |

## F. Monetization, privacy, platform

| ID | Req | Scenario | Layer |
|---|---|---|---|
| AC-080 | PRIV-011 | Given a kid session, then the purchase SDK is never initialized and no network request goes to any third party other than the platform services PRIV-003 allows (asserted by network test); the app's dependency list contains no ad SDK (asserted in CI) | E, U |
| AC-081 | — | Removed in v0.5 (MON-004 removed; no ads) | — |
| AC-082 | — | Removed in v0.5 (MON-001 no longer involves ads) | — |
| AC-083 | MON-002, MON-003 | Given a parent buys Premium, then entitlement applies to the whole household after server confirmation; restore purchases works on a new device | E, M |
| AC-084 | MON-002 | Given a kid session, then no purchase UI is reachable | C |
| AC-085 | PRIV-006 | For every table, a user from household A cannot read or write household B data (automated matrix over all tables and operations) | DB |
| AC-086 | PRIV-003 | Given a parent or kid session, then no third-party SDK is initialized or called other than those PRIV-003 allows for that session (kid: listed platform services only; parent: also the purchase SDK and, when chosen, Google sign-in); error reports go only to the ChoreWars backend; no request goes to Expo push or update services | E |
| AC-087 | PRIV-002 | Given a parent creates a kid profile, then a consent and privacy notice must be accepted before the profile is created | C, E |
| AC-088 | NFR-005 | Given the device language is Spanish, then all screens, notifications and starter chores are Spanish; unsupported languages fall back to English; the in-app override works | C, E |
| AC-089 | NFR-005 | Given a pseudo-locale with +30% string length, then no screen truncates or overlaps | C, M |
| AC-090 | NFR-004 | Given large dynamic type and a screen reader, then all primary flows are completable and touch targets are >= 44pt | M |
| AC-091 | NFR-007, METRIC-001..006 | Given usage, then aggregate counters are recorded by cohort week without member-level analytics: households created, first chore within 48h, active households (>= 2 members with a counted completion) per week since creation, Premium starts within 90 days, revocations, "Not counted" rejections | DB |
| AC-092 | PRIV-014 | Given a parent or kid device where the platform provides an age signal, then the app requests it and applies the behavior defined for that signal state | U, M |
| AC-093 | PRIV-015 | Given a release candidate, then a significant-change record exists before submission, and if the release is significant the platform consent flow is triggered for minors | M |
| AC-094 | PRIV-012, PRIV-013 | Given the published privacy policy, then it contains the data-retention policy including the kid data retention period, and the written security program exists | M |
| AC-095 | FR-008 | Given the public deletion page, when a parent submits a request for their own account or their kid members' data, then the request is received and fulfilled, deleting the associated data | M |
| AC-096 | FR-004, FR-005 | Given the app is installed, when a kid scans the QR code with the device's camera app, then ChoreWars opens and claims the member | E, M |
| AC-097 | FR-005 | Given the app is not installed, when the QR code is scanned, then a ChoreWars page opens with store links, and the web server never receives the code (fragment only; verified in server logs) | M |
| AC-098 | PRIV-007 | Given the Supabase project, when a client connects to the API or the database without TLS, then the connection is refused (automated test in CI); and a configuration record confirms that the provider's encryption at rest is enabled (owner sign-off) | U, M |
| AC-099 | PRIV-010 | Given a parent completes the birthdate screen, then the birthdate is not persisted anywhere (database, logs, crash reports) whether the check passes or fails; a pass stores only the time it passed; after a failed check, the user can open the screen again and retry | DB, C, E |
| AC-100 | PRIV-011 | Given a parent session that has not passed the age check, then the purchase SDK is not initialized; after the check passes, it may initialize | U, E |
| AC-101 | PRIV-003, PRIV-011 | Given the app's dependency list, then CI fails if it contains a third-party analytics or crash-reporting SDK, an over-the-air update client, or any third-party SDK not approved in the plan (PRD §8 rule 11) | U |
| AC-102 | NFR-006, FR-035 | Given a lock run in which a week fails or is more than 2 h past `locks_at`, then the run signals failure to the dead-man switch and the owner is alerted; given no ping within the expected interval, the owner is alerted; pings contain counts only, no user data | DB, F, M |
| AC-103 | NFR-006, PRIV-003 | Given an app error in a parent or kid session, then a report with app version, platform and stack reaches the ChoreWars error endpoint and contains no personal identifiers (no member, household, email, push token or device identifier) | F, E |
| AC-104 | FR-005, FR-006, PRIV-001 | Given a successful claim, then the kid's auth user has only a server-generated internal identifier (no kid email or phone) and a session is returned; given a failed claim, then no auth user is created; anonymous sign-ins are disabled in every Supabase project | F, DB |
| AC-105 | PRIV-007 | Given a signed-in device, then the stored session is encrypted with a key held in the OS secure store and is excluded from cloud backup | U, M |
| AC-106 | FR-040, FR-041, FR-042, PRIV-003 | Given a member enables notifications, then the app sends only the native APNs/FCM token to the ChoreWars backend, and notifications are delivered by the backend directly through APNs/FCM | F, E |
