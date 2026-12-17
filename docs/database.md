# Database

Update dit document bij **elke migratie** (iedere nieuwe file in `supabase/sql/`).

## SQL-files (bron van waarheid)

| File | Doel |
| --- | --- |
| `supabase/sql/0001_init.sql` | Tabellen, enums, helper-functies, RLS, storage bucket `registrations` |
| `supabase/sql/0002_views.sql` | Publieke aggregate-views (security_invoker) voor share-links |
| `supabase/sql/0003_platform_admins.sql` | Platform-brede superadminrol + read-only cross-tenant RLS-uitbreiding |
| `supabase/sql/0004_public_dashboard_timeseries.sql` | Publieke weektijdreeks-view voor `/p`, `/tv`, `/embed` |
| `supabase/sql/0005_registration_photos_storage.sql` | Idempotente reset van de `registrations`-bucket + storage-RLS (incl. superadmin) |
| `supabase/sql/0006_org_profile.sql` | `organizations.description` + `organizations.logo_url` |
| `supabase/sql/0007_public_recent_registrations.sql` | Publieke view voor recente registraties op `/tv` en `/embed` (incl. note + photo_path) |
| `supabase/sql/0008_social_score.sql` | Sociale score: kolommen op `interventions`/`registrations`, anon-grant, herddefiniëren publieke totals/team/category/timeseries + `public_recent_registrations` |
| `supabase/sql/0009_eco_social_units.sql` | `eco_unit` + `social_unit` (tekst) op interventies; `social_quantity` op registraties; drop `unit`; reset historische `social_score_cached`; view `public_recent_registrations` |
| `supabase/sql/0010_fix_intervention_social_units.sql` | Data-fix: `social_unit = personen` waar die gelijk was aan eco-label; herbereken `social_score_cached` (geen wipe users/registraties) |
| `supabase/sql/0011_lev_social_metrics.sql` | Goedgekeurde LEV sociale metrics (review 2026-05-26): `social_unit = personen`, factoren ADR 0007 per interventienaam, herbereken cache |
| `supabase/sql/0012_org_profile_content.sql` | `mission_short`, `impact_disclaimer`, bucket `org-logos` |
| `supabase/sql/0013_lev_dashboard_profile_copy.sql` | LEV dashboard-profielteksten voor slug `lev-groep` |
| `supabase/sql/0014_lev_teams_december.sql` | LEV teams december: archive Asten/Geldrop-Mierlo/Son en Breugel; add LEV Waalre |
| `supabase/sql/0015_lev_themes_sahar.sql` | Sahar 6 thema’s + `categories.icon_key`; merge Afval; interventie-remap (**geen** `description`) |
| `supabase/sql/0019_category_default_photos.sql` | `categories.default_photo_path` + public bucket `category-defaults`; LEV seed paths; recent-view kolom |
| `supabase/sql/0016_intervention_team_scope.sql` | Junction `intervention_teams` + RLS + registrations INSERT vereist ≥1 team-link; lev-groep active×active seed |
| `supabase/sql/0017_lev_mockup_intervention_titles.sql` | Hernoem 3 interventies naar Sahar PDF/mock-up titels (geen factor-wijziging) |
| `supabase/sql/0018_lev_team_renames_statusupdate.sql` | Statusupdate 1-dec teamnamen: LEVgroep Helmond, LEVgroep Centraal Kantoor, WIJzer Oirschot |
| `supabase/sql/0020_lev_helmond_theme_colors.sql` | Sahar 11 dec: `LEVgroep Helmond` → `LEV Helmond`; themakleuren op bestaande categorienamen (geen rename) |
| `supabase/sql/0021_eco_score_spacing.sql` | Disclaimer: alleen de oude zin “eco- en sociale score” wordt “eco score en de sociale score” |
| `supabase/sql/runbooks/c0_wipe_lev_registrations.sql` | Optioneel destructief: wipe regs + storage-foto’s voor `lev-groep` (behoudt memberships) |
| `supabase/sql/9000_seed.sql` | Dev-seed LEV (`lev-groep`): wipe tenant‑stam + ledentabellen; teams + Sahar-thema’s + interventies (ADR 0007) + junction |

## Schema (export)

### Enums
- `public.user_role`: `admin` | `worker`
- `public.intervention_unit`: `kg`, `km`, `maaltijd`, `kwh`, `stuk`, `uur`, `liter`, `dag`

### Tabellen

