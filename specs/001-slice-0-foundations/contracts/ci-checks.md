# Contract: CI checks

Workflow `.github/workflows/ci.yml`, triggered on `pull_request` (any branch into `main`) and on
`push` to `main`. Job names are stable because branch protection refers to them.

| Job name (required check) | What it runs | Needs secrets? | Spec |
|---|---|---|---|
| `typecheck` | `npm run typecheck` | No | S0-FR-030 |
| `lint` | `npm run lint` (ESLint + Prettier check) | No | S0-FR-030 |
| `unit` | `npm test -- --ci` | No | S0-FR-030 |
| `database` | `supabase start` (database only) → `supabase test db` | No | S0-FR-030, S0-FR-021 |
| `edge-functions` | `supabase start` (with Edge runtime) → `deno test` | No | S0-FR-030, S0-FR-021 |
| `secrets` | gitleaks over the PR's commits | No | S0-FR-033 |

Each job fails the run on a non-zero exit. All six are listed as required checks in branch
protection for `main`.

Workflow `.github/workflows/deploy-dev-db.yml`, triggered on `push` to `main` when
`supabase/migrations/**` or the workflow file itself changes, and manually (`workflow_dispatch`).
No path filters on `ci.yml`: every PR, including documentation-only PRs, runs all six checks. Runs in the GitHub
environment `dev`.

| Step | Command | Needs |
|---|---|---|
| Check secrets | Fail with a clear message if any required secret or variable is missing | — |
| Link | `supabase link --project-ref $SUPABASE_PROJECT_ID` | secrets `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`; variable `SUPABASE_PROJECT_ID` |
| Preview | `supabase db push --remote --dry-run` | same |
| Apply | `supabase db push --remote --yes` | same |
| Verify | Read auth settings via the Management API; fail if anonymous sign-ins are on | `SUPABASE_ACCESS_TOKEN` |
