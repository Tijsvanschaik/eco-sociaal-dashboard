"use client";

import { useMemo } from "react";

import { LazyImpactMetaphorCarousel } from "@/components/impact-metaphors/lazy-impact-metaphor-carousel";
import { Icon } from "@/components/ui/icon";
import { buildMetaphorUnits } from "@/lib/impact-metaphors";
import type { IslandTuning } from "@/lib/impact-metaphors/island-tuning";
import { cn } from "@/lib/utils";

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

export type ImpactHeroSectionProps = {
  carouselPaused?: boolean;
  carouselSeedPrefix?: string;
  className?: string;
  fitToContainer?: boolean;
  hasData?: boolean;
  islandTuning?: IslandTuning;
  /** Shown in the Eco score description, e.g. "2026". */
  periodLabel?: string;
  totalCo2Kg: number;
  totalSocialScore: number;
};

export function ImpactHeroSection({
  carouselPaused = false,
  carouselSeedPrefix = "impact",
  className,
  fitToContainer = false,
  hasData: hasDataProp,
  islandTuning,
  periodLabel,
  totalCo2Kg,
  totalSocialScore,
}: ImpactHeroSectionProps) {
  const units = useMemo(
    () => buildMetaphorUnits({ totalCo2Kg, totalSocialScore }),
    [totalCo2Kg, totalSocialScore],
  );

  const hasData = hasDataProp ?? (totalCo2Kg > 0 || totalSocialScore > 0 || units.length > 0);
  const ecoDescription = fitToContainer
    ? periodLabel
      ? `CO₂ bespaard in ${periodLabel}.`
      : "CO₂ die we samen bespaarden."
    : periodLabel
      ? `Zoveel CO₂ hebben we samen bespaard in ${periodLabel}.`
      : "Zoveel CO₂ hebben we samen bespaard.";
  const socialDescription = fitToContainer
    ? "Meer mensen en meer tijd samen."
    : "Hoe meer mensen we bereiken en hoe meer tijd we met hen doorbrengen, hoe hoger de score.";

  return (
    <div
      className={cn(
        "flex min-h-0 flex-col",
        fitToContainer ? "h-full gap-2.5 lg:gap-3" : "gap-3 sm:gap-5 lg:h-full lg:gap-6",
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-primary",
          !fitToContainer && "sm:gap-2 sm:px-4 sm:py-1.5 sm:text-xs",
        )}
      >
        <Icon name="insights" className="text-sm sm:text-base" filled /> Totaal dit jaar
      </span>

      <div className={cn("min-h-0", fitToContainer && "flex min-h-0 flex-1 flex-col")}>
        {hasData && units.length > 0 ? (
          <LazyImpactMetaphorCarousel
            fitToContainer={fitToContainer}
            paused={carouselPaused}
            seedPrefix={carouselSeedPrefix}
            tuning={islandTuning}
            units={units}
          />
        ) : (
          <div className="min-h-[8.5rem] space-y-2 sm:min-h-[9rem]">
            <h2
              id="impact-overview-heading"
              className="text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl"
            >
              Jullie cijfers
            </h2>
            <p className="max-w-md text-base leading-relaxed text-muted-foreground">
              Zodra de eerste activiteiten binnenkomen, wisselen we hier tussen bomen en mensen.
            </p>
          </div>
        )}
      </div>

      <dl
        className={cn(
          "grid shrink-0 grid-cols-1 sm:grid-cols-2",
          fitToContainer ? "mt-0 gap-2" : "mt-1 gap-3 sm:mt-2 sm:gap-4",
        )}
      >
        <ImpactFactTile
          compact={fitToContainer}
          description={ecoDescription}
          icon="eco"
          label="Eco score"
          tone="primary"
          unit="kg CO₂"
          value={formatKg(totalCo2Kg)}
        />
        <ImpactFactTile
          compact={fitToContainer}
          description={socialDescription}
          icon="favorite"
          label="Sociale score"
          tone="tertiary"
          unit="punten"
          value={formatScore(totalSocialScore)}
        />
      </dl>
    </div>
  );
}

function ImpactFactTile({
  compact = false,
  description,
  icon,
  label,
  tone,
  unit,
  value,
}: {
  compact?: boolean;
  description: string;
  icon: string;
  label: string;
  tone: "primary" | "tertiary";
  unit?: string;
  value: string;
}) {
  const isSocial = tone === "tertiary";

  return (
    <div
      className={cn(
        // Avoid overflow-hidden here: on TV fit it clipped sociale-score copy.
        "group relative flex min-w-0 flex-col rounded-[1.5rem]",
        isSocial ? "bg-tertiary-container" : "bg-primary-container",
        compact
          ? "gap-1.5 rounded-[1.25rem] p-2.5 sm:p-3"
          : "gap-3 p-4 sm:gap-3.5 sm:rounded-3xl sm:p-5",
      )}
    >
      <div className={cn("flex items-start", compact ? "gap-2.5" : "gap-3")}>
        <span
          className={cn(
            "inline-flex shrink-0 items-center justify-center rounded-full bg-card",
            compact ? "h-9 w-9" : "h-10 w-10 sm:h-11 sm:w-11",
          )}
        >
          <Icon
            name={icon}
            filled
            tone={isSocial ? "paars" : "groen"}
            className={cn(
              compact ? "text-lg" : "text-xl sm:text-2xl",
              isSocial ? "text-tertiary" : "text-primary",
            )}
          />
        </span>
        <div className={cn("min-w-0 flex-1", compact ? "space-y-1" : "space-y-1.5")}>
          <dt
            className={cn(
              "font-extrabold tracking-[-0.02em]",
              compact ? "text-sm" : "text-sm sm:text-base",
              isSocial ? "text-tertiary" : "text-primary",
            )}
          >
            {label}
          </dt>
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <dd
              className={cn(
                "font-extrabold leading-none tracking-[-0.02em]",
                compact ? "text-2xl" : "text-3xl sm:text-4xl",
                isSocial ? "text-tertiary" : "text-primary-dim",
              )}
            >
              {value}
            </dd>
            {unit ? (
              <span
                className={cn(
                  "font-bold",
                  compact ? "text-xs" : "text-sm sm:text-base",
                  isSocial ? "text-tertiary" : "text-primary-dim",
                )}
              >
                {unit}
              </span>
            ) : null}
          </div>
          <p
            className={cn(
              "text-foreground",
              compact ? "text-xs leading-snug" : "text-sm leading-relaxed sm:text-[0.95rem]",
            )}
          >
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}
