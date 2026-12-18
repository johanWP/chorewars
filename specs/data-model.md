# Data Model, State Machines and Scoring Spec (v0.7.0)

Companion to `PRD.md`. Authoritative for entities, invariants, state transitions, the weekly lock job and the join flow. Names are logical; the plan stage chooses exact Postgres naming. All tables have `id uuid pk`, `created_at`, and (where mutable) `updated_at`.

## 1. Entities

| Entity | Key fields | Notes |
|---|---|---|
| parent_account | auth_user_id, age_gate_passed_at | Created only after the age check passes (PRIV-010). The birthdate is never stored, for passed or failed checks. The plan chooses whether this lives in a profile table or in auth user metadata |
| household | name, timezone (IANA), created_by | One per parent user in MVP. Member limit 4 (free) or 8 (Premium), derived from `household_entitlement` (FR-009) |
| member | household_id, role (`parent`\|`kid`), display_name, avatar_emoji (curated allowlist), auth_user_id (nullable until claimed), status (`active`\|`removed`) | Parent: email/Apple/Google auth user. Kid: claims member via join code; the claim function creates the kid's auth user with a server-generated internal identifier and returns a session; no email of the kid is stored or used (DL-24) |
| join_code | household_id, type (`kid`\|`parent_invite`), member_id (kid codes), locator (kid codes), secret_hash, expires_at, used_at, failed_attempts | Kid codes: 4-char locator (unique among unexpired codes) + 6-char secret, shown as `ABCD-7K3P9Q`; store only a hash of the secret; 3 failed attempts on a locator invalidate the code. Parent invites: single-use link token (hash only). Kid code TTL 24h; parent invite TTL 7 days |
| claim_attempt | device_key_hash, window_start, failures | Enforces 10 failed join-code claims per device per rolling hour. Device key = app install ID or IP, stored hashed, deleted within 24h, used only for security (internal operations; disclosed per PRIV-012). Service role only |
| chore | household_id, name, points (1-10), daily_cap (1-5, default 1), assignee_member_id (nullable), icon_key, schedule (null \| weekdays set), archived_at | Archive only, never hard-delete. `assignee_member_id` is null (open to every member) or one active member of the same household (FR-015); set to null when that member is removed |
| completion | household_id, member_id, chore_id, points_snapshot, local_date, week_id, logged_at (server receipt time), client_op_id (unique), status (`active`\|`undone`\|`revoked`), undone_at, revoked_by, revoked_at, revoke_reason | `points_snapshot` copied from chore at log time and immutable; `local_date` and `week_id` derive from `logged_at` in the household timezone; device clocks are never used |
| week | household_id, week_start_date (local Monday), tz_snapshot, state (`open`\|`grace`\|`locked`), ends_at, locks_at, locked_at, prize_text (<=80) | `unique(household_id, week_start_date)`. `ends_at` = next local Monday 00:00; `locks_at` = the local Tuesday 00:00 after that, both computed with IANA rules |
| week_result | week_id, member_id (nullable if removed), member_label snapshot, points, rank, is_winner | Immutable once written; exists iff week is `locked` (see Q-20) |
| household_entitlement | household_id, status, expires_at, source (`revenuecat`), updated_at | Written only by server webhook; household-level |
| device_push_token | member_id, token, platform | Native APNs or FCM token (no Expo push token, DL-29). Deleted on member removal/sign-out |
| metric_counter | day, cohort_week (nullable), name, value | First-party aggregate counts only; no member-level rows. `cohort_week` = week of household creation, for cohort metrics (METRIC-002, METRIC-004) |
| client_error | received_at, session_kind (`parent`\|`kid`), app_version, platform, os_version, message, stack | App error reports (NFR-006, DL-32). No member, household, email, push token or device identifier. Written only by the error-intake Edge Function (service role). Retention period open (Q-23) |

## 2. Invariants (must be enforced in the database, not only in the app)

1. A member can read/write only rows in their own household (RLS on every table).
2. Only `parent` members can insert/update `chore` (including its assignee), `join_code`, `member`, `household`, `week.prize_text`.
3. A completion's `member_id` equals the caller's own member (no logging for others).
4. For each `(member_id, chore_id, local_date)`, count of `status='active'` completions <= chore.`daily_cap`. Enforced transactionally (lock or constraint), including under concurrent and offline-sync inserts.
5. `completion.points_snapshot` and `local_date` never change after insert.
6. Completions cannot be inserted, undone or revoked once their week is `locked`.
7. Revocation is only by a parent other than the completion's owner (for a parent-owned completion) or any parent (for a kid-owned one); revocation never deletes the row; audit fields are mandatory.
8. Self-undo is allowed only while `now() - logged_at <= 10 minutes` and the week is `open` or `grace`.
9. `week_result` rows are write-once and only created by the lock function.
10. A week's `state` only moves forward: `open -> grace -> locked`.
11. Entitlement rows are written only by the server webhook (never by clients).
12. Counted members (active members + unclaimed kid profiles + unused, unexpired parent invites) <= the household's limit (4 free, 8 Premium). Checked when adding a member, creating a kid profile or issuing a parent invite. A household already over its limit (e.g. after Premium expires) stays valid; only additions are blocked.
13. A device has at most 10 failed join-code claims per rolling hour; further claims are rejected until the window passes.
14. A completion for a chore whose `assignee_member_id` is not null is accepted only if its `member_id` equals that assignee, checked at insert time (including offline sync). `chore.assignee_member_id`, when set, references an active member of the same household. Changing the assignee never modifies existing completions.

## 3. State machines

