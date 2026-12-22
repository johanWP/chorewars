# Connect the dev Supabase project to CI (owner steps)

Do this **before** the "Dev database pipeline" pull request (JOH-160) is merged. Linear ticket:
JOH-163. Merging that pull request applies the first migration to your dev project.

Never paste a token or password into a chat, a file in this repository or a ticket. They go only
into Supabase, your password manager and GitHub.

## A. The dev project

1. In the [Supabase dashboard](https://supabase.com/dashboard), create a project on the **Free**
   plan in region **East US (North Virginia), us-east-1**.
2. When it asks for a **database password**, generate a strong one and save it in your password
   manager. If you no longer have it, reset it under **Project Settings > Database**.
3. Open **Authentication > Sign In / Providers** and check that **Allow anonymous sign-ins** is
   **off**, which is the default (DL-24).
4. Note the **project ID**: the 20 lowercase letters in the dashboard address, after `/project/`.
   It is also under **Project Settings > General**. It is not a secret.

## B. The access token

1. Open https://supabase.com/dashboard/account/tokens
2. Click **Generate new token** and name it `chorewars-ci`. If it asks for permissions, choose
   full access (a classic token), so linking, migrations and the sign-in check all work.
3. Copy it now; Supabase shows it only once.

A full-access token can manage every project in your Supabase account. If it ever leaks, delete it
on the same page. If it expires, the deploy fails; create a new one and replace the secret.

## C. GitHub environment `dev`

1. Open https://github.com/johanWP/chorewars/settings/environments
2. Open the environment `dev`, or create it with **New environment**, using exactly that name.
3. Under **Deployment branches and tags**, choose **Selected branches and tags** and add `main`.
   This keeps the secrets out of reach of workflows run from any other branch.
4. Under **Environment secrets**, add these two, with exactly these names:
   - `SUPABASE_ACCESS_TOKEN`: the token from part B
   - `SUPABASE_DB_PASSWORD`: the database password from part A
5. Under **Environment variables**, add:
   - `SUPABASE_PROJECT_ID`: the project ID from part A

## After the merge

Open the [Actions tab](https://github.com/johanWP/chorewars/actions/workflows/deploy-dev-db.yml).
The **Deploy dev database** run should be green. To run it again, use **Run workflow** on `main`.

## If a deploy fails

- **A name "is not set in the 'dev' environment":** add it (part C) and run the workflow again.
- **The project is paused:** Free projects pause after about a week without use. Open the project
  in the Supabase dashboard, click **Resume project**, wait until it is ready, and run the
  workflow again.
- **Password authentication failed:** reset the database password (part A, step 2), update the
  `SUPABASE_DB_PASSWORD` secret and run the workflow again.
- **Unauthorized:** the access token is wrong, deleted or expired (part B).
