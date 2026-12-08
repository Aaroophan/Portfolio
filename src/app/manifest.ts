import type { MetadataRoute } from "next";
import { getPortfolio } from "@/content/load";
import { sectionHref } from "@/lib/routes";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const { owner, hero, site } = getPortfolio();
  return {
    name: hero.name,
    short_name: site.brand,
    description: hero.tagline,
    start_url: sectionHref(owner.slug, "home"),
    scope: "/",
    display: "browser",
    background_color: "#e7f1ff",
    theme_color: "#0f73ff",
    icons: [{ src: site.favicon.src, sizes: "any", type: site.favicon.variants[0]?.format === "ico" ? "image/x-icon" : "image/png" }],
  };
}
