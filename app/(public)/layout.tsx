import { LevFooterMark } from "@/components/brand/logo";

// Public read-only share-link shell. No auth, minimal chrome.
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <div className="min-h-0 flex-1">{children}</div>
      <footer className="flex items-center justify-end px-4 py-3 sm:px-6">
        <LevFooterMark height={32} />
      </footer>
    </div>
  );
}
