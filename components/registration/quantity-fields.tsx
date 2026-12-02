"use client";

import { useEffect, useState } from "react";

import { DashboardPanel } from "@/components/dashboard/dashboard-panel";
import { formatRegistrationUnit } from "@/components/dashboard/registration-card";
import { Icon } from "@/components/ui/icon";
import { InfoHint } from "@/components/ui/info-hint";
import { Input } from "@/components/ui/input";
import {
  type MetricsHelpContent,
  QUANTITIES_PANEL_HELP,
  getEcoQuantityHelp,
  getEcoQuantityLabel,
  getSocialQuantityHelp,
  getSocialQuantityLabel,
} from "@/lib/copy/eco-social-metrics-help";
import type { InterventionOption } from "@/lib/tenant-dashboard-data";
import { cn } from "@/lib/utils";

export const inputSurfaceClassName =
  "rounded-[1rem] border-2 border-primary/20 bg-card focus-visible:ring-2 focus-visible:ring-primary/25";

type QuantityFieldsProps = {
  onEcoBlur: () => void;
  onEcoChange: (value: number) => void;
  onSocialBlur: () => void;
  onSocialChange: (value: number) => void;
  quantity: number;
  selectedIntervention?: InterventionOption;
  socialQuantity: number;
};

export function QuantityFields({
  onEcoBlur,
  onEcoChange,
  onSocialBlur,
  onSocialChange,
  quantity,
  selectedIntervention,
  socialQuantity,
}: QuantityFieldsProps) {
  const ecoLabel = getEcoQuantityLabel(selectedIntervention?.ecoUnit);
  const socialLabel = getSocialQuantityLabel();
  const ecoUnit = selectedIntervention?.ecoUnit?.trim().toLowerCase() || "uur";

  return (
    <DashboardPanel
      action={
        <InfoHint
          content={QUANTITIES_PANEL_HELP}
          label="Uitleg bij tijd en mensen"
          side="left"
        />
      }
      contentClassName="grid gap-3 sm:gap-4 lg:grid-cols-2"
      icon="schedule"
      iconTone="primary"
      title="Tijd en mensen"
    >
      <QuantityInset
        ariaLabel={ecoLabel}
        helpContent={getEcoQuantityHelp(selectedIntervention?.ecoUnit)}
        factorHint={
          selectedIntervention
            ? `Per ${ecoUnit} ongeveer ${formatFactor(selectedIntervention.factorKg)} kg CO₂`
            : undefined
        }
        icon="eco"
        label={ecoLabel}
        onBlur={onEcoBlur}
        onChange={onEcoChange}
        tone="primary"
        unitLabel={selectedIntervention?.ecoUnit}
        value={quantity}
      />
      <QuantityInset
        ariaLabel={socialLabel}
        helpContent={getSocialQuantityHelp(selectedIntervention?.ecoUnit)}
        factorHint={
          selectedIntervention
            ? `Per persoon ongeveer ${formatFactor(selectedIntervention.socialScoreFactor)} punten`
            : undefined
        }
        icon="favorite"
        label={socialLabel}
        onBlur={onSocialBlur}
        onChange={onSocialChange}
        tone="tertiary"
        unitLabel={selectedIntervention?.socialUnit}
        value={socialQuantity}
      />
    </DashboardPanel>
  );
}

function QuantityInset({
  ariaLabel,
  factorHint,
  helpContent,
  icon,
  label,
  onBlur,
  onChange,
  tone,
  unitLabel,
  value,
}: {
  ariaLabel: string;
  factorHint?: string;
  helpContent: MetricsHelpContent;
  icon: string;
  label: string;
  onBlur: () => void;
  onChange: (value: number) => void;
  tone: "primary" | "tertiary";
  unitLabel?: string;
  value: number;
}) {
  const [draft, setDraft] = useState(() => formatQuantityDisplay(value));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setDraft(formatQuantityDisplay(value));
    }
  }, [isFocused, value]);

  const isSocial = tone === "tertiary";

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-[1.5rem] border-2 p-5",
        isSocial
          ? "border-tertiary/25 bg-tertiary-container"
          : "border-primary/25 bg-primary-container",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-card",
            isSocial ? "text-tertiary" : "text-primary",
          )}
        >
          <Icon name={icon} filled tone={isSocial ? "paars" : "groen"} className="text-xl" />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-bold tracking-tight text-foreground">{label}</p>
            <InfoHint content={helpContent} label={`Uitleg ${label.toLowerCase()}`} side="top" />
          </div>
          {factorHint ? (
            <p className="text-xs font-medium text-foreground/70">{factorHint}</p>
          ) : null}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Input
          aria-label={ariaLabel}
          className={cn("h-14 min-w-0 flex-1 text-2xl font-extrabold", inputSurfaceClassName)}
          inputMode="decimal"
          name={ariaLabel}
          onBlur={() => {
            setIsFocused(false);
            onBlur();
          }}
          onChange={(event) => {
            const raw = event.target.value;
            if (raw !== "" && !/^[\d.,]*$/.test(raw)) return;

            setDraft(raw);

            const parsed = parseQuantityInput(raw);
            if (parsed === null) {
              if (raw === "") onChange(0);
              return;
            }

            onChange(parsed);
          }}
          onFocus={() => {
            setIsFocused(true);
            setDraft(formatQuantityDisplay(value));
          }}
          type="text"
          value={isFocused ? draft : formatQuantityDisplay(value)}
        />
        {unitLabel ? (
          <span className="min-w-[3.5rem] text-center text-sm font-semibold text-foreground">
            {formatRegistrationUnit(unitLabel)}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function formatFactor(value: number): string {
  return new Intl.NumberFormat("nl-NL", {
    maximumFractionDigits: 3,
    minimumFractionDigits: 0,
  }).format(value);
}

function formatQuantityDisplay(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "";
  return String(value);
}

function parseQuantityInput(raw: string): number | null {
  const normalized = raw.trim().replace(",", ".");
  if (normalized === "" || normalized === ".") return null;
  if (!/^\d*(\.\d*)?$/.test(normalized)) return null;

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}
