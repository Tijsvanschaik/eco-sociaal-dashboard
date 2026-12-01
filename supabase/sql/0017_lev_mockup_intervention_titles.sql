-- =============================================================================
-- 0017_lev_mockup_intervention_titles.sql
-- Eco-sociaal Dashboard — mock-up / PDF interventietitels (starterregs prep)
--
-- Datum:          2026-12-01
-- Afhankelijkheden: 0015_lev_themes_sahar.sql (Sahar categories)
-- Scope:          organizations.slug = 'lev-groep' only
-- Doel:           Hernoem 3 interventies naar Sahar PDF-titels (factoren ongewijzigd).
--                 Taal & Tuin blijft gelijk.
--
-- UITVOERING: Plak dit volledig in Supabase -> SQL Editor -> Run.
--             Idempotent. Mag vóór of samen met starter-seed-script.
--             Geen photo_credit-kolom.
-- =============================================================================


-- Energiecoach (contactuur) → Gesprek met energiecoach
update public.interventions as i
set
  name = 'Gesprek met energiecoach',
  updated_at = now()
from public.organizations as o
where o.slug = 'lev-groep'
  and i.org_id = o.id
  and i.name = 'Energiecoach (contactuur)'
  and not exists (
    select 1 from public.interventions as x
    where x.org_id = i.org_id and x.name = 'Gesprek met energiecoach'
  );

-- Repaircafé - hersteld item → Repaircafé: spullen hersteld
update public.interventions as i
set
  name = 'Repaircafé: spullen hersteld',
  updated_at = now()
from public.organizations as o
where o.slug = 'lev-groep'
  and i.org_id = o.id
  and i.name = 'Repaircafé - hersteld item'
  and not exists (
    select 1 from public.interventions as x
    where x.org_id = i.org_id and x.name = 'Repaircafé: spullen hersteld'
  );

-- Teamfietsen (km ipv auto) → Fietsen in plaats van de auto
update public.interventions as i
set
  name = 'Fietsen in plaats van de auto',
  updated_at = now()
from public.organizations as o
where o.slug = 'lev-groep'
  and i.org_id = o.id
  and i.name = 'Teamfietsen (km ipv auto)'
  and not exists (
    select 1 from public.interventions as x
    where x.org_id = i.org_id and x.name = 'Fietsen in plaats van de auto'
  );
