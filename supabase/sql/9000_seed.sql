-- =============================================================================
-- 9000_seed.sql
-- Eco-sociaal Dashboard - dev seed for LEV Groep.
--
-- Datum:          2026-12-01 (Sahar themes + Waalre; was 2026-05-16)
-- Afhankelijkheden: 0001_init.sql … 0016_intervention_team_scope.sql
-- Doel:           Stamdata LEV Groep: organisatie‑rij aanmaken/indien niet
--                 bestaat, daarna voor slug `lev-groep` ALLE gekoppelde
--                 registrations / memberships / team_memberships /
--                 intervention_teams / interventions / categories / teams
--                 wissen en opnieuw 8 actieve + 3 archived teams,
--                 6 Sahar-thema's + interventies (ADR 0007) + junction links.
--
-- Verantwoording: docs/decisions/0007-lev-intervention-impact-factors.md
--                 docs/decisions/0014-intervention-team-scope.md
--
-- LET OP DESTRUCTIEF voor tenant `lev-groep`:
--   Verwijdert alle registraties en alle org‑ledentabellen‑rijen voor die org.
--   Auth‑users blijven in Supabase Auth staan; die krijgen geen tenant‑toegang
--   meer tot LEV tot je ze opnieuw uitnodigt of `scripts/seed-fake-data.ts`
--   draait (service role).
--
-- BUCKET: oude foto‑objects onder `storage.objects` worden niet automatisch
--         gewist bij registration deletes — desgewenst handmatig opruimen
--         (zie runbooks/c0_wipe_lev_registrations.sql).
--
-- LET OP: `public_share_enabled = true` hier AAN voor development‑routes.
--
-- UITVOERING: Één blok in SQL Editor voor een dev/dummy‑omgeving. Andere orgs in
--             dezelfde database worden niet aangeraakt.
--             NOOIT op staging/prod met live users (wist memberships).
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. Organizatie (rij aanwezig vóór tenant‑wissen)
-- -----------------------------------------------------------------------------
insert into public.organizations (name, slug, public_share_enabled, public_share_slug,
                                  eod_baseline_kg, eod_baseline_date,
                                  mission_short, description, impact_disclaimer)
values (
  'LEVgroep',
  'lev-groep',
  true,
  'lev-groep',
  50000,
  date '2024-01-01',
  'Welzijnsorganisatie die eco-sociale impact zichtbaar maakt voor medewerkers en samenleving.',
  'LEV Groep werkt sinds 2020 aan duurzaamheid, van energiebesparing tot circulaire inkoop. Die ervaring gebruiken we nu ook buiten onze eigen muren: van binnen naar buiten. Klimaatverandering raakt namelijk niet alleen het milieu, maar ook de mensen in onze wijken, denk aan energiearmoede, hittestress en leefbaarheid. Daarom verbinden we eco-thema''s als energie, mobiliteit en klimaatadaptatie met sociale thema''s als gezondheid en verbinding. Dit dashboard maakt zichtbaar welke concrete stappen medewerkers en teams daarin zetten, in Helmond en de regio.',
  'De eco score en de sociale score op dit dashboard zijn indicatieve inschattingen, bedoeld om bewustwording en betrokkenheid te stimuleren. Ze zijn geen wetenschappelijk gevalideerde meting, maar geven een praktisch beeld van de impact van onze activiteiten.'
)
on conflict (slug) do nothing;

update public.organizations
set
  mission_short = coalesce(
    mission_short,
    'Welzijnsorganisatie die eco-sociale impact zichtbaar maakt voor medewerkers en samenleving.'
  ),
  description = coalesce(
    description,
    'LEV Groep werkt sinds 2020 aan duurzaamheid, van energiebesparing tot circulaire inkoop. Die ervaring gebruiken we nu ook buiten onze eigen muren: van binnen naar buiten. Klimaatverandering raakt namelijk niet alleen het milieu, maar ook de mensen in onze wijken, denk aan energiearmoede, hittestress en leefbaarheid. Daarom verbinden we eco-thema''s als energie, mobiliteit en klimaatadaptatie met sociale thema''s als gezondheid en verbinding. Dit dashboard maakt zichtbaar welke concrete stappen medewerkers en teams daarin zetten, in Helmond en de regio.'
  ),
  impact_disclaimer = coalesce(
    impact_disclaimer,
    'De eco score en de sociale score op dit dashboard zijn indicatieve inschattingen, bedoeld om bewustwording en betrokkenheid te stimuleren. Ze zijn geen wetenschappelijk gevalideerde meting, maar geven een praktisch beeld van de impact van onze activiteiten.'
  )
