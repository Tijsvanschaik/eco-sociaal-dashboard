import "server-only";

import type { RegistrationCardData } from "@/components/dashboard/registration-card";
import type { OrgWelcomeProfile } from "@/components/org-welcome-panel";
import { resolveRegistrationDisplayPhotoUrl } from "@/lib/categories/default-photo";
import type { DashboardSnapshot } from "@/lib/dashboard";
import { getPublicSupabaseEnv } from "@/lib/env";
import {
  buildPublicDashboardSnapshot,
  mapPublicTimeseriesRows,
} from "@/lib/public-dashboard-snapshot";
import { REGISTRATIONS_BUCKET } from "@/lib/registrations/photo-upload";
import { createServiceRoleClient } from "@/lib/supabase/server";
import type { DashboardPeriod, WeeklyTimeseriesRow } from "@/lib/timeseries";
import type { Database } from "@/supabase/types/supabase";
import type { SupabaseClient } from "@supabase/supabase-js";

type PublicSupabaseClient = SupabaseClient<Database>;

export type PublicDashboardTotalsRow =
  Database["public"]["Views"]["public_dashboard_totals"]["Row"];

/**
 * Hoe lang signed URLs voor publieke foto-previews geldig zijn. 1 uur dekt
 * een TV-/embed-sessie ruim. Page `revalidate` is 60s; URLs blijven geldig
 * over meerdere cache-vensters.
 */
const PUBLIC_PHOTO_SIGNED_URL_TTL_SECONDS = 60 * 60;

const DEFAULT_RECENT_LIMIT = 9;

export type { OrgWelcomeProfile };

export type PublicDashboardData = {
  totals: PublicDashboardTotalsRow;
  snapshot: DashboardSnapshot;
  timeseries: WeeklyTimeseriesRow[];
  recentRegistrations: RegistrationCardData[];
  orgWelcome: OrgWelcomeProfile;
};

/**
 * Lees alle data die een publieke surface (`/p`, `/tv`, `/embed`) nodig
 * heeft in één call, via SQL-aggregaatviews (geen full registrations dump):
 *
 * - `totals`: `public_dashboard_totals`
 * - `snapshot`: team/category breakdowns + totals
 * - `timeseries`: `public_dashboard_timeseries`
 * - `recentRegistrations`: `public_recent_registrations` (limit N) + signed URLs
 *
 * Call with `createAnonClient()` (cookie-free) so TV/embed/share can ISR.
 */
