import { getAppUrl } from "@/lib/app-url";

/** Email-safe brand tokens aligned with `app/globals.css`. */
export const EMAIL_BRAND = {
  background: "#ffffff",
  border: "#d5e6a5",
  card: "#ffffff",
  fontFamily:
    "'Google Sans', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  foreground: "#1f1a24",
  muted: "#f4f6ef",
  mutedForeground: "#5c5a57",
  onPrimaryContainer: "#485f09",
  primary: "#5b7711",
  primaryContainer: "#edf7d9",
  primaryDim: "#485f09",
  primaryForeground: "#ffffff",
  productName: "Eco-sociaal Dashboard",
  radiusLg: "32px",
  radiusMd: "24px",
  radiusFull: "9999px",
  shadow: "0 20px 40px rgba(31, 26, 36, 0.08)",
} as const;

/** PNG logo for transactional email — SVG is blocked by Gmail/Outlook. */
export function getEmailLogoUrl(): string {
  return `${getAppUrl()}/brand/ecosociaal-logo-email.png`;
}
