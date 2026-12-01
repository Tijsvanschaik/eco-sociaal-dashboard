"use client";

import { useMemo } from "react";

import { ImpactMetaphorCarousel } from "@/components/impact-metaphors/impact-metaphor-carousel";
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
  /** Shown in the Ecoscore description, e.g. "2026". */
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
  const ecoDescription = periodLabel
    ? `Zoveel CO₂ hebben we samen bespaard in ${periodLabel}.`
    : "Zoveel CO₂ hebben we samen bespaard.";

  return (
    <div className={cn("flex min-h-0 flex-col gap-3 sm:gap-5 lg:h-full lg:gap-6", className)}>
      <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-primary sm:gap-2 sm:px-4 sm:py-1.5 sm:text-xs">
        <Icon name="insights" className="text-sm sm:text-base" filled /> Totale eco-sociale impact
      </span>

      <div className="min-h-0">
        {hasData && units.length > 0 ? (
          <ImpactMetaphorCarousel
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
              Jullie impact in cijfers
            </h2>
            <p className="max-w-md text-base leading-relaxed text-muted-foreground">
              Zodra de eerste registraties binnenrollen, wisselen we hier tussen bomen geplant en
              mensen bereikt.
            </p>
          </div>
        )}
      </div>

      <dl className="mt-1 grid grid-cols-1 gap-3 sm:mt-2 sm:grid-cols-2 sm:gap-4">
        <ImpactFactTile
          description={ecoDescription}
          icon="eco"
          label="Ecoscore"
          tone="primary"
          unit="kg CO₂"
          value={formatKg(totalCo2Kg)}
        />
        <ImpactFactTile
          description="Hoe meer mensen we bereiken en hoe meer tijd we met hen doorbrengen, hoe hoger de score."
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
  description,
  icon,
  label,
  tone,
  unit,
  value,
}: {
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
        "group relative flex min-w-0 flex-col gap-3 overflow-hidden rounded-[1.5rem] p-4 transition-transform hover:-translate-y-0.5 sm:gap-3.5 sm:p-5",
        isSocial
          ? "bg-tertiary-container text-on-tertiary-container"
          : "bg-primary-container text-on-primary-container",
      )}
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card shadow-sm sm:h-11 sm:w-11">
          <Icon
            name={icon}
            filled
            tone={isSocial ? "paars" : "groen"}
            className={cn("text-xl sm:text-2xl", isSocial ? "text-tertiary" : "text-primary")}
          />
        </span>
        <div className="min-w-0 flex-1 space-y-1.5">
          <dt
            className={cn(
              "text-sm font-extrabold tracking-tight sm:text-base",
              isSocial ? "text-tertiary" : "text-primary",
            )}
          >
            {label}
          </dt>
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
            <dd
              className={cn(
                "text-2xl font-extrabold leading-none tracking-tight sm:text-3xl",
                isSocial ? "text-tertiary" : "text-primary-dim",
              )}
            >
              {value}
            </dd>
            {unit ? (
              <span
                className={cn(
                  "text-sm font-bold sm:text-base",
                  isSocial ? "text-tertiary" : "text-primary-dim",
                )}
              >
                {unit}
              </span>
            ) : null}
          </div>
          <p
            className={cn(
              "text-xs leading-relaxed sm:text-sm",
              isSocial ? "text-tertiary/85" : "text-on-primary-container/85",
            )}
          >
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}
