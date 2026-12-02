"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { ImpactHeroSection } from "@/components/dashboard/impact-hero-section";
import { useLargeScreenLayout } from "@/components/dashboard/use-fit-list-item-count";
import { Icon } from "@/components/ui/icon";
import type { TeamBreakdownRow } from "@/lib/dashboard";
import { cn } from "@/lib/utils";

/** Soft mint inset matching dashboard soft fills. */
const impactInsetPanelClassName = "rounded-[2rem] border-2 border-primary/25 bg-primary-container";

const TOP_TEAMS_COLLAPSED = 5;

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
  /** When true (TV/kiosk), always show the full team list. */
  forceShowAllTeams?: boolean;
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
  forceShowAllTeams = false,
  showTeamRanks = false,
  teamLinkBase,
  teamBreakdown,
  periodLabel,
  registrationCount: _registrationCount,
  totalCo2Kg,
  totalSocialScore,
}: ImpactOverviewCardProps) {
  const [showAllTeams, setShowAllTeams] = useState(false);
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

  const visibleTeams = useMemo(() => {
    if (forceShowAllTeams || fitToContainer || showAllTeams) return teamBreakdown;
    return teamBreakdown.slice(0, TOP_TEAMS_COLLAPSED);
  }, [fitToContainer, forceShowAllTeams, showAllTeams, teamBreakdown]);

  const hasMoreTeams =
    !fitToContainer && !forceShowAllTeams && teamBreakdown.length > TOP_TEAMS_COLLAPSED;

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
          : "p-6 sm:p-10",
        className,
      )}
    >
      <div
        className={cn(
          "relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12",
          fitToContainer
            ? "min-h-0 flex-1 grid-rows-1 gap-5 lg:items-stretch lg:gap-8"
            : "lg:items-start",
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
          hasMore={hasMoreTeams}
          matchedHeight={useHeroHeightMatch && heroColumnHeight > 0 ? heroColumnHeight : undefined}
          maxCo2Kg={maxCo2Kg}
          maxSocialScore={maxSocialScore}
          onToggleShowAll={() => setShowAllTeams((value) => !value)}
          showAll={showAllTeams}
          teamLinkBase={teamLinkBase}
          teams={visibleTeams}
          showRanks={showTeamRanks}
          totalTeamCount={teamBreakdown.length}
        />
      </div>
    </section>
  );
}

function TeamBreakdownPanel({
  dynamicTeamFit = false,
  fitToContainer = false,
  hasMore,
  matchedHeight,
  maxCo2Kg,
  maxSocialScore,
  onToggleShowAll,
  showAll,
  teamLinkBase,
  teams,
  showRanks,
  totalTeamCount,
}: {
  dynamicTeamFit?: boolean;
  fitToContainer?: boolean;
  hasMore: boolean;
  /** Match the hero column height on desktop (fill, not just cap). */
  matchedHeight?: number;
  maxCo2Kg: number;
  maxSocialScore: number;
  onToggleShowAll: () => void;
  showAll: boolean;
  teamLinkBase?: string;
  teams: TeamBreakdownRow[];
  showRanks: boolean;
  totalTeamCount: number;
}) {
  const fillMatchedHeight = dynamicTeamFit && matchedHeight != null && matchedHeight > 0;

  return (
    <div
      className={cn(
        `flex min-h-0 flex-col ${impactInsetPanelClassName}`,
        fitToContainer ? "h-full gap-2.5 overflow-hidden p-3.5 sm:p-4" : "gap-5 p-6 sm:p-7",
        fillMatchedHeight && "lg:overflow-hidden",
        !fitToContainer && !dynamicTeamFit && "h-full",
      )}
      style={fillMatchedHeight ? { height: matchedHeight, minHeight: matchedHeight } : undefined}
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
          className={cn(
            "min-h-0",
            (fillMatchedHeight || fitToContainer) && "flex min-h-0 flex-1 flex-col",
          )}
        >
          <ol
            className={cn(
              "flex min-h-0 flex-col",
              fitToContainer ? "gap-3" : teamLinkBase ? "gap-3.5" : "gap-5",
              // TV: hide page-like scrollbars unless the team list truly overflows.
              fitToContainer &&
                "min-h-0 flex-1 overflow-y-auto overscroll-y-contain [scrollbar-width:thin]",
              !fitToContainer &&
                (fillMatchedHeight || showAll) &&
                "min-h-0 flex-1 overflow-y-auto overscroll-y-contain pr-1",
            )}
          >
            {teams.map((team, index) => (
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

      {hasMore ? (
        <button
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-card/80 px-3.5 py-1.5 text-sm font-semibold text-primary transition hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          onClick={onToggleShowAll}
          type="button"
        >
          <Icon name={showAll ? "expand_less" : "expand_more"} className="text-base" />
          {showAll ? "Toon minder" : `Toon alle ${integerFormatter.format(totalTeamCount)} teams`}
        </button>
      ) : null}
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
      <li>
        <Link
          className="group/team-link -mx-1 block space-y-1.5 rounded-lg px-1 py-0.5 transition hover:bg-card/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
