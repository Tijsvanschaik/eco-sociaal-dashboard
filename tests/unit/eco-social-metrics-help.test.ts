import { describe, expect, it } from "vitest";

import {
  QUANTITIES_PANEL_HELP,
  getEcoQuantityHelp,
  getEcoQuantityLabel,
  getSocialQuantityHelp,
  getSocialQuantityLabel,
} from "@/lib/copy/eco-social-metrics-help";

describe("eco-social-metrics-help", () => {
  it("returns unit-specific eco hints", () => {
    expect(getEcoQuantityHelp("uur").paragraphs.some((line) => /uur/i.test(line))).toBe(true);
    expect(getEcoQuantityHelp("km").paragraphs.some((line) => /kilometers/i.test(line))).toBe(true);
  });

  it("returns unit-specific social hints based on eco unit", () => {
    expect(getSocialQuantityHelp("stuk").paragraphs.some((line) => /mensen/i.test(line))).toBe(
      true,
    );
    expect(getSocialQuantityHelp("kg").paragraphs.some((line) => /gewicht/i.test(line))).toBe(true);
  });

  it("structures the quantities panel with plain-language sections", () => {
    expect(QUANTITIES_PANEL_HELP.sections).toHaveLength(2);
    expect(QUANTITIES_PANEL_HELP.sections?.[0]?.title).toMatch(/tijd|hoeveelheid/i);
    expect(QUANTITIES_PANEL_HELP.sections?.[1]?.body).toMatch(/deelnemers|bewoners/i);
    expect(QUANTITIES_PANEL_HELP.footer).toMatch(/laten we samen zien/i);
  });

  it("keeps Sahar field labels for hours and people", () => {
    expect(getEcoQuantityLabel("uur")).toBe("Hoeveel uur heb je besteed?");
    expect(getEcoQuantityLabel("km")).toBe("Hoeveel kilometer heb je gedaan?");
    expect(getSocialQuantityLabel()).toBe("Hoeveel mensen heb je bereikt?");
  });
});
