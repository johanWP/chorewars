-- Slice 0 (JOH-157): proves the migration pipeline works, locally and on the dev project.
-- Creates no product tables. The schema is private: it is not in `api.schemas`
-- (supabase/config.jsonc), so the API never exposes it.

create schema if not exists app_meta;

-- Only the owner role and the service role may use the schema.
revoke all on schema app_meta from public, anon, authenticated;

create function app_meta.schema_version()
returns text
language sql
immutable
security invoker
set search_path = ''
as $$
  select 'slice-0'::text;
$$;

-- Functions are executable by everyone by default; take that away.
revoke all on function app_meta.schema_version() from public, anon, authenticated;
