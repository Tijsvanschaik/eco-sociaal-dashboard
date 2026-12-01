-- =============================================================================
-- 0016_intervention_team_scope.sql
-- Eco-sociaal Dashboard — intervention ↔ team scoping (pakket C3)
--
-- Datum:          2026-12-01
-- Afhankelijkheden: 0001_init.sql, 0003_platform_admins.sql
-- Doel:
--   - Junction table public.intervention_teams
--   - Visibility rule (besluit 1 dec): activity MUST have ≥1 team
--     (empty junction = not allowed for new registrations; no org-wide empty)
--   - Helper app_intervention_allowed_for_team(intervention_id, team_id)
--   - Tighten registrations INSERT to require junction row
--   - Seed wiring for lev-groep: all active interventions × all active teams
--     (preserves current “everyone sees everything” until per-team matrix arrives)
--
-- UITVOERING: Plak dit volledig in Supabase -> SQL Editor -> Run.
--             Idempotent: veilig opnieuw draaien.
--             UI multi-select / form filters: follow-up (loaders/actions); schema ready.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- 1. Tabellen
-- -----------------------------------------------------------------------------
create table if not exists public.intervention_teams (
  id              uuid primary key default gen_random_uuid(),
  org_id          uuid not null references public.organizations(id) on delete cascade,
  intervention_id uuid not null,
  team_id         uuid not null,
  created_at      timestamptz not null default now(),
  unique (intervention_id, team_id),
  unique (org_id, id),
  foreign key (org_id, intervention_id)
    references public.interventions(org_id, id) on delete cascade,
  foreign key (org_id, team_id)
    references public.teams(org_id, id) on delete cascade
);

comment on table public.intervention_teams is
  'Scopes an intervention to one or more teams. ≥1 row required to register (no empty=org-wide).';


-- -----------------------------------------------------------------------------
-- 2. Indexen
-- -----------------------------------------------------------------------------
create index if not exists idx_intervention_teams_org_team
  on public.intervention_teams(org_id, team_id);

create index if not exists idx_intervention_teams_intervention
  on public.intervention_teams(intervention_id);

create index if not exists idx_intervention_teams_team
  on public.intervention_teams(team_id);


-- -----------------------------------------------------------------------------
-- 3. Helper: intervention allowed for team (requires ≥1 junction row match)
-- -----------------------------------------------------------------------------
create or replace function public.app_intervention_allowed_for_team(
  p_intervention uuid,
  p_team uuid
)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.intervention_teams it
    where it.intervention_id = p_intervention
      and it.team_id = p_team
  );
$$;

revoke all on function public.app_intervention_allowed_for_team(uuid, uuid) from public;
grant execute on function public.app_intervention_allowed_for_team(uuid, uuid)
  to authenticated, anon, service_role;


-- -----------------------------------------------------------------------------
-- 4. RLS
-- -----------------------------------------------------------------------------
alter table public.intervention_teams enable row level security;

drop policy if exists "intervention_teams_select_member" on public.intervention_teams;
create policy "intervention_teams_select_member" on public.intervention_teams
  for select to authenticated
  using (public.app_is_member(org_id) or public.app_is_superadmin());

drop policy if exists "intervention_teams_write_admin" on public.intervention_teams;
create policy "intervention_teams_write_admin" on public.intervention_teams
  for all to authenticated
  using (public.app_is_admin(org_id))
  with check (public.app_is_admin(org_id));

drop policy if exists "intervention_teams_select_anon_public" on public.intervention_teams;
create policy "intervention_teams_select_anon_public" on public.intervention_teams
  for select to anon
  using (exists (
    select 1 from public.organizations o
    where o.id = intervention_teams.org_id and o.public_share_enabled = true
  ));


-- -----------------------------------------------------------------------------
-- 5. Grants
-- -----------------------------------------------------------------------------
grant select, insert, update, delete on public.intervention_teams to authenticated;
grant select on public.intervention_teams to anon;
grant all on public.intervention_teams to service_role;


-- -----------------------------------------------------------------------------
-- 6. Tighten registrations INSERT: require intervention↔team junction
-- -----------------------------------------------------------------------------
drop policy if exists "registrations_insert" on public.registrations;
create policy "registrations_insert" on public.registrations
  for insert to authenticated
  with check (
    public.app_intervention_allowed_for_team(intervention_id, team_id)
    and (
      public.app_is_admin(org_id)
      or (
        public.app_is_member(org_id)
        and public.app_is_in_team(team_id)
        and user_id = auth.uid()
      )
    )
  );


-- -----------------------------------------------------------------------------
-- 7. Seed wiring for lev-groep (active × active) — preserves open visibility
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


-- -----------------------------------------------------------------------------
-- 8. Optional verification (commented)
-- -----------------------------------------------------------------------------
-- select count(*) from public.intervention_teams it
-- join public.organizations o on o.id = it.org_id
-- where o.slug = 'lev-groep';
--
-- -- Should be: (#active interventions) * (#active teams)
