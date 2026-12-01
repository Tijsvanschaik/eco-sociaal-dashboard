"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { InterventionCard } from "@/components/registration/intervention-card";
import { EmptyState } from "@/components/settings/form-fields";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { iconForCategory } from "@/lib/category-icons";
import { groupInterventionsByCategory } from "@/lib/registration/group-interventions-by-category";
import {
  deriveCategoriesFromInterventions,
  filterInterventions,
} from "@/lib/registration/intervention-filters";
import type { InterventionOption } from "@/lib/tenant-dashboard-data";
import { panelShellClassName } from "@/lib/ui/panel-shell";
import { cn } from "@/lib/utils";

type InterventionPickerProps = {
  interventions: InterventionOption[];
  onSelect: (interventionId: string) => void;
  selectedId: string;
};

export function InterventionPicker({
  interventions,
  onSelect,
  selectedId,
}: InterventionPickerProps) {
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const selectedCardRef = useRef<HTMLButtonElement | null>(null);

  const categories = useMemo(
    () => deriveCategoriesFromInterventions(interventions),
    [interventions],
  );

  const filteredInterventions = useMemo(
    () =>
      filterInterventions(interventions, {
        categoryId: categoryFilter,
        searchQuery,
        alwaysIncludeId: selectedId || null,
      }),
    [categoryFilter, interventions, searchQuery, selectedId],
  );

  const groupedInterventions = useMemo(
    () => groupInterventionsByCategory(filteredInterventions),
    [filteredInterventions],
  );

  const showGroupHeaders = categoryFilter === null && groupedInterventions.length > 1;

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-scroll selected card when filters change
  useEffect(() => {
    if (!selectedId) return;
    selectedCardRef.current?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
  }, [categoryFilter, searchQuery, selectedId]);

  const hasActiveFilter = Boolean(categoryFilter || searchQuery.trim());

  return (
    <section
      className={cn(panelShellClassName, "space-y-5 px-6 sm:px-8 md:px-10 lg:px-12 xl:px-14")}
    >
      <header className="space-y-1">
        <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
          Kies je activiteit
        </h2>
        <p className="text-sm leading-relaxed text-foreground/75">
          Kies wat het best past bij wat je hebt gedaan.
        </p>
      </header>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-4">
        <div className="relative min-w-0 flex-1">
          <Icon
            name="search"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base text-muted-foreground"
          />
          <Input
            aria-label="Zoek activiteit"
            className="h-11 rounded-full border-2 border-primary/25 bg-card pl-11 focus-visible:ring-2 focus-visible:ring-primary/30"
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Zoek op activiteit of thema…"
            type="search"
            value={searchQuery}
          />
        </div>

        {categories.length > 0 ? (
          <div
            aria-label="Filter op thema"
            className="flex min-w-0 flex-wrap items-center gap-2 lg:max-w-[58%] lg:justify-end"
          >
            <CategoryFilterButton
              active={categoryFilter === null}
              ariaLabel="Alle activiteiten"
              icon="apps"
              label={`Alle (${interventions.length})`}
              onClick={() => setCategoryFilter(null)}
            />
            {categories.map((category) => {
              const count = interventions.filter(
                (intervention) => intervention.categoryId === category.id,
              ).length;

              return (
                <CategoryFilterButton
                  key={category.id}
                  active={categoryFilter === category.id}
                  ariaLabel={`Filter op ${category.name}`}
                  icon={iconForCategory(category.name)}
                  label={`${category.name} (${count})`}
                  onClick={() =>
                    setCategoryFilter((current) => (current === category.id ? null : category.id))
                  }
                />
              );
            })}
          </div>
        ) : null}
      </div>

      {filteredInterventions.length === 0 ? (
        <EmptyState
          icon="filter_alt"
          message="Geen activiteiten gevonden. Pas je zoekterm of filter aan."
        />
      ) : (
        <div className="space-y-6">
          {groupedInterventions.map((group) => (
            <div key={group.categoryId} className="space-y-3">
              {showGroupHeaders ? (
                <p className="text-sm font-semibold text-foreground">{group.categoryName}</p>
              ) : null}
              <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
                {group.items.map((intervention) => (
                  <li key={intervention.id}>
                    <InterventionCard
                      cardRef={intervention.id === selectedId ? selectedCardRef : undefined}
                      intervention={intervention}
                      onSelect={() => onSelect(intervention.id)}
                      selected={selectedId === intervention.id}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {hasActiveFilter && filteredInterventions.length > 0 ? (
        <p className="text-sm font-medium text-foreground/70">
          {filteredInterventions.length} van {interventions.length} activiteiten
          {selectedId && !filteredInterventions.some((item) => item.id === selectedId)
            ? " (inclusief je huidige keuze)"
            : ""}
        </p>
      ) : null}
    </section>
  );
}

function CategoryFilterButton({
  active,
  ariaLabel,
  icon,
  label,
  onClick,
}: {
  active: boolean;
  ariaLabel: string;
  icon: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={ariaLabel}
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 px-3 text-sm font-semibold transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-primary/20 bg-card text-foreground/80 hover:border-primary/40 hover:bg-primary/5 hover:text-foreground",
      )}
    >
      <Icon name={icon} className="text-base" filled={active} tone={active ? "wit" : "groen"} />
      <span>{label}</span>
    </button>
  );
}
