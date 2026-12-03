import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ImpactOverviewCard } from "@/components/dashboard/impact-overview-card";
import type { TeamBreakdownRow } from "@/lib/dashboard";

// Resolve the lazy island eagerly in unit tests (production uses next/dynamic).
vi.mock("@/components/impact-metaphors/lazy-impact-metaphor-carousel", async () => {
  const { ImpactMetaphorCarousel } = await import(
    "@/components/impact-metaphors/impact-metaphor-carousel"
  );
  return { LazyImpactMetaphorCarousel: ImpactMetaphorCarousel };
});

function makeTeam(
  id: string,
  name: string,
  co2SavedKg: number,
  segments: Array<{ color: string; interventionId: string; kg: number; socialKg?: number }> = [],
  eodDays = 0,
): TeamBreakdownRow {
  const socialScoreTotal = segments.reduce((sum, s) => sum + (s.socialKg ?? 0), 0);
  return {
    id,
    name,
    co2SavedKg,
    socialScoreTotal,
    eodDays,
    registrationCount: segments.length,
    segments: segments.map((segment) => ({
      id: `${id}:${segment.interventionId}`,
      interventionId: segment.interventionId,
      interventionName: `Activiteit ${segment.interventionId}`,
      categoryId: `cat-${segment.interventionId}`,
      categoryName: `Categorie ${segment.interventionId}`,
      categoryColor: segment.color,
      co2SavedKg: segment.kg,
      socialScoreTotal: segment.socialKg ?? 0,
      registrationCount: 1,
    })),
  };
}

describe("<ImpactOverviewCard />", () => {
  it("toont hero-datapunten en eco/sociale teambalken", () => {
    render(
      <ImpactOverviewCard
        eodDays={5}
        registrationCount={42}
        totalCo2Kg={4_200}
        totalSocialScore={120}
        periodLabel="2026"
        teamBreakdown={[
          makeTeam(
            "team-a",
            "LEVgroep Helmond",
            3_000,
            [
              { color: "#3b82f6", interventionId: "bike", kg: 2_000, socialKg: 40 },
              { color: "#10b981", interventionId: "veggie", kg: 1_000 },
            ],
            12,
          ),
          makeTeam(
            "team-b",
            "LEV Asten",
            1_200,
            [{ color: "#3b82f6", interventionId: "bike", kg: 1_200, socialKg: 80 }],
            5,
          ),
        ]}
      />,
    );

    expect(
      screen.getByRole("heading", { name: /191\s*bomen geplant/i, level: 2 }),
    ).toBeInTheDocument();
    expect(screen.getByText("Ecoscore")).toBeInTheDocument();
    expect(screen.getByText("Sociale score")).toBeInTheDocument();
    expect(screen.getByText(/Zoveel CO₂ hebben we samen bespaard in 2026/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Hoe meer mensen we bereiken en hoe meer tijd we met hen doorbrengen/i),
    ).toBeInTheDocument();
    expect(screen.getByText("4.200")).toBeInTheDocument();
    expect(screen.getByText("LEVgroep Helmond")).toBeInTheDocument();
    expect(screen.getByText("LEV Asten")).toBeInTheDocument();
    expect(screen.getByTitle("3.000 kg CO₂")).toBeInTheDocument();
    expect(screen.getByTitle("40 punten")).toBeInTheDocument();
    expect(screen.getByText("3.000 kg CO₂")).toBeInTheDocument();
    expect(screen.getByText("40 punten")).toBeInTheDocument();
    expect(screen.getByText(/Eco · kg CO/i)).toBeInTheDocument();
    expect(screen.getByText("Sociaal · punten")).toBeInTheDocument();
  });

  it("toont alle teams zonder expand wanneer hoogte niet begrensd is", () => {
    const many = Array.from({ length: 7 }, (_, i) =>
      makeTeam(`team-${i}`, `Team ${i + 1}`, 100 - i),
    );

    render(
      <ImpactOverviewCard
        eodDays={3}
        registrationCount={10}
        totalCo2Kg={500}
        totalSocialScore={0}
        periodLabel="alle data"
        teamBreakdown={many}
      />,
    );

    expect(screen.getByText("Team 1")).toBeInTheDocument();
    expect(screen.getByText("Team 7")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /toon alle/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /toon minder/i })).not.toBeInTheDocument();
  });

  it("toont een lege-staat wanneer er geen teamdata is", () => {
    render(
      <ImpactOverviewCard
        eodDays={0}
        registrationCount={0}
        totalCo2Kg={0}
        totalSocialScore={0}
        periodLabel="alle data"
        teamBreakdown={[]}
      />,
    );

    expect(screen.getByText(/nog geen registraties gekoppeld aan een team/i)).toBeInTheDocument();
    expect(screen.getByText(/zodra de eerste activiteiten binnenkomen/i)).toBeInTheDocument();
  });

  it("past teams in op tv/kiosk zonder expand-toggle (fallback tot gemeten hoogte)", () => {
    const many = Array.from({ length: 10 }, (_, i) =>
      makeTeam(`team-${i}`, `Team ${i + 1}`, 100 - i),
    );

    render(
      <ImpactOverviewCard
        eodDays={3}
        fitToContainer
        registrationCount={10}
        showTeamRanks
        totalCo2Kg={500}
        totalSocialScore={0}
        periodLabel="alle data"
        teamBreakdown={many}
      />,
    );

    expect(screen.getByTestId("teams-fit-list")).toBeInTheDocument();
    expect(screen.getByText("Team 1")).toBeInTheDocument();
    // jsdom has no real height → fallback count (5), never an expand button.
    expect(screen.queryByText("Team 10")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /toon alle/i })).not.toBeInTheDocument();
  });

  it("gebruikt kortere eco/sociaal-copy in TV fit-modus", () => {
    render(
      <ImpactOverviewCard
        eodDays={3}
        fitToContainer
        registrationCount={10}
        showTeamRanks
        totalCo2Kg={500}
        totalSocialScore={40}
        periodLabel="alle data"
        teamBreakdown={[makeTeam("team-a", "LEVgroep Helmond", 100, [], 0)]}
      />,
    );

    expect(screen.getByText("CO₂ bespaard in alle data.")).toBeInTheDocument();
    expect(screen.getByText("Meer mensen en meer tijd samen.")).toBeInTheDocument();
    expect(
      screen.queryByText(/Hoe meer mensen we bereiken en hoe meer tijd we met hen doorbrengen/i),
    ).not.toBeInTheDocument();
  });

  it("maakt teamnamen klikbaar wanneer teamLinkBase is gezet", () => {
    render(
      <ImpactOverviewCard
        eodDays={0}
        registrationCount={1}
        totalCo2Kg={100}
        totalSocialScore={0}
        periodLabel="2026"
        teamLinkBase="/lev-groep/teams"
        teamBreakdown={[makeTeam("team-a", "LEVgroep Helmond", 100)]}
      />,
    );

    const link = screen.getByRole("link", { name: /levgroep helmond/i });
    expect(link).toHaveAttribute("href", "/lev-groep/teams/team-a");
    // Hover hit-area: negative margin expands the auto block width (do not pair with w-full).
    expect(link.className).toMatch(/-mx-3/);
    expect(link.className).toMatch(/\bpx-3\b/);
    expect(link.className).not.toMatch(/\bw-full\b/);
  });
});
