"use client";

import { DashboardPanel } from "@/components/dashboard/dashboard-panel";
import { registrationInsetPanelClassName } from "@/components/registration/registration-section";
import { Icon } from "@/components/ui/icon";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/**
 * Temporary privacy copy until the instructie-PDF arrives.
 * Documented in the Package B PR — replace these strings when final text is ready.
 */
export const PRIVACY_PHOTO_PLACEHOLDER =
  "Ik geef toestemming om eventuele foto’s van deze activiteit te tonen op het interne dashboard, TV-scherm en intranet (tijdelijke tekst — definitieve tekst volgt uit de instructie-PDF).";

export const PRIVACY_SHARE_PLACEHOLDER =
  "Ik bevestig dat ik geen herkenbare persoonsgegevens van deelnemers deel zonder toestemming (tijdelijke tekst — definitieve tekst volgt uit de instructie-PDF).";

type PrivacyConsentFieldsProps = {
  privacyPhotoOk: boolean;
  privacyShareOk: boolean;
  onPrivacyPhotoChange: (checked: boolean) => void;
  onPrivacyShareChange: (checked: boolean) => void;
  photoError?: string;
  shareError?: string;
};

export function PrivacyConsentFields({
  onPrivacyPhotoChange,
  onPrivacyShareChange,
  photoError,
  privacyPhotoOk,
  privacyShareOk,
  shareError,
}: PrivacyConsentFieldsProps) {
  return (
    <DashboardPanel
      contentClassName="space-y-3"
      description="Bevestig beide verklaringen voordat je opslaat."
      icon="privacy_tip"
      iconTone="neutral"
      title="Privacy"
    >
      <div className={cn("space-y-3 p-4 sm:p-5", registrationInsetPanelClassName)}>
        <PrivacyCheckbox
          checked={privacyPhotoOk}
          error={photoError}
          id="privacyPhotoOk"
          label={PRIVACY_PHOTO_PLACEHOLDER}
          name="privacyPhotoOk"
          onCheckedChange={onPrivacyPhotoChange}
        />
        <PrivacyCheckbox
          checked={privacyShareOk}
          error={shareError}
          id="privacyShareOk"
          label={PRIVACY_SHARE_PLACEHOLDER}
          name="privacyShareOk"
          onCheckedChange={onPrivacyShareChange}
        />
      </div>
    </DashboardPanel>
  );
}

function PrivacyCheckbox({
  checked,
  error,
  id,
  label,
  name,
  onCheckedChange,
}: {
  checked: boolean;
  error?: string;
  id: string;
  label: string;
  name: string;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-start gap-3">
        <input
          checked={checked}
          className="mt-1 h-4 w-4 shrink-0 rounded border-border accent-primary"
          id={id}
          name={name}
          onChange={(event) => onCheckedChange(event.target.checked)}
          type="checkbox"
        />
        <Label
          htmlFor={id}
          className="cursor-pointer text-sm font-medium leading-snug text-foreground"
        >
          {label}
        </Label>
      </div>
      {error ? (
        <p role="alert" className="flex items-center gap-1.5 pl-7 text-sm text-destructive">
          <Icon name="error" className="text-base" filled />
          {error}
        </p>
      ) : null}
    </div>
  );
}
