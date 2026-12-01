import { LevFooterMark } from "@/components/brand/logo";

// No-chrome layout for TV and embed routes. No navigation, no auth.
export default function KioskLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <div className="min-h-0 flex-1">{children}</div>
      <footer className="flex items-center justify-end px-4 py-3 sm:px-6">
        <LevFooterMark height={32} />
      </footer>
    </div>
  );
}
