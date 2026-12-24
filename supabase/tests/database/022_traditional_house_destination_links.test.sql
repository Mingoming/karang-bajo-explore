begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions, pg_catalog;
select no_plan();

insert into auth.users (id) values
  ('c1000000-0000-4000-8000-000000000001'),
  ('c1000000-0000-4000-8000-000000000002');
update private.app_config set administrator_user_id = 'c1000000-0000-4000-8000-000000000001';

create temporary table input as
select jsonb_build_object(
  'category_id', (select id from public.destination_categories where slug = 'budaya'),
  'name', 'Walin Gumi', 'slug', 'walin-gumi', 'summary', 'Ringkasan fixture',
  'description', 'Deskripsi fixture', 'latitude', -8.25, 'longitude', 116.4,
  'google_maps_url', 'https://maps.google.com/fixture', 'facilities', jsonb_build_array('Parkir'),
  'contact_consent_confirmed', false, 'is_featured', false, 'display_order', 0, 'status', 'draft',
  'created_by', 'c1000000-0000-4000-8000-000000000001', 'updated_by', 'c1000000-0000-4000-8000-000000000001'
) as payload;
grant select on input to authenticated;

select set_config('request.jwt.claim.sub', 'c1000000-0000-4000-8000-000000000001', true);
set local role authenticated;

select lives_ok(
  $$select * from public.create_destination_with_traditional_house((select payload from input))$$,
  'one input creates both records'
);
select results_eq(
  $$select h.name, h.slug, h.latitude, h.longitude, h.google_maps_url, h.status::text, d.status::text
    from public.traditional_house_destination_links l
    join public.traditional_houses h on h.id = l.traditional_house_id
    join public.destinations d on d.id = l.destination_id
    where d.slug = 'walin-gumi'$$,
  $$values ('Walin Gumi'::text, 'walin-gumi'::text, null::numeric, null::numeric, null::text, 'draft', 'draft')$$,
  'the pair is linked, both drafts, and the location is not copied'
);
select is(
  (select count(*) from public.published_traditional_house_destination_links),
  0::bigint,
  'a draft pair is not public'
);

-- A legacy pair that differs in slug, name, and point.
insert into public.destinations (id, category_id, name, slug, summary, description, latitude, longitude, created_by, updated_by)
select 'c2000000-0000-4000-8000-000000000001', id, 'Bale Fixture', 'bale-fixture', 's', 'd', -8.1, 116.1,
  'c1000000-0000-4000-8000-000000000001', 'c1000000-0000-4000-8000-000000000001'
from public.destination_categories where slug = 'budaya';
insert into public.traditional_houses (id, name, slug, description, latitude, longitude, created_by, updated_by)
values ('c3000000-0000-4000-8000-000000000001', 'Bale Lama', 'balle-lama', 'isi khusus', -8.2, 116.2,
  'c1000000-0000-4000-8000-000000000001', 'c1000000-0000-4000-8000-000000000001');
create temporary table before_link as
select to_jsonb(h) as house, to_jsonb(d) as destination
from public.traditional_houses h, public.destinations d
where h.id = 'c3000000-0000-4000-8000-000000000001' and d.id = 'c2000000-0000-4000-8000-000000000001';

select lives_ok(
  $$insert into public.traditional_house_destination_links (traditional_house_id, destination_id)
    values ('c3000000-0000-4000-8000-000000000001', 'c2000000-0000-4000-8000-000000000001')$$,
  'administrator links a legacy pair'
);
select results_eq(
  $$select to_jsonb(h), to_jsonb(d) from public.traditional_houses h, public.destinations d
    where h.id = 'c3000000-0000-4000-8000-000000000001' and d.id = 'c2000000-0000-4000-8000-000000000001'$$,
  $$select house, destination from before_link$$,
  'linking changes neither row, including slug, source_revision, and updated_at'
);
select throws_ok(
  $$insert into public.traditional_house_destination_links (traditional_house_id, destination_id)
    select 'c3000000-0000-4000-8000-000000000001', destination_id
    from public.traditional_house_destination_links where traditional_house_id <> 'c3000000-0000-4000-8000-000000000001'$$,
  '23505'::char(5), null, 'a house links to one destination only'
);

insert into public.traditional_houses (name, slug, description, created_by, updated_by)
values ('Bale Ketiga', 'bale-ketiga', 'd', 'c1000000-0000-4000-8000-000000000001', 'c1000000-0000-4000-8000-000000000001');
select throws_ok(
  $$insert into public.traditional_house_destination_links (traditional_house_id, destination_id)
    select id, 'c2000000-0000-4000-8000-000000000001' from public.traditional_houses where slug = 'bale-ketiga'$$,
  '23505'::char(5), null, 'a destination takes one house only'
);

