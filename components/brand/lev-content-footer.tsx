import { LevFooterMark } from "@/components/brand/logo";
import { panelShellClassName } from "@/lib/ui/panel-shell";
import { cn } from "@/lib/utils";

/**
 * LEV footer strip in the main content column (not the sidebar).
 * Same inset, radius, and panel box as other dashboard sections; purple fill.
 */
export function LevContentFooter() {
  return (
    <footer className="mx-4 mb-6 mt-2 sm:mx-6 sm:mb-8 md:mx-10 md:mb-10">
      <div
        className={cn(
          panelShellClassName,
          "bg-tertiary text-white sm:flex sm:items-center sm:justify-between sm:gap-8",
        )}
        data-testid="lev-content-footer"
      >
        <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-4">
          <LevFooterMark height={28} className="h-7 brightness-0 invert" variant="wordmark" />
          <p className="text-base font-extrabold tracking-tight sm:text-lg">Samen voor elkaar</p>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-white/85 sm:mt-0 sm:shrink-0 sm:text-right md:whitespace-nowrap">
          Jouw activiteit is te zien op de schermen van LEVgroep. Noem geen namen van anderen.
        </p>
      </div>
    </footer>
  );
}
