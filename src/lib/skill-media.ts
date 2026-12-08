import type { Media } from "../content/types.ts";
import { safeHttps } from "./urls.ts";

// The owner explicitly authorizes these two public skill-logo CDNs.
// The same CSP sources are used by the static export finalizer.
const deviconBase = "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/";
const simpleIconsOrigin = "https://cdn.simpleicons.org";
export const skillLogoCspSources = [deviconBase, simpleIconsOrigin] as const;

/** Only permit Devicon SVG paths and Simple Icons slug/hex-color paths. */
export function skillLogoUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || value.length > 2048 || !safeHttps(value)) return;
  if (value.startsWith(deviconBase) && /^[a-z0-9-]+\/[a-z0-9-]+\.svg$/.test(value.slice(deviconBase.length))) return value;
  const simpleBase = `${simpleIconsOrigin}/`;
  if (value.startsWith(simpleBase) && /^[a-z0-9]+(?:\/[0-9a-fA-F]{6}){0,2}$/.test(value.slice(simpleBase.length))) return value;
}

/** Prefer prepared local variants; otherwise use the original approved CDN SVG. */
export function skillLogoImage(source: unknown, prepared: Media): Media {
  if (prepared.kind === "image") return prepared;
  const src = skillLogoUrl(source);
  // Square layout hint, not a claim about the remote SVG's intrinsic dimensions.
  return src ? { kind: "image", src, alt: prepared.alt, width: 128, height: 128, variants: [] } : prepared;
}
