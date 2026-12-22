# Slice 0 exit check (decisions-and-risks §6.1, JOH-135)

**Status (2026-12-22): not yet met.** The real Android phone and the iPhone are still to be checked.

| # | Criterion | Status | Evidence |
|---|---|---|---|
| 1 | A PR runs typecheck, lint, unit, database and Edge Function tests in CI, and a failing check blocks the merge (S0-SC-001, S0-SC-002) | Met | [Green run on `main`](https://github.com/johanWP/chorewars/actions/runs/51170270101). [Deliberate-failure run](https://github.com/johanWP/chorewars/actions/runs/50939516848): all six checks failed and the merge state was BLOCKED (PR #5, closed unmerged). A green run took 2 min 17 s (JOH-158) |
| 2 | A migration applies cleanly to the dev project from CI (S0-SC-003) | Met | [Deploy run](https://github.com/johanWP/chorewars/actions/runs/51170269765) applied `20261221213143_app_meta.sql` with no manual step; anonymous sign-ins verified off |
| 3a | Dev build in the iOS Simulator switches English and Spanish (S0-SC-004) | Met | `npm run ios` built and opened; `npm run e2e` passed (tap English, Español, English) on iPhone 18 Pro, iOS 27.3 |
| 3b | Dev build on a real Android phone switches languages (S0-SC-004) | Pending | Owner (T054) |
| 3c | Dev build on the owner's iPhone through the free Personal Team switches languages; one-command reinstall (S0-SC-004, S0-SC-005) | Pending | Owner (T054): `npm run ios:device` |
| 4 | No secrets in the repo (S0-SC-006) | Met | `secrets` check (gitleaks) passed in the green run above |
| 5 | The six top-level spec files are unchanged and Spec Kit writes only to subfolders (S0-SC-007) | Met | `git diff eabeaa9` over the six files is empty |

**Dependencies:** the packages in `package.json` are all in the plan's dependency register
(D2 and D4 approvals included). No analytics, crash reporting, ad, purchase or update package.
