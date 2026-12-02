import { notFound } from "next/navigation";

import { tenantPageMainClassName } from "@/components/app-shell/tenant-page-layout";
import { DeletedRegistrationNotice } from "@/components/registrations/deleted-registration-notice";
import { RegistrationsList } from "@/components/registrations/registrations-list";
import { createClient } from "@/lib/supabase/server";
import { getTenantRegistrationsListData } from "@/lib/tenant-registrations-list-data";

type Params = Promise<{ orgSlug: string }>;
type SearchParams = Promise<{
  scope?: string | string[];
  team?: string | string[];
  year?: string | string[];
  verwijderd?: string | string[];
}>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ActivitiesPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: SearchParams;
}) {
  const { orgSlug } = await params;
  const filters = await searchParams;
  const supabase = await createClient();
  const data = await getTenantRegistrationsListData(supabase, orgSlug, filters);
  if (!data) notFound();

  const showDeletedNotice = firstParam(filters.verwijderd) === "1";

  return (
    <main className={tenantPageMainClassName}>
      {showDeletedNotice ? <DeletedRegistrationNotice show /> : null}
      <RegistrationsList
        isAdmin={data.context.role === "admin"}
        orgSlug={orgSlug}
        rows={data.rows}
        scope={data.scope}
        selectedTeamId={data.selectedTeamId}
        teams={data.teams}
        years={data.years}
        year={data.year}
      />
    </main>
  );
}
