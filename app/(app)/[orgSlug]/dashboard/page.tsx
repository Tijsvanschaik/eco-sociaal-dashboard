import { InternalDashboard } from "@/components/internal-dashboard";
import { createClient } from "@/lib/supabase/server";
import { getTenantDashboardData } from "@/lib/tenant-dashboard-data";
import { notFound } from "next/navigation";

type Params = Promise<{ orgSlug: string }>;
type SearchParams = Promise<{
  nieuw?: string | string[];
  period?: string | string[];
  team?: string | string[];
}>;

function firstString(value: string | string[] | undefined): string | null {
  if (typeof value === "string" && value.length > 0) return value;
  if (Array.isArray(value) && typeof value[0] === "string" && value[0].length > 0) {
    return value[0];
  }
  return null;
}

export default async function DashboardPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { orgSlug } = await params;
  const filters = await searchParams;
  const supabase = await createClient();
  const data = await getTenantDashboardData(supabase, orgSlug, filters);
  if (!data) notFound();

  return (
    <InternalDashboard
      description={data.context.org.description}
      feedFilters={data.feedFilters}
      highlightRegistrationId={firstString(filters.nieuw)}
      impactDisclaimer={data.context.org.impactDisclaimer}
      missionShort={data.context.org.missionShort}
      orgSlug={orgSlug}
      orgName={data.context.org.name}
      recentRegistrations={data.recentRegistrations}
      showTeamFilter={data.teams.length > 0}
      snapshot={data.snapshot}
      teams={data.teams}
      timeseries={data.timeseries}
      year={data.year}
    />
  );
}
