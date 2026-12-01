import { LevFooterMark } from "@/components/brand/logo";

/**
 * Paarse LEV-footerstrip in the main content column (not the sidebar),
 * matching Sahar mock-2: wordmark + slogan left, short disclaimer right.
 */
export function LevContentFooter() {
  return (
    <footer className="mt-10 bg-tertiary text-white">
      <div className="flex flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:px-6 sm:py-6 lg:px-8">
        <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-4">
          <LevFooterMark height={28} className="h-7 brightness-0 invert" variant="wordmark" />
          <p className="text-base font-extrabold tracking-tight sm:text-lg">Samen voor elkaar</p>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-white/85 sm:text-right">
          Jouw activiteit is te zien op de schermen van LEVgroep. Noem geen namen van anderen.
        </p>
      </div>
    </footer>
  );
}
