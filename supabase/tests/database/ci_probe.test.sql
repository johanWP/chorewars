-- Deliberate failure for the CI gate check (JOH-158 T032). Never merge.
begin;
select plan(1);
select ok(false, 'deliberate database failure');
select * from finish();
rollback;
