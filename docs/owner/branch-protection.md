# Turn on merge blocking for `main` (owner steps)

Do this once, **after** the "CI and merge gate" pull request (JOH-158) is merged, because the
six checks only exist in GitHub once CI has run at least once. Linear ticket: JOH-162.

You need to be the owner of the `johanWP/chorewars` repository. Nothing here costs money: branch
protection is free on public repositories.

## A. Protect `main` so a failing check blocks the merge

1. Open https://github.com/johanWP/chorewars/settings/branches
2. Click **Add branch ruleset** (or **Add classic branch protection rule** if you see that
   instead; both work).
3. Name it `main` and set the target branch to `main` (the default branch).
4. Turn on these options:
   - **Restrict deletions**
   - **Block force pushes**
   - **Require a pull request before merging**
   - **Require status checks to pass**, then **Require branches to be up to date before merging**
5. Under **Require status checks to pass**, click **Add checks** and add these six, by exactly
   these names (they appear in the list once CI has run once):
   `typecheck`, `lint`, `unit`, `database`, `edge-functions`, `secrets`
6. Save (**Create** or **Save changes**).

## B. Turn on GitHub's own secret scanning

1. Open https://github.com/johanWP/chorewars/settings/security_analysis
2. Next to **Secret scanning**, click **Enable**.
3. Next to **Push protection**, click **Enable**. GitHub then refuses a push that contains a
   known kind of secret.

## C. Check it worked

1. Open any open pull request. At the bottom you should see the six checks listed, and the
   **Merge** button should stay grey until all six are green.
2. Tell me "branch protection is on". I then open a throwaway pull request with one deliberate
   failure per check, confirm each one is blocked, and close it (task T032).

## If something looks different

GitHub moves these settings around from time to time. If a name above does not match what you
see, send me a screenshot and I will adjust this guide.
