# Runbook — C0 wipe + C1–C3 + starters/users (LEV, december 2026)

**Doel:** schone tellers voor de 14-december-demo, daarna teams/thema’s/scoping, daarna (na OK) users + 4 starterregs.

**Scope:** alleen tenant `organizations.slug = 'lev-groep'`.

**Besluit (1 dec 2026):** wipe + reseed **nu**; memberships sync via Renée-lijst; **niemand mailen** tot aparte OK.

**User-facing total plan (goedkeuring):** Project store  
`docs/plan-go-live-december.md` — **voer niets live uit tot Tijs OK**.

---

## Exacte run-order (Supabase → SQL Editor)

Voer elk bestand **volledig** uit, in deze volgorde. Wacht op success vóór de volgende.

| Stap | Bestand | Destructief? | Wat het doet |
| --- | --- | --- | --- |
| 0 | `supabase/sql/runbooks/c0_wipe_lev_registrations.sql` | **Ja** (regs + foto’s) | Wis alle registraties + `storage.objects` onder bucket `registrations` met org-UUID-prefix. **Raakt memberships/users niet.** |
| 1 | `supabase/sql/0014_lev_teams_december.sql` | Soft-archive | Archiveert Asten / Geldrop-Mierlo / Son en Breugel; drop team_memberships daarvan; voegt LEV Waalre toe. |
| 2 | `supabase/sql/0015_lev_themes_sahar.sql` | Data remap | Sahar 6 thema’s + `icon_key`; merge Afval; remap interventies (o.a. Taal & Tuin → Gezond leven). **Geen** `categories.description`. |
| 3 | `supabase/sql/0016_intervention_team_scope.sql` | Schema + seed link | Junction `intervention_teams`; RLS; registrations INSERT vereist ≥1 team-link; seed: alle actieve interventies × alle actieve teams voor `lev-groep`. |
| 4 | `supabase/sql/0017_lev_mockup_intervention_titles.sql` | Rename | PDF/mock-up titels voor 3 interventies (factoren ongewijzigd). |
| 5 | `supabase/sql/0018_lev_team_renames_statusupdate.sql` | Rename | Statusupdate 1-dec: LEVgroep Helmond, LEVgroep Centraal Kantoor, WIJzer Oirschot. Overige teams ongewijzigd. |
| 6 | `supabase/sql/0019_category_default_photos.sql` | Schema + seed | `categories.default_photo_path` + public bucket `category-defaults`; LEV seed naar `/assets/category-defaults/{icon_key}.jpg`. |
| 7 | `supabase/sql/0020_lev_helmond_theme_colors.sql` | Data | Sahar 11 dec: alleen `LEVgroep Helmond` → `LEV Helmond`. Themakleuren op bestaande namen. Overige teams ongewijzigd. |

### Alternatief voor stap 0 (alleen rows)

Superadmin UI → org LEVgroep → Gevarenzone → `superadminClearOrgRegistrations`.  
**Let op:** die action wist **geen** storage-foto’s. Voor lege foto’s: alsnog stap 0 storage-deel, of volledige C0-runbook SQL.

### Nooit op staging/prod met live users

- **Niet** `9000_seed.sql` draaien: die wist memberships + stamdata en herzaait alles.
- `9000_seed.sql` is voor **dev/dummy** of een bewust volledig gereset tenant.

---

## Scripts na SQL (default = dry-run)

### Users (geen mail)

```bash
npx tsx scripts/sync-renee-session-users.ts
# Na expliciet OK:
# APPLY=1 ALLOW_PROVISIONAL=1 npx tsx scripts/sync-renee-session-users.ts
```

`SEND_INVITES` wordt **geweigerd**. Magic link later in sessie.

Blockers in fixture: Sahar/Renée zonder e-mail; Ron→centraal en Ronald→admin zijn `needs_decision`.

### Starterregs (exact 4)

Foto’s: Project store `docs/lev-intake/fotos/`.

```bash
npx tsx scripts/seed-sahar-starter-registrations.ts
# Na expliciet OK (+ memberships op Best/Helmond/Laarbeek):
# APPLY=1 STARTER_CLEAR=1 STARTER_PHOTOS_DIR=/path/to/fotos \
#   npx tsx scripts/seed-sahar-starter-registrations.ts
```

Geen `photo_credit`. Taal & Tuin = 6u / 8p / 2026-05-12.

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

2. Regenereer TypeScript-types (Supabase dashboard → API → Generate Types) en diff tegen `supabase/types/supabase.ts`.
3. Volledige go-live checklist: Project store `docs/plan-go-live-december.md`.

---

## Verwachte eindstaat na stap 0–7 (+ optionele scripts)

- Na wipe: registraties = 0; storage-foto’s voor org-prefix = 0
- Actieve teams na stap 7: LEV Best, LEV Deurne, LEV Helmond, LEV Laarbeek, LEV Nuenen, LEV Waalre, LEVgroep Centraal Kantoor, WIJzer Oirschot
- Gearchiveerd: Asten, Geldrop-Mierlo, Son en Breugel
- Zes actieve Sahar-thema’s + gearchiveerde “Afval & Scheiding” (merge-loser)
- Elke actieve interventie gekoppeld aan elke actieve team (tijdelijk open matrix)
- Na starter-seed: precies 4 regs; Waalre = 0; mock-uptitels
