-- Slice 0 database layer (S0-FR-020, S0-FR-040): the migration applied, and the private
-- schema is closed to the API roles.
begin;

select plan(8);

select has_schema('app_meta', 'schema app_meta exists');

select has_function('app_meta', 'schema_version', array[]::text[], 'app_meta.schema_version() exists');

select function_returns('app_meta', 'schema_version', array[]::text[], 'text', 'it returns text');

select isnt(app_meta.schema_version(), '', 'it returns a non-empty value');

select ok(
  not has_schema_privilege('anon', 'app_meta', 'usage'),
  'anon cannot use the app_meta schema'
);

select ok(
  not has_schema_privilege('authenticated', 'app_meta', 'usage'),
  'authenticated cannot use the app_meta schema'
);

select ok(
  not has_function_privilege('anon', 'app_meta.schema_version()', 'execute'),
  'anon cannot execute app_meta.schema_version()'
);

select ok(
  not has_function_privilege('authenticated', 'app_meta.schema_version()', 'execute'),
  'authenticated cannot execute app_meta.schema_version()'
);

select * from finish();

rollback;
