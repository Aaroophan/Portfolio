import type { MetadataRoute } from "next";
import { mayIndex } from "@/content/publication";
import { getPortfolio } from "@/content/load";
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  const { site } = getPortfolio();
  const index = mayIndex(site.originApproved);
  return { rules: { userAgent: "*", ...(index ? { allow: "/" } : { disallow: "/" }) }, ...(index ? { sitemap: new URL("/sitemap.xml", site.origin).href } : {}) };
}
