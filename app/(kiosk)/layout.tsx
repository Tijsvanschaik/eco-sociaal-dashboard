// No-chrome shell for TV and embed routes. No navigation, no auth.
// TV locks the viewport in `tv/layout.tsx`; embed keeps a scrollable shell.
export default function KioskLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-background text-foreground">{children}</div>;
}
