import { RegistrationForm } from "@/components/registration-form";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
const refresh = vi.fn();
const createRegistration = vi.fn();
const deleteRegistration = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push,
    refresh,
  }),
}));

vi.mock("@/app/(app)/[orgSlug]/activiteit/nieuw/actions", () => ({
  createRegistration: (...args: unknown[]) => createRegistration(...args),
}));

vi.mock("@/app/(app)/[orgSlug]/activiteiten/actions", () => ({
  updateRegistration: vi.fn(),
  deleteRegistration: (...args: unknown[]) => deleteRegistration(...args),
}));

const teams = [{ id: "11111111-1111-1111-1111-111111111111", name: "Team Helmond" }];
const interventions = [
  {
    id: "22222222-2222-2222-2222-222222222222",
    name: "Fietsen",
    ecoUnit: "km",
    socialUnit: "personen",
    factorKg: 0.15,
    socialScoreFactor: 0.5,
    categoryName: "Mobiliteit",
    categoryColor: "#22aa66",
    categoryId: "33333333-3333-3333-3333-333333333333",
  },
  {
    id: "44444444-4444-4444-4444-444444444444",
    name: "Energiecoach",
    ecoUnit: "uur",
    socialUnit: "personen",
    factorKg: 0.2,
    socialScoreFactor: 1,
    categoryName: "Energie",
    categoryColor: "#ffaa00",
    categoryId: "55555555-5555-5555-5555-555555555555",
  },
];

function getSubmitButton() {
  const submit = screen.getAllByRole("button", { name: /activiteit opslaan/i })[0];
  if (!submit) throw new Error("Submit button not found");
  return submit;
}

function getContinueButton() {
  const button = screen.getAllByRole("button", { name: /^verder$/i })[0];
  if (!button) throw new Error("Continue button not found");
  return button;
}

function getEcoQuantityInput() {
  return screen.getByRole("textbox", {
    name: /hoeveel (uur heb je besteed|kilometer heb je gedaan|stuks|kilo)\?/i,
  });
}

function getSocialQuantityInput() {
  return screen.getByRole("textbox", { name: "Hoeveel mensen heb je bereikt?" });
}

function selectActivityAndContinue(name = /fietsen/i) {
  fireEvent.click(screen.getByRole("button", { name }));
  fireEvent.click(getContinueButton());
}

function checkPrivacyBoxes() {
  fireEvent.click(screen.getByLabelText(/toestemming om foto/i));
  fireEvent.click(screen.getByLabelText(/geen herkenbare namen of gezichten/i));
}

