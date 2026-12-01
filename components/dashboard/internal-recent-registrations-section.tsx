import { DashboardPanel } from "@/components/dashboard/dashboard-panel";
import {
  RegistrationCard,
  type RegistrationCardData,
} from "@/components/dashboard/registration-card";
import { RegistrationsFilters } from "@/components/dashboard/registrations-filters";
import { Icon } from "@/components/ui/icon";
import type { DashboardFeedFilters } from "@/lib/registrations/dashboard-filters";
import type { TeamOption } from "@/lib/tenant-dashboard-data";
import { cn } from "@/lib/utils";

export type InternalRecentRegistration = RegistrationCardData & {
  canEdit: boolean;
};

type InternalRecentRegistrationsSectionProps = {
  filters: DashboardFeedFilters;
  orgSlug: string;
  registrations: InternalRecentRegistration[];
  showTeamFilter: boolean;
  teams: TeamOption[];
};

export function InternalRecentRegistrationsSection({
  filters,
  orgSlug,
  registrations,
  showTeamFilter,
  teams,
}: InternalRecentRegistrationsSectionProps) {
  const teamFilter =
    showTeamFilter && teams.length > 0 ? (
      <RegistrationsFilters
        filters={filters}
        orgSlug={orgSlug}
        showTeamFilter={showTeamFilter}
        teams={teams}
      />
    ) : null;

  return (
    <DashboardPanel
      action={teamFilter}
      contentClassName="space-y-5"
      icon="history"
      iconTone="primary"
      id="recente-activiteiten"
      title="Recente eco-sociale activiteiten"
    >
      {registrations.length === 0 ? (
        <div className="flex flex-col items-start gap-2 rounded-[1.5rem] border border-dashed border-border bg-card p-6 text-sm text-muted-foreground">
          <Icon name="inbox" className="text-2xl text-primary" filled />
          <p>
            Geen eco-sociale activiteiten voor deze selectie. Kies een ander team of registreer een
            nieuwe activiteit.
          </p>
        </div>
      ) : (
        <ul className={cn("grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4")}>
          {registrations.map((registration) => (
            <li key={registration.id} className="h-full">
              <RegistrationCard
                editHref={
                  registration.canEdit
                    ? `/${orgSlug}/activiteiten/${registration.id}/bewerken`
                    : null
                }
                registration={registration}
              />
            </li>
          ))}
        </ul>
      )}
    </DashboardPanel>
  );
}