where slug = 'lev-groep';


-- -----------------------------------------------------------------------------
-- 2. Tenant `lev-groep` leegmaken (FK‑veilige volgorde)
-- -----------------------------------------------------------------------------
delete from public.registrations as r
using public.organizations as o
where o.slug = 'lev-groep'
  and r.org_id = o.id;

delete from public.intervention_teams as it
using public.organizations as o
where o.slug = 'lev-groep'
  and it.org_id = o.id;

delete from public.team_memberships as tm
using public.organizations as o
where o.slug = 'lev-groep'
  and tm.org_id = o.id;

delete from public.memberships as m
using public.organizations as o
where o.slug = 'lev-groep'
  and m.org_id = o.id;

delete from public.interventions as i
using public.organizations as o
where o.slug = 'lev-groep'
  and i.org_id = o.id;

delete from public.categories as c
using public.organizations as o
where o.slug = 'lev-groep'
  and c.org_id = o.id;

delete from public.teams as t
using public.organizations as o
where o.slug = 'lev-groep'
  and t.org_id = o.id;


-- -----------------------------------------------------------------------------
-- 3. Teams (actief + gearchiveerd voor historie/fixtures)
-- -----------------------------------------------------------------------------
with org as (select id from public.organizations where slug = 'lev-groep')
insert into public.teams (org_id, name, is_archived)
select org.id, team.name, team.is_archived
from org
cross join (values
  -- Active (Sahar / december pilot)
  ('LEV Best',                   false),
  ('LEV Deurne',                 false),
  ('LEV Helmond',                false),  -- Sahar 11 dec 2026
  ('LEV Laarbeek',               false),
  ('LEV Nuenen',                 false),
  ('LEV Waalre',                 false),
  ('WIJzer Oirschot',            false),  -- WIJ caps; Oirschot (ESD-16)
  ('LEVgroep Centraal Kantoor',  false),  -- Statusupdate 1 dec (ESD-16)
  -- Archived (pilot removed; keep rows so soft-archive semantics match live)
  ('LEV Asten',           true),
  ('LEV Geldrop-Mierlo',  true),
  ('LEV Son en Breugel',  true)
) as team(name, is_archived);


-- -----------------------------------------------------------------------------
-- 4. Categorieën — zes Sahar-thema's (+ icon_key + default_photo_path)
-- -----------------------------------------------------------------------------
with org as (select id from public.organizations where slug = 'lev-groep')
insert into public.categories (org_id, name, color, icon_key, default_photo_path)
select org.id, c.name, c.color, c.icon_key, '/assets/category-defaults/' || c.icon_key || '.jpg'
from org
cross join (values
  ('Energie',                       '#782402', 'energie'),
  ('Klimaatadaptatie',              '#D5E6A5', 'klimaat'),
  ('Afval & hergebruik',            '#764505', 'afval'),
  ('Mobiliteit',                    '#4C1365', 'mobiliteit'),
  ('Kennis delen en bewustwording', '#E3D4EE', 'kennis'),
  ('Gezond leven',                  '#485F09', 'gezond')
) as c(name, color, icon_key);


-- -----------------------------------------------------------------------------
-- 5. Interventies — factor-defaults conform ADR 0007, Sahar-thema-mapping
-- -----------------------------------------------------------------------------
with org as (
  select id from public.organizations where slug = 'lev-groep'
),
cats as (
  select c.id, c.name
  from public.categories c
  join org on c.org_id = org.id
)
insert into public.interventions (
  org_id,
  category_id,
  name,
  eco_unit,
  social_unit,
  co2_factor_kg,
  social_score_factor
)
select
  (select id from org),
  cats.id,
  iv.name,
  iv.unit_label,
  'personen',
  iv.factor,
  iv.social_factor
