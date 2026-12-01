-- =============================================================================
-- runbooks/c0_wipe_lev_registrations.sql
-- Eco-sociaal Dashboard — C0 wipe: registrations + storage photos for lev-groep
--
-- Datum:          2026-12-01
-- Afhankelijkheden: 0001_init.sql, 0005_registration_photos_storage.sql
-- Scope:          organizations.slug = 'lev-groep' only
--
-- DESTRUCTIEF: verwijdert ALLE registrations + storage objects under
--   bucket `registrations` with path prefix = org UUID.
-- BEHOUDT: memberships, team_memberships, platform_admins, teams, categories,
--          interventions, intervention_teams, auth.users.
--
-- ALTERNATIEF (alleen rows, geen storage): Superadmin UI
--   `superadminClearOrgRegistrations` op org-detail.
--
-- NOOIT: volledige `9000_seed.sql` draaien op staging/prod met live users
--        (die wist ook memberships).
--
-- UITVOERING: Plak dit volledig in Supabase -> SQL Editor -> Run NA backup/
--             bevestiging. Document exacte run-order in PR / docs/runbooks.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. Delete registration rows for lev-groep
-- -----------------------------------------------------------------------------
delete from public.registrations as r
using public.organizations as o
where o.slug = 'lev-groep'
  and r.org_id = o.id;


-- -----------------------------------------------------------------------------
-- 2. Delete storage objects for that org (path: <org_id>/...)
-- -----------------------------------------------------------------------------
delete from storage.objects as obj
using public.organizations as o
where o.slug = 'lev-groep'
  and obj.bucket_id = 'registrations'
  and (obj.name like o.id::text || '/%' or split_part(obj.name, '/', 1) = o.id::text);


-- -----------------------------------------------------------------------------
-- 3. Optional verification (commented)
-- -----------------------------------------------------------------------------
-- select count(*) as regs
-- from public.registrations r
-- join public.organizations o on o.id = r.org_id
-- where o.slug = 'lev-groep';  -- expect 0
--
-- select count(*) as photos
-- from storage.objects obj
-- join public.organizations o on true
-- where o.slug = 'lev-groep'
--   and obj.bucket_id = 'registrations'
--   and split_part(obj.name, '/', 1) = o.id::text;  -- expect 0
