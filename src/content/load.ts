import "server-only";
import rawPortfolio from "../../portfolio.json";
import preparedManifest from "./generated/media-manifest.json";
import { parsePortfolio } from "./schema.ts";
import { normalizePortfolio, selectSection } from "./normalize.ts";
import { resolvePreparedMedia, type MediaManifest } from "./media.ts";
import type { Portfolio, SectionKey, SectionModels, MediaRequest } from "./types.ts";

let cached: Portfolio | undefined;
const manifest = preparedManifest as unknown as MediaManifest;

/** Static App Router server graph only. Never import this module from client UI. */
export function getPortfolio(): Portfolio {
  if (!cached) cached = normalizePortfolio(parsePortfolio(rawPortfolio), request => resolvePreparedMedia(manifest, request));
  return cached;
}
export function getSection<K extends SectionKey>(section: K): SectionModels[K] { return selectSection(getPortfolio(), section); }
export function getSocialLinks() { return getPortfolio().hero.links; }
export function getNavigation() { return getPortfolio().navigation; }
export function getProject(id: string) { const byId = getPortfolio().projects.byId; return Object.hasOwn(byId, id) ? byId[id] : undefined; }
export function getPreparedMedia(request: MediaRequest) {
  const media = resolvePreparedMedia(manifest, request);
  for (const variants of [media.variants, media.posterVariants]) {
    if (variants) { variants.forEach(Object.freeze); Object.freeze(variants); }
  }
  return Object.freeze(media);
}
