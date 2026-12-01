import {
  buildPublicDashboardSnapshot,
  mapPublicTimeseriesRows,
} from "@/lib/public-dashboard-snapshot";
import { describe, expect, it } from "vitest";

describe("buildPublicDashboardSnapshot", () => {
  it("maps SQL aggregate rows into a dashboard snapshot", () => {
    const snapshot = buildPublicDashboardSnapshot({
      totals: {
        activeUserCount: 4,
        baselineKg: 12_500,
        co2SavedKg: 100,
        eodDaysGained: 3,
        registrationCount: 5,
        socialScoreTotal: 40,
      },
      teams: [
        {
          teamId: "t-helmond",
          teamName: "Helmond",
          co2SavedKg: 70,
          registrationCount: 3,
          socialScoreTotal: 25,
        },
        {
          teamId: "t-waalre",
          teamName: "Waalre",
          co2SavedKg: 30,
          registrationCount: 2,
          socialScoreTotal: 15,
        },
      ],
      categories: [
        {
          categoryId: "c-mobiliteit",
          categoryName: "Mobiliteit",
          categoryColor: "#0a0",
          co2SavedKg: 80,
          registrationCount: 3,
          socialScoreTotal: 10,
        },
        {
          categoryId: "c-voeding",
          categoryName: "Voeding",
          categoryColor: "#a0a",
          co2SavedKg: 20,
          registrationCount: 2,
          socialScoreTotal: 30,
        },
      ],
    });

    expect(snapshot.totalCo2Kg).toBe(100);
    expect(snapshot.totalSocialScore).toBe(40);
    expect(snapshot.registrationCount).toBe(5);
    expect(snapshot.activeUserCount).toBe(4);
    expect(snapshot.eodDays).toBe(3);
    expect(snapshot.teamBreakdown[0]?.name).toBe("Helmond");
    expect(snapshot.teamBreakdown[0]?.segments).toEqual([]);
    expect(snapshot.categoryBreakdown[0]?.name).toBe("Mobiliteit");
    expect(snapshot.categoryBreakdown[0]?.color).toBe("#0a0");
  });

  it("computes eodDays from baseline when view value is null", () => {
    const snapshot = buildPublicDashboardSnapshot({
      totals: {
        activeUserCount: 0,
        baselineKg: 365,
        co2SavedKg: 365,
        eodDaysGained: null,
        registrationCount: 1,
        socialScoreTotal: 0,
      },
      teams: [],
      categories: [],
    });

    expect(snapshot.eodDays).toBe(365);
  });
});

describe("mapPublicTimeseriesRows", () => {
  it("sorts weeks and maps social_score_total to socialScoreSaved", () => {
    const rows = mapPublicTimeseriesRows([
      {
        weekStart: "2026-05-12",
        co2SavedKg: 10,
        registrationCount: 1,
        socialScoreTotal: 2,
      },
      {
        weekStart: "2026-05-05",
        co2SavedKg: 5,
        registrationCount: 2,
        socialScoreTotal: 1,
      },
    ]);

    expect(rows.map((row) => row.weekStart)).toEqual(["2026-05-05", "2026-05-12"]);
    expect(rows[0]).toMatchObject({
      co2SavedKg: 5,
      socialScoreSaved: 1,
      registrationCount: 2,
    });
  });
});
