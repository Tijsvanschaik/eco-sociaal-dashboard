/**
 * LEVgroep icon pack mapping. Prefer these SVG paths over Material Symbols
 * whenever a 1:1 pack icon exists. Material remains the fallback in <BrandIcon />.
 */

export type BrandIconTone = "groen" | "paars" | "wit";

export type BrandIconKey =
  | "ecoscore"
  | "social_score"
  | "teams"
  | "progress"
  | "theme_impact"
  | "recent_activity"
  | "total_impact"
  | "menu"
  | "read_more"
  | "info"
  | "search"
  | "all_themes"
  | "hours"
  | "people_reached"
  | "date"
  | "note"
  | "photo"
  | "privacy"
  | "check"
  | "next"
  | "edit"
  | "close"
  | "location"
  | "knowledge"
  | "add"
  | "expand"
  | "upload"
  | "energie"
  | "gezond_leven"
  | "afval_en_hergebruik"
  | "mobiliteit"
  | "klimaatadaptatie";

const PACK_UI: Record<
  Exclude<
    BrandIconKey,
    | "energie"
    | "gezond_leven"
    | "afval_en_hergebruik"
    | "mobiliteit"
    | "klimaatadaptatie"
    | "add"
    | "expand"
    | "upload"
    | "knowledge"
  >,
  string
> = {
  ecoscore: "expertise_duurzaamheid",
  social_score: "format_hart",
  teams: "algemeen_team",
  progress: "algemeen_groei",
  theme_impact: "format_kerncijfer",
  recent_activity: "format_activiteit",
  total_impact: "web_onze_impact",
  menu: "web_menu",
  read_more: "web_lees_meer",
  info: "format_info",
  search: "web_zoeken",
  all_themes: "web_ons_aanbod",
  hours: "format_tijd",
  people_reached: "format_voor_wie",
  date: "format_datum",
  note: "algemeen_notitie",
  photo: "algemeen_fotografie",
  privacy: "web_privacy",
  check: "format_vinkje",
  next: "format_pijl",
  edit: "format_aanmelden",
  close: "web_sluiten",
  location: "format_locatie",
};

const THEME_FILES: Record<
  | "energie"
  | "gezond_leven"
  | "afval_en_hergebruik"
  | "mobiliteit"
  | "klimaatadaptatie"
  | "add"
  | "expand"
  | "upload",
  string
> = {
  energie: "ecosociaal_energie",
  gezond_leven: "ecosociaal_gezond_leven",
  afval_en_hergebruik: "ecosociaal_afval_en_hergebruik",
  mobiliteit: "ecosociaal_mobiliteit",
  klimaatadaptatie: "ecosociaal_klimaatadaptatie",
  add: "ecosociaal_toevoegen",
  expand: "ecosociaal_uitklappen",
  upload: "ecosociaal_uploaden",
};

/** Material Symbols fallback when a pack SVG is missing for the requested tone. */
export const BRAND_ICON_MATERIAL_FALLBACK: Record<BrandIconKey, string> = {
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

/**
 * Resolve a public SVG path for a brand icon key + tone.
 * Returns null when that tone/file is not shipped (caller falls back to Material).
 */
export function brandIconSrc(key: BrandIconKey, tone: BrandIconTone = "groen"): string | null {
  if (key === "knowledge") {
    if (tone === "paars") return null;
    return `/icons/lev/${tone === "wit" ? "wit" : "groen"}/algemeen_kennis_${tone === "wit" ? "wit" : "groen"}.svg`;
  }

  if (key in THEME_FILES) {
    const base = THEME_FILES[key as keyof typeof THEME_FILES];
    if (tone === "wit") {
      // White theme variants live under nieuw/wit in the pack; we ship groen/paars under thema/.
      return null;
    }
    return `/icons/lev/thema/${base}_${tone}.svg`;
  }

  const base = PACK_UI[key as keyof typeof PACK_UI];
  if (!base) return null;

  // Purple pack only ships a few UI icons; fall back to null → Material.
  if (tone === "paars") {
    const allowed = new Set(["format_hart", "algemeen_team", "web_menu"]);
    if (!allowed.has(base)) return null;
    return `/icons/lev/paars/${base}_paars.svg`;
  }

  return `/icons/lev/${tone}/${base}_${tone}.svg`;
}

/** Map Material-ish / semantic names used in sidebar & chrome onto brand keys. */
export function brandKeyFromMaterialName(name: string): BrandIconKey | null {
  switch (name) {
    case "eco":
    case "insights":
      return "ecoscore";
    case "favorite":
    case "volunteer_activism":
      return "social_score";
    case "groups":
    case "group":
    case "dashboard":
      return name === "dashboard" ? "total_impact" : "teams";
    case "trending_up":
      return "progress";
    case "donut_small":
      return "theme_impact";
    case "history":
    case "edit_note":
      return name === "history" ? "recent_activity" : "note";
    case "menu":
      return "menu";
    case "arrow_forward":
      return "next";
    case "info":
      return "info";
    case "search":
      return "search";
    case "category":
      return "all_themes";
    case "schedule":
    case "speed":
      return "hours";
    case "event":
      return "date";
    case "photo_camera":
      return "photo";
    case "privacy_tip":
      return "privacy";
    case "check_circle":
    case "check":
    case "save":
      return "check";
    case "edit":
    case "swap_horiz":
    case "sync_alt":
      return "edit";
    case "close":
      return "close";
    case "location_on":
      return "location";
    case "school":
      return "knowledge";
    case "add":
      return "add";
    case "expand_more":
      return "expand";
    case "upload":
      return "upload";
    case "bolt":
      return "energie";
    case "recycling":
      return "afval_en_hergebruik";
    case "directions_bike":
      return "mobiliteit";
    case "water_drop":
      return "klimaatadaptatie";
    case "forest":
      return "ecoscore";
    default:
      return null;
  }
}
