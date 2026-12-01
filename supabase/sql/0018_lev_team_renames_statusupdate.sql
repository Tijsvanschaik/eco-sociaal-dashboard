-- =============================================================================
-- 0018_lev_team_renames_statusupdate.sql
-- Eco-sociaal Dashboard — Statusupdate 1-dec teamnamen (ESD-16)
--
-- Datum:          2026-12-01
-- Afhankelijkheden: 0014_lev_teams_december.sql
-- Scope:          organizations.slug = 'lev-groep' only
-- Doel (locked):
--   - LEV Helmond            → LEVgroep Helmond
--   - LEV-groep centraal     → LEVgroep Centraal Kantoor
--   - WIJzer misspellings    → WIJzer Oirschot (WIJ caps; Oirschot)
-- Overige teams blijven ongewijzigd.
--
-- UITVOERING: Plak dit volledig in Supabase -> SQL Editor -> Run.
--             Idempotent: veilig opnieuw draaien.
--             Live DB: SQL Editor (of go-live runner na merge) verplicht.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. LEV Helmond → LEVgroep Helmond
-- -----------------------------------------------------------------------------
update public.teams as t
set
  name = 'LEVgroep Helmond',
  updated_at = now()
from public.organizations as o
where o.slug = 'lev-groep'
  and t.org_id = o.id
  and t.name = 'LEV Helmond'
  and not exists (
    select 1 from public.teams as x
    where x.org_id = t.org_id and x.name = 'LEVgroep Helmond'
  );


-- -----------------------------------------------------------------------------
-- 2. LEV-groep centraal → LEVgroep Centraal Kantoor
-- -----------------------------------------------------------------------------
update public.teams as t
set
  name = 'LEVgroep Centraal Kantoor',
  updated_at = now()
from public.organizations as o
where o.slug = 'lev-groep'
  and t.org_id = o.id
  and t.name = 'LEV-groep centraal'
  and not exists (
    select 1 from public.teams as x
    where x.org_id = t.org_id and x.name = 'LEVgroep Centraal Kantoor'
  );


-- -----------------------------------------------------------------------------
-- 3. WIJzer Oirschot — normaliseer bekende verkeerde spellingen
-- -----------------------------------------------------------------------------
update public.teams as t
set
  name = 'WIJzer Oirschot',
  updated_at = now()
from public.organizations as o
where o.slug = 'lev-groep'
  and t.org_id = o.id
  and t.name in (
    'WIJzer Oorschot',
    'Wijzer Oirschot',
    'Wijzer Oorschot'
  )
  and not exists (
    select 1 from public.teams as x
    where x.org_id = t.org_id and x.name = 'WIJzer Oirschot'
  );


-- -----------------------------------------------------------------------------
-- 4. Optional verification (commented)
-- -----------------------------------------------------------------------------
-- select t.name, t.is_archived
-- from public.teams t
-- join public.organizations o on o.id = t.org_id
-- where o.slug = 'lev-groep'
-- order by t.is_archived, t.name;
--
-- Expected active (renamed): LEVgroep Helmond, LEVgroep Centraal Kantoor, WIJzer Oirschot
-- Expected active (unchanged): LEV Best, LEV Deurne, LEV Laarbeek, LEV Nuenen, LEV Waalre
