"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useState, useTransition } from "react";

import { updateOrgProfile, updateOrgSettings } from "@/app/(app)/[orgSlug]/beheer/actions";
import { EditableTextCell } from "@/components/settings/editable-cells";
import { EditableProfileTextareaCell } from "@/components/settings/editable-profile-field";
import { FormError } from "@/components/settings/form-fields";
import {
  cellTextClassName,
  sectionDescriptionClassName,
  sectionShellClassName,
  sectionTitleClassName,
  tableRowBorderClassName,
} from "@/components/settings/settings-styles";
import { getErrorMessage } from "@/components/settings/settings-ui";
import { cn } from "@/lib/utils";

export type GeneralTabContext = {
  description: string | null;
  eodBaselineDate: string | null;
  eodBaselineKg: number | null;
  impactDisclaimer: string | null;
  logoUrl: string | null;
  missionShort: string | null;
  name: string;
  publicShareEnabled: boolean;
  publicShareSlug: string | null;
  slug: string;
};

type ProfileField = "name" | "description" | "missionShort" | "impactDisclaimer";
type SettingsField = "publicShareSlug";

const PROFILE_FIELD_LIMITS = {
  missionShort: 280,
  description: 4000,
  impactDisclaimer: 2000,
} as const;

type GeneralTabProps = {
  context: GeneralTabContext;
};

