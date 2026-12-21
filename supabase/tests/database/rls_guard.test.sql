-- Constitution principle 4 (PRD §8 rule 4, PRIV-006): every table in a schema the API exposes
-- has row-level security. There are no tables yet, so this passes now and starts protecting the
-- database from the first table in Slice 1.
--
-- The schema list must match "api.schemas" in supabase/config.jsonc.
begin;

select plan(2);

-- Real check: no table in an exposed schema is missing row-level security.
select is_empty(
  $$
    select n.nspname || '.' || c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname in ('public', 'graphql_public')
      and c.relkind in ('r', 'p')
      and not c.relrowsecurity
  $$,
  'every table in an API-exposed schema has row-level security'
);

-- Control: prove the guard can fail, using a throwaway table that is rolled back below.
create table public.rls_guard_probe (id int);

select isnt_empty(
  $$
    select n.nspname || '.' || c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname in ('public', 'graphql_public')
      and c.relkind in ('r', 'p')
      and not c.relrowsecurity
  $$,
  'the guard detects a table without row-level security'
);

select * from finish();

rollback;
