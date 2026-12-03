"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { ImpactHeroSection } from "@/components/dashboard/impact-hero-section";
import {
  DEFAULT_FIT_LIST_ITEM_COUNT,
  KIOSK_TEAM_BAR_ROW_GAP_PX,
  KIOSK_TEAM_BAR_ROW_HEIGHT_PX,
  TEAM_BAR_ROW_GAP_PX,
  TEAM_BAR_ROW_HEIGHT_PX,
  computeFitListItemCount,
  useFitListItemCount,
  useLargeScreenLayout,
} from "@/components/dashboard/use-fit-list-item-count";
import { Icon } from "@/components/ui/icon";
import type { TeamBreakdownRow } from "@/lib/dashboard";
import { cn } from "@/lib/utils";

/** Soft mint inset matching dashboard soft fills. */
const impactInsetPanelClassName = "rounded-[2rem] border-2 border-primary/25 bg-primary-container";

/**
 * Header + padding + legend above the team list inside the mint panel.
 * Conservative so fit-count never paints rows past the rounded mint clip.
 */
const DASHBOARD_TEAMS_PANEL_CHROME_PX = 148;

const integerFormatter = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });

function formatKg(kg: number): string {
  return new Intl.NumberFormat("nl-NL", {
    maximumFractionDigits: kg >= 100 ? 0 : 1,
  }).format(kg);
}

function formatScore(value: number): string {
  return new Intl.NumberFormat("nl-NL", {
    maximumFractionDigits: value >= 100 ? 0 : 1,
  }).format(value);
}

export type ImpactOverviewCardProps = {
  className?: string;
  eodDays: number;
  fitToContainer?: boolean;
  showTeamRanks?: boolean;
  /** Basis-URL voor team drill-down, bijv. `/lev-groep/teams`. */
  teamLinkBase?: string;
  teamBreakdown: TeamBreakdownRow[];
  periodLabel: string;
  registrationCount: number;
  totalCo2Kg: number;
  totalSocialScore: number;
};

export function ImpactOverviewCard({
  className,
  eodDays: _eodDays,
  fitToContainer = false,
  showTeamRanks = false,
  teamLinkBase,
  teamBreakdown,
  periodLabel,
  registrationCount: _registrationCount,
  totalCo2Kg,
  totalSocialScore,
}: ImpactOverviewCardProps) {
  const heroColumnRef = useRef<HTMLDivElement>(null);
  const [heroColumnHeight, setHeroColumnHeight] = useState(0);
  const isLargeScreen = useLargeScreenLayout(!fitToContainer);
  const useHeroHeightMatch = isLargeScreen && !fitToContainer;

  const hasData =
    totalCo2Kg > 0 ||
    totalSocialScore > 0 ||
    teamBreakdown.some((t) => t.co2SavedKg > 0 || t.socialScoreTotal > 0);

  useEffect(() => {
    if (!useHeroHeightMatch) {
      setHeroColumnHeight(0);
      return;
    }

    const node = heroColumnRef.current;
    if (!node) return;

    const measure = () => setHeroColumnHeight(node.offsetHeight);

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(node);

    return () => observer.disconnect();
  }, [useHeroHeightMatch]);

  const maxCo2Kg = useMemo(
    () => teamBreakdown.reduce((max, team) => Math.max(max, team.co2SavedKg), 0),
    [teamBreakdown],
  );
  const maxSocialScore = useMemo(
    () => teamBreakdown.reduce((max, team) => Math.max(max, team.socialScoreTotal), 0),
    [teamBreakdown],
  );

  return (
    <section
      aria-labelledby="impact-overview-heading"
      className={cn(
        "relative overflow-visible rounded-[2rem] border-2 border-primary/25 bg-card",
        fitToContainer
          ? "flex h-full min-h-0 flex-col overflow-hidden p-3 sm:p-4 lg:p-5"
          : "w-full p-6 sm:p-10",
        className,
      )}
    >
      <div
        className={cn(
          "relative grid gap-8",
          fitToContainer
            ? "min-h-0 flex-1 grid-rows-1 gap-5 lg:grid-cols-[1.1fr_0.9fr] lg:items-stretch lg:gap-8"
            : // Full-width block: island takes leftover space; Teams stays a fixed readable rail.
              "lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start lg:gap-10 xl:grid-cols-[minmax(0,1fr)_28rem] xl:gap-12",
        )}
      >
        <div
          ref={heroColumnRef}
          className={cn("min-h-0", fitToContainer && "flex h-full min-h-0 flex-col")}
        >
          <ImpactHeroSection
            fitToContainer={fitToContainer}
            hasData={hasData}
            periodLabel={periodLabel}
            totalCo2Kg={totalCo2Kg}
            totalSocialScore={totalSocialScore}
          />
        </div>
        <TeamBreakdownPanel
          dynamicTeamFit={useHeroHeightMatch}
          fitToContainer={fitToContainer}
          matchedHeight={useHeroHeightMatch && heroColumnHeight > 0 ? heroColumnHeight : undefined}
          maxCo2Kg={maxCo2Kg}
          maxSocialScore={maxSocialScore}
          teamLinkBase={teamLinkBase}
          teams={teamBreakdown}
          showRanks={showTeamRanks}
        />
      </div>
    </section>
  );
}

