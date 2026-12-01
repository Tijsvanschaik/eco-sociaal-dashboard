import Link from "next/link";

import { RegistrationPhoto } from "@/components/dashboard/registration-photo";
import { RegistrationPlaceholder } from "@/components/dashboard/registration-placeholder";
import { Icon } from "@/components/ui/icon";
import { REGISTRATION_CARD_PHOTO_SIZES } from "@/lib/media/registration-photo";
import { cn } from "@/lib/utils";

export type RegistrationCardData = {
  categoryColor: string | null;
  categoryName: string | null;
  co2KgCached: number;
  happenedOn: string;
  id: string;
  interventionLabel: string;
  note: string | null;
  photoUrl?: string | null;
  /** Optional photographer credit shown on the media plane (Package C may wire data). */
  photoCredit?: string | null;
  ecoUnit: string | null;
  quantity: number;
  socialQuantity: number;
  socialScoreCached: number;
  socialUnit: string | null;
  teamLabel: string;
};

export function formatRegistrationCo2Kg(value: number): string {
  return new Intl.NumberFormat("nl-NL", {
    maximumFractionDigits: value >= 100 ? 0 : 1,
    minimumFractionDigits: value >= 100 ? 0 : 1,
  }).format(value);
}

export function formatRegistrationSocialScore(value: number): string {
  return new Intl.NumberFormat("nl-NL", {
    maximumFractionDigits: value >= 100 ? 0 : 1,
    minimumFractionDigits: value >= 100 ? 0 : 1,
  }).format(value);
}

export function formatRegistrationQuantity(value: number): string {
  return new Intl.NumberFormat("nl-NL", {
    maximumFractionDigits: value >= 10 ? 0 : 1,
  }).format(value);
}

export function formatRegistrationDate(isoDate: string): string {
  const date = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatRegistrationUnit(unit: string | null): string {
  if (!unit) return "";
  return unit.toLowerCase();
}

export function RegistrationCard({
  compact = false,
  editHref = null,
  registration,
}: {
  compact?: boolean;
  editHref?: string | null;
  registration: RegistrationCardData;
}) {
  const {
    categoryColor,
    categoryName,
    co2KgCached,
    happenedOn,
    id,
    interventionLabel,
    note,
    photoUrl,
    photoCredit,
    ecoUnit,
    quantity,
    socialQuantity,
    socialScoreCached,
    socialUnit,
    teamLabel,
  } = registration;

  const quantitySummary = [
    `${formatRegistrationQuantity(quantity)}${ecoUnit ? ` ${formatRegistrationUnit(ecoUnit)}` : ""}`,
    socialQuantity > 0
      ? `${formatRegistrationQuantity(socialQuantity)}${
          socialUnit ? ` ${formatRegistrationUnit(socialUnit)}` : ""
        }`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <article
      id={`registratie-${id}`}
      className={cn(
        "group relative flex h-full min-h-0 flex-col overflow-hidden rounded-[1.5rem] border-2 border-primary/25 bg-card transition-[box-shadow,transform,background-color] duration-500 hover:-translate-y-0.5",
        "data-[celebrate=true]:scale-[1.015] data-[celebrate=true]:bg-primary-container/40 data-[celebrate=true]:shadow-[0_0_0_3px_rgba(91,119,17,0.35),0_14px_28px_rgba(91,119,17,0.16)] data-[celebrate=true]:ring-2 data-[celebrate=true]:ring-primary/50",
      )}
    >
      <div
        className={cn(
          "relative w-full shrink-0 overflow-hidden",
          compact ? "aspect-[16/10]" : "aspect-[16/10]",
        )}
      >
        {photoUrl ? (
          <RegistrationPhoto
            alt={interventionLabel}
            src={photoUrl}
            sizes={REGISTRATION_CARD_PHOTO_SIZES}
            className="h-full w-full"
          />
        ) : (
          <RegistrationPlaceholder color={categoryColor} id={id} />
        )}
        {photoCredit ? (
          <p className="absolute bottom-3 right-3 z-10 max-w-[75%] truncate rounded-full bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
            Foto: {photoCredit}
          </p>
        ) : null}
      </div>

      <div className={cn("flex min-h-0 flex-1 flex-col", compact ? "gap-2.5 p-4" : "gap-3 p-5")}>
        {categoryName ? (
          <span className="inline-flex w-fit max-w-full items-center truncate rounded-full bg-primary-container px-3 py-1 text-xs font-bold text-on-primary-container">
            {categoryName}
          </span>
        ) : null}

        <div className="space-y-1">
          <h3
            className={cn(
              "line-clamp-2 font-extrabold tracking-tight text-foreground",
              compact ? "text-base" : "text-lg",
            )}
          >
            {interventionLabel}
          </h3>
          <p className="text-xs text-muted-foreground sm:text-sm">{quantitySummary}</p>
        </div>

        {note ? (
          <p
            className={cn(
              "text-foreground leading-relaxed",
              compact ? "line-clamp-3 text-xs" : "line-clamp-4 text-sm",
            )}
          >
            {note}
          </p>
        ) : null}

        <div className={cn("flex flex-wrap items-center gap-2", compact ? "pt-0.5" : "pt-1")}>
          <ImpactPill
            icon="eco"
            label={`${formatRegistrationCo2Kg(co2KgCached)} kg CO₂`}
            tone="eco"
          />
          <ImpactPill
            icon="favorite"
            label={`${formatRegistrationSocialScore(socialScoreCached)} punten`}
            tone="social"
          />
        </div>

        <dl
          className={cn(
            "mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 text-sm",
            editHref && (compact ? "pr-10" : "pr-11"),
          )}
        >
          <MetaRow icon="groups" label={teamLabel} />
          <MetaRow icon="event" label={formatRegistrationDate(happenedOn)} />
        </dl>
      </div>

      {editHref ? (
        <Link
          aria-label="Registratie bewerken"
          className={cn(
            "absolute z-10 inline-flex items-center justify-center rounded-full border border-border/60 bg-card text-muted-foreground shadow-[0_8px_20px_rgba(54,50,45,0.12)] backdrop-blur-sm transition hover:border-primary/40 hover:bg-card hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30",
            compact ? "bottom-3 right-3 h-8 w-8" : "bottom-4 right-4 h-9 w-9",
          )}
          href={editHref}
        >
          <Icon name="edit" className={compact ? "text-base" : "text-lg"} />
        </Link>
      ) : null}
    </article>
  );
}

function ImpactPill({
  icon,
  label,
  tone,
}: {
  icon: string;
  label: string;
  tone: "eco" | "social";
}) {
  const isEco = tone === "eco";
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold sm:text-sm",
        isEco
          ? "border-primary/25 bg-primary-container text-primary"
          : "border-tertiary/25 bg-tertiary-container text-tertiary",
      )}
    >
      <Icon
        name={icon}
        filled
        tone={isEco ? "groen" : "paars"}
        className="shrink-0 text-sm sm:text-base"
      />
      {label}
    </span>
  );
}

function MetaRow({ icon, label }: { icon: string; label: string }) {
  return (
    <div className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
      <Icon name={icon} className="text-base text-primary" filled />
      <span className="truncate font-medium text-foreground">{label}</span>
    </div>
  );
}