- **organizations** (`id` pk, `name`, `slug` uniek, `description`, `logo_url`, `public_share_enabled`, `public_share_slug` uniek, `eod_baseline_kg`, `eod_baseline_date`, timestamps)
- **platform_admins** (`user_id` pk/fk -> `auth.users`, `created_at`; platform-brede superadminrol)
- **memberships** (`id` pk, `org_id` fk, `user_id` fk -> `auth.users`, `role`, `created_at`; uniek op `(org_id, user_id)`)
- **teams** (`id` pk, `org_id` fk, `name`, `is_archived`, timestamps; uniek op `(org_id, name)` en `(org_id, id)` voor composite FK)
- **team_memberships** (`id` pk, `org_id` fk, `team_id` fk, `user_id` fk, `created_at`; uniek op `(team_id, user_id)`)
- **categories** (`id` pk, `org_id` fk, `name`, `color` `#RRGGBB`, **`icon_key`** (nullable text, stable theme key), **`default_photo_path`** (nullable text: app-public `/assets/...` of storage-pad in bucket `category-defaults`), `is_archived`, timestamps; uniek op `(org_id, name)`). **Geen** `description`-kolom.
- **interventions** (`id` pk, `org_id` fk, `category_id` fk via `(org_id, category_id) -> categories(org_id, id)`, `name`, **`eco_unit`** (tekst, 1–40 tekens), **`social_unit`** (tekst), `co2_factor_kg`, **`social_score_factor`** (≥ 0), `is_archived`, timestamps; uniek op `(org_id, name)`)
- **intervention_teams** (`id` pk, `org_id` fk, `intervention_id` + `team_id` als composite FKs naar `(org_id, *)`, `created_at`; uniek op `(intervention_id, team_id)`). Scoping: **≥1 team verplicht** om te registreren (lege junction ≠ org-wide). Zie ADR 0014.
- **registrations** (`id` pk, `org_id` fk, `team_id` + `intervention_id` als composite FKs naar `(org_id, *)`, `user_id` fk, **`quantity`** (eco, > 0), **`social_quantity`** (≥ 0), `happened_on`, `photo_path`, `note`, `co2_kg_cached`, **`social_score_cached`** (≥ 0), timestamps)

Waarom composite FKs op `registrations`: ze garanderen dat team en intervention uit dezelfde org komen als `registrations.org_id`, zonder cross-tenant leak.

Waarom `co2_kg_cached`: snapshot van `quantity * interventions.co2_factor_kg` op insertmoment, zodat factor-wijzigingen historische dashboards niet verschuiven.

Waarom `social_score_cached`: snapshot van `social_quantity * interventions.social_score_factor` (sociale eenheid kan afwijken van eco).

Waarom aparte eenheden/hoeveelheden: eco (CO₂) en sociale impact kunnen op dezelfde registratie met verschillende telwijzen worden vastgelegd (bijv. uren vs. personen).

## ERD (Mermaid)

```mermaid
erDiagram
  organizations ||--o{ memberships : has
  organizations ||--o{ categories : has
  organizations ||--o{ interventions : has
  organizations ||--o{ intervention_teams : has
  organizations ||--o{ teams : has
  organizations ||--o{ registrations : has
  categories ||--o{ interventions : groups
  interventions ||--o{ intervention_teams : scoped_to
  teams ||--o{ intervention_teams : allows
  teams ||--o{ team_memberships : has
  teams ||--o{ registrations : for
  interventions ||--o{ registrations : of

  organizations {
    uuid id PK
    text name
    text slug UK
    text description
    text logo_url
    bool public_share_enabled
    text public_share_slug UK
    numeric eod_baseline_kg
    date eod_baseline_date
  }
  memberships {
    uuid id PK
    uuid org_id FK
    uuid user_id FK
    user_role role
  }
  teams {
    uuid id PK
    uuid org_id FK
    text name
    bool is_archived
  }
  team_memberships {
    uuid id PK
    uuid org_id FK
    uuid team_id FK
    uuid user_id FK
  }
  categories {
    uuid id PK
    uuid org_id FK
    text name
    text color
    text icon_key
    text default_photo_path
    bool is_archived
  }
  interventions {
    uuid id PK
    uuid org_id FK
    uuid category_id FK
    text name
    text eco_unit
    text social_unit
    numeric co2_factor_kg
    numeric social_score_factor
    bool is_archived
  }
  intervention_teams {
    uuid id PK
    uuid org_id FK
    uuid intervention_id FK
    uuid team_id FK
  }
  registrations {
    uuid id PK
    uuid org_id FK
    uuid team_id FK
    uuid intervention_id FK
    uuid user_id FK
    numeric quantity
    numeric social_quantity
    date happened_on
    text photo_path
    text note
    numeric co2_kg_cached
    numeric social_score_cached
  }
```

## RLS / Policies (samenvatting)

Rollen:
- `anon` — niet ingelogd. Leest alleen publieke views en aggregaat-kolommen van rijen van organisaties met `public_share_enabled = true`.
- `authenticated` — ingelogd. Alles via `memberships`. Twee subrollen conceptueel: `worker` en `admin` (per org, via `memberships.role`).
- `superadmin` — platformbreed via `platform_admins`, read-only over alle tenantdata heen.

Helper-functies (`security definer`, bypassen RLS op `memberships` om recursie te voorkomen):