function TeamBreakdownPanel({
  dynamicTeamFit = false,
  fitToContainer = false,
  matchedHeight,
  maxCo2Kg,
  maxSocialScore,
  teamLinkBase,
  teams,
  showRanks,
}: {
  dynamicTeamFit?: boolean;
  fitToContainer?: boolean;
  /** Hero column height on desktop — used as a max for how many rows to show (not a forced fill). */
  matchedHeight?: number;
  maxCo2Kg: number;
  maxSocialScore: number;
  teamLinkBase?: string;
  teams: TeamBreakdownRow[];
  showRanks: boolean;
}) {
  const dashboardHeightCap = dynamicTeamFit && matchedHeight != null && matchedHeight > 0;
  // Keep gapPx in sync with the Tailwind gap classes on the <ol> below.
  const gapPx = fitToContainer
    ? 12 /* gap-3 */
    : teamLinkBase
      ? TEAM_BAR_ROW_GAP_PX /* gap-3.5 */
      : KIOSK_TEAM_BAR_ROW_GAP_PX /* gap-5 */;
  const itemHeightPx = fitToContainer ? KIOSK_TEAM_BAR_ROW_HEIGHT_PX : TEAM_BAR_ROW_HEIGHT_PX;

  // TV/kiosk: measure the list box inside a stretched panel.
  const { containerRef, fitCount: measuredFitCount } = useFitListItemCount({
    enabled: fitToContainer,
    fallbackCount: DEFAULT_FIT_LIST_ITEM_COUNT,
    gapPx,
    itemCount: teams.length,
    itemHeightPx,
    minCount: 1,
  });

  // Dashboard desktop: cap row count against hero height without stretching the mint panel.
  const cappedFitCount = dashboardHeightCap
    ? computeFitListItemCount({
        containerHeightPx: Math.max(0, (matchedHeight ?? 0) - DASHBOARD_TEAMS_PANEL_CHROME_PX),
        fallbackCount: DEFAULT_FIT_LIST_ITEM_COUNT,
        gapPx,
        itemCount: teams.length,
        itemHeightPx,
        minCount: 1,
      })
    : teams.length;

  const fitEnabled = fitToContainer || dashboardHeightCap;
  const fitCount = fitToContainer ? measuredFitCount : cappedFitCount;

  // Unconstrained (mobile / stack): show every team; page may scroll.
  // Constrained (TV / desktop height cap): only rows that fit — no expand UI, no list scroll.
  const visibleTeams = fitEnabled ? teams.slice(0, fitCount) : teams;

  return (
    <div
      className={cn(
        `flex min-h-0 flex-col ${impactInsetPanelClassName}`,
        fitToContainer
          ? "h-full gap-2.5 overflow-hidden p-3.5 sm:p-4"
          : "gap-5 overflow-hidden p-6 sm:p-7",
        dashboardHeightCap && "min-h-0",
      )}
      style={dashboardHeightCap ? { maxHeight: matchedHeight } : undefined}
    >
      <div className="flex shrink-0 items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={cn(
              "flex shrink-0 items-center justify-center rounded-full bg-card text-primary",
              fitToContainer ? "h-9 w-9" : "h-11 w-11",
            )}
          >
            <Icon name="groups" filled />
          </span>
          <div className="min-w-0">
            <h3
              className={cn(
                "font-extrabold tracking-[-0.02em] text-foreground",
                fitToContainer ? "text-lg" : "text-xl sm:text-[1.35rem]",
              )}
            >
              Teams
            </h3>
          </div>
        </div>

        {teams.length > 0 ? (
          <div className="flex shrink-0 flex-col items-end gap-1 text-xs font-medium text-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" aria-hidden />
              Eco · kg CO<sub>2</sub>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-tertiary" aria-hidden />
              Sociaal · punten
            </span>
          </div>
        ) : null}
      </div>

      {teams.length === 0 ? (
        <p className="rounded-[1.25rem] border border-dashed border-primary/30 bg-card/70 p-5 text-sm text-foreground">
          Nog geen registraties gekoppeld aan een team. Zodra teams registraties toevoegen,
          verschijnt hier het overzicht per team.
        </p>
      ) : (
        <div
          ref={fitToContainer ? containerRef : undefined}
          className={cn(
            "min-h-0",
            (fitToContainer || dashboardHeightCap) && "overflow-hidden",
            fitToContainer && "flex min-h-0 flex-1 flex-col",
          )}
          data-testid="teams-fit-list"
        >
          <ol
            className={cn(
              "flex min-h-0 flex-col",
              fitToContainer ? "gap-3" : teamLinkBase ? "gap-3.5" : "gap-5",
            )}
          >
            {visibleTeams.map((team, index) => (
              <TeamBar
                key={team.id}
                href={teamLinkBase ? `${teamLinkBase}/${team.id}` : undefined}
                maxCo2Kg={maxCo2Kg}
                maxSocialScore={maxSocialScore}
                rank={showRanks ? index + 1 : undefined}
                team={team}
              />
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function TeamBar({
  href,
  maxCo2Kg,
  maxSocialScore,
  team,
  rank,
}: {
  href?: string;
  maxCo2Kg: number;
  maxSocialScore: number;
  team: TeamBreakdownRow;
  rank?: number;
}) {
  const ecoWidthPercent = maxCo2Kg > 0 ? Math.min(100, (team.co2SavedKg / maxCo2Kg) * 100) : 0;
  const socialWidthPercent =
    maxSocialScore > 0 ? Math.min(100, (team.socialScoreTotal / maxSocialScore) * 100) : 0;

  const content = (
    <>
      <div className="flex min-w-0 items-baseline gap-2 text-sm font-semibold text-foreground">
        {rank ? (
          <span className="flex-none text-xs font-extrabold text-primary">
            #{integerFormatter.format(rank)}
          </span>
        ) : null}
        <span className="truncate">{team.name}</span>
        {href ? (
          <Icon
            aria-hidden
            name="chevron_right"
            className="ml-auto shrink-0 text-sm text-muted-foreground"
          />
        ) : null}
      </div>
      <div
        aria-label={`${team.name}: ${formatKg(team.co2SavedKg)} kilogram CO2, ${formatScore(team.socialScoreTotal)} sociale punten`}
        className="space-y-1.5"
        role="img"
      >
        <MetricBar
          label={`${formatKg(team.co2SavedKg)} kg CO₂`}
          title={`${formatKg(team.co2SavedKg)} kg CO₂`}
          tone="eco"
          widthPercent={ecoWidthPercent}
        />
        <MetricBar
          label={`${formatScore(team.socialScoreTotal)} punten`}
          title={`${formatScore(team.socialScoreTotal)} punten`}
          tone="social"
          widthPercent={socialWidthPercent}
        />
      </div>
    </>
  );

  if (href) {
    return (
      <li className="w-full">
        <Link
          className="group/team-link -mx-3 block space-y-1.5 rounded-xl px-3 py-1.5 transition hover:bg-card/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:-mx-3.5 sm:px-3.5"
          href={href}
        >
          {content}
        </Link>
      </li>
    );
  }

  return <li className="space-y-1.5">{content}</li>;
}

function MetricBar({
  label,
  title,
  tone,
  widthPercent,
}: {
  label: string;
  title: string;
  tone: "eco" | "social";
  widthPercent: number;
}) {
  const isEco = tone === "eco";
  const fillClassName = isEco ? "bg-primary" : "bg-tertiary";
  const trackClassName = isEco ? "bg-card/80" : "bg-tertiary-container";

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
      <div
        className={cn("h-3.5 w-full overflow-hidden rounded-full sm:h-4", trackClassName)}
        title={title}
      >
        <div
          className={cn("h-full rounded-full transition-[width]", fillClassName)}
          style={{ width: `${Math.max(widthPercent, widthPercent > 0 ? 4 : 0)}%` }}
        />
      </div>
      <span className="whitespace-nowrap text-xs font-bold tabular-nums text-foreground sm:text-sm">
        {label}
      </span>
    </div>
  );
}
