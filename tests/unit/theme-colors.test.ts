import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import {
  CATEGORY_FILL_DARK_TEXT,
  LEV_CATEGORY_THEME_COLORS,
  categoryFillTextColor,
  categoryFillUsesDarkText,
  relativeLuminance,
} from "@/lib/categories/theme-colors";

const LIGHT_FILLS = ["#D5E6A5", "#E3D4EE"] as const;
const DARK_FILLS = ["#764505", "#4C1365", "#782402", "#485F09"] as const;

describe("LEV category theme colors", () => {
  it("keeps the six database category names and Sahar fills", () => {
    expect(LEV_CATEGORY_THEME_COLORS).toEqual({
      "Afval & hergebruik": "#764505",
      Mobiliteit: "#4C1365",
      Energie: "#782402",
      "Gezond leven": "#485F09",
      Klimaatadaptatie: "#D5E6A5",
      "Kennis delen en bewustwording": "#E3D4EE",
    });
  });

  it("uses dark text on the light fills and white text on the dark fills", () => {
    for (const fill of LIGHT_FILLS) {
      expect(categoryFillUsesDarkText(fill)).toBe(true);
      expect(categoryFillTextColor(fill)).toBe(CATEGORY_FILL_DARK_TEXT);
    }
    for (const fill of DARK_FILLS) {
      expect(categoryFillUsesDarkText(fill)).toBe(false);
      expect(categoryFillTextColor(fill)).toBe("#ffffff");
    }
  });

  it("gives the light fills at least AA contrast against dark text", () => {
    const text = relativeLuminance(CATEGORY_FILL_DARK_TEXT);
    for (const fill of LIGHT_FILLS) {
      const lighter = Math.max(relativeLuminance(fill), text);
      const darker = Math.min(relativeLuminance(fill), text);
      expect((lighter + 0.05) / (darker + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("seed and manual SQL use the same theme colors and Helmond name", () => {
  const seedPromise = readFile(resolve(__dirname, "../../supabase/sql/9000_seed.sql"), "utf8");
  const livePromise = readFile(
    resolve(__dirname, "../../supabase/sql/0020_lev_helmond_theme_colors.sql"),
    "utf8",
  );

  it("seeds LEV Helmond and leaves the other renamed teams", async () => {
    const seed = await seedPromise;
    expect(seed).toContain("('LEV Helmond'");
    expect(seed).not.toContain("LEVgroep Helmond");
    expect(seed).toContain("('LEVgroep Centraal Kantoor'");
    expect(seed).toContain("('WIJzer Oirschot'");
  });

  it("seeds each theme color next to its database name", async () => {
    const seed = await seedPromise;
    for (const [name, color] of Object.entries(LEV_CATEGORY_THEME_COLORS)) {
      expect(seed).toContain(`('${name}',`);
      expect(seed.toLowerCase()).toContain(color.toLowerCase());
    }
  });

  it("renames only Helmond and updates colors idempotently", async () => {
    const sql = await livePromise;
    expect(sql).toContain("name = 'LEV Helmond'");
    expect(sql).toContain("t.name = 'LEVgroep Helmond'");
    expect(sql).not.toMatch(/name = 'LEV (Best|Deurne|Laarbeek|Nuenen|Waalre)'/);
    expect(sql).not.toContain("name = 'LEVgroep Centraal Kantoor'");
    expect(sql).not.toContain("name = 'WIJzer Oirschot'");
    expect(sql.toLowerCase()).toContain("klimaatadaptie");
    expect(sql).toContain("'Kennis delen en bewustwording'");
    expect(sql).toContain("'Bewustwording en communicatie'");
    for (const color of Object.values(LEV_CATEGORY_THEME_COLORS)) {
      expect(sql.toLowerCase()).toContain(color.toLowerCase());
    }
  });
});
