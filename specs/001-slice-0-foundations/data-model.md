# Data Model: Slice 0 — Foundations

Slice 0 creates no product tables. The entities below are the only data it introduces.

## Database (Supabase, versioned migration)

| Object | Kind | Purpose | Rules |
|---|---|---|---|
| `app_meta` | schema | Holds non-product helpers | Not exposed through the API |
| `app_meta.schema_version()` | SQL function, returns `text` | Proves a migration applied (local and dev project) | Immutable, no table access, `security invoker`; `execute` revoked from `anon` and `authenticated` |

pgTAP guard (constitution principle 4): a test lists every table in the `public` schema (and any
other API-exposed schema) and fails if one lacks row-level security. It passes trivially now and
protects Slice 1 onward.

## Device

| Item | Storage | Values | Notes |
|---|---|---|---|
| Language preference | `expo-sqlite/kv-store`, key `settings.language` | `en`, `es`, `pseudo` (dev builds only), or absent | Absent = follow the device language. Never sent to a server. |

## Translation catalogs

| Catalog | File | Rule |
|---|---|---|
| English | `src/i18n/en.json` | Source of keys; source of the TypeScript key type |
| Spanish (neutral Latin American) | `src/i18n/es.json` | Same keys as English (enforced by a unit test) |
| Pseudo | generated from English at runtime | About 30% longer, accented and bracketed, e.g. `[Ħéļļö ŵöŕļð ~~~~]` |
