"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import { createRegistration } from "@/app/(app)/[orgSlug]/activiteit/nieuw/actions";
import { deleteRegistration, updateRegistration } from "@/app/(app)/[orgSlug]/activiteiten/actions";
import { ImpactPreview } from "@/components/registration/impact-preview";
import { InterventionPicker } from "@/components/registration/intervention-picker";
import { PhotoField } from "@/components/registration/photo-field";
import { PrivacyConsentFields } from "@/components/registration/privacy-consent-fields";
import { QuantityFields } from "@/components/registration/quantity-fields";
import { RegistrationDetailsFields } from "@/components/registration/registration-details-fields";
import type { FormUiState, PhotoState } from "@/components/registration/types";
import { ConfirmArchiveModal } from "@/components/settings/settings-ui";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { iconForCategory } from "@/lib/category-icons";
import {
  deleteRegistrationPhoto,
  uploadRegistrationPhoto,
  validatePhotoFile,
} from "@/lib/registrations/photo-upload";
import {
  type RegistrationCreateInput,
  type RegistrationInput,
  registrationCreateSchema,
  registrationSchema,
} from "@/lib/registrations/schema";
import { createClient } from "@/lib/supabase/client";
import type { InterventionOption, TeamOption } from "@/lib/tenant-dashboard-data";
import { cn } from "@/lib/utils";

function todayAsInputValue(): string {
  return new Date().toISOString().slice(0, 10);
}

type RegistrationStep = 1 | 2;

type RegistrationFormValues = RegistrationInput & {
  privacyPhotoOk?: boolean;
  privacyShareOk?: boolean;
};

type RegistrationFormProps = {
  interventions: InterventionOption[];
  orgId: string;
  orgSlug: string;
  teams: TeamOption[];
  userId: string;
  mode?: "create" | "edit";
  registrationId?: string;
  initialValues?: RegistrationInput;
  initialPhotoUrl?: string | null;
};

