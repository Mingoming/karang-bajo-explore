begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(24);

create temporary table parent_views on commit drop as
select view_name::regclass as oid, view_name
from unnest(array[
  'private.published_english_destination_rows_data',
  'private.published_english_traditional_house_rows_data',
  'private.published_english_cultural_event_rows_data',
  'private.published_english_homestay_rows_data',
  'private.published_english_umkm_rows_data',
  'private.published_english_tourism_package_rows_data'
]) as view_name;

select ok(
  pg_get_viewdef(oid) ~ ' AS MATERIALIZED \('
    and pg_get_viewdef(oid) !~ '\w+ AS \(\s*SELECT',
  view_name || ' materializes every CTE'
) from parent_views;

select ok(
  (select reloptions @> array['security_barrier=true', 'security_invoker=false']
   from pg_class where pg_class.oid = parent_views.oid),
  view_name || ' keeps its security options'
) from parent_views;

select ok(
  not has_table_privilege('anon', oid, 'select')
    and not has_table_privilege('authenticated', oid, 'select'),
  view_name || ' stays closed to API roles'
) from parent_views;

select is(
  (select relowner::regrole::text from pg_class where pg_class.oid = parent_views.oid),
  'postgres',
  view_name || ' keeps its owner'
) from parent_views;

select * from finish();

rollback;
