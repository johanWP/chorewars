# ChoreWars (working name) Constitution

The principles below are PRD §8 rules 1 to 13 (spec v0.7.1), with the same numbers and wording.
If this file and `specs/PRD.md` §8 ever disagree, the PRD wins and the agent stops and asks the
owner (Johan).

## Core Principles

### 1. Requirement and acceptance coverage

Every requirement ID is covered by at least one AC before the spec of the slice that contains it is
approved. Every AC has at least one automated test referencing its ID, or is a manual AC (layer M)
signed off by the owner.

Rationale: the owner does not read code; requirement IDs and ACs are how he checks the work (DL-20).

### 2. Merge gate

No merge without passing typecheck, lint, unit, database (RLS and SQL functions) and Edge Function
tests.

Rationale: CI is the only reviewer of code correctness besides the owner's spec review (DL-48).

### 3. Versioned migrations only

All schema changes via versioned migrations; no manual schema edits.

### 4. Row-level security everywhere

RLS on every table with tests proving cross-household access is denied (AC-085).

Rationale: household isolation is a child-data safety requirement (PRIV-006).

### 5. Scoring and lock edge cases

Scoring and lock functions have edge-case tests: DST, timezone change, ties, empty weeks,
revocation at the boundary, retries, concurrency, week-row creation, removed members
(AC-050..064).

Rationale: a wrong weekly winner breaks family trust (R-03).

### 6. No committed secrets

Secrets never committed; use EAS/Supabase secrets.

### 7. Small, tracked work

Small tasks; one PR per `tasks.md` phase or user story, each tracked by one Linear ticket; each task
independently verifiable.

### 8. Stop and ask

The agent stops and asks the owner when a requirement is ambiguous or a `[VERIFY]` item blocks the
work.

### 9. Owner-reviewed gates

Owner-reviewed gates: spec, plan, tasks. No implementation before tasks are approved.

### 10. Internationalization

All user-facing strings go through i18n; no hardcoded English.

Rationale: English and neutral Latin American Spanish ship together (NFR-005).

### 11. Third-party SDK approval

No new third-party SDK without an owner-approved entry in the plan and a check against PRIV-003 and
PRIV-011.

Rationale: users include children aged 9+; kid sessions allow only the platform services listed in
PRIV-003.

### 12. Read-only source specs

The top-level files in `specs/` (`PRD.md`, `data-model.md`, `acceptance-criteria.md`,
`decisions-and-risks.md`, `changelog.md`, `backlog.md`) are read-only copies of the owner's source
of truth. Agents never edit them; changes go through the owner. Spec Kit output lives only in its
own subfolders.

### 13. Linear branch names

Every branch uses the branch name of its Linear ticket.

## Technology Constraints

The stack is fixed by PRD §7 ("Technical constraints"), which every plan honors unless the owner
changes it in a spec review. This file does not repeat the table, so the two cannot drift apart.
Plans cite the PRD §7 row and decision ID (DL-xx) for each technology they use.

PRD §7 also states that scoring, week-lock, daily-cap, chore-assignment, member-limit and
authorization logic live in the database/server layer, and client logic is for display and
optimism only.

## Development Workflow

- Per slice: `/speckit-specify` → `/speckit-clarify` (if needed) → spec gate → `/speckit-plan` →
  plan gate → `/speckit-tasks` and `/speckit-analyze` → tasks gate → `/speckit-implement` one phase
  per PR (principles 7 and 9).
- Each slice ends when its exit criterion in `specs/decisions-and-risks.md` §6.1 holds.
- Linear is the only tracker; Spec Kit's git extension and `/speckit.taskstoissues` are not used
  (PRD §7, DL-19).
- Items in `specs/backlog.md` are out of scope.

## Governance

- This constitution mirrors PRD §8. It changes only after the owner changes PRD §8 in the source of
  truth; the agent then proposes the matching amendment and the owner approves it.
- Versioning: MAJOR when a principle is removed or its meaning changes; MINOR when one is added;
  PATCH for wording that does not change meaning.
- Every spec, plan, tasks list and PR states how it complies with the principles it touches; plans
  include a Constitution Check.

**Version**: 1.0.0 | **Ratified**: 2026-12-18 | **Last Amended**: 2026-12-18
