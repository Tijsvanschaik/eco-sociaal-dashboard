-- =============================================================================
-- 0015_lev_themes_sahar.sql
-- Eco-sociaal Dashboard — Sahar zes thema's + interventie-remapping (pakket C2)
--
-- Datum:          2026-12-01
-- Afhankelijkheden: 0001_init.sql (categories, interventions)
-- Scope:          organizations.slug = 'lev-groep' only
-- Doel:
--   - Rename/merge categories naar Sahar-thema's
--   - icon_key kolom (stable keys voor Track A); GEEN categories.description
--   - Remap interventies (o.a. Taal & Tuin → Gezond leven; lezing → Kennis)
--
-- Mapping (oud → nieuw):
--   Energie & Besparing            → Energie
--   Groen & Leefomgeving           → Klimaatadaptatie
--   Hergebruik & Circulair         → Afval & hergebruik  (survivor)
--   Afval & Scheiding              → merged into Afval & hergebruik, then archived
--   Duurzame Mobiliteit            → Mobiliteit
--   Ontmoeting & Bewustwording     → Kennis delen en bewustwording
--   (nieuw)                        → Gezond leven
--
-- UITVOERING: Plak dit volledig in Supabase -> SQL Editor -> Run.
--             Idempotent: veilig opnieuw draaien.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. Schema: icon_key (no description column — besluit 1 dec 2026)
-- -----------------------------------------------------------------------------
alter table public.categories
  add column if not exists icon_key text;

comment on column public.categories.icon_key is
  'Stable theme key for UI icons (energie, gezond, afval, mobiliteit, klimaat, kennis).';


-- -----------------------------------------------------------------------------
-- 2. Helpers: resolve lev-groep org id
-- -----------------------------------------------------------------------------
-- All updates below are scoped via join on organizations.slug = 'lev-groep'.


-- -----------------------------------------------------------------------------
-- 3. Rename surviving categories (skip if target name already exists)
-- -----------------------------------------------------------------------------

-- Energie & Besparing → Energie
update public.categories as c
set
  name = 'Energie',
  color = '#ea580c',
  icon_key = 'energie',
  updated_at = now()
from public.organizations as o
where o.slug = 'lev-groep'
  and c.org_id = o.id
  and c.name = 'Energie & Besparing'
  and not exists (
    select 1 from public.categories as x
    where x.org_id = c.org_id and x.name = 'Energie'
  );

-- Groen & Leefomgeving → Klimaatadaptatie
update public.categories as c
set
  name = 'Klimaatadaptatie',
  color = '#16a34a',
  icon_key = 'klimaat',
  updated_at = now()
from public.organizations as o
where o.slug = 'lev-groep'
  and c.org_id = o.id
  and c.name = 'Groen & Leefomgeving'
  and not exists (
    select 1 from public.categories as x
    where x.org_id = c.org_id and x.name = 'Klimaatadaptatie'
  );

-- Duurzame Mobiliteit → Mobiliteit
update public.categories as c
set
  name = 'Mobiliteit',
  color = '#2563eb',
  icon_key = 'mobiliteit',
  updated_at = now()
from public.organizations as o
where o.slug = 'lev-groep'
  and c.org_id = o.id
  and c.name = 'Duurzame Mobiliteit'
  and not exists (
    select 1 from public.categories as x
    where x.org_id = c.org_id and x.name = 'Mobiliteit'
  );

-- Ontmoeting & Bewustwording → Kennis delen en bewustwording
update public.categories as c
set
  name = 'Kennis delen en bewustwording',
  color = '#7c3aed',
  icon_key = 'kennis',
  updated_at = now()
from public.organizations as o
where o.slug = 'lev-groep'
  and c.org_id = o.id
  and c.name = 'Ontmoeting & Bewustwording'
  and not exists (
    select 1 from public.categories as x
    where x.org_id = c.org_id and x.name = 'Kennis delen en bewustwording'
  );

-- Hergebruik & Circulair → Afval & hergebruik (merge survivor)
update public.categories as c
set
  name = 'Afval & hergebruik',
  color = '#0d9488',
  icon_key = 'afval',
  updated_at = now()
from public.organizations as o
where o.slug = 'lev-groep'
  and c.org_id = o.id
  and c.name = 'Hergebruik & Circulair'
  and not exists (
    select 1 from public.categories as x
    where x.org_id = c.org_id and x.name = 'Afval & hergebruik'
  );


