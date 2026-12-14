/** Placeholder missie when the org has not set `description` or `mission_short` yet. */
export const DASHBOARD_MISSION_FALLBACK =
  "Bij LEVgroep werken we aan duurzaam leven, samen met inwoners. Klimaatverandering raakt ook de mensen in onze wijken: denk aan energiearmoede, hitte en leefbaarheid. Op dit dashboard zie je wat we samen al doen. Deel jouw activiteit en doe mee.";

/** Placeholder methodology disclaimer when `impact_disclaimer` is empty. */
export const DASHBOARD_IMPACT_DISCLAIMER_FALLBACK =
  "Over de cijfers. De eco score en de sociale score zijn schattingen. Ze zijn bedoeld om te laten zien wat we samen doen, niet als wetenschappelijke meting.";

/** Prefers extended mission (`description`), then short pitch (`mission_short`). */
export function resolveDashboardMission(
  description: string | null | undefined,
  missionShort: string | null | undefined,
): string {
  const extended = description?.trim();
  if (extended) return extended;

  const short = missionShort?.trim();
  if (short) return short;

  return DASHBOARD_MISSION_FALLBACK;
}

export function resolveDashboardImpactDisclaimer(
  impactDisclaimer: string | null | undefined,
): string {
  const trimmed = impactDisclaimer?.trim();
  return trimmed ? trimmed : DASHBOARD_IMPACT_DISCLAIMER_FALLBACK;
}
