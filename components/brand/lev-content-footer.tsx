import { LevFooterMark } from "@/components/brand/logo";
import { panelShellClassName } from "@/lib/ui/panel-shell";
import { cn } from "@/lib/utils";

/**
 * LEV footer strip in the main content column (not the sidebar).
 * Lavender tint panel matching LEV site footer family; same box as sections.
 */
export function LevContentFooter({ className }: { className?: string }) {
  return (
    <footer className={cn("mx-4 mb-6 mt-2 sm:mx-6 sm:mb-8 md:mx-10 md:mb-10", className)}>
      <div
        className={cn(
          panelShellClassName,
          "border-tertiary/35 bg-tertiary-container text-foreground sm:flex sm:items-center sm:justify-between sm:gap-8",
        )}
        data-testid="lev-content-footer"
      >
        <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-4">
          <LevFooterMark height={28} className="h-7" variant="wordmark" />
          <p className="text-base font-extrabold tracking-[-0.02em] text-tertiary sm:text-lg">
            Samen voor elkaar
          </p>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-foreground sm:mt-0 sm:shrink-0 sm:text-right md:whitespace-nowrap md:text-[0.95rem]">
          Jouw activiteit is te zien op de schermen van LEVgroep. Noem geen namen van anderen.
        </p>
      </div>
    </footer>
  );
}
