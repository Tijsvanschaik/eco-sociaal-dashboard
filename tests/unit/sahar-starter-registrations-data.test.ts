import { describe, expect, it } from "vitest";

import { calculateCo2, calculateSocialScore } from "@/lib/impact";
import {
  SAHAR_INTERVENTION_RENAMES,
  SAHAR_STARTER_REGISTRATIONS,
} from "../../scripts/sahar-starter-registrations-data";

/** ADR 0007 factors for the four starter activities (post-rename names). */
const FACTORS: Record<string, { co2: number; social: number }> = {
  "Gesprek met energiecoach": { co2: 3.05, social: 1.22 },
  "Repaircafé: spullen hersteld": { co2: 6.5, social: 1.04 },
  "Fietsen in plaats van de auto": { co2: 0.17, social: 0.48 },
  "Taal & Tuin": { co2: 0.35, social: 1.82 },
};

describe("sahar starter registrations (locked)", () => {
  it("contains exactly four templates", () => {
    expect(SAHAR_STARTER_REGISTRATIONS).toHaveLength(4);
  });

  it("uses PDF titles and locked Taal & Tuin values", () => {
    const names = SAHAR_STARTER_REGISTRATIONS.map((t) => t.interventionName);
    expect(names).toEqual([
      "Gesprek met energiecoach",
      "Repaircafé: spullen hersteld",
      "Fietsen in plaats van de auto",
      "Taal & Tuin",
    ]);

    const taal = SAHAR_STARTER_REGISTRATIONS.find((t) => t.interventionName === "Taal & Tuin");
    expect(taal).toMatchObject({
      quantity: 6,
      socialQuantity: 8,
      happenedOn: "2026-05-12",
      teamName: "LEVgroep Helmond",
    });
  });

  it("matches mock-up score approximations", () => {
    const expected = [
      { name: "Gesprek met energiecoach", co2: 9.15, social: 12.2 },
      { name: "Repaircafé: spullen hersteld", co2: 32.5, social: 1.04 },
      { name: "Fietsen in plaats van de auto", co2: 29.24, social: 0.48 },
      { name: "Taal & Tuin", co2: 2.1, social: 14.56 },
    ];

    for (const row of expected) {
      const template = SAHAR_STARTER_REGISTRATIONS.find((t) => t.interventionName === row.name);
      if (!template) throw new Error(`Missing template: ${row.name}`);
      const factors = FACTORS[row.name];
      if (!factors) throw new Error(`Missing factors: ${row.name}`);
      expect(calculateCo2(template.quantity, factors.co2)).toBe(row.co2);
      expect(calculateSocialScore(template.socialQuantity, factors.social)).toBe(row.social);
    }
  });

  it("has three renames and no photo_credit fields", () => {
    expect(SAHAR_INTERVENTION_RENAMES).toHaveLength(3);
    for (const template of SAHAR_STARTER_REGISTRATIONS) {
      expect(template).not.toHaveProperty("photoCredit");
      expect(template).not.toHaveProperty("photo_credit");
    }
  });

  it("keeps Waalre out of the starter set", () => {
    expect(SAHAR_STARTER_REGISTRATIONS.every((t) => t.teamName !== "LEV Waalre")).toBe(true);
  });
});
