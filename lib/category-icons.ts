import type { BrandIconKey } from "@/lib/brand-icons";
import { brandIconSrc } from "@/lib/brand-icons";

/**
 * Heuristic mapping of category / theme names onto LEVgroep pack icons.
 * Returns a Material Symbols name for callers that still expect a string glyph,
 * and a brand key for SVG rendering via BrandIcon.
 */

export type CategoryIconResolution = {
  brandKey: BrandIconKey;
  /** Material Symbols fallback name. */
  material: string;
  /** Prefer this SVG when available. */
  src: string | null;
};

const MATERIAL_BY_BRAND: Record<BrandIconKey, string> = {
  ecoscore: "eco",
  social_score: "favorite",
  teams: "groups",
  progress: "trending_up",
  theme_impact: "donut_small",
  recent_activity: "history",
  total_impact: "insights",
  menu: "menu",
  read_more: "arrow_forward",
  info: "info",
  search: "search",
  all_themes: "category",
  hours: "schedule",
  people_reached: "group",
  date: "event",
  note: "edit_note",
  photo: "photo_camera",
  privacy: "privacy_tip",
  check: "check_circle",
  next: "arrow_forward",
  edit: "edit",
  close: "close",
  location: "location_on",
  knowledge: "school",
  add: "add",
  expand: "expand_more",
  upload: "upload",
  energie: "bolt",
  gezond_leven: "favorite",
  afval_en_hergebruik: "recycling",
  mobiliteit: "directions_bike",
  klimaatadaptatie: "water_drop",
};

export function resolveCategoryIcon(
  categoryName: string | null | undefined,
): CategoryIconResolution {
  const brandKey = brandKeyForCategory(categoryName);
  return {
    brandKey,
    material: MATERIAL_BY_BRAND[brandKey],
    src: brandIconSrc(brandKey, "groen"),
  };
}

/**
 * Heuristic mapping of category names to Material Symbols Outlined names.
 * Kept for backward compatibility with existing Icon consumers.
 */
export function iconForCategory(categoryName: string | null | undefined): string {
  return resolveCategoryIcon(categoryName).material;
}

export function brandKeyForCategory(categoryName: string | null | undefined): BrandIconKey {
  const n = (categoryName ?? "").toLowerCase();
  if (!n) return "ecoscore";
  if (/(energ|stroom|elektr|warmte|zonne|solar)/.test(n)) return "energie";
  if (/(mobil|vervoer|transport|fiets|auto|reis)/.test(n)) return "mobiliteit";
  if (/(afval|recycl|zwerf|hergebruik)/.test(n)) return "afval_en_hergebruik";
  if (/(gezond|sport|beweging|wandel|voed|eten|maaltijd|food|kook)/.test(n)) return "gezond_leven";
  if (/(klimaat|adapt|tegel|gevel|regen|tuin|groen|natuur|biodiv|plant|boom)/.test(n)) {
    return "klimaatadaptatie";
  }
  if (/(leer|onderwijs|workshop|kennis|les|bewust)/.test(n)) return "knowledge";
  if (/(sociaal|contact|community|buur|vrijwilli)/.test(n)) return "social_score";
  if (/(schoon|clean|opruim|schoonmaak)/.test(n)) return "afval_en_hergebruik";
  if (/(inkoop|winkel|shop|tweedehands)/.test(n)) return "afval_en_hergebruik";
  if (/(water|douche|kraan)/.test(n)) return "klimaatadaptatie";
  if (/(kleding|mode|textiel)/.test(n)) return "afval_en_hergebruik";
  if (/(huis|woning|isolat)/.test(n)) return "energie";
  return "ecoscore";
}
