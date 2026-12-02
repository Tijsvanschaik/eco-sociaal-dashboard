import { LevFooterMark } from "@/components/brand/logo";

/**
 * TV kiosk shell: exact viewport height, never scrolls.
 * Logo strip is shrink-0 so slides fill the remaining space.
 */
export default function TvLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh max-h-dvh flex-col overflow-hidden bg-background text-foreground">
      <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
      <footer className="flex shrink-0 items-center justify-end px-4 py-2 sm:px-6">
        <LevFooterMark height={28} />
      </footer>
    </div>
  );
}