from cats
join (values
  -- Energie
  ('Energie', 'Gesprek met energiecoach',                                     'uur',      3.050,   1.220),
  ('Energie', 'Kierenjagers (tochtafdichting / handwerk)',                     'uur',      3.550,   1.130),
  ('Energie', 'Energie-inloopspreekuur',                                       'uur',      2.600,   1.060),
  ('Energie', 'Ondersteuning Mijn Huis Past',                                  'uur',      3.100,   1.040),
  ('Energie', 'Energieadvies / energiebesparing voor bewoners',                'uur',      3.350,   1.190),
  -- Klimaatadaptatie (was Groen & Leefomgeving)
  ('Klimaatadaptatie', 'Geveltuintjes aanleggen',                              'uur',      0.550,   1.330),
  ('Klimaatadaptatie', 'Vergroenen buurt, wijk of schoolplein',                 'uur',      0.650,   1.330),
  ('Klimaatadaptatie', 'Tegels wippen / vergroenen oprit',                    'uur',      1.050,   1.140),
  ('Klimaatadaptatie', 'Moestuin / buurttuin (mede-/ondersteuning)',           'uur',      0.450,   1.520),
  ('Klimaatadaptatie', 'Ondersteunen groeninitiatieven',                       'uur',      0.550,   1.520),
  ('Klimaatadaptatie', 'Stationspark / buurtgroenproject',                     'uur',      0.550,   1.280),
  -- Afval & hergebruik (merge Hergebruik + Afval)
  ('Afval & hergebruik', 'Repaircafé: spullen hersteld',                       'stuk',     6.500,   1.040),
  ('Afval & hergebruik', 'Kledingruil / kledingmarkt - item geruild',         'stuk',     3.200,   1.140),
  ('Afval & hergebruik', 'Kledingatelier / naaiatelier',                       'uur',      2.250,   1.330),
  ('Afval & hergebruik', 'Kledingbank - item uitgifte',                         'stuk',     4.250,   1.440),
  ('Afval & hergebruik', 'Speelgoedruilkast - item',                            'stuk',     2.000,   1.040),
  ('Afval & hergebruik', 'Hergebruik materialen',                              'kg',       4.800,   1.040),
  ('Afval & hergebruik', 'Afval scheiden op kantoor (actie-uren)',             'uur',      2.080,   0.840),
  ('Afval & hergebruik', 'Afvalscheiding bij bewonersinitiatief',                 'uur',      1.750,   1.320),
  ('Afval & hergebruik', 'Bewustmaking afval tijdens evenement',                'stuk',    10.000,   1.260),
  ('Afval & hergebruik', 'Zwerfafvalactie',                                     'uur',      1.310,   1.220),
  ('Afval & hergebruik', 'Opruimactie',                                         'uur',      1.400,   1.320),
  -- Mobiliteit
  ('Mobiliteit', 'Deelmobiliteit (km ipv auto)',                                'km',       0.170,   0.340),
  ('Mobiliteit', 'Fietsen in plaats van de auto',                             'km',       0.170,   0.480),
  ('Mobiliteit', 'Bakfiets inzet (km ipv auto)',                               'km',       0.170,   0.430),
  ('Mobiliteit', 'Bewoners aanmoedigen duurzaam vervoer',                     'km',       0.170,   0.620),
  -- Kennis delen en bewustwording
  ('Kennis delen en bewustwording', 'Lezing over energie',                     'stuk',    18.000,   0.930),
  ('Kennis delen en bewustwording', 'Duurzame buurtactiviteit',                'uur',      0.750,   1.520),
  ('Kennis delen en bewustwording', 'Buurtcamping - duurzame activiteit (uren inzet)', 'uur', 0.620, 1.820),
  ('Kennis delen en bewustwording', 'Bewustwordingsactiviteit',                'uur',      0.450,   1.520),
  ('Kennis delen en bewustwording', 'Workshop / bijeenkomst duurzaamheid',     'uur',      0.950,   1.380),
  ('Kennis delen en bewustwording', 'Verbindend duurzaam bewonersinitiatief',   'uur',      0.540,   1.740),
  -- Gezond leven
  ('Gezond leven', 'Taal & Tuin',                                               'uur',      0.350,   1.820)
) as iv(cat_name, name, unit_label, factor, social_factor)
  on iv.cat_name = cats.name;


-- -----------------------------------------------------------------------------
-- 6. Intervention ↔ team links (alle actieve × actieve; ≥1 team verplicht)
-- -----------------------------------------------------------------------------
insert into public.intervention_teams (org_id, intervention_id, team_id)
select i.org_id, i.id, t.id
from public.organizations as o
join public.interventions as i
  on i.org_id = o.id
 and i.is_archived = false
join public.teams as t
  on t.org_id = o.id
 and t.is_archived = false
where o.slug = 'lev-groep'
on conflict (intervention_id, team_id) do nothing;

-- =============================================================================
-- Einde 9000_seed.sql
--
-- Controle-queries (optioneel):
--   select slug, id from public.organizations where slug = 'lev-groep';
--   select name, is_archived from public.teams t
--     join public.organizations o on o.id = t.org_id where o.slug = 'lev-groep';
--   select name, icon_key from public.categories c
--     join public.organizations o on o.id = c.org_id where o.slug = 'lev-groep';
-- Dummy-users opnieuw: `npx tsx scripts/seed-fake-data.ts` (vereist service role).
-- =============================================================================
