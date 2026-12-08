import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getPortfolio } from "@/content/load";
import "./globals.css";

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
  return (
    <html lang={getPortfolio().site.language}>
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
