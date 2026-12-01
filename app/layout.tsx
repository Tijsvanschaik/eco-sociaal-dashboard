import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { PwaRoot } from "@/components/pwa/pwa-root";
import { ThemeProvider } from "@/components/theme-provider";

import "./globals.css";

const googleSans = localFont({
  src: [
    {
      path: "../public/fonts/google-sans/GoogleSans-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/google-sans/GoogleSans-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/google-sans/GoogleSans-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-google-sans",
  display: "swap",
});

const APP_NAME = "Eco-sociaal Dashboard";
const APP_DESCRIPTION =
  "Log eco-sociale activiteiten en volg de CO₂-impact. Zie hoe jullie Earth Overshoot Day verschuift.";

export const metadata: Metadata = {
  applicationName: APP_NAME,
  title: {
    default: APP_NAME,
    template: "%s - Eco-sociaal Dashboard",
  },
  description: APP_DESCRIPTION,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Eco-sociaal",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Align with manifest theme_color to avoid status-bar / splash flicker.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#5b7711" },
    { media: "(prefers-color-scheme: dark)", color: "#5b7711" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="nl"
      className={`${googleSans.variable} ${googleSans.className}`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh font-sans antialiased">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <PwaRoot>{children}</PwaRoot>
        </ThemeProvider>
      </body>
    </html>
  );
}
