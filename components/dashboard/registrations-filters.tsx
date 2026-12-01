"use client";

import { useRouter } from "next/navigation";

import type { DashboardFeedFilters } from "@/lib/registrations/dashboard-filters";
import type { TeamOption } from "@/lib/tenant-dashboard-data";

type RegistrationsFiltersProps = {
  filters: DashboardFeedFilters;
  orgSlug: string;
  showTeamFilter: boolean;
  teams: TeamOption[];
};

export function RegistrationsFilters({
  filters,
  orgSlug,
  showTeamFilter,
  teams,
}: RegistrationsFiltersProps) {
  const router = useRouter();

  if (!showTeamFilter || teams.length === 0) return null;

  function navigate(teamId: string | null) {
    const params = new URLSearchParams();
    if (teamId) params.set("team", teamId);
    const query = params.toString();
    router.replace(`/${orgSlug}/dashboard${query ? `?${query}` : ""}`, { scroll: false });
  }

  return (
    <div className="flex items-center justify-end">
      <div className="space-y-1.5">
        <p className="text-sm font-medium text-muted-foreground" id="feed-team-filter-label">
          Team
        </p>
        <select
          id="feed-team-filter"
          aria-labelledby="feed-team-filter-label"
          className="h-10 min-w-[12rem] appearance-none rounded-full border-2 border-primary/25 bg-card bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat py-2 pl-4 pr-11 text-sm font-medium text-foreground outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25 [background-image:url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 fill=%22none%22 stroke=%22%235b7711%22 stroke-width=%222%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22m4 6 4 4 4-4%22/%3E%3C/svg%3E')]"
          value={filters.teamId ?? "all"}
          onChange={(event) => navigate(event.target.value === "all" ? null : event.target.value)}
        >
          <option value="all">Alle teams</option>
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