export function GeneralTab({ context }: GeneralTabProps) {
  const router = useRouter();
  const [editingProfileField, setEditingProfileField] = useState<ProfileField | null>(null);
  const [editingSettingsField, setEditingSettingsField] = useState<SettingsField | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [settingsError, setSettingsError] = useState<string | null>(null);
  const [isProfilePending, startProfileTransition] = useTransition();
  const [isSettingsPending, startSettingsTransition] = useTransition();

  function saveProfileField(field: ProfileField, rawValue: string) {
    if (isProfilePending) return;

    const currentValues = {
      name: context.name,
      description: context.description ?? "",
      missionShort: context.missionShort ?? "",
      impactDisclaimer: context.impactDisclaimer ?? "",
    };

    const nextValues = {
      ...currentValues,
      [field]: rawValue,
    };

    if (nextValues[field] === currentValues[field]) {
      setEditingProfileField(null);
      return;
    }

    const formData = new FormData();
    formData.set("name", nextValues.name);
    formData.set("description", nextValues.description);
    formData.set("missionShort", nextValues.missionShort);
    formData.set("impactDisclaimer", nextValues.impactDisclaimer);

    startProfileTransition(async () => {
      try {
        await updateOrgProfile(context.slug, formData);
        setEditingProfileField(null);
        setProfileError(null);
        router.refresh();
      } catch (error) {
        setProfileError(getErrorMessage(error));
      }
    });
  }

  function saveSettingsField(field: SettingsField, rawValue: string) {
    if (isSettingsPending) return;

    const currentSlug = context.publicShareSlug ?? "";
    if (field === "publicShareSlug" && rawValue === currentSlug) {
      setEditingSettingsField(null);
      return;
    }

    submitSettings(
      {
        publicShareSlug: field === "publicShareSlug" ? rawValue : currentSlug,
      },
      context.publicShareEnabled,
    );
  }

  function saveShareEnabled(enabled: boolean) {
    if (isSettingsPending) return;

    submitSettings({ publicShareSlug: context.publicShareSlug ?? "" }, enabled);
  }

  function submitSettings(values: { publicShareSlug: string }, publicShareEnabled: boolean) {
    const formData = new FormData();
    if (publicShareEnabled) formData.set("publicShareEnabled", "on");
    formData.set("publicShareSlug", values.publicShareSlug);
    // Preserve existing baseline values (fields removed from UI; still in schema/API).
    formData.set(
      "eodBaselineKg",
      context.eodBaselineKg == null ? "" : String(context.eodBaselineKg),
    );
    formData.set("eodBaselineDate", context.eodBaselineDate ?? "");

    startSettingsTransition(async () => {
      try {
        await updateOrgSettings(context.slug, formData);
        setEditingSettingsField(null);
        setSettingsError(null);
        router.refresh();
      } catch (error) {
        setSettingsError(getErrorMessage(error));
      }
    });
  }

  return (
    <div className="space-y-6">
      <section className={sectionShellClassName}>
        <header className="space-y-1 pb-6">
          <h3 className={sectionTitleClassName}>Organisatieprofiel</h3>
          <p className={sectionDescriptionClassName}>
            Naam, missie en disclaimer. Klik op een waarde om te bewerken. Missie (uitgebreid) en
            disclaimer ondersteunen eenvoudige Markdown. Branding in de app gebruikt altijd het
            LEVgroep-logo.
          </p>
        </header>

        <div className={cn("divide-y", tableRowBorderClassName)}>
          <SettingsRow
            helper="Zichtbaar in de sidebar en op het dashboard."
            label="Organisatienaam"
          >
            <EditableTextCell
              editing={editingProfileField === "name"}
              isPending={isProfilePending}
              label="Organisatienaam"
              onCancel={() => setEditingProfileField(null)}
              onSave={(value) => saveProfileField("name", value)}
              onStartEdit={() => {
                setProfileError(null);
                setEditingProfileField("name");
              }}
              value={context.name}
            >
              <span className={cellTextClassName}>{context.name}</span>
            </EditableTextCell>
          </SettingsRow>

          <SettingsRow
            helper="Alleen gebruikt als fallback wanneer missie (uitgebreid) leeg is. Max. 280 tekens."
            label="Missie kort (fallback)"
          >
            <EditableProfileTextareaCell
              editing={editingProfileField === "missionShort"}
              emptyLabel="Geen missie kort"
              isPending={isProfilePending}
              label="Missie kort"
              maxLength={PROFILE_FIELD_LIMITS.missionShort}
              onCancel={() => setEditingProfileField(null)}
              onSave={(value) => saveProfileField("missionShort", value)}
              onStartEdit={() => {
                setProfileError(null);
                setEditingProfileField("missionShort");
              }}
              rows={3}
              value={context.missionShort ?? ""}
            />
          </SettingsRow>

          <SettingsRow
            helper="Primaire tekst op het welkomstblok. Markdown mag."
            label="Missie (uitgebreid)"
          >
            <EditableProfileTextareaCell
              editing={editingProfileField === "description"}
              emptyLabel="Geen missie (uitgebreid)"
              isPending={isProfilePending}
              label="Missie (uitgebreid)"
              markdown
              maxLength={PROFILE_FIELD_LIMITS.description}
              onCancel={() => setEditingProfileField(null)}
              onSave={(value) => saveProfileField("description", value)}
              onStartEdit={() => {
                setProfileError(null);
                setEditingProfileField("description");
              }}
              rows={5}
              value={context.description ?? ""}
            />
          </SettingsRow>

          <SettingsRow
            helper="Toelichting bij de cijfers in het welkomstblok. Markdown mag."
            label="Impact-disclaimer"
          >
            <EditableProfileTextareaCell
              editing={editingProfileField === "impactDisclaimer"}
              emptyLabel="Geen disclaimer ingesteld"
              isPending={isProfilePending}
              label="Impact-disclaimer"
              markdown
              maxLength={PROFILE_FIELD_LIMITS.impactDisclaimer}
              onCancel={() => setEditingProfileField(null)}
              onSave={(value) => saveProfileField("impactDisclaimer", value)}
              onStartEdit={() => {
                setProfileError(null);
                setEditingProfileField("impactDisclaimer");
              }}
              rows={5}
              value={context.impactDisclaimer ?? ""}
            />
          </SettingsRow>
        </div>

        {profileError ? (
          <div className="pt-4">
            <FormError message={profileError} />
          </div>
        ) : null}
      </section>

      <section className={sectionShellClassName}>
        <header className="space-y-1 pb-6">
          <h3 className={sectionTitleClassName}>Publiek dashboard</h3>
          <p className={sectionDescriptionClassName}>Deel jullie impact extern via /p/[slug].</p>
        </header>

        <div className={cn("divide-y", tableRowBorderClassName)}>
          <SettingsRow
            helper="Bereikbaar op /p/[slug]. Alleen kleine letters, cijfers en koppeltekens."
            label="Publieke slug"
          >
            <EditableTextCell
              allowEmpty
              editing={editingSettingsField === "publicShareSlug"}
              isPending={isSettingsPending}
              label="Publieke slug"
              onCancel={() => setEditingSettingsField(null)}
              onSave={(value) => saveSettingsField("publicShareSlug", value)}
              onStartEdit={() => {
                setSettingsError(null);
                setEditingSettingsField("publicShareSlug");
              }}
              value={context.publicShareSlug ?? ""}
            >
              <span className={cellTextClassName}>
                {context.publicShareSlug?.trim() ? context.publicShareSlug : "Niet ingesteld"}
              </span>
            </EditableTextCell>
          </SettingsRow>

          <SettingsRow
            helper="Externe bezoekers zien alleen geaggregeerde data."
            label="Share-link actief"
          >
            <label className="inline-flex min-h-9 cursor-pointer items-center gap-3">
              <input
                checked={context.publicShareEnabled}
                className="h-5 w-5 rounded accent-primary"
                disabled={isSettingsPending}
                type="checkbox"
                onChange={(event) => saveShareEnabled(event.currentTarget.checked)}
              />
              <span className={cellTextClassName}>
                {context.publicShareEnabled ? "Ingeschakeld" : "Uitgeschakeld"}
              </span>
            </label>
            {context.publicShareEnabled && context.publicShareSlug ? (
              <p className="mt-2 font-mono text-xs text-primary">/p/{context.publicShareSlug}</p>
            ) : null}
          </SettingsRow>
        </div>

        {settingsError ? (
          <div className="pt-4">
            <FormError message={settingsError} />
          </div>
        ) : null}
      </section>
    </div>
  );
}

function SettingsRow({
  children,
  helper,
  label,
}: {
  children: ReactNode;
  helper?: string;
  label: string;
}) {
  return (
    <div className="grid gap-3 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(8rem,11rem)_minmax(0,1fr)] sm:items-start">
      <div className="space-y-1">
        <p className="text-sm font-medium text-foreground">{label}</p>
        {helper ? <p className="text-xs leading-relaxed text-muted-foreground">{helper}</p> : null}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