export function RegistrationForm({
  interventions,
  initialPhotoUrl = null,
  initialValues,
  mode = "create",
  orgId,
  orgSlug,
  registrationId,
  teams,
  userId,
}: RegistrationFormProps) {
  const router = useRouter();
  const formTopRef = useRef<HTMLDivElement | null>(null);
  const initialPhotoPathRef = useRef<string | null>(initialValues?.photoPath ?? null);
  const [state, setState] = useState<FormUiState>({ status: "idle" });
  const [isPending, startTransition] = useTransition();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const isEdit = mode === "edit";
  const [step, setStep] = useState<RegistrationStep>(isEdit ? 2 : 1);
  const [photo, setPhoto] = useState<PhotoState>(() => {
    if (mode === "edit" && initialValues?.photoPath && initialPhotoUrl) {
      return {
        status: "ready",
        path: initialValues.photoPath,
        previewUrl: initialPhotoUrl,
      };
    }
    return { status: "idle" };
  });
  const supabaseRef = useRef<ReturnType<typeof createClient> | null>(null);

  function getSupabase() {
    if (!supabaseRef.current) supabaseRef.current = createClient();
    return supabaseRef.current;
  }

  const defaultValues = useMemo<RegistrationFormValues>(
    () =>
      initialValues
        ? {
            ...initialValues,
            privacyPhotoOk: false,
            privacyShareOk: false,
          }
        : {
            happenedOn: todayAsInputValue(),
            // Create starts without a preselected activity so step 1 is meaningful.
            interventionId: "",
            note: "",
            photoPath: undefined,
            privacyPhotoOk: false,
            privacyShareOk: false,
            quantity: 0,
            socialQuantity: 0,
            teamId: teams[0]?.id ?? "",
          },
    [initialValues, teams],
  );

  const form = useForm<RegistrationFormValues>({
    resolver: zodResolver(isEdit ? registrationSchema : registrationCreateSchema),
    defaultValues,
    mode: "onChange",
  });

  const selectedInterventionId = form.watch("interventionId");
  const quantity = form.watch("quantity");
  const socialQuantity = form.watch("socialQuantity");
  const privacyPhotoOk = form.watch("privacyPhotoOk") ?? false;
  const privacyShareOk = form.watch("privacyShareOk") ?? false;
  const selectedIntervention = interventions.find(
    (intervention) => intervention.id === selectedInterventionId,
  );
  const selectedTeamId = form.watch("teamId");
  const hasValidIntervention =
    registrationSchema.shape.interventionId.safeParse(selectedInterventionId).success;
  const canSubmit = teams.length > 0 && interventions.length > 0 && photo.status !== "uploading";
  const submitDisabled = isPending || !form.formState.isValid || !canSubmit;
  const showDetailsStep = step === 2;

  useEffect(() => {
    const current =
      photo.status === "uploading" || photo.status === "ready" ? photo.previewUrl : null;
    return () => {
      if (current?.startsWith("blob:")) URL.revokeObjectURL(current);
    };
  }, [photo]);

  async function deleteUploadedPhoto(path: string) {
    if (path === initialPhotoPathRef.current) return;
    await deleteRegistrationPhoto({ path, supabase: getSupabase() });
  }

  async function handlePhotoChange(file: File | null) {
    if (!file) return;

    const validation = validatePhotoFile(file);
    if (!validation.ok) {
      setPhoto({ status: "error", message: validation.message });
      return;
    }

    if (photo.status === "ready") {
      await deleteUploadedPhoto(photo.path);
    }

    const previewUrl = URL.createObjectURL(file);
    setPhoto({ status: "uploading", previewUrl });

    const result = await uploadRegistrationPhoto({
      file,
      orgId,
      supabase: getSupabase(),
      userId,
    });

    if (result.status === "error") {
      URL.revokeObjectURL(previewUrl);
      setPhoto({ status: "error", message: result.message });
      return;
    }

    setPhoto({ status: "ready", path: result.path, previewUrl });
    form.setValue("photoPath", result.path, { shouldValidate: true, shouldDirty: true });
  }

  async function handleRemovePhoto() {
    if (photo.status === "ready") {
      await deleteUploadedPhoto(photo.path);
    }
    if ("previewUrl" in photo && photo.previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(photo.previewUrl);
    }
    setPhoto({ status: "idle" });
    form.setValue("photoPath", undefined, { shouldValidate: true, shouldDirty: true });
  }

  function goToStep2() {
    if (!hasValidIntervention) return;
    setStep(2);
    formTopRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }

  function goToStep1() {
    setStep(1);
    formTopRef.current?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  }

  function onSubmit(values: RegistrationFormValues) {
    startTransition(async () => {
      const formData = new FormData();
      formData.set("teamId", values.teamId);
      formData.set("interventionId", values.interventionId);
      formData.set("quantity", String(values.quantity));
      formData.set("socialQuantity", String(values.socialQuantity));
      formData.set("happenedOn", values.happenedOn);
      formData.set("note", values.note ?? "");
      if (values.photoPath) {
        formData.set("photoPath", values.photoPath);
      }

      if (isEdit && registrationId) {
        formData.set("registrationId", registrationId);
        const result = await updateRegistration(orgSlug, registrationId, formData);
        if (result.status === "ok") {
          initialPhotoPathRef.current = values.photoPath ?? null;
          router.push(`/${orgSlug}/activiteiten`);
          router.refresh();
          return;
        }
        setState({ status: "error", message: result.message });
        return;
      }

      const createValues = values as RegistrationCreateInput;
      formData.set("privacyPhotoOk", createValues.privacyPhotoOk ? "true" : "false");
      formData.set("privacyShareOk", createValues.privacyShareOk ? "true" : "false");

      const result = await createRegistration(orgSlug, formData);
      if (result.status === "ok") {
        // Celebrate on the dashboard feed once the new card is in view.
        router.push(`/${orgSlug}/dashboard?nieuw=${result.registrationId}`);
        router.refresh();
        return;
      }

      setState({ status: "error", message: result.message });
    });
  }

  const selectedActivityName = selectedIntervention?.name ?? "deze registratie";

  return (
    <div ref={formTopRef}>
      <Form {...form}>
        <form
          className={cn("space-y-6 sm:space-y-8", showDetailsStep && "pb-28 md:pb-0")}
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
        >
          <RegistrationStepHeader isEdit={isEdit} step={step} />

          <div
            className={cn(
              "grid gap-6 lg:gap-8",
              showDetailsStep && "xl:grid-cols-[minmax(0,1fr)_19rem] xl:items-start",
            )}
          >
            <div className="min-w-0 space-y-6">
              {step === 1 ? (
                <FormField
                  control={form.control}
                  name="interventionId"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <InterventionPicker
                          interventions={interventions}
                          onSelect={field.onChange}
                          selectedId={field.value}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ) : null}

              {showDetailsStep ? (
                <>
                  {selectedIntervention ? (
                    <SelectedActivitySummary
                      intervention={selectedIntervention}
                      onChangeActivity={goToStep1}
                    />
                  ) : null}

                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field: ecoField }) => (
                      <FormField
                        control={form.control}
                        name="socialQuantity"
                        render={({ field: socialField }) => (
                          <>
                            <QuantityFields
                              onEcoBlur={ecoField.onBlur}
                              onEcoChange={ecoField.onChange}
                              onSocialBlur={socialField.onBlur}
                              onSocialChange={socialField.onChange}
                              quantity={ecoField.value}
                              selectedIntervention={selectedIntervention}
                              socialQuantity={socialField.value}
                            />
                            <FormMessage>{form.formState.errors.quantity?.message}</FormMessage>
                            <FormMessage>
                              {form.formState.errors.socialQuantity?.message}
                            </FormMessage>
                          </>
                        )}
                      />
                    )}
                  />

                  <ImpactPreview
                    className="xl:hidden"
                    intervention={selectedIntervention}
                    quantity={quantity}
                    socialQuantity={socialQuantity}
                    variant="inline"
                  />

                  <FormField
                    control={form.control}
                    name="happenedOn"
                    render={({ field: dateField }) => (
                      <FormField
                        control={form.control}
                        name="note"
                        render={({ field: noteField }) => (
                          <>
                            <RegistrationDetailsFields
                              happenedOn={dateField.value}
                              note={noteField.value}
                              onDateBlur={dateField.onBlur}
                              onDateChange={dateField.onChange}
                              onNoteBlur={noteField.onBlur}
                              onNoteChange={noteField.onChange}
                              onTeamSelect={(teamId) =>
                                form.setValue("teamId", teamId, {
                                  shouldDirty: true,
                                  shouldValidate: true,
                                })
                              }
                              photoField={
                                <PhotoField
                                  onChange={handlePhotoChange}
                                  onRemove={handleRemovePhoto}
                                  state={photo}
                                />
                              }
                              selectedTeamId={selectedTeamId}
                              teams={teams}
                            />
                            <FormMessage>{form.formState.errors.happenedOn?.message}</FormMessage>
                            <FormMessage>{form.formState.errors.note?.message}</FormMessage>
                          </>
                        )}
                      />
                    )}
                  />

                  {!isEdit ? (
                    <PrivacyConsentFields
                      onPrivacyPhotoChange={(checked) =>
                        form.setValue("privacyPhotoOk", checked, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                      onPrivacyShareChange={(checked) =>
                        form.setValue("privacyShareOk", checked, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                      photoError={form.formState.errors.privacyPhotoOk?.message}
                      privacyPhotoOk={privacyPhotoOk}
                      privacyShareOk={privacyShareOk}
                      shareError={form.formState.errors.privacyShareOk?.message}
                    />
                  ) : null}
                </>
              ) : null}

              {teams.length <= 1 ? (
                <input type="hidden" {...form.register("teamId")} value={selectedTeamId} />
              ) : null}

              {state.status === "error" ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-[1.25rem] border-2 border-destructive/25 bg-destructive/10 p-4 text-sm text-destructive"
                >
                  <Icon name="error" className="text-base" filled />
                  <span>{state.message}</span>
                </div>
              ) : null}

              {isEdit && registrationId && showDetailsStep ? (
                <div className="rounded-[1.25rem] border-2 border-destructive/20 bg-card px-4 py-4 sm:px-5">
                  <p className="text-sm font-medium text-foreground/80">
                    Registratie permanent verwijderen? Dit kan niet ongedaan worden gemaakt.
                  </p>
                  <Button
                    type="button"
                    variant="destructive"
                    className="mt-3 min-h-11 w-full rounded-full sm:w-auto"
                    disabled={isPending}
                    onClick={() => setDeleteOpen(true)}
                  >
                    <Icon name="delete" className="text-base" />
                    Verwijderen
                  </Button>
                </div>
              ) : null}
            </div>

            {showDetailsStep ? (
              <ImpactPreview
                className="hidden xl:block"
                intervention={selectedIntervention}
                quantity={quantity}
                socialQuantity={socialQuantity}
                variant="sidebar"
              />
            ) : null}
          </div>

          {step === 1 ? (
            <>
              <div className="hidden justify-center gap-3 pt-2 md:flex">
                <Button
                  type="button"
                  variant="brand"
                  size="lg"
                  className="min-h-12 w-full max-w-sm gap-2 rounded-full text-base font-bold"
                  disabled={!hasValidIntervention}
                  onClick={goToStep2}
                >
                  Verder
                  <Icon name="arrow_forward" tone="wit" className="text-lg" />
                </Button>
              </div>
              <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden">
                <Button
                  type="button"
                  variant="brand"
                  size="lg"
                  className="pointer-events-auto min-h-12 w-full max-w-sm gap-2 rounded-full text-base font-bold"
                  disabled={!hasValidIntervention}
                  onClick={goToStep2}
                >
                  Verder
                  <Icon name="arrow_forward" tone="wit" className="text-lg" />
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="hidden justify-center gap-3 pt-2 md:flex">
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-12 rounded-full border-2 border-primary/25 bg-card px-6"
                  onClick={goToStep1}
                >
                  Terug
                </Button>
                {isEdit ? (
                  <Button
                    asChild
                    type="button"
                    variant="outline"
                    className="min-h-12 rounded-full border-2 border-primary/25 bg-card px-6"
                  >
                    <Link href={`/${orgSlug}/activiteiten`}>Annuleren</Link>
                  </Button>
                ) : null}
                <SubmitButton disabled={submitDisabled} isEdit={isEdit} isPending={isPending} />
              </div>

              <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden">
                <Button
                  type="button"
                  variant="outline"
                  className="pointer-events-auto min-h-12 rounded-full border-2 border-primary/25 bg-card px-5"
                  onClick={goToStep1}
                >
                  Terug
                </Button>
                {isEdit ? (
                  <Button
                    asChild
                    type="button"
                    variant="outline"
                    className="pointer-events-auto min-h-12 rounded-full border-2 border-primary/25 bg-card px-5"
                  >
                    <Link href={`/${orgSlug}/activiteiten`}>Annuleren</Link>
                  </Button>
                ) : null}
                <SubmitButton
                  className="pointer-events-auto max-w-sm flex-1"
                  disabled={submitDisabled}
                  isEdit={isEdit}
                  isPending={isPending}
                />
              </div>
            </>
          )}
        </form>
      </Form>

      {isEdit && registrationId ? (
        <ConfirmArchiveModal
          confirmLabel="Verwijderen"
          description={`Weet je zeker dat je de registratie "${selectedActivityName}" wilt verwijderen? Dit kan niet ongedaan worden gemaakt.`}
          onClose={() => setDeleteOpen(false)}
          onConfirm={async () => {
            const result = await deleteRegistration(orgSlug, registrationId);
            if (result.status === "error") {
              throw new Error(result.message);
            }
            setDeleteOpen(false);
            router.push(`/${orgSlug}/activiteiten?verwijderd=1`);
            router.refresh();
          }}
          open={deleteOpen}
          pendingLabel="Verwijderen..."
          title="Registratie verwijderen"
        />
      ) : null}
    </div>
  );
}

