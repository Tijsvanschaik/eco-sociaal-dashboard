# ADR 0014 — Intervention ↔ team scope (≥1 team verplicht)

**Status:** accepted  
**Date:** 2026-12-01

## Context

Interventies waren org-breed zichtbaar: elke member zag alle activiteiten. Voor de
LEVgroep-pilot moeten activiteiten per team kunnen worden beperkt. Soft-archive
van teams (Asten / Geldrop-Mierlo / Son en Breugel) blijft bestaan i.p.v. hard-delete
zolang historische registraties die teams refereren (`ON DELETE RESTRICT`).

## Beslissing

1. **Junction** `public.intervention_teams` (`org_id`, `intervention_id`, `team_id`).
2. **≥1 team verplicht** om te registreren: lege junction ≠ org-wide (besluit 1 dec 2026).
3. Helper `app_intervention_allowed_for_team(intervention_id, team_id)` +
   aangescherpte `registrations` INSERT-policy.
4. RLS: SELECT voor members (+ superadmin read); WRITE voor org-admins.
5. **Pilot seed:** alle actieve interventies × alle actieve teams voor `lev-groep`
   tot de per-team matrix er is — gedrag blijft open, contract is al streng.
6. Teams die uit de pilot gaan: `is_archived = true` + `team_memberships` wissen;
   geen `DELETE FROM teams` met open registraties.
7. Geen `categories.description`; wel `categories.icon_key` voor Track A.

## Consequenties

- App-loaders/form (Track B) moeten filteren op junction; settings multi-select volgt.
- Integration tests: out-of-scope intervention+team insert wordt geweigerd.
- C4 (nieuwe activiteiten Wandelen/Samen koken) moet meteen ≥1 team-link zetten.