### Week
```mermaid
stateDiagram-v2
  [*] --> open: created (household creation, first completion of the week, or lock job)
  open --> grace: now >= ends_at (next local Mon 00:00) via lock job
  grace --> locked: now >= locks_at (following local Tue 00:00) via lock job
  locked --> [*]
```
- **Week rows:** the first week's row is created with the household. Later rows are created by upsert on the first completion received in that week, or by the lock job for the following week, whichever comes first. Concurrent creation yields exactly one row. Scoring never depends on when `state` changes: a completion's week always derives from its `logged_at`.
- `open`: completions accepted and revocable.
- `grace`: no new completions can be added to that week (a completion's week always derives from its server receipt time, so anything received after the week ends belongs to the new week); revocations and self-undo (within 10 min) are still allowed; provisional ranking shown, labelled "provisional".
- `locked`: immutable; results written; winner notification sent once per member.

### Completion
```mermaid
stateDiagram-v2
  [*] --> active: logged
  active --> undone: self-undo within 10 min
  active --> revoked: parent revokes (week not locked)
```
`undone` and `revoked` are terminal and excluded from scores.

### Join code
```mermaid
stateDiagram-v2
  [*] --> issued
  issued --> used: successful claim
  issued --> expired: TTL elapsed
  issued --> invalidated: 3 failed attempts on its locator, or reissue
```

### Member
`active -> removed` (parent action, or the person deletes their account). On removal: personal fields (display name, avatar, push tokens, auth link) are erased; chores assigned to the member become unassigned (`assignee_member_id = null`); completions in locked weeks are retained as "Former member"; the member is excluded from the ranking and results of any week not yet locked.

## 4. Weekly lock job (the highest-risk logic)

- **Schedule:** run every 15 minutes. Move weeks to `grace` where `state = 'open' AND now() >= ends_at`. Lock weeks where `state != 'locked' AND now() >= locks_at`.
- **Per week, in one transaction:** advance state to `locked`; compute the score of each member who is `active` at lock time = sum of `points_snapshot` of `active` completions in the week (members removed before the lock are excluded, FR-006); rank by points desc; winners = all members with the max score if max > 0 (ties => co-winners); if max = 0 there is no winner; insert `week_result` rows; insert next week row if absent; enqueue notifications. Idempotent: re-running a locked week is a no-op.
- **Time math:** use IANA timezone arithmetic on local dates (never add 24h blocks) so DST changes (23h/25h days) are correct. `ends_at` and `locks_at` are local Monday 00:00 and local Tuesday 00:00 converted to UTC with the week's `tz_snapshot`. `local_date` for a completion is computed server-side from its receipt time (`logged_at`) converted to the household timezone; device clocks are never used.
- **Timezone edits:** a change applies from the next not-yet-created week; open and grace weeks keep their `tz_snapshot`.
- **Failure handling:** any exception rolls back that week only, other weeks proceed; failed or overdue (> 2 h past `locks_at`) weeks raise an alert (NFR-006); next run retries automatically.
- **Observability:** each run logs weeks examined, moved to grace, locked, failed, duration, and pings the Healthchecks.io dead-man switch: success, or failure when any week failed or is > 2 h past `locks_at`. The ping carries counts only. A missed ping also alerts the owner (DL-33).

## 5. Offline sync rule
- The app queues completions locally while offline (in an expo-sqlite table, DL-27) and shows them as pending. Each queued item carries a `client_op_id` (idempotency key).
- On sync the server stamps the completion with its receipt time (`logged_at = now()`), converts it to the household timezone to derive `local_date` and `week_id` (creating the week row if absent), then validates it like an online insert (member active, chore active, chore unassigned or assigned to the caller, daily cap, own member). Device clock values are ignored.
- Sending the same `client_op_id` again returns the existing completion (exactly one row).
- A rejected item is not retried. The client moves it to an in-app "Not counted" list showing the chore, the original pending time (display only) and the reason (daily cap reached, chore archived, not assigned to you, member removed). No push notification is sent.
- Because the server stamps at receipt, an item logged offline on Sunday night and received on Monday counts for Monday's week, and several items for the same chore logged offline across multiple days all count toward the day they are received, so the daily cap may reject some. This is an accepted limitation (risk R-13).

## 6. Authorization summary (RLS)

| Table | Kid | Parent |
|---|---|---|
| parent_account | none | read own (written by the sign-up server function only) |
| household | read own | read/update own |
| member | read own household (display name, avatar only) | full within household |
| chore | read | full (including assignee) |
| completion | read household; insert/undo own | read; insert own; revoke per invariant 7 |
| week / week_result | read | read; update prize_text |
| join_code | none | full (hash never returned) |
| claim_attempt | none | none (service role only) |
| household_entitlement | none | read |
| metric_counter | none | none (service role only) |
| client_error | none | none (service role only) |

Kid sessions must not receive parent-only data in any response (verify by tests, not by UI hiding). Code claims run through a server function, not direct table access. The assignee check on completion insert (invariant 14) is enforced in the database for every role.

## 7. Join flow (app links)
- The parent's screen shows the code as text (`ABCD-7K3P9Q`) and as a QR code encoding `https://<chorewars-domain>/join#ABCD-7K3P9Q`. The code sits in the URL fragment, which browsers never send to the server.
- With the app installed, the device's camera app opens the link, the OS hands it to ChoreWars (iOS universal link / Android App Link), and the app reads the fragment and calls the claim function, which returns a session for the kid member (DL-24). The app never requests camera permission.
- Without the app, the link opens a static ChoreWars page with store links. The page sends nothing and the server never logs the fragment. After installing, the kid scans again or types the code (no deferred deep linking).
- The typed path calls the same claim function. Both paths share the per-locator lockout and the per-device rate limit (invariant 13), and invalid, expired and used codes return the same generic error.
- The domain must serve `apple-app-site-association` and `assetlinks.json` before Slice 2.
