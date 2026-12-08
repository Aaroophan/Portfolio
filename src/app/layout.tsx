import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getPortfolio } from "@/content/load";
import "./globals.css";
import { fontVariables } from "./fonts";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { MotionProvider } from "@/components/motion/MotionProvider";

// A static-only development foundation; Issue 4 adds canonical per-route metadata.
export const dynamic = "error";

export function generateMetadata(): Metadata {
  const { hero, site } = getPortfolio();
  return {
    title: { default: site.seo.title ?? hero.name, template: `%s | ${hero.name}` },
    description: site.seo.description ?? hero.tagline,
    robots: { index: false, follow: false },
    icons: { icon: site.favicon.src },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e7f1ff" },
    { media: "(prefers-color-scheme: dark)", color: "#000e23" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const { site, presentation } = getPortfolio();
  return (
    <html lang={site.language} data-theme-default={site.themeDefault} data-theme={site.themeDefault === "system" ? undefined : site.themeDefault} data-motion-mode={presentation.motionDefault === "reduced" ? "reduced" : undefined} suppressHydrationWarning className={fontVariables}>
      <head>
        {/* Blocking same-origin bootstrap is intentional: apply the stored theme before first paint. */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/theme-init.js" />
      </head>
      <body>
        <ThemeProvider defaultMode={site.themeDefault}>
          <MotionProvider defaultMode={presentation.motionDefault}>
            <a className="skip-link" href="#main-content">Skip to content</a>
            {children}
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
