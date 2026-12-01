-- =============================================================================
-- 0014_lev_teams_december.sql
-- Eco-sociaal Dashboard — LEV teams voor december-pilot (pakket C1)
--
-- Datum:          2026-12-01
-- Afhankelijkheden: 0001_init.sql (teams, team_memberships, is_archived)
-- Scope:          organizations.slug = 'lev-groep' only
-- Doel:
--   - Soft-archive: LEV Asten, LEV Geldrop-Mierlo, LEV Son en Breugel
--   - Drop team_memberships for those teams (app archiveTeam blocks otherwise)
--   - Insert LEV Waalre (idempotent)
--   - Legacy names kept here; final renames in 0018_lev_team_renames_statusupdate.sql
--
-- UITVOERING: Plak dit volledig in Supabase -> SQL Editor -> Run.
--             Idempotent: veilig opnieuw draaien.
--             Geen hard-delete van teams (registrations ON DELETE RESTRICT).
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. Drop memberships on teams that will be archived
-- -----------------------------------------------------------------------------
delete from public.team_memberships as tm
using public.teams as t
join public.organizations as o on o.id = t.org_id
where o.slug = 'lev-groep'
  and tm.team_id = t.id
  and t.name in (
    'LEV Asten',
    'LEV Geldrop-Mierlo',
    'LEV Son en Breugel'
  );


-- -----------------------------------------------------------------------------
-- 2. Soft-archive removed pilot teams
-- -----------------------------------------------------------------------------
update public.teams as t
set
  is_archived = true,
  updated_at = now()
from public.organizations as o
where o.slug = 'lev-groep'
  and t.org_id = o.id
  and t.name in (
    'LEV Asten',
    'LEV Geldrop-Mierlo',
    'LEV Son en Breugel'
  )
  and t.is_archived = false;


-- -----------------------------------------------------------------------------
-- 3. Ensure LEV Waalre exists (active)
-- -----------------------------------------------------------------------------
insert into public.teams (org_id, name, is_archived)
select o.id, 'LEV Waalre', false
from public.organizations as o
where o.slug = 'lev-groep'
on conflict (org_id, name) do update
set
  is_archived = false,
  updated_at = now();


-- -----------------------------------------------------------------------------
-- 4. Optional verification (commented)
-- -----------------------------------------------------------------------------
-- select t.name, t.is_archived
-- from public.teams t
-- join public.organizations o on o.id = t.org_id
-- where o.slug = 'lev-groep'
-- order by t.is_archived, t.name;
--
-- Expected active after 0014: LEV Best, LEV Deurne, LEV Helmond, LEV Laarbeek,
--                  LEV Nuenen, LEV Waalre, LEV-groep centraal, WIJzer Oirschot
-- (Final renames: 0018_lev_team_renames_statusupdate.sql)
-- Expected archived: LEV Asten, LEV Geldrop-Mierlo, LEV Son en Breugel
