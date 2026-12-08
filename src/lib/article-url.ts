import { hasCredentialQuery, safeHttps } from "./urls.ts";

/** Shared stable URL identity for snapshot merging and build-time deduplication. */
export function canonicalArticleUrl(href: string): string {
  if (!safeHttps(href) || hasCredentialQuery(href)) throw new Error("Unsafe article URL");
  const url = new URL(href);
  url.hash = "";
  for (const key of [...url.searchParams.keys()]) {
    if (key.toLowerCase().startsWith("utm_") || (key === "source" && /^(?:rss|feed)/i.test(url.searchParams.get(key) ?? ""))) url.searchParams.delete(key);
  }
  return url.href;
}
