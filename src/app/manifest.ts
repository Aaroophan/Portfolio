import type { MetadataRoute } from "next";
import { getPortfolio } from "@/content/load";
import { sectionHref } from "@/lib/routes";
import { faviconVariants } from "@/content/metadata";
export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest {
  const { owner, hero, about, site } = getPortfolio();
  const variants = faviconVariants(site.favicon);
  return {
    name: hero.name, short_name: site.brand, description: site.seo.description ?? about.tagline, lang: site.language,
    start_url: sectionHref(owner.slug, "home"), scope: "/", display: "browser",
    background_color: "#e7f1ff", theme_color: "#0f73ff",
    icons: variants.map(variant => ({ src: variant.src, sizes: `${variant.width}x${variant.height}`, type: variant.format === "ico" ? "image/x-icon" : variant.format === "svg" ? "image/svg+xml" : "image/png", purpose: "any" })),
  };
}
