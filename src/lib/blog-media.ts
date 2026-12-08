import type { Media } from "../content/types.ts";
import { fallbackAsset } from "../content/media.ts";
import { hasCredentialQuery, safeHttps } from "./urls.ts";

// Only the owner's Medium article images may bypass the approved-local media pipeline.
const mediumImageHosts = new Set(["cdn-images-1.medium.com", "cdn-images-2.medium.com", "miro.medium.com"]);
export function mediumThumbnailUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || value.length > 4096 || !safeHttps(value) || hasCredentialQuery(value)) return;
  const url = new URL(value);
  if (!mediumImageHosts.has(url.hostname) || url.port || url.hash || url.pathname === "/") return;
  return url.href;
}
export function blogImage(source: unknown, alt: string, prepared?: Media): Media {
  if (prepared && prepared.kind === "image") return prepared;
  const src = mediumThumbnailUrl(source);
  // The card reserves its h-60 slot; these dimensions are a layout hint only,
  // not a claim about an unmeasured remote image's intrinsic dimensions.
  return src ? { kind: "image", src, alt, width: 960, height: 640, variants: [] } : { ...fallbackAsset, alt };
}
