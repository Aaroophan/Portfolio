import type { MetadataRoute } from "next";
import { getPortfolio } from "@/content/load";
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  const { site } = getPortfolio();
  // Do not index this intermediate implementation, even after domain approval.
  return { rules: { userAgent: "*", disallow: "/" }, ...(site.originApproved ? { sitemap: new URL("/sitemap.xml", site.origin).href } : {}) };
}