export async function getPublicDashboardBySlug(
  supabase: PublicSupabaseClient,
  slug: string,
  options: { period?: DashboardPeriod; recentLimit?: number } = {},
): Promise<PublicDashboardData | null> {
  const period = options.period ?? "all";
  const recentLimit = options.recentLimit ?? DEFAULT_RECENT_LIMIT;

  // Kick off share_slug queries immediately; gate only on totals for org_id.
  const totalsPromise = supabase
    .from("public_dashboard_totals")
    .select(
      "org_id, share_slug, org_name, eod_baseline_kg, eod_baseline_date, co2_saved_kg, registration_count, active_user_count, eod_days_gained, social_score_total",
    )
    .eq("share_slug", slug)
    .maybeSingle();

  const teamRowsPromise = supabase
    .from("public_team_breakdown")
    .select("team_id, team_name, co2_saved_kg, registration_count, social_score_total")
    .eq("share_slug", slug);

  const categoryRowsPromise = supabase
    .from("public_category_breakdown")
    .select(
      "category_id, category_name, category_color, co2_saved_kg, registration_count, social_score_total",
    )
    .eq("share_slug", slug);

  const timeseriesRowsPromise = supabase
    .from("public_dashboard_timeseries")
    .select("week_start, co2_saved_kg, registration_count, social_score_total")
    .eq("share_slug", slug)
    .order("week_start", { ascending: true });

  const recentRowsPromise = supabase
    .from("public_recent_registrations")
    .select(
      "registration_id, happened_on, created_at, quantity, social_quantity, note, photo_path, co2_kg_cached, social_score_cached, intervention_name, intervention_eco_unit, intervention_social_unit, team_name, category_name, category_color, category_default_photo_path",
    )
    .eq("share_slug", slug)
    .order("happened_on", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(recentLimit);

  const { data: totals } = await totalsPromise;

  if (!totals?.org_id) {
    return null;
  }

  const orgId = totals.org_id;
  const baselineKg = totals.eod_baseline_kg ?? null;

  const [
    { data: orgRow },
    { data: teamRows },
    { data: categoryRows },
    { data: timeseriesRows },
    { data: recentRows },
  ] = await Promise.all([
    supabase
      .from("organizations")
      .select("name, description, mission_short, impact_disclaimer")
      .eq("id", orgId)
      .maybeSingle(),
    teamRowsPromise,
    categoryRowsPromise,
    timeseriesRowsPromise,
    recentRowsPromise,
  ]);

  const snapshot = buildPublicDashboardSnapshot({
    totals: {
      activeUserCount: Number(totals.active_user_count ?? 0),
      baselineKg,
      co2SavedKg: Number(totals.co2_saved_kg ?? 0),
      eodDaysGained: totals.eod_days_gained == null ? null : Number(totals.eod_days_gained),
      registrationCount: Number(totals.registration_count ?? 0),
      socialScoreTotal: Number(totals.social_score_total ?? 0),
    },
    teams: (teamRows ?? [])
      .filter((row): row is typeof row & { team_id: string; team_name: string } =>
        Boolean(row.team_id && row.team_name),
      )
      .map((row) => ({
        teamId: row.team_id,
        teamName: row.team_name,
        co2SavedKg: Number(row.co2_saved_kg ?? 0),
        registrationCount: Number(row.registration_count ?? 0),
        socialScoreTotal: Number(row.social_score_total ?? 0),
      })),
    categories: (categoryRows ?? [])
      .filter((row): row is typeof row & { category_id: string; category_name: string } =>
        Boolean(row.category_id && row.category_name),
      )
      .map((row) => ({
        categoryId: row.category_id,
        categoryName: row.category_name,
        categoryColor: row.category_color,
        co2SavedKg: Number(row.co2_saved_kg ?? 0),
        registrationCount: Number(row.registration_count ?? 0),
        socialScoreTotal: Number(row.social_score_total ?? 0),
      })),
  });

  let timeseries = mapPublicTimeseriesRows(
    (timeseriesRows ?? [])
      .filter((row): row is typeof row & { week_start: string } => Boolean(row.week_start))
      .map((row) => ({
        weekStart: row.week_start,
        co2SavedKg: Number(row.co2_saved_kg ?? 0),
        registrationCount: Number(row.registration_count ?? 0),
        socialScoreTotal: Number(row.social_score_total ?? 0),
      })),
  );

  if (period !== "all") {
    const daysBack = period === "30d" ? 30 : 90;
    const minDate = new Date();
    minDate.setUTCDate(minDate.getUTCDate() - daysBack + 1);
    minDate.setUTCHours(0, 0, 0, 0);
    const minIso = minDate.toISOString().slice(0, 10);
    timeseries = timeseries.filter((row) => row.weekStart >= minIso);
  }

  const photoPaths = (recentRows ?? [])
    .map((row) => row.photo_path)
    .filter((path): path is string => Boolean(path));
  const photoUrls = await resolvePublicPhotoUrls(photoPaths);
  const { NEXT_PUBLIC_SUPABASE_URL: supabaseUrl } = getPublicSupabaseEnv();

  const recentRegistrations: RegistrationCardData[] = (recentRows ?? []).map((row) => {
    const registrationPhotoUrl = row.photo_path ? (photoUrls.get(row.photo_path) ?? null) : null;
    return {
      id: row.registration_id ?? "",
      interventionLabel: row.intervention_name ?? "Onbekende activiteit",
      quantity: Number(row.quantity ?? 0),
      socialQuantity: Number(row.social_quantity ?? 0),
      ecoUnit: row.intervention_eco_unit ?? null,
      socialUnit: row.intervention_social_unit ?? null,
      note: row.note,
      photoUrl: resolveRegistrationDisplayPhotoUrl({
        registrationPhotoUrl,
        categoryDefaultPhotoPath: row.category_default_photo_path,
        supabaseUrl,
      }),
      teamLabel: row.team_name ?? "Onbekend team",
      categoryName: row.category_name,
      categoryColor: row.category_color,
      co2KgCached: Number(row.co2_kg_cached ?? 0),
      socialScoreCached: Number(row.social_score_cached ?? 0),
      happenedOn: row.happened_on ?? "",
    };
  });

  return {
    totals,
    snapshot,
    timeseries,
    recentRegistrations,
    orgWelcome: {
      description: orgRow?.description ?? null,
      impactDisclaimer: orgRow?.impact_disclaimer ?? null,
      missionShort: orgRow?.mission_short ?? null,
      orgName: orgRow?.name ?? totals.org_name ?? "",
    },
  };
}

/**
 * Maakt voor een lijst storage-paden in één batch signed URLs aan via de
 * service-role-client. Bedoeld voor anon-surfaces die geen directe storage-
 * toegang hebben — de bucket zelf blijft niet-publiek.
 */
async function resolvePublicPhotoUrls(paths: string[]): Promise<Map<string, string>> {
  const unique = Array.from(new Set(paths.filter(Boolean)));
  if (unique.length === 0) return new Map();

  const admin = createServiceRoleClient();
  const { data, error } = await admin.storage
    .from(REGISTRATIONS_BUCKET)
    .createSignedUrls(unique, PUBLIC_PHOTO_SIGNED_URL_TTL_SECONDS);

  if (error) {
    console.error("[public-dashboard] createSignedUrls failed:", error.message);
    return new Map();
  }

  const byPath = new Map<string, string>();
  for (const entry of data ?? []) {
    if (entry?.path && entry.signedUrl) {
      byPath.set(entry.path, entry.signedUrl);
    }
  }
  return byPath;
}