describe("RegistrationForm", () => {
  beforeEach(() => {
    push.mockReset();
    refresh.mockReset();
    createRegistration.mockReset();
    createRegistration.mockResolvedValue({
      status: "ok",
      message: "Registratie opgeslagen.",
      registrationId: "88888888-8888-8888-8888-888888888888",
    });
  });

  it("starts create mode on step 1 without details fields", () => {
    render(
      <RegistrationForm
        interventions={interventions}
        orgId="99999999-9999-9999-9999-999999999999"
        orgSlug="lev-groep"
        teams={teams}
        userId="66666666-6666-6666-6666-666666666666"
      />,
    );

    expect(screen.getByText("Activiteit")).toBeInTheDocument();
    expect(screen.getByText("Gegevens")).toBeInTheDocument();
    expect(screen.queryByText(/stap 1 van 2/i)).not.toBeInTheDocument();
    expect(getContinueButton()).toBeDisabled();
    expect(
      screen.queryByRole("textbox", { name: "Hoeveel uur heb je besteed?" }),
    ).not.toBeInTheDocument();
  });

  it("keeps submit disabled until quantities and privacy checks are valid", async () => {
    render(
      <RegistrationForm
        interventions={interventions}
        orgId="99999999-9999-9999-9999-999999999999"
        orgSlug="lev-groep"
        teams={teams}
        userId="66666666-6666-6666-6666-666666666666"
      />,
    );

    selectActivityAndContinue();

    expect(
      screen.getByLabelText(
        "Ik geef toestemming om foto’s van deze activiteit te tonen op het dashboard, TV-scherm en intranet.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(
        "Ik deel geen herkenbare namen of gezichten van deelnemers zonder toestemming.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Tijdelijke tekst/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/definitieve tekst volgt later/i)).not.toBeInTheDocument();

    const submit = getSubmitButton();
    expect(submit).toBeDisabled();

    fireEvent.change(getEcoQuantityInput(), { target: { value: "3" } });
    fireEvent.change(getSocialQuantityInput(), { target: { value: "5" } });

    await waitFor(() => expect(submit).toBeDisabled());

    checkPrivacyBoxes();

    await waitFor(() => expect(submit).toBeEnabled());
  });

  it("shows an error when quantity is left empty on blur", async () => {
    render(
      <RegistrationForm
        interventions={interventions}
        orgId="99999999-9999-9999-9999-999999999999"
        orgSlug="lev-groep"
        teams={teams}
        userId="66666666-6666-6666-6666-666666666666"
      />,
    );

    selectActivityAndContinue();

    fireEvent.focus(getEcoQuantityInput());
    fireEvent.change(getEcoQuantityInput(), { target: { value: "3" } });
    fireEvent.change(getEcoQuantityInput(), { target: { value: "" } });
    fireEvent.blur(getEcoQuantityInput());

    expect(await screen.findByText(/getal groter dan 0/i)).toBeInTheDocument();
  });

  it("submits and redirects to the dashboard feed on success", async () => {
    render(
      <RegistrationForm
        interventions={interventions}
        orgId="99999999-9999-9999-9999-999999999999"
        orgSlug="lev-groep"
        teams={teams}
        userId="66666666-6666-6666-6666-666666666666"
      />,
    );

    selectActivityAndContinue();
    fireEvent.change(getEcoQuantityInput(), { target: { value: "2.5" } });
    fireEvent.change(getSocialQuantityInput(), { target: { value: "4" } });
    checkPrivacyBoxes();
    const submit = getSubmitButton();

    await waitFor(() => expect(submit).toBeEnabled());
    fireEvent.click(submit);

    await waitFor(() => {
      expect(createRegistration).toHaveBeenCalledTimes(1);
      expect(push).toHaveBeenCalledWith(
        "/lev-groep/dashboard?nieuw=88888888-8888-8888-8888-888888888888",
      );
      expect(refresh).toHaveBeenCalledTimes(1);
    });

    const formData = createRegistration.mock.calls[0]?.[1] as FormData;
    expect(formData.get("privacyPhotoOk")).toBe("true");
    expect(formData.get("privacyShareOk")).toBe("true");
  });

  it("filters interventions by theme tab", () => {
    render(
      <RegistrationForm
        interventions={interventions}
        orgId="99999999-9999-9999-9999-999999999999"
        orgSlug="lev-groep"
        teams={teams}
        userId="66666666-6666-6666-6666-666666666666"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /filter op energie/i }));

    expect(screen.getByRole("button", { name: /energiecoach/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^fietsen$/i })).not.toBeInTheDocument();
  });

  it("groups activities by theme on step 1", () => {
    render(
      <RegistrationForm
        interventions={interventions}
        orgId="99999999-9999-9999-9999-999999999999"
        orgSlug="lev-groep"
        teams={teams}
        userId="66666666-6666-6666-6666-666666666666"
      />,
    );

    expect(screen.getByLabelText("Filter op thema")).toBeInTheDocument();
    expect(screen.getAllByText("Energie").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Mobiliteit").length).toBeGreaterThan(0);
  });

  it("filters interventions by search query", () => {
    render(
      <RegistrationForm
        interventions={interventions}
        orgId="99999999-9999-9999-9999-999999999999"
        orgSlug="lev-groep"
        teams={teams}
        userId="66666666-6666-6666-6666-666666666666"
      />,
    );

    fireEvent.change(screen.getByLabelText(/zoek activiteit/i), {
      target: { value: "fiets" },
    });

    expect(screen.getByRole("button", { name: /fietsen/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /energiecoach/i })).not.toBeInTheDocument();
  });

  it("shows impact preview after valid quantities are entered", async () => {
    render(
      <RegistrationForm
        interventions={interventions}
        orgId="99999999-9999-9999-9999-999999999999"
        orgSlug="lev-groep"
        teams={teams}
        userId="66666666-6666-6666-6666-666666666666"
      />,
    );

    selectActivityAndContinue();
    fireEvent.change(getEcoQuantityInput(), { target: { value: "10" } });
    fireEvent.change(getSocialQuantityInput(), { target: { value: "4" } });

    await waitFor(() => {
      expect(screen.getAllByText(/dit zie je terug/i).length).toBeGreaterThan(0);
    });
    expect(screen.getAllByText("Sociale score").length).toBeGreaterThan(0);
    expect(screen.getAllByText("punten").length).toBeGreaterThan(0);
  });

  it("lands edit mode on step 2", () => {
    const firstIntervention = interventions[0];
    const firstTeam = teams[0];
    if (!firstIntervention || !firstTeam) {
      throw new Error("Missing test fixtures");
    }

    render(
      <RegistrationForm
        interventions={interventions}
        initialValues={{
          happenedOn: "2026-04-21",
          interventionId: firstIntervention.id,
          note: "",
          quantity: 2,
          socialQuantity: 3,
          teamId: firstTeam.id,
        }}
        mode="edit"
        orgId="99999999-9999-9999-9999-999999999999"
        orgSlug="lev-groep"
        registrationId="77777777-7777-7777-7777-777777777777"
        teams={teams}
        userId="66666666-6666-6666-6666-666666666666"
      />,
    );

    expect(screen.getByText(/bewerken/i)).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", {
        name: /hoeveel (uur heb je besteed|kilometer heb je gedaan|stuks|kilo)\?/i,
      }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText(/toestemming om foto/i)).not.toBeInTheDocument();
    const changeActivity = screen.getByRole("button", { name: /wijzig activiteit/i });
    expect(changeActivity).toBeInTheDocument();
    expect(changeActivity.querySelector('[data-brand-icon="edit"]')).not.toBeNull();
    expect(changeActivity).not.toHaveTextContent(/swap_horiz/i);
    expect(screen.getByRole("button", { name: /^verwijderen$/i })).toBeInTheDocument();
  });

  it("confirms before deleting from edit mode and redirects with notice", async () => {
    const firstIntervention = interventions[0];
    const firstTeam = teams[0];
    if (!firstIntervention || !firstTeam) {
      throw new Error("Missing test fixtures");
    }

    deleteRegistration.mockResolvedValue({ status: "ok", message: "Registratie verwijderd." });

    render(
      <RegistrationForm
        interventions={interventions}
        initialValues={{
          happenedOn: "2026-04-21",
          interventionId: firstIntervention.id,
          note: "",
          quantity: 2,
          socialQuantity: 3,
          teamId: firstTeam.id,
        }}
        mode="edit"
        orgId="99999999-9999-9999-9999-999999999999"
        orgSlug="lev-groep"
        registrationId="77777777-7777-7777-7777-777777777777"
        teams={teams}
        userId="66666666-6666-6666-6666-666666666666"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^verwijderen$/i }));
    expect(screen.getByRole("dialog", { name: /registratie verwijderen/i })).toBeInTheDocument();
    expect(
      screen.getByText(/weet je zeker dat je de registratie "fietsen" wilt verwijderen/i),
    ).toBeInTheDocument();

    const dialog = screen.getByRole("dialog", { name: /registratie verwijderen/i });
    fireEvent.click(within(dialog).getByRole("button", { name: /^verwijderen$/i }));

    await waitFor(() => {
      expect(deleteRegistration).toHaveBeenCalledWith(
        "lev-groep",
        "77777777-7777-7777-7777-777777777777",
      );
    });
    await waitFor(() => {
      expect(push).toHaveBeenCalledWith("/lev-groep/activiteiten?verwijderd=1");
    });
  });

  it("does not show delete on create mode", () => {
    render(
      <RegistrationForm
        interventions={interventions}
        orgId="99999999-9999-9999-9999-999999999999"
        orgSlug="lev-groep"
        teams={teams}
        userId="66666666-6666-6666-6666-666666666666"
      />,
    );

    expect(screen.queryByRole("button", { name: /^verwijderen$/i })).not.toBeInTheDocument();
  });

  it("shows theme filter chips with visible names", () => {
    render(
      <RegistrationForm
        interventions={interventions}
        orgId="99999999-9999-9999-9999-999999999999"
        orgSlug="lev-groep"
        teams={teams}
        userId="66666666-6666-6666-6666-666666666666"
      />,
    );

    const energieFilter = screen.getByRole("button", { name: /filter op energie/i });
    expect(within(energieFilter).getByText(/energie \(1\)/i)).toBeInTheDocument();
  });
});
