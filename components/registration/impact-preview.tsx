import { DashboardPanel } from "@/components/dashboard/dashboard-panel";
import { Icon } from "@/components/ui/icon";
import { calculateCo2, calculateSocialScore, treesEquivalent } from "@/lib/impact";
import type { InterventionOption } from "@/lib/tenant-dashboard-data";
import { cn } from "@/lib/utils";

type ImpactPreviewProps = {
  className?: string;
  intervention?: InterventionOption;
  quantity: number;
  socialQuantity: number;
  variant?: "inline" | "sidebar";
};

export function ImpactPreview({
  className,
  intervention,
  quantity,
  socialQuantity,
  variant = "inline",
}: ImpactPreviewProps) {
  const ecoQty = Number(quantity);
  const socialQty = Number(socialQuantity);
  const showPreview =
    intervention &&
    Number.isFinite(ecoQty) &&
    ecoQty > 0 &&
    Number.isFinite(socialQty) &&
    socialQty > 0;

  const co2Kg = showPreview ? calculateCo2(ecoQty, intervention.factorKg) : 0;
  const socialScore = showPreview
    ? calculateSocialScore(socialQty, intervention.socialScoreFactor)
    : 0;
  const trees = showPreview ? treesEquivalent(co2Kg) : 0;

  return (
    <DashboardPanel
      className={cn(variant === "sidebar" && "lg:sticky lg:top-6", className)}
      contentClassName="space-y-3"
      icon="insights"
      iconTone="primary"
      title="Dit zie je terug"
    >
      {showPreview ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <FactTile
              icon="eco"
              label="Eco score"
              tone="primary"
              unit="kg CO₂"
              value={formatMetric(co2Kg)}
            />
            <FactTile
              icon="favorite"
              label="Sociale score"
              tone="tertiary"
              unit="punten"
              value={formatMetric(socialScore)}
            />
          </div>
          {trees > 0 ? (
            <div className="flex items-center gap-3 rounded-[1.25rem] border-2 border-primary/25 bg-primary-container px-4 py-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-card text-primary">
                <Icon name="eco" filled className="text-xl" />
              </span>
              <div>
                <p className="text-sm font-bold text-foreground">Net zo veel als</p>
                <p className="text-xs text-foreground/70">
                  ongeveer {trees} {trees === 1 ? "boom" : "bomen"} per jaar
                </p>
              </div>
            </div>
          ) : null}
        </>
      ) : (
        <p className="text-sm leading-relaxed text-foreground/75">
          Vul in hoeveel uren je aan deze activiteit hebt besteed en hoeveel mensen hebben
          deelgenomen.
        </p>
      )}
    </DashboardPanel>
  );
}

function FactTile({
  icon,
  label,
  tone,
  unit,
  value,
}: {
  icon: string;
  label: string;
  tone: "primary" | "tertiary";
  unit: string;
  value: string;
}) {
  const isSocial = tone === "tertiary";

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-[1.25rem] border-2 p-4",
        isSocial
          ? "border-tertiary/25 bg-tertiary-container"
          : "border-primary/25 bg-primary-container",
      )}
    >
      <span
        className={cn(
          "inline-flex h-10 w-10 items-center justify-center rounded-full bg-card",
          isSocial ? "text-tertiary" : "text-primary",
        )}
      >
        <Icon name={icon} filled tone={isSocial ? "paars" : "groen"} className="text-xl" />
      </span>
      <div className="space-y-1">
        <div className="flex items-baseline gap-1.5">
          <p className="text-3xl font-extrabold leading-none tracking-tight text-foreground">
            {value}
          </p>
          <span className="text-sm font-semibold text-foreground/70">{unit}</span>
        </div>
        <p className="text-sm font-bold tracking-tight text-foreground">{label}</p>
      </div>
    </div>
  );
}

function formatMetric(value: number): string {
  return new Intl.NumberFormat("nl-NL", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(value);
}
