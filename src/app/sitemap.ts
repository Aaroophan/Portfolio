import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // No guessed canonical domain or discoverable unfinished pages.
  // Issue 2 adds the approved origin; Issue 4 builds canonical entries.
  return [];
}