-- -----------------------------------------------------------------------------
-- 4. Merge Afval & Scheiding into Afval & hergebruik, then archive loser
-- -----------------------------------------------------------------------------
-- Prefer survivor named "Afval & hergebruik"; fall back to renamed Hergebruik row.
with org as (
  select id from public.organizations where slug = 'lev-groep'
),
survivor as (
  select c.id, c.org_id
  from public.categories c
  join org on c.org_id = org.id
  where c.name = 'Afval & hergebruik'
    and c.is_archived = false
  limit 1
),
loser as (
  select c.id, c.org_id
  from public.categories c
  join org on c.org_id = org.id
  where c.name = 'Afval & Scheiding'
)
update public.interventions as i
set
  category_id = survivor.id,
  updated_at = now()
from survivor, loser
where i.org_id = survivor.org_id
  and i.category_id = loser.id;

update public.categories as c
set
  is_archived = true,
  updated_at = now()
from public.organizations as o
where o.slug = 'lev-groep'
  and c.org_id = o.id
  and c.name = 'Afval & Scheiding'
  and c.is_archived = false;


-- -----------------------------------------------------------------------------
-- 5. Ensure Gezond leven exists
-- -----------------------------------------------------------------------------
insert into public.categories (org_id, name, color, icon_key, is_archived)
select o.id, 'Gezond leven', '#059669', 'gezond', false
from public.organizations as o
where o.slug = 'lev-groep'
on conflict (org_id, name) do update
set
  is_archived = false,
  color = excluded.color,
  icon_key = excluded.icon_key,
  updated_at = now();


-- -----------------------------------------------------------------------------
-- 6. Refresh icon_key + color on already-renamed Sahar themes (idempotent)
-- -----------------------------------------------------------------------------
with org as (
  select id from public.organizations where slug = 'lev-groep'
),
theme as (
  select * from (values
    ('Energie',                          '#ea580c', 'energie'),
    ('Klimaatadaptatie',                 '#16a34a', 'klimaat'),
    ('Afval & hergebruik',               '#0d9488', 'afval'),
    ('Mobiliteit',                       '#2563eb', 'mobiliteit'),
    ('Kennis delen en bewustwording',    '#7c3aed', 'kennis'),
    ('Gezond leven',                     '#059669', 'gezond')
  ) as t(name, color, icon_key)
)
update public.categories as c
set
  color = theme.color,
  icon_key = theme.icon_key,
  is_archived = false,
  updated_at = now()
from org, theme
where c.org_id = org.id
  and c.name = theme.name;


-- -----------------------------------------------------------------------------
-- 7. Remap specific interventions by name
-- -----------------------------------------------------------------------------
-- Taal & Tuin → Gezond leven (mock-up)
with org as (
  select id from public.organizations where slug = 'lev-groep'
),
target as (
  select c.id
  from public.categories c
  join org on c.org_id = org.id
  where c.name = 'Gezond leven'
  limit 1
)
update public.interventions as i
set
  category_id = target.id,
  updated_at = now()
from org, target
where i.org_id = org.id
  and i.name = 'Taal & Tuin'
  and i.category_id is distinct from target.id;

-- Lezing over energie → Kennis delen en bewustwording
with org as (
  select id from public.organizations where slug = 'lev-groep'
),
target as (
  select c.id
  from public.categories c
  join org on c.org_id = org.id
  where c.name = 'Kennis delen en bewustwording'
  limit 1
)
update public.interventions as i
set
  category_id = target.id,
  updated_at = now()
from org, target
where i.org_id = org.id
  and i.name = 'Lezing over energie'
  and i.category_id is distinct from target.id;

-- Opruimactie → Afval & hergebruik (cleanup / waste)
with org as (
  select id from public.organizations where slug = 'lev-groep'
),
target as (
  select c.id
  from public.categories c
  join org on c.org_id = org.id
  where c.name = 'Afval & hergebruik'
  limit 1
)
update public.interventions as i
set
  category_id = target.id,
  updated_at = now()
from org, target
where i.org_id = org.id
  and i.name = 'Opruimactie'
  and i.category_id is distinct from target.id;


-- -----------------------------------------------------------------------------
-- 8. Optional verification (commented)
-- -----------------------------------------------------------------------------
-- select c.name, c.color, c.icon_key, c.is_archived, count(i.id) as interventions
-- from public.categories c
-- join public.organizations o on o.id = c.org_id
-- left join public.interventions i on i.category_id = c.id and i.org_id = c.org_id
-- where o.slug = 'lev-groep'
-- group by c.name, c.color, c.icon_key, c.is_archived
-- order by c.is_archived, c.name;
