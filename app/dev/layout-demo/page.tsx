import { PublicSurface, type PublicSurfaceMode } from "@/components/public/public-surface";
import { LEV_CATEGORY_THEME_COLORS } from "@/lib/categories/theme-colors";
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
      categoryBreakdown: [
        {
          id: "cat-afval",
          name: "Afval & hergebruik",
          color: LEV_CATEGORY_THEME_COLORS["Afval & hergebruik"],
          co2SavedKg: 194,
          socialScoreTotal: 36,
          eodDays: 1.2,
          registrationCount: 4,
        },
        {
          id: "cat-energie",
          name: "Energie",
          color: LEV_CATEGORY_THEME_COLORS.Energie,
          co2SavedKg: 212,
          socialScoreTotal: 28,
          eodDays: 1.4,
          registrationCount: 3,
        },
        {
          id: "cat-mobiliteit",
          name: "Mobiliteit",
          color: LEV_CATEGORY_THEME_COLORS.Mobiliteit,
          co2SavedKg: 29.2,
          socialScoreTotal: 8,
          eodDays: 0.2,
          registrationCount: 2,
        },
        {
          id: "cat-kennis",
          name: "Kennis delen en bewustwording",
          color: LEV_CATEGORY_THEME_COLORS["Kennis delen en bewustwording"],
          co2SavedKg: 18,
          socialScoreTotal: 12,
          eodDays: 0.1,
          registrationCount: 2,
        },
        {
          id: "cat-klimaat",
          name: "Klimaatadaptatie",
          color: LEV_CATEGORY_THEME_COLORS.Klimaatadaptatie,
          co2SavedKg: 12,
          socialScoreTotal: 6,
          eodDays: 0.1,
          registrationCount: 1,
        },
        {
          id: "cat-gezond",
          name: "Gezond leven",
          color: LEV_CATEGORY_THEME_COLORS["Gezond leven"],
          co2SavedKg: 8,
          socialScoreTotal: 14,
          eodDays: 0.1,
          registrationCount: 1,
        },
      ],
      eodDays: 2,
      registrationCount: 8,
      teamBreakdown: [
        {
          id: "t1",
          name: "LEV Helmond",
          co2SavedKg: 40,
          socialScoreTotal: 22,
          eodDays: 1,
          registrationCount: 4,
          segments: [],
        },
        {
          id: "t2",
          name: "LEVgroep Centraal Kantoor",
          co2SavedKg: 32,
          socialScoreTotal: 18,
          eodDays: 0.8,
          registrationCount: 3,
          segments: [],
        },
        {
          id: "t3",
          name: "WIJzer Oirschot",
          co2SavedKg: 24,
          socialScoreTotal: 16,
          eodDays: 0.6,
          registrationCount: 2,
          segments: [],
        },
        {
          id: "t4",
          name: "LEVgroep Deurne",
          co2SavedKg: 18,
          socialScoreTotal: 14,
          eodDays: 0.4,
          registrationCount: 2,
          segments: [],
        },
        {
          id: "t5",
          name: "LEVgroep Gemert",
          co2SavedKg: 14,
          socialScoreTotal: 12,
          eodDays: 0.3,
          registrationCount: 2,
          segments: [],
        },
        {
          id: "t6",
          name: "LEVgroep Asten",
          co2SavedKg: 10,
          socialScoreTotal: 9,
          eodDays: 0.2,
          registrationCount: 1,
          segments: [],
        },
        {
          id: "t7",
          name: "LEVgroep Someren",
          co2SavedKg: 8,
          socialScoreTotal: 7,
          eodDays: 0.2,
          registrationCount: 1,
          segments: [],
        },
        {
          id: "t8",
          name: "LEVgroep Laarbeek",
          co2SavedKg: 6,
          socialScoreTotal: 5,
          eodDays: 0.1,
          registrationCount: 1,
          segments: [],
        },
        {
          id: "t9",
          name: "LEVgroep Boekel",
          co2SavedKg: 4,
          socialScoreTotal: 3,
          eodDays: 0.1,
          registrationCount: 1,
          segments: [],
        },
        {
          id: "t10",
          name: "LEVgroep Bakel",
          co2SavedKg: 2,
          socialScoreTotal: 2,
          eodDays: 0,
          registrationCount: 1,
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
        categoryName: "Gezond leven",
        categoryColor: LEV_CATEGORY_THEME_COLORS["Gezond leven"],
        teamLabel: "LEV Helmond",
        note: null,
        photoUrl: null,
        happenedOn: "2026-05-12",
      },
    ],
    orgWelcome: {
      description: "Samen maken we eco-sociale impact zichtbaar voor collega's en bewoners.",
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

  // Sandbox: enable team-row links so hover hit-area can be QAd on share.
  const teamLinkBase = mode === "share" ? "/dev/layout-demo/teams" : undefined;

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
      <PublicSurface data={data} mode={mode} teamLinkBase={teamLinkBase} />
    </div>
  );
}
