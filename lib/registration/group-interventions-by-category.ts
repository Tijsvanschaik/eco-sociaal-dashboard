import type { FilterableIntervention } from "@/lib/registration/intervention-filters";

export type InterventionCategoryGroup<T extends FilterableIntervention> = {
  categoryId: string;
  categoryName: string;
  items: T[];
};

/** Group interventions by theme/category, sorted NL by category then activity name. */
export function groupInterventionsByCategory<T extends FilterableIntervention>(
  interventions: T[],
): InterventionCategoryGroup<T>[] {
  const groups = new Map<string, InterventionCategoryGroup<T>>();

  for (const intervention of interventions) {
    const categoryId = intervention.categoryId ?? intervention.categoryName;
    const existing = groups.get(categoryId);
    if (existing) {
      existing.items.push(intervention);
      continue;
    }
    groups.set(categoryId, {
      categoryId,
      categoryName: intervention.categoryName,
      items: [intervention],
    });
  }

  return Array.from(groups.values())
    .map((group) => ({
      ...group,
      items: [...group.items].sort((left, right) => left.name.localeCompare(right.name, "nl")),
    }))
    .sort((left, right) => left.categoryName.localeCompare(right.categoryName, "nl"));
}
