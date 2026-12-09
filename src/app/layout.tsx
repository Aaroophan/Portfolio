import { ActionButton } from "@/components/ui/Buttons";
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getPortfolio } from "@/content/load";
import { GoogleAnalytics } from "@/components/providers/GoogleAnalytics";
import { mayIndex } from "@/content/publication";
import { analyticsId } from "@/content/analytics-config";
import { personJsonLd } from "@/content/structured-data";
import { portfolioMetadata } from "@/content/metadata";
import "./globals.css";
import { fontVariables } from "./fonts";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { CinematicLayer } from "@/components/motion/CinematicLayer";
import { MotionProvider } from "@/components/motion/MotionProvider";

// All route metadata is generated from the same public content projection.
export const dynamic = "error";
export function generateMetadata(): Metadata { return portfolioMetadata("home"); }

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e7f1ff" },
    { media: "(prefers-color-scheme: dark)", color: "#000e23" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const portfolio = getPortfolio();
  const { site, presentation } = portfolio;
  const person = personJsonLd(portfolio);
  const gaId = mayIndex(site.originApproved) ? analyticsId(process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID) : undefined;
  return (
    <html lang={site.language} data-analytics-enabled={gaId ? "true" : undefined} data-theme-default={site.themeDefault} data-theme={site.themeDefault === "system" ? undefined : site.themeDefault} data-motion-mode={presentation.motionDefault === "reduced" ? "reduced" : undefined} suppressHydrationWarning className={fontVariables}>
      <head>
        {/* Blocking same-origin bootstrap is intentional: apply the stored theme before first paint. */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/theme-init.js" />
      </head>
      <body>
        {person && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: person }} />}
        <ThemeProvider defaultMode={site.themeDefault}>
          <MotionProvider defaultMode={presentation.motionDefault}>
            <GoogleAnalytics gaId={gaId} origin={site.origin} slug={portfolio.owner.slug}>
              <ActionButton as="a" variant="custom" className="skip-link" href="#main-content">Skip to content</ActionButton>
              {children}
              <CinematicLayer animateFavicon={presentation.animatedFavicon} scenes={presentation.decorativeScenes} particles={presentation.particleDensity} favicon={site.favicon.variants.find(v => v.format === "png" && v.width === 32)?.src ?? site.favicon.src} />
            </GoogleAnalytics>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
