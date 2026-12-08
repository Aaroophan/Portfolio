import type { MetadataRoute } from "next";
import { getPortfolio } from "@/content/load";
import { canonicalSectionUrl, SECTION_ROUTES } from "@/lib/routes";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const { owner, site } = getPortfolio();
  if (!site.originApproved) return [];
  return SECTION_ROUTES.map(route => ({ url: canonicalSectionUrl(site.origin, owner.slug, route.key) }));
}
