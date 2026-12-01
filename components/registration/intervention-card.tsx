import { Icon } from "@/components/ui/icon";
import { iconForCategory } from "@/lib/category-icons";
import type { InterventionOption } from "@/lib/tenant-dashboard-data";
import { cn } from "@/lib/utils";

export function InterventionCard({
  cardRef,
  intervention,
  onSelect,
  selected,
}: {
  cardRef?: React.RefObject<HTMLButtonElement | null>;
  intervention: InterventionOption;
  onSelect: () => void;
  selected: boolean;
}) {
  const color = intervention.categoryColor ?? "#5B7711";
  const icon = iconForCategory(intervention.categoryName);

  return (
    <button
      ref={cardRef}
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "group relative flex h-full w-full flex-col items-center justify-between gap-2.5 rounded-[1.25rem] border bg-card p-3.5 text-center shadow-[0_12px_30px_rgba(54,50,45,0.04)] transition-all",
        "max-sm:flex-row max-sm:items-center max-sm:justify-start max-sm:gap-2.5 max-sm:rounded-xl max-sm:p-3 max-sm:text-left sm:min-h-[8rem]",
        selected
          ? "border-primary bg-primary/10 shadow-[0_12px_30px_rgba(54,50,45,0.12)]"
          : "border-border/70 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-[0_10px_24px_rgba(54,50,45,0.08)]",
      )}
    >
      {selected ? (
        <span
          aria-hidden
          className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm"
        >
          <Icon name="check" tone="wit" className="text-sm" filled />
        </span>
      ) : null}
      <span
        aria-hidden
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.75rem] transition-transform group-hover:scale-105 sm:h-11 sm:w-11 sm:rounded-[0.9rem]",
          selected ? "bg-primary text-primary-foreground" : "text-foreground",
        )}
        style={
          selected
            ? undefined
            : {
                backgroundColor: `${color}22`,
                color,
              }
        }
      >
        <Icon
          name={icon}
          filled
          tone={selected ? "wit" : "groen"}
          className="text-xl sm:text-2xl"
        />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="line-clamp-2 text-xs font-extrabold leading-tight text-foreground sm:text-sm">
          {intervention.name}
        </span>
        <span className="hidden text-[0.65rem] font-semibold uppercase tracking-wider text-muted-foreground sm:block">
          {intervention.categoryName}
        </span>
      </span>
    </button>
  );
}