-- A house slug already in use rolls back the destination too.
insert into public.traditional_houses (name, slug, description, created_by, updated_by)
values ('Berugak Lain', 'berugak', 'd', 'c1000000-0000-4000-8000-000000000001', 'c1000000-0000-4000-8000-000000000001');
select throws_ok(
  $$select * from public.create_destination_with_traditional_house(
    (select payload || '{"name":"Berugak","slug":"berugak"}' from input))$$,
  '23505'::char(5), null, 'a clashing house fails the whole input'
);
select is((select count(*) from public.destinations where slug = 'berugak'), 0::bigint, 'no half-created destination');

select set_config('request.jwt.claim.sub', 'c1000000-0000-4000-8000-000000000002', true);
select is((select count(*) from public.traditional_house_destination_links), 0::bigint, 'non-administrator reads no links');
select throws_ok(
  $$select * from public.create_destination_with_traditional_house(
    (select payload || '{"name":"X","slug":"x","created_by":"c1000000-0000-4000-8000-000000000002","updated_by":"c1000000-0000-4000-8000-000000000002"}' from input))$$,
  '42501'::char(5), null, 'non-administrator cannot create a pair'
);

reset role;
set local role anon;
select throws_ok(
  $$select * from public.traditional_house_destination_links$$,
  '42501'::char(5), null, 'anonymous cannot read the link table'
);
select throws_ok(
  $$select * from public.create_destination_with_traditional_house('{}'::jsonb)$$,
  '42501'::char(5), null, 'anonymous cannot call the function'
);
reset role;

-- The public view shows a pair only while both sources are published.
alter table public.destinations disable trigger user;
alter table public.traditional_houses disable trigger user;
update public.destinations set status = 'published', thumbnail_bucket = 'b', thumbnail_path = 'p'
where id = 'c2000000-0000-4000-8000-000000000001';
select is((select count(*) from public.published_traditional_house_destination_links), 0::bigint, 'one published side is not enough');
update public.traditional_houses set status = 'published', thumbnail_bucket = 'b', thumbnail_path = 'p'
where id = 'c3000000-0000-4000-8000-000000000001';
set local role anon;
select is((select count(*) from public.published_traditional_house_destination_links), 1::bigint, 'anonymous sees the published pair');

select results_eq(
  $$select name, latitude, longitude from public.published_traditional_house_destination_links$$,
  $$values ('Bale Fixture'::text, -8.1::numeric, 116.1::numeric)$$,
  'the view serves the destination name and point'
);
select is(
  (select count(*) from public.published_english_traditional_house_destination_links),
  0::bigint,
  'published Indonesian sources never publish the English pair'
);

-- Every publication combination, read as an anonymous visitor in both languages.
reset role;
alter table public.destinations enable trigger user;
alter table public.traditional_houses enable trigger user;
select set_config('request.jwt.claim.sub', 'c1000000-0000-4000-8000-000000000001', true);

insert into public.destinations (id, category_id, name, slug, summary, description, latitude, longitude, created_by, updated_by)
select 'c2000000-0000-4000-8000-000000000009', id, 'Bale Dwibahasa', 'bale-dwibahasa', 's', 'd', -8.3, 116.3,
  'c1000000-0000-4000-8000-000000000001', 'c1000000-0000-4000-8000-000000000001'
from public.destination_categories where slug = 'budaya';
insert into public.traditional_houses (id, name, slug, description, created_by, updated_by)
values ('c3000000-0000-4000-8000-000000000009', 'Rumah Dwibahasa', 'rumah-dwibahasa', 'd',
  'c1000000-0000-4000-8000-000000000001', 'c1000000-0000-4000-8000-000000000001');
insert into storage.objects (bucket_id, name, owner_id) values
  ('tourism-media', 'destination/c2000000-0000-4000-8000-000000000009/c4000000-0000-4000-8000-000000000001.jpg', 'c1000000-0000-4000-8000-000000000001'),
  ('tourism-media', 'traditional-house/c3000000-0000-4000-8000-000000000009/c4000000-0000-4000-8000-000000000002.jpg', 'c1000000-0000-4000-8000-000000000001');
set local role authenticated;
insert into public.traditional_house_destination_links (traditional_house_id, destination_id)
values ('c3000000-0000-4000-8000-000000000009', 'c2000000-0000-4000-8000-000000000009');
select public.media_insert('destination', 'c2000000-0000-4000-8000-000000000009', 'c4000000-0000-4000-8000-000000000001', 'destination/c2000000-0000-4000-8000-000000000009/c4000000-0000-4000-8000-000000000001.jpg', 'Alt', null, 0, true, array['c4000000-0000-4000-8000-000000000001']::uuid[]);
select public.media_insert('traditional-house', 'c3000000-0000-4000-8000-000000000009', 'c4000000-0000-4000-8000-000000000002', 'traditional-house/c3000000-0000-4000-8000-000000000009/c4000000-0000-4000-8000-000000000002.jpg', 'Alt', null, 0, true, array['c4000000-0000-4000-8000-000000000002']::uuid[]);
reset role;

