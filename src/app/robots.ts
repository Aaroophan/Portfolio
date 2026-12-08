import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  // Do not publish unfinished section scaffolds. Issue 10 activates indexing.
  return { rules: { userAgent: "*", disallow: "/" } };
}
