# Contract: `health` Edge Function

Trivial function so the Edge Function test layer has something to test. No product behavior, no
database access, no secrets.

- Request: `GET /functions/v1/health` with the local anon key as `Authorization: Bearer` (the local
  gateway verifies JWTs by default; the key comes from `supabase status`, never from the repo)
- Response: `200`, `content-type: application/json`, body `{"ok": true}`
- Any other method: `405` with body `{"ok": false}`
- Tests: one imports the handler and calls it directly; one calls it through local Supabase.
