# Runbook — C0 wipe + C1–C3 SQL (LEV, december 2026)

**Doel:** schone tellers voor de 14-december-demo, daarna teams/thema’s/scoping.

**Scope:** alleen tenant `organizations.slug = 'lev-groep'`.

**Besluit (1 dec 2026):** wipe + reseed **nu**; memberships blijven staan tot Renée-lijst (C5b later).

---

## Exacte run-order (Supabase → SQL Editor)

Voer elk bestand **volledig** uit, in deze volgorde. Wacht op success vóór de volgende.

| Stap | Bestand | Destructief? | Wat het doet |
| --- | --- | --- | --- |
| 0 | `supabase/sql/runbooks/c0_wipe_lev_registrations.sql` | **Ja** (regs + foto’s) | Wis alle registraties + `storage.objects` onder bucket `registrations` met org-UUID-prefix. **Raakt memberships/users niet.** |
| 1 | `supabase/sql/0014_lev_teams_december.sql` | Soft-archive | Archiveert Asten / Geldrop-Mierlo / Son en Breugel; drop team_memberships daarvan; voegt LEV Waalre toe. Namen WIJzer Oirschot / LEV-groep centraal ongewijzigd. |
| 2 | `supabase/sql/0015_lev_themes_sahar.sql` | Data remap | Sahar 6 thema’s + `icon_key`; merge Afval; remap interventies (o.a. Taal & Tuin → Gezond leven). **Geen** `categories.description`. |
| 3 | `supabase/sql/0016_intervention_team_scope.sql` | Schema + seed link | Junction `intervention_teams`; RLS; registrations INSERT vereist ≥1 team-link; seed: alle actieve interventies × alle actieve teams voor `lev-groep`. |

### Alternatief voor stap 0 (alleen rows)

Superadmin UI → org LEVgroep → Gevarenzone → `superadminClearOrgRegistrations`.  
**Let op:** die action wist **geen** storage-foto’s. Voor lege foto’s: alsnog stap 0 storage-deel, of volledige C0-runbook SQL.

### Nooit op staging/prod met live users

- **Niet** `9000_seed.sql` draaien: die wist memberships + stamdata en herzaait alles.
- `9000_seed.sql` is voor **dev/dummy** of een bewust volledig gereset tenant.

---

## Na SQL Editor

1. Controle-queries (optioneel, in SQL Editor):

```sql
-- Teams
select name, is_archived from public.teams t
join public.organizations o on o.id = t.org_id
where o.slug = 'lev-groep' order by is_archived, name;

-- Thema's
select name, icon_key, color, is_archived from public.categories c
join public.organizations o on o.id = c.org_id
where o.slug = 'lev-groep' order by is_archived, name;

-- Regs + junction
select
  (select count(*) from public.registrations r
     join public.organizations o on o.id = r.org_id where o.slug = 'lev-groep') as regs,
  (select count(*) from public.intervention_teams it
     join public.organizations o on o.id = it.org_id where o.slug = 'lev-groep') as links;
```

2. Regenereer TypeScript-types (Supabase dashboard → API → Generate Types) en diff tegen `supabase/types/supabase.ts` (hand-maintained stub al bijgewerkt in deze PR).
3. Demo-seed later (C6): `scripts/seed-target-demo-registrations.ts` / targeted insert scripts — **na** C1–C2 stabiel; LEV Waalre leeg houden zoals mock-up.
4. User sync (C5b): **wacht** op Renée-lijst; alleen membership drop voor off-list users.

---

## Verwachte eindstaat na stap 0–3

- Registraties = 0; storage-foto’s voor org-prefix = 0
- Actieve teams: Best, Deurne, Helmond, Laarbeek, Nuenen, Waalre, LEV-groep centraal, WIJzer Oirschot
- Gearchiveerd: Asten, Geldrop-Mierlo, Son en Breugel
- Zes actieve Sahar-thema’s + gearchiveerde “Afval & Scheiding” (merge-loser)
- Elke actieve interventie gekoppeld aan elke actieve team (tijdelijk open matrix)
