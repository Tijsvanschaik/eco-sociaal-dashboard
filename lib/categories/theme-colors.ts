/**
 * Sahar theme fills (11 Dec 2026).
 * Keys are the category names stored in `categories.name` for lev-groep.
 * "Klimaatadaptie" in the brief is Klimaatadaptatie.
 * "Bewustwording en communicatie" is the existing row
 * "Kennis delen en bewustwording" — the name is not renamed.
 */

export const LEV_CATEGORY_THEME_COLORS = {
  "Afval & hergebruik": "#764505",
  Mobiliteit: "#4C1365",
  Energie: "#782402",
  "Gezond leven": "#485F09",
  Klimaatadaptatie: "#D5E6A5",
  "Kennis delen en bewustwording": "#E3D4EE",
} as const;

export type LevCategoryThemeName = keyof typeof LEV_CATEGORY_THEME_COLORS;

/** Near-black body color (`--foreground`). Readable on the light theme fills. */
export const CATEGORY_FILL_DARK_TEXT = "#1f1a24";

/** White. Readable on the dark theme fills. */
export const CATEGORY_FILL_LIGHT_TEXT = "#ffffff";

function channelLinear(value: number): number {
  const srgb = value / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

/** WCAG relative luminance for a #RGB or #RRGGBB color. */
export function relativeLuminance(color: string): number {
  const hex = color.trim().replace(/^#/, "");
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((char) => char + char)
          .join("")
      : hex;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return 0;
  }
  const red = channelLinear(Number.parseInt(full.slice(0, 2), 16));
  const green = channelLinear(Number.parseInt(full.slice(2, 4), 16));
  const blue = channelLinear(Number.parseInt(full.slice(4, 6), 16));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(left: number, right: number): number {
  const lighter = Math.max(left, right);
  const darker = Math.min(left, right);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Light fills (#D5E6A5, #E3D4EE) need dark text. Darker theme fills keep white.
 * Chooses whichever of the two text colors has the higher contrast on `fill`.
 */
export function categoryFillUsesDarkText(fill: string): boolean {
  const luminance = relativeLuminance(fill);
  const onDark = contrastRatio(luminance, relativeLuminance(CATEGORY_FILL_DARK_TEXT));
  const onLight = contrastRatio(luminance, relativeLuminance(CATEGORY_FILL_LIGHT_TEXT));
  return onDark >= onLight;
}

export function categoryFillTextColor(fill: string): string {
  return categoryFillUsesDarkText(fill) ? CATEGORY_FILL_DARK_TEXT : CATEGORY_FILL_LIGHT_TEXT;
}
