-- =============================================================================
-- 0019_category_default_photos.sql
-- Eco-sociaal Dashboard — category default photo fallback (ESD-17)
--
-- Datum:          2026-12-01
-- Afhankelijkheden: 0001_init.sql, 0009_eco_social_units.sql (public_recent view),
--                   0012_org_profile_content.sql (storage policy pattern),
--                   0015_lev_themes_sahar.sql (icon_key)
-- Doel:
--   - categories.default_photo_path (app-public path of storage path)
--   - public bucket `category-defaults` voor admin-uploads
--   - seed LEV-thema's met /assets/category-defaults/{icon_key}.jpg
--   - public_recent_registrations exposeert category_default_photo_path
--
-- UITVOERING: Plak dit volledig in Supabase -> SQL Editor -> Run.
--             Idempotent: veilig opnieuw draaien.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. Schema
-- -----------------------------------------------------------------------------
alter table public.categories
  add column if not exists default_photo_path text;

comment on column public.categories.default_photo_path is
  'Fallback media when a registration has no photo: app-public path (/assets/...) or storage path in category-defaults bucket ({org_id}/{category_id}/{uuid}.ext).';


-- -----------------------------------------------------------------------------
-- 2. Storage bucket (public — TV/embed/anon need no signed-URL batch)
-- -----------------------------------------------------------------------------
-- Pad-conventie: {org_id}/{category_id}/{uuid}.{ext}
insert into storage.buckets (id, name, public)
values ('category-defaults', 'category-defaults', true)
on conflict (id) do update
  set public = excluded.public;

update storage.buckets
   set file_size_limit = 5242880,
       allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
 where id = 'category-defaults';

drop policy if exists "category_defaults_select_public" on storage.objects;
create policy "category_defaults_select_public" on storage.objects
  for select to public
  using (bucket_id = 'category-defaults');

drop policy if exists "category_defaults_insert_admin" on storage.objects;
create policy "category_defaults_insert_admin" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'category-defaults'
    and (
      public.app_is_admin((split_part(name, '/', 1))::uuid)
      or public.app_is_superadmin()
    )
  );

drop policy if exists "category_defaults_update_admin" on storage.objects;
create policy "category_defaults_update_admin" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'category-defaults'
    and (
      public.app_is_admin((split_part(name, '/', 1))::uuid)
      or public.app_is_superadmin()
    )
  )
  with check (bucket_id = 'category-defaults');

drop policy if exists "category_defaults_delete_admin" on storage.objects;
create policy "category_defaults_delete_admin" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'category-defaults'
    and (
      public.app_is_admin((split_part(name, '/', 1))::uuid)
      or public.app_is_superadmin()
    )
  );


-- -----------------------------------------------------------------------------
-- 3. Seed LEV-groep theme defaults (app-public assets)
-- -----------------------------------------------------------------------------
update public.categories as c
set
  default_photo_path = '/assets/category-defaults/' || c.icon_key || '.jpg',
  updated_at = now()
from public.organizations as o
where o.slug = 'lev-groep'
  and c.org_id = o.id
  and c.is_archived = false
  and c.icon_key in ('energie', 'gezond', 'afval', 'mobiliteit', 'klimaat', 'kennis')
  and (
    c.default_photo_path is null
    or c.default_photo_path like '/assets/category-defaults/%'
  );


-- -----------------------------------------------------------------------------
-- 4. Public recent view — include category default photo path
-- -----------------------------------------------------------------------------
drop view if exists public.public_recent_registrations;

create view public.public_recent_registrations
with (security_invoker = false) as
select
  o.id                         as org_id,
  o.public_share_slug          as share_slug,
  r.id                         as registration_id,
  r.happened_on                as happened_on,
  r.created_at                 as created_at,
  r.quantity                   as quantity,
  r.social_quantity            as social_quantity,
  r.note                       as note,
  r.photo_path                 as photo_path,
  r.co2_kg_cached              as co2_kg_cached,
  r.social_score_cached        as social_score_cached,
  i.name                       as intervention_name,
  i.eco_unit                   as intervention_eco_unit,
  i.social_unit                as intervention_social_unit,
  t.name                       as team_name,
  c.name                       as category_name,
  c.color                      as category_color,
  c.default_photo_path         as category_default_photo_path
from public.registrations r
  join public.organizations o on o.id = r.org_id
  join public.interventions i on i.id = r.intervention_id
  join public.categories    c on c.id = i.category_id
  join public.teams         t on t.id = r.team_id
where o.public_share_enabled = true;

grant select on public.public_recent_registrations to anon, authenticated;


-- -----------------------------------------------------------------------------
-- 5. Grants (storage helpers already granted in earlier scripts)
-- -----------------------------------------------------------------------------
grant execute on function public.app_is_admin(uuid) to authenticated;
grant execute on function public.app_is_superadmin() to authenticated;


-- =============================================================================
-- Einde 0019_category_default_photos.sql
-- =============================================================================
