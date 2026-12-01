import type { BreakdownRow, DashboardSnapshot, TeamBreakdownRow } from "@/lib/dashboard";
import { eodDaysGained, roundToThousandths } from "@/lib/impact";
import type { WeeklyTimeseriesRow } from "@/lib/timeseries";

export type PublicTotalsInput = {
  activeUserCount: number;
  baselineKg: number | null;
  co2SavedKg: number;
  eodDaysGained: number | null;
  registrationCount: number;
  socialScoreTotal: number;
};

export type PublicTeamBreakdownInput = {
  co2SavedKg: number;
  registrationCount: number;
  socialScoreTotal: number;
  teamId: string;
  teamName: string;
};

export type PublicCategoryBreakdownInput = {
  categoryColor: string | null;
  categoryId: string;
  categoryName: string;
  co2SavedKg: number;
  registrationCount: number;
  socialScoreTotal: number;
};

export type PublicTimeseriesInput = {
  co2SavedKg: number;
  registrationCount: number;
  socialScoreTotal: number;
  weekStart: string;
};

/**
 * Builds a `DashboardSnapshot` from public SQL aggregate views instead of
 * downloading every registration row. Team `segments` stay empty — public
 * surfaces only render solid eco/social bars.
 */
export function buildPublicDashboardSnapshot({
  categories,
  teams,
  totals,
}: {
  categories: PublicCategoryBreakdownInput[];
  teams: PublicTeamBreakdownInput[];
  totals: PublicTotalsInput;
}): DashboardSnapshot {
  const baselineKg = totals.baselineKg ?? 0;

  const combinedImpact = (row: { co2SavedKg: number; socialScoreTotal: number }) =>
    row.co2SavedKg + row.socialScoreTotal;

  const sortByImpact = <T extends { co2SavedKg: number; name: string; socialScoreTotal: number }>(
    rows: T[],
  ) =>
    rows.sort(
      (left, right) =>
        combinedImpact(right) - combinedImpact(left) ||
        right.co2SavedKg - left.co2SavedKg ||
        right.socialScoreTotal - left.socialScoreTotal ||
        left.name.localeCompare(right.name, "nl"),
    );

  const teamBreakdown: TeamBreakdownRow[] = sortByImpact(
    teams.map((team) => ({
      id: team.teamId,
      name: team.teamName,
      co2SavedKg: roundToThousandths(team.co2SavedKg),
      socialScoreTotal: roundToThousandths(team.socialScoreTotal),
      eodDays: eodDaysGained(team.co2SavedKg, baselineKg),
      registrationCount: team.registrationCount,
      segments: [],
    })),
  );

  const categoryBreakdown: BreakdownRow[] = sortByImpact(
    categories.map((category) => ({
      id: category.categoryId,
      name: category.categoryName,
      color: category.categoryColor ?? undefined,
      co2SavedKg: roundToThousandths(category.co2SavedKg),
      socialScoreTotal: roundToThousandths(category.socialScoreTotal),
      eodDays: eodDaysGained(category.co2SavedKg, baselineKg),
      registrationCount: category.registrationCount,
    })),
  );

  return {
    totalCo2Kg: roundToThousandths(totals.co2SavedKg),
    totalSocialScore: roundToThousandths(totals.socialScoreTotal),
    registrationCount: totals.registrationCount,
    activeUserCount: totals.activeUserCount,
    eodDays:
      totals.eodDaysGained != null
        ? Number(totals.eodDaysGained)
        : eodDaysGained(totals.co2SavedKg, baselineKg),
    teamBreakdown,
    categoryBreakdown,
  };
}

export function mapPublicTimeseriesRows(rows: PublicTimeseriesInput[]): WeeklyTimeseriesRow[] {
  return rows
    .filter((row) => Boolean(row.weekStart))
    .sort((left, right) => left.weekStart.localeCompare(right.weekStart))
    .map((row) => ({
      weekStart: row.weekStart,
      co2SavedKg: roundToThousandths(row.co2SavedKg),
      socialScoreSaved: roundToThousandths(row.socialScoreTotal),
      registrationCount: row.registrationCount,
    }));
}