function RegistrationStepHeader({ isEdit, step }: { isEdit: boolean; step: RegistrationStep }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <nav
        aria-label="Registratiestappen"
        className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3"
      >
        <StepMarker active={step === 1} complete={step > 1} label="Activiteit" number={1} />
        <span aria-hidden className="h-px w-6 bg-primary/30 sm:w-10" />
        <StepMarker active={step === 2} complete={false} label="Gegevens" number={2} />
      </nav>
      {isEdit ? <p className="text-sm font-medium text-foreground/70">Bewerken</p> : null}
    </div>
  );
}

function StepMarker({
  active,
  complete,
  label,
  number,
}: {
  active: boolean;
  complete: boolean;
  label: string;
  number: number;
}) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold",
        active
          ? "bg-primary text-primary-foreground"
          : complete
            ? "bg-primary-container text-primary"
            : "bg-card text-foreground/55 ring-2 ring-primary/15",
      )}
    >
      <span
        className={cn(
          "inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold",
          active ? "bg-card/20 text-primary-foreground" : "bg-card text-primary",
        )}
      >
        {complete ? <Icon name="check" className="text-sm" filled /> : number}
      </span>
      <span>{label}</span>
    </div>
  );
}

function SelectedActivitySummary({
  intervention,
  onChangeActivity,
}: {
  intervention: InterventionOption;
  onChangeActivity: () => void;
}) {
  const icon = iconForCategory(intervention.categoryName);

  return (
    <div className="flex flex-col gap-3 rounded-[1.5rem] border-2 border-primary/25 bg-primary-container px-4 py-3.5 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Icon name={icon} filled tone="wit" className="text-xl" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-primary">
            Gekozen activiteit
          </p>
          <p className="truncate text-base font-extrabold tracking-[-0.02em] text-foreground">
            {intervention.name}
          </p>
          <p className="text-sm font-medium text-foreground/70">{intervention.categoryName}</p>
        </div>
      </div>
      <Button
        type="button"
        variant="outline"
        className="min-h-10 shrink-0 rounded-full border-2 border-primary/30 bg-card px-4"
        onClick={onChangeActivity}
      >
        <Icon name="edit" className="text-base" />
        Wijzig activiteit
      </Button>
    </div>
  );
}

function SubmitButton({
  className,
  disabled,
  isEdit,
  isPending,
}: {
  className?: string;
  disabled: boolean;
  isEdit: boolean;
  isPending: boolean;
}) {
  return (
    <Button
      type="submit"
      variant="brand"
      size="lg"
      className={cn(
        "min-h-12 w-full gap-2 rounded-full text-base font-bold md:max-w-sm",
        className,
      )}
      disabled={disabled}
    >
      <Icon name={isEdit ? "check" : "eco"} filled tone="wit" className="text-lg" />
      {isPending ? "Opslaan..." : isEdit ? "Wijzigingen opslaan" : "Activiteit opslaan"}
      {!isEdit ? <Icon name="arrow_forward" tone="wit" className="text-lg" /> : null}
    </Button>
  );
}
