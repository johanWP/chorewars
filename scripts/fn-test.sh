#!/usr/bin/env bash
# Runs the Edge Function tests (Deno) against the LOCAL Supabase stack (S0-FR-021, DL-45).
# Needs: Docker running, `npm run db:start` done, and Deno installed (`brew install deno`).
# The URL and the anonymous key come from `supabase status`; nothing is written to disk or printed.
set -euo pipefail

cd "$(dirname "$0")/.."

if ! command -v deno >/dev/null 2>&1; then
  echo "Deno is not installed. Install it with: brew install deno" >&2
  exit 1
fi

# Use the `supabase` command when it is on the PATH (CI), otherwise the one installed by npm.
if command -v supabase >/dev/null 2>&1; then
  supabase_cmd=(supabase)
else
  supabase_cmd=(npx --no-install supabase)
fi

if ! status="$("${supabase_cmd[@]}" status -o env 2>/dev/null)"; then
  echo "Local Supabase is not running. Start Docker, then run: npm run db:start" >&2
  exit 1
fi

read_var() {
  # Prints the value of NAME="value" from the status output, without the quotes.
  printf '%s\n' "$status" | sed -n "s/^$1=\"\(.*\)\"$/\1/p" | head -n 1
}

SUPABASE_URL="$(read_var API_URL)"
SUPABASE_ANON_KEY="$(read_var ANON_KEY)"

if [ -z "$SUPABASE_URL" ] || [ -z "$SUPABASE_ANON_KEY" ]; then
  echo "Could not read API_URL and ANON_KEY from 'supabase status -o env'." >&2
  exit 1
fi

export SUPABASE_URL SUPABASE_ANON_KEY

cd supabase/functions
exec deno task test
