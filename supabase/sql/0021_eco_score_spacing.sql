-- =============================================================================
-- 0021_eco_score_spacing.sql
-- Eco-sociaal Dashboard — spatie in dashboard-disclaimer
--
-- Datum:            2026-12-14
-- Afhankelijkheden: 0013_lev_dashboard_profile_copy.sql, 9000_seed.sql
-- Doel:             Vervang de opgeslagen disclaimer "eco- en sociale score"
--                   door "eco score en de sociale score", alleen waar de tekst
--                   nog exact de oude zin is. Aangepaste disclaimers blijven staan.
--
-- UITVOERING: Plak dit volledig in Supabase -> SQL Editor -> Run.
--             Idempotent: een tweede run wijzigt niets meer.
-- =============================================================================

update public.organizations
set impact_disclaimer = 'De eco score en de sociale score op dit dashboard zijn indicatieve inschattingen, bedoeld om bewustwording en betrokkenheid te stimuleren. Ze zijn geen wetenschappelijk gevalideerde meting, maar geven een praktisch beeld van de impact van onze activiteiten.'
where impact_disclaimer = 'De eco- en sociale score op dit dashboard zijn indicatieve inschattingen, bedoeld om bewustwording en betrokkenheid te stimuleren. Ze zijn geen wetenschappelijk gevalideerde meting, maar geven een praktisch beeld van de impact van onze activiteiten.';
