import {
  registrationCreateFromFormData,
  registrationCreateSchema,
  registrationDeleteParamsSchema,
  registrationSchema,
  registrationUpdateFromFormData,
} from "@/lib/registrations/schema";
import { describe, expect, it } from "vitest";

const validInput = {
  teamId: "11111111-1111-1111-1111-111111111111",
  interventionId: "22222222-2222-2222-2222-222222222222",
  quantity: 12.5,
  socialQuantity: 8,
  happenedOn: "2026-04-21",
  note: "Met de fiets naar kantoor.",
};

const validCreateInput = {
  ...validInput,
  privacyPhotoOk: true,
  privacyShareOk: true,
};

describe("registrationSchema", () => {
  it("accepts a valid registration payload", () => {
    expect(() => registrationSchema.parse(validInput)).not.toThrow();
  });

  it("requires team, intervention and positive eco/social quantities", () => {
    const result = registrationSchema.safeParse({
      ...validInput,
      teamId: "",
      interventionId: "",
      quantity: -1,
      socialQuantity: 0,
    });

    expect(result.success).toBe(false);
    if (result.success) return;

    const messages = result.error.issues.map((issue) => issue.message);
    expect(messages).toEqual(
      expect.arrayContaining([
        "Kies een team.",
        "Kies een activiteit.",
        "Eco-hoeveelheid moet groter zijn dan 0.",
        "Sociale hoeveelheid moet groter zijn dan 0.",
      ]),
    );
  });

  it("rejects quantities above the configured maximum", () => {
    const result = registrationSchema.safeParse({
      ...validInput,
      quantity: 1_000_001,
    });

    expect(result.success).toBe(false);
  });
});

describe("registrationCreateSchema", () => {
  it("accepts a valid create payload with both privacy checks", () => {
    expect(() => registrationCreateSchema.parse(validCreateInput)).not.toThrow();
  });

  it("rejects create payloads without privacy checks", () => {
    const result = registrationCreateSchema.safeParse(validInput);
    expect(result.success).toBe(false);
  });

  it("rejects create payloads with only one privacy check", () => {
    const result = registrationCreateSchema.safeParse({
      ...validInput,
      privacyPhotoOk: true,
      privacyShareOk: false,
    });

    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.error.issues.map((issue) => issue.message)).toContain(
      "Bevestig beide privacyverklaringen.",
    );
  });
});

describe("registrationCreateFromFormData", () => {
  it("parses FormData privacy flags from checkbox values", () => {
    const formData = new FormData();
    formData.set("teamId", validInput.teamId);
    formData.set("interventionId", validInput.interventionId);
    formData.set("quantity", String(validInput.quantity));
    formData.set("socialQuantity", String(validInput.socialQuantity));
    formData.set("happenedOn", validInput.happenedOn);
    formData.set("note", validInput.note ?? "");
    formData.set("privacyPhotoOk", "on");
    formData.set("privacyShareOk", "true");

    const parsed = registrationCreateFromFormData(formData);
    expect(parsed.privacyPhotoOk).toBe(true);
    expect(parsed.privacyShareOk).toBe(true);
  });

  it("rejects FormData without privacy checkboxes", () => {
    const formData = new FormData();
    formData.set("teamId", validInput.teamId);
    formData.set("interventionId", validInput.interventionId);
    formData.set("quantity", String(validInput.quantity));
    formData.set("socialQuantity", String(validInput.socialQuantity));
    formData.set("happenedOn", validInput.happenedOn);

    expect(() => registrationCreateFromFormData(formData)).toThrow();
  });
});

describe("registrationUpdateFromFormData", () => {
  it("parses update form data including registrationId without privacy fields", () => {
    const formData = new FormData();
    formData.set("registrationId", "33333333-3333-3333-3333-333333333333");
    formData.set("teamId", validInput.teamId);
    formData.set("interventionId", validInput.interventionId);
    formData.set("quantity", String(validInput.quantity));
    formData.set("socialQuantity", String(validInput.socialQuantity));
    formData.set("happenedOn", validInput.happenedOn);
    formData.set("note", validInput.note ?? "");

    const parsed = registrationUpdateFromFormData(formData);
    expect(parsed.registrationId).toBe("33333333-3333-3333-3333-333333333333");
    expect(parsed.quantity).toBe(validInput.quantity);
  });
});

describe("registrationDeleteParamsSchema", () => {
  it("accepts a valid org slug and registration id", () => {
    const parsed = registrationDeleteParamsSchema.parse({
      orgSlug: "lev-groep",
      registrationId: "33333333-3333-3333-3333-333333333333",
    });
    expect(parsed).toEqual({
      orgSlug: "lev-groep",
      registrationId: "33333333-3333-3333-3333-333333333333",
    });
  });

  it("rejects missing org slug and non-uuid registration id", () => {
    const result = registrationDeleteParamsSchema.safeParse({
      orgSlug: "",
      registrationId: "niet-een-uuid",
    });

    expect(result.success).toBe(false);
    if (result.success) return;

    const messages = result.error.issues.map((issue) => issue.message);
    expect(messages).toEqual(
      expect.arrayContaining(["Organisatie ontbreekt.", "Ongeldige registratie."]),
    );
  });
});
