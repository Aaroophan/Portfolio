import type { MetadataRoute } from "next";
import { getPortfolio } from "@/content/load";
import { sectionHref } from "@/lib/routes";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const { owner, hero } = getPortfolio();
  return {
    name: hero.name,
    short_name: owner.name,
    description: hero.tagline,
    start_url: sectionHref(owner.slug, "home"),
    scope: "/",
    display: "browser",
    background_color: "#e7f1ff",
    theme_color: "#0f73ff",
    icons: [{ src: "/images/Aaroophan-Main.ico", sizes: "any", type: "image/x-icon" }],
  };
}
