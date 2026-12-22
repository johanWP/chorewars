#!/usr/bin/env bash
# Fails unless anonymous sign-ins are OFF in the dev Supabase project (S0-FR-042, DL-24).
# Needs SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_ID. Reads one field of the auth settings
# from the Management API. The full response holds sensitive settings: never print it.
set -euo pipefail

: "${SUPABASE_ACCESS_TOKEN:?SUPABASE_ACCESS_TOKEN is not set}"
: "${SUPABASE_PROJECT_ID:?SUPABASE_PROJECT_ID is not set}"

url="https://api.supabase.com/v1/projects/${SUPABASE_PROJECT_ID}/config/auth"

# The token goes to curl on stdin so it never appears in the process list.
if ! response=$(printf 'header = "Authorization: Bearer %s"\n' "$SUPABASE_ACCESS_TOKEN" |
  curl --silent --show-error --fail --max-time 30 --config - "$url"); then
  echo "Could not read the auth settings of the dev project." >&2
  exit 1
fi

# Anything other than an explicit false (true, null, missing) fails.
value=$(printf '%s' "$response" | jq -r '.external_anonymous_users_enabled')
if [ "$value" != "false" ]; then
  echo "Anonymous sign-ins must be off (DL-24); the dev project reports: ${value}" >&2
  exit 1
fi

echo "Anonymous sign-ins are off in the dev project."
