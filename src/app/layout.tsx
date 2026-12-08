import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { getPortfolio } from "@/content/load";
import "./globals.css";

// A static-only development foundation; Issue 2/4 add approved site metadata.
export const dynamic = "error";

export function generateMetadata(): Metadata {
  const { hero } = getPortfolio();
  return {
    title: { default: hero.name, template: `%s | ${hero.name}` },
    description: hero.tagline,
    robots: { index: false, follow: false },
    icons: { icon: "/images/Aaroophan-Main.ico" },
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
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
