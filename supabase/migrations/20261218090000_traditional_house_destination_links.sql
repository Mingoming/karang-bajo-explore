begin;

-- An optional one-to-one link from a Traditional House to a Destination. It is a
-- separate table so that linking never updates either content row: an update
-- would bump source_revision and updated_at. A linked destination cannot be
-- deleted until it is unlinked, because the house reads its location from there.
create table public.traditional_house_destination_links (
  traditional_house_id uuid primary key references public.traditional_houses (id) on delete cascade,
  destination_id uuid not null unique references public.destinations (id) on delete restrict,
  created_at timestamptz not null default statement_timestamp()
);

alter table public.traditional_house_destination_links enable row level security;
revoke all on table public.traditional_house_destination_links from public, anon, authenticated;
grant select, insert, delete on table public.traditional_house_destination_links to authenticated;

create policy traditional_house_destination_links_admin_select
  on public.traditional_house_destination_links
  for select to authenticated using ((select public.is_admin()));
create policy traditional_house_destination_links_admin_insert
  on public.traditional_house_destination_links
  for insert to authenticated with check ((select public.is_admin()));
create policy traditional_house_destination_links_admin_delete
  on public.traditional_house_destination_links
  for delete to authenticated using ((select public.is_admin()));

-- Public readers only learn about pairs whose two sources are both public, and
-- read the shared name, point, and Maps link from the destination's public row.
-- Nothing is copied into the house.
create view public.published_traditional_house_destination_links
with (security_barrier = true, security_invoker = false)
as
select
  link.traditional_house_id,
  link.destination_id,
  destination.name,
  destination.latitude,
  destination.longitude,
  destination.google_maps_url
from public.traditional_house_destination_links as link
join public.published_traditional_houses as house
  on house.id = link.traditional_house_id
join public.published_destinations as destination
  on destination.id = link.destination_id;

revoke all on table public.published_traditional_house_destination_links from public, anon, authenticated;
grant select on table public.published_traditional_house_destination_links to anon, authenticated;

-- English: both sides must be eligible for English; the name is the
-- destination's published English name.
create view public.published_english_traditional_house_destination_links
with (security_barrier = true, security_invoker = false)
as
select
  link.traditional_house_id,
  link.destination_id,
  destination.name,
  destination.latitude,
  destination.longitude,
  destination.google_maps_url
from public.traditional_house_destination_links as link
join public.published_english_traditional_houses as house
  on house.id = link.traditional_house_id
join public.published_english_destinations as destination
  on destination.id = link.destination_id;

revoke all on table public.published_english_traditional_house_destination_links from public, anon, authenticated;
grant select on table public.published_english_traditional_house_destination_links to anon, authenticated;

-- "Show as Traditional House too": one input, two linked drafts, atomically. The
-- location is not copied; the house reads it from the destination.
-- Security invoker, so the existing administrator policies still apply.
create function public.create_destination_with_traditional_house(p_destination jsonb)
returns table (id uuid, slug text)
language plpgsql
security invoker
set search_path = ''
as $$
#variable_conflict use_column
declare
  l_destination public.destinations;
  l_house_id uuid := extensions.gen_random_uuid();
begin
  insert into public.destinations (
    category_id, name, slug, summary, description, history, latitude, longitude,
    google_maps_url, opening_hours, entrance_fee, price_note, facilities,
    contact_name, contact_phone, contact_consent_confirmed, is_featured,
    display_order, status, created_by, updated_by
  )
  select
    input.category_id, input.name, input.slug, input.summary, input.description,
    input.history, input.latitude, input.longitude, input.google_maps_url,
    input.opening_hours, input.entrance_fee, input.price_note, input.facilities,
    input.contact_name, input.contact_phone, input.contact_consent_confirmed,
    input.is_featured, input.display_order, input.status, input.created_by,
    input.updated_by
  from pg_catalog.jsonb_populate_record(null::public.destinations, p_destination) as input
  returning * into l_destination;

  insert into public.traditional_houses (
    id, name, slug, summary, description, created_by, updated_by
  ) values (
    l_house_id, l_destination.name, l_destination.slug, l_destination.summary,
    l_destination.description, l_destination.created_by, l_destination.updated_by
  );

  insert into public.traditional_house_destination_links (traditional_house_id, destination_id)
  values (l_house_id, l_destination.id);

  return query select l_destination.id, l_destination.slug;
end;
$$;

revoke all on function public.create_destination_with_traditional_house(jsonb) from public, anon;
grant execute on function public.create_destination_with_traditional_house(jsonb) to authenticated;

commit;