create function pg_temp.visible_links(p_destination text, p_house text) returns text
language plpgsql as $$
declare l_result text;
begin
  set local role authenticated;
  update public.destinations set status = p_destination::public.publication_status where id = 'c2000000-0000-4000-8000-000000000009';
  update public.traditional_houses set status = p_house::public.publication_status where id = 'c3000000-0000-4000-8000-000000000009';
  set local role anon;
  select format('id=%s en=%s',
    (select count(*) from public.published_traditional_house_destination_links where destination_id = 'c2000000-0000-4000-8000-000000000009'),
    (select count(*) from public.published_english_traditional_house_destination_links where destination_id = 'c2000000-0000-4000-8000-000000000009'))
  into l_result;
  reset role;
  return l_result;
end;
$$;

select is(pg_temp.visible_links('draft', 'draft'), 'id=0 en=0', 'both drafts: no link');
select is(pg_temp.visible_links('published', 'draft'), 'id=0 en=0', 'house draft: no link');
select is(pg_temp.visible_links('archived', 'published'), 'id=0 en=0', 'destination archived: no link');
select is(pg_temp.visible_links('draft', 'published'), 'id=0 en=0', 'destination draft: no link');
select is(pg_temp.visible_links('published', 'published'), 'id=1 en=0', 'both published in Indonesian only');

set local role authenticated;
select (public.destination_translation_save_draft('c2000000-0000-4000-8000-000000000009', null, 'Bilingual Bale', 's', 'd', null, null, null, array[]::text[], 'Alt')).id \gset destination_
select (public.destination_translation_review(:'destination_id', 1)).edit_revision \gset destination_
select (public.destination_translation_publish(:'destination_id', :destination_edit_revision)).edit_revision \gset destination_
reset role;
select is(pg_temp.visible_links('published', 'published'), 'id=1 en=0', 'English destination alone does not expose the house');
set local role authenticated;
select (public.traditional_house_image_translation_save_draft('c4000000-0000-4000-8000-000000000002', null, 'Alt', null)).id \gset image_
select (public.traditional_house_image_translation_review(:'image_id', 1, true)).edit_revision \gset image_
select (public.traditional_house_image_translation_publish(:'image_id', :image_edit_revision)).edit_revision \gset image_
select (public.traditional_house_translation_save_draft('c3000000-0000-4000-8000-000000000009', null, 'Bilingual House', null, 'd', null, null, null, null)).id \gset house_
select (public.traditional_house_translation_review(:'house_id', 1, true)).edit_revision \gset house_
select (public.traditional_house_translation_publish(:'house_id', :house_edit_revision)).edit_revision \gset house_
reset role;
select is(pg_temp.visible_links('published', 'published'), 'id=1 en=1', 'both published in English');

set local role authenticated;
select (public.destination_translation_unpublish(:'destination_id', :destination_edit_revision)).edit_revision \gset destination_
reset role;
select is(pg_temp.visible_links('published', 'published'), 'id=1 en=0', 'English house alone does not expose the destination');

-- Linking and unlinking keep both translations valid.
create temporary table english_before as
select id, translation_id from public.published_english_traditional_houses;
set local role authenticated;
delete from public.traditional_house_destination_links where traditional_house_id = 'c3000000-0000-4000-8000-000000000009';
reset role;
select results_eq(
  'select id, translation_id from public.published_english_traditional_houses order by id',
  'select id, translation_id from english_before order by id',
  'unlinking keeps the English house published'
);
select is(pg_temp.visible_links('published', 'published'), 'id=0 en=0', 'an unlinked pair is no longer exposed');
select is(
  (select count(*) from public.published_destinations where id = 'c2000000-0000-4000-8000-000000000009')
  + (select count(*) from public.published_traditional_houses where id = 'c3000000-0000-4000-8000-000000000009'),
  2::bigint,
  'both pages stay published after unlinking'
);

-- Deletion: a linked destination is protected, a deleted house takes its link along.
select throws_ok(
  $$delete from public.destinations where slug = 'walin-gumi'$$,
  '23503'::char(5), null, 'a linked destination cannot be deleted'
);
select lives_ok(
  $$delete from public.traditional_houses where slug = 'walin-gumi'$$,
  'a linked house can be deleted'
);
select lives_ok(
  $$delete from public.destinations where slug = 'walin-gumi'$$,
  'the destination can be deleted once nothing links to it'
);

select * from finish();
rollback;
