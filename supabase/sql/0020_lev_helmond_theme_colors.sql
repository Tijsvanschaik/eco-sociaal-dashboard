-- =============================================================================
-- 0020_lev_helmond_theme_colors.sql
-- Eco-sociaal Dashboard — Sahar 11 dec 2026: Helmond-naam + themakleuren
--
-- Datum:          2026-12-11
-- Afhankelijkheden: 0015_lev_themes_sahar.sql, 0018_lev_team_renames_statusupdate.sql
-- Scope:          organizations.slug = 'lev-groep' only
-- Doel:
--   - Teamweergavenaam LEVgroep Helmond → LEV Helmond
--   - Overige teams ongewijzigd (LEVgroep Centraal Kantoor, WIJzer Oirschot, …)
--   - Themakleuren op bestaande categorienamen (geen rename)
--     Klimaatadaptie (mail) = Klimaatadaptatie
--     Bewustwording en communicatie (mail) = Kennis delen en bewustwording
--
-- Geen schema- of RLS-wijziging. Geen service-role script.
-- Live data verandert pas nadat dit bestand in de SQL Editor is gedraaid.
--
-- UITVOERING: Plak dit volledig in Supabase -> SQL Editor -> Run.
--             Idempotent: veilig opnieuw draaien.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. Teamnaam — alleen Helmond
-- -----------------------------------------------------------------------------
update public.teams as t
set
  name = 'LEV Helmond',
  updated_at = now()
from public.organizations as o
where o.slug = 'lev-groep'
  and t.org_id = o.id
  and t.name = 'LEVgroep Helmond'
  and not exists (
    select 1
    from public.teams as x
    where x.org_id = t.org_id
      and x.name = 'LEV Helmond'
  );


-- -----------------------------------------------------------------------------
-- 2. Themakleuren — bestaande categorienamen
-- -----------------------------------------------------------------------------
-- Lichte vlakken (#D5E6A5, #E3D4EE) horen donkere tekst in de UI.
-- Dit statement wijzigt alleen categories.color.
update public.categories as c
set
  color = theme.color,
  updated_at = now()
from public.organizations as o,
(
  values
    ('Afval & hergebruik',            '#764505'),
    ('Mobiliteit',                    '#4C1365'),
    ('Energie',                       '#782402'),
    ('Gezond leven',                  '#485F09'),
    ('Klimaatadaptatie',              '#D5E6A5'),
    ('Klimaatadaptie',                '#D5E6A5'),
    ('Kennis delen en bewustwording', '#E3D4EE'),
    ('Bewustwording en communicatie', '#E3D4EE')
) as theme(name, color)
where o.slug = 'lev-groep'
  and c.org_id = o.id
  and c.name = theme.name
  and c.color is distinct from theme.color;


-- -----------------------------------------------------------------------------
-- 3. Indexen
-- -----------------------------------------------------------------------------
-- Geen.


-- -----------------------------------------------------------------------------
-- 4. Grants
-- -----------------------------------------------------------------------------
-- Geen. Bestaande RLS blijft.


-- -----------------------------------------------------------------------------
-- Verificatie (uitgecommentarieerd)
-- -----------------------------------------------------------------------------
-- select t.name, t.is_archived
-- from public.teams t
-- join public.organizations o on o.id = t.org_id
-- where o.slug = 'lev-groep'
-- order by t.is_archived, t.name;
--
-- Verwacht actief (hernoemd): LEV Helmond
-- Verwacht actief (ongewijzigd): LEV Best, LEV Deurne, LEV Laarbeek, LEV Nuenen,
--   LEV Waalre, LEVgroep Centraal Kantoor, WIJzer Oirschot
--
-- select c.name, c.color
-- from public.categories c
-- join public.organizations o on o.id = c.org_id
-- where o.slug = 'lev-groep' and c.is_archived = false
-- order by c.name;
