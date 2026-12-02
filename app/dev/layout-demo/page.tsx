import { PublicSurface, type PublicSurfaceMode } from "@/components/public/public-surface";
import { isImpactSandboxEnabled } from "@/lib/dev/impact-sandbox-enabled";
import type { PublicDashboardData } from "@/lib/public-dashboard";
import { notFound } from "next/navigation";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function demoDashboard(): PublicDashboardData {
  return {
    totals: {
      active_user_count: 12,
      co2_saved_kg: 66,
      eod_baseline_date: null,
      eod_baseline_kg: null,
      eod_days_gained: 2,
      org_id: "demo-org",
      org_name: "LEV Groep",
      registration_count: 8,
      share_slug: "demo",
      social_score_total: 48,
    },
    snapshot: {
      activeUserCount: 12,
      categoryBreakdown: [],
      eodDays: 2,
      registrationCount: 8,
      teamBreakdown: [
        {
          id: "t1",
          name: "LEVgroep Helmond",
          co2SavedKg: 40,
          socialScoreTotal: 22,
          eodDays: 1,
          registrationCount: 4,
          segments: [],
        },
        {
          id: "t2",
          name: "LEVgroep Centraal Kantoor",
          co2SavedKg: 18,
          socialScoreTotal: 16,
          eodDays: 0.5,
          registrationCount: 2,
          segments: [],
        },
        {
          id: "t3",
          name: "WIJzer Oirschot",
          co2SavedKg: 8,
          socialScoreTotal: 10,
          eodDays: 0.5,
          registrationCount: 2,
          segments: [],
        },
      ],
      totalCo2Kg: 66,
      totalSocialScore: 48,
    },
    timeseries: [],
    recentRegistrations: [
      {
        id: "r1",
        interventionLabel: "Taal & Tuin",
        quantity: 6,
        ecoUnit: "uur",
        socialQuantity: 8,
        socialUnit: "personen",
        co2KgCached: 12,
        socialScoreCached: 8,
        categoryName: "Groen",
        categoryColor: "#2F6B4F",
        teamLabel: "LEVgroep Helmond",
        note: null,
        photoUrl: null,
        happenedOn: "2026-05-12",
      },
    ],
    orgWelcome: {
      description:
        "Samen maken we eco-sociale impact zichtbaar voor collega's en bewoners.",
      impactDisclaimer: "Cijfers zijn schattingen om te laten zien wat we samen doen.",
      missionShort: "Samen voor elkaar",
      orgName: "LEV Groep",
    },
  };
}

function parseMode(raw: string | string[] | undefined): PublicSurfaceMode {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (value === "share" || value === "tv" || value === "embed-stack" || value === "embed-rotate") {
    return value;
  }
  return "tv";
}

/**
 * Local/sandbox demo for TV + share layout QA (no Supabase).
 * Open `/dev/layout-demo?mode=tv` or `?mode=share`.
 */
export default async function LayoutDemoPage({ searchParams }: { searchParams: SearchParams }) {
  if (!isImpactSandboxEnabled()) notFound();

  const params = await searchParams;
  const mode = parseMode(params.mode);
  const data = demoDashboard();

  if (mode === "tv") {
    return (
      <div className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-background text-foreground">
        <div className="min-h-0 flex-1 overflow-hidden">
          <PublicSurface data={data} mode="tv" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <PublicSurface data={data} mode={mode} />
    </div>
  );
}
