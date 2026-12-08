import type { Media, MediaAsset, MediaRequest, MediaRole } from "./types.ts";
export const FALLBACK_SRC = "/icons/media-fallback.svg";
export const MEDIA_POLICY_VERSION = 1;
export const fallbackAsset: MediaAsset = Object.freeze({ kind: "fallback", src: FALLBACK_SRC, width: 960, height: 640, variants: Object.freeze([]) });
export const mediaKey = (source: string | null, role: MediaRole): string => JSON.stringify([role, source]);
export interface ManifestEntry { readonly asset: MediaAsset; readonly fingerprint: string; readonly sourceHash?: string; readonly files: Readonly<Record<string, string>>; readonly encoder?: string; }
export interface MediaManifest { readonly version: number; readonly entries: Readonly<Record<string, ManifestEntry>>; }
export function resolvePreparedMedia(manifest: MediaManifest, request: MediaRequest): Media {
  if (manifest.version !== MEDIA_POLICY_VERSION) throw new Error("Media manifest policy changed; run npm run prepare:portfolio");
  const entry = manifest.entries[mediaKey(request.source, request.role)];
  if (!entry) throw new Error(`${request.path}: media not prepared; run npm run prepare:portfolio`);
  return { ...entry.asset, alt: request.alt };
}
