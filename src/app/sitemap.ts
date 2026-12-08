import type { MetadataRoute } from "next";
import { mayIndex } from "@/content/publication";
import { getPortfolio } from "@/content/load";
import { canonicalSectionUrl, SECTION_ROUTES } from "@/lib/routes";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const { owner, site } = getPortfolio();
  if (!mayIndex(site.originApproved)) return [];
  return SECTION_ROUTES.map(route => ({ url: canonicalSectionUrl(site.origin, owner.slug, route.key) }));
}
