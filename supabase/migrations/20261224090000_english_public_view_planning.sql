begin;

-- The English parent views compute normalized text and fingerprints in chained
-- CTEs. When Postgres inlines them it copies those expressions into every place
-- that reads them, so planning costs more than running the query. Materializing
-- the CTEs computes each value once.
--
-- The definitions are read from the database and only gain the keyword, so the
-- publication rules cannot drift. The block fails if anything else would change.
-- Owner and grants are kept by create or replace view.
set local search_path = '';

do $$
declare
  l_view regclass;
  l_before text;
  l_after text;
begin
  foreach l_view in array array[
    'private.published_english_destination_rows_data',
    'private.published_english_traditional_house_rows_data',
    'private.published_english_cultural_event_rows_data',
    'private.published_english_homestay_rows_data',
    'private.published_english_umkm_rows_data',
    'private.published_english_tourism_package_rows_data'
  ]::regclass[]
  loop
    l_before := pg_catalog.pg_get_viewdef(l_view);

    execute pg_catalog.format(
      'create or replace view %s with (security_barrier = true, security_invoker = false) as %s',
      l_view,
      pg_catalog.regexp_replace(l_before, '(\w+ AS )(\(\s*SELECT)', '\1MATERIALIZED \2', 'g')
    );

    l_after := pg_catalog.pg_get_viewdef(l_view);
    if l_after = l_before
      or pg_catalog.replace(l_after, ' AS MATERIALIZED (', ' AS (') <> l_before then
      raise exception 'unexpected definition for %', l_view;
    end if;
  end loop;
end;
$$;

commit;
