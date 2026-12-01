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
          className="h-10 min-w-[12rem] rounded-full border border-border/60 bg-card px-4 text-sm font-medium text-foreground shadow-sm outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25"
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