- `app_is_member(org_id)` — `memberships.user_id = auth.uid()`
- `app_is_admin(org_id)` — `memberships.user_id = auth.uid() and role = 'admin'`
- `app_is_in_team(team_id)` — `team_memberships.user_id = auth.uid()`
- `app_is_superadmin()` — `platform_admins.user_id = auth.uid()`
- `app_intervention_allowed_for_team(intervention_id, team_id)` — junction-rij bestaat in `intervention_teams`

| Tabel | SELECT | INSERT | UPDATE | DELETE |
| --- | --- | --- | --- | --- |
| `organizations` | member or superadmin (auth), `public_share_enabled=true` (anon) | - (via service-role) | admin | - (via service-role) |
| `platform_admins` | superadmin | superadmin | superadmin | superadmin |
| `memberships` | self, admin of superadmin | admin | admin | admin |
| `teams` | member or superadmin; anon als org publiek | admin | admin | admin |
| `team_memberships` | member or superadmin | admin | admin | admin |
| `categories` | member or superadmin; anon als org publiek | admin | admin | admin |
| `interventions` | member or superadmin; anon als org publiek | admin | admin | admin |
| `intervention_teams` | member or superadmin; anon als org publiek | admin | admin | admin |
| `registrations` | member or superadmin; anon (aggregate-kolommen) als org publiek | (admin OR member+team-lid+self) **AND** `app_intervention_allowed_for_team` | owner OR admin | owner OR admin |

Anon-kolombeperking op `registrations`: `revoke select on registrations from anon` + `grant select (id, org_id, team_id, intervention_id, quantity, happened_on, co2_kg_cached, social_score_cached, created_at)`. `user_id`, `photo_path` en `note` zijn dus nooit publiek.

Storage `registrations` bucket (zie `0001_init.sql` + idempotente reset in `0005_registration_photos_storage.sql`):
- Path-conventie: `<org_id>/<user_id>/<uuid>.<ext>` — eerste segment MOET de org-UUID zijn zodat RLS tenant-isolatie kan afdwingen.
- SELECT: member van de org of superadmin (gebaseerd op eerste path-segment).
- INSERT: member van de org of superadmin.
- UPDATE/DELETE: uploader (`owner = auth.uid()`), admin van die org, of superadmin.
- File-size-limit en MIME-whitelist staan bewust uit op de bucket zodat client-side validatie (JPG/PNG/WEBP/HEIC, max 5 MB) leidend blijft en makkelijk aan te passen is zonder SQL-wijziging.

## Publieke views (0002 + herddefiniëring in 0008)

Alle drie met `security_invoker = true`, `grant select to anon, authenticated`:

- `public_dashboard_totals` — per org: `co2_saved_kg`, `registration_count`, `active_user_count` (via `app_public_org_active_user_count`: SECURITY DEFINER, zodat `anon` geen directe SELECT op `registrations.user_id` nodig heeft), `eod_days_gained` (alleen op CO₂; = `min(365, round((co2/baseline)*365, 2))` of `null` als baseline ontbreekt), **`social_score_total`** (laatste kolom in SQL zodat `CREATE OR REPLACE VIEW` op bestaande installaties geen ordinal-rename fout geeft).
- `public_team_breakdown` — per org → team: `co2_saved_kg`, `registration_count`, **`social_score_total`**.
- `public_category_breakdown` — per org → categorie: `co2_saved_kg`, `registration_count`, **`social_score_total`** + kleurkolommen.

`public_dashboard_timeseries` (`0004`, kolom **`social_score_total`** toegevoegd in `0008`): per org/week-start: `co2_saved_kg`, registratietelling, **`social_score_total`**.

## Publieke view (0007) — recente registraties

`public_recent_registrations` (`security_invoker = false`, `grant select to anon, authenticated`) is de bewuste uitzondering op de column-level revoke uit `0001_init.sql`: anon mag op de tabel `registrations` géén `note` of `photo_path` lezen, maar deze view exposeert ze wél, gefilterd op `o.public_share_enabled = true`.

We draaien hem als security_definer (`security_invoker = false`) zodat de definer-privileges van de view-eigenaar de column-level revoke omzeilen, terwijl het rij-filter `o.public_share_enabled = true` als enige autorisatielaag fungeert. Foto's blijven storage-RLS-afgeschermd; signed URLs voor anon worden in de Next.js loader gegenereerd met de service-role key.

Kolommen (na **`0008`**, incl. **`social_score_cached`** aan het einde van de kolomlijst voor `CREATE OR REPLACE`-compatibiliteit): `org_id, share_slug, registration_id, happened_on, created_at, quantity, note, photo_path, co2_kg_cached, intervention_name, intervention_unit, team_name, category_name, category_color, social_score_cached`.

## Migrations (legacy veld, niet gebruikt)

Dit project gebruikt **geen CLI-migraties**. Alle schema-changes via genummerde files in `supabase/sql/`, handmatig te draaien in Supabase -> SQL Editor -> Run.
