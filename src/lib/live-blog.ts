import type { BlogArticle } from "../content/types.ts";
import { canonicalArticleUrl } from "./article-url.ts";
import { blogImage, mediumThumbnailUrl } from "./blog-media.ts";
import { hasCredentialQuery, safeHttps } from "./urls.ts";

const MAX_BYTES = 4 * 1024 * 1024;
const MAX_ITEMS = 100;
const TIMEOUT_MS = 12_000;
const REUSE_MS = 30_000; // Deduplicate quick home/Blog navigation; a hard reload always revalidates.
const API = "https://api.rss2json.com/v1/api.json";

type RecordValue = Record<string, unknown>;
function record(value: unknown): RecordValue | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as RecordValue : undefined;
}
function string(value: unknown, limit: number): string {
  return typeof value === "string" && value.length <= limit ? value.trim() : "";
}
function feedUrl(value: string): string {
  if (!safeHttps(value) || hasCredentialQuery(value)) throw new Error("Invalid RSS URL");
  const url = new URL(value);
  if (!["medium.com", "www.medium.com"].includes(url.hostname) || url.port || url.search || url.hash || !/^\/feed\/@[A-Za-z0-9_.-]+\/?$/.test(url.pathname)) throw new Error("Unsupported Medium RSS feed");
  return url.href;
}
function mediumArticleHref(value: unknown): string | undefined {
  if (typeof value !== "string" || value.length > 4096 || !safeHttps(value) || hasCredentialQuery(value)) return;
  const url = new URL(value);
  if (url.port || !(url.hostname === "medium.com" || url.hostname.endsWith(".medium.com")) || url.pathname === "/") return;
  return canonicalArticleUrl(value);
}
function storyId(href: string): string | undefined {
  const url = new URL(href);
  if (!(url.hostname === "medium.com" || url.hostname.endsWith(".medium.com"))) return;
  return /(?:-|\/)([a-f0-9]{12})\/?$/i.exec(url.pathname)?.[1].toLowerCase();
}
function articleKey(href: string): string { const id = storyId(href); return id ? `medium:${id}` : canonicalArticleUrl(href); }
function timestamp(value: unknown): string | undefined {
  const raw = string(value, 100);
  // RSS2JSON's zone-less SQL-style publication dates are UTC. Never parse in local time.
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw) ? `${raw.replace(" ", "T")}Z` : raw;
  if (!normalized || !/(?:Z|[+-]\d{2}:?\d{2}|GMT|UTC)$/i.test(normalized)) return;
  const time = Date.parse(normalized);
  return Number.isFinite(time) ? new Date(time).toISOString() : undefined;
}
function plain(value: string): string { return value.replace(/\s+/gu, " ").trim(); }
function excerpt(value: string): string {
  const text = plain(value);
  if (text.length <= 320) return text;
  const part = text.slice(0, 319);
  const boundary = part.lastIndexOf(" ");
  return `${boundary > 200 ? part.slice(0, boundary) : part}…`;
}
/** Parse in an inert template, never insert feed markup into the document. */
function readHtml(html: string): { text: string; image?: string; alt?: string } {
  const template = document.createElement("template");
  template.innerHTML = html;
  const root = template.content;
  root.querySelectorAll("script,style,template,noscript,iframe,object,embed,svg,head").forEach(node => node.remove());
  let image: string | undefined, alt: string | undefined;
  for (const img of root.querySelectorAll("img")) {
    image = mediumThumbnailUrl(img.getAttribute("src")) ?? mediumThumbnailUrl(img.getAttribute("data-src"));
    if (image) { alt = string(img.getAttribute("alt"), 500); break; }
  }
  root.querySelectorAll("p,br,div,li,section,article,h1,h2,h3,h4,blockquote,pre,figcaption,figure,hr").forEach(node => { node.before(" "); node.after(" "); });
  return { text: plain(root.textContent ?? ""), image, alt };
}
export function parseLiveBlog(payload: unknown): BlogArticle[] {
  const response = record(payload);
  if (!response || response.status !== "ok" || !Array.isArray(response.items) || response.items.length > MAX_ITEMS) throw new Error("RSS service returned an invalid response");
  const articles: BlogArticle[] = [];
  const seen = new Set<string>();
  for (const raw of response.items) {
    const item = record(raw);
    if (!item) continue;
    const href = mediumArticleHref(item.link) ?? mediumArticleHref(item.guid);
    const title = plain(string(item.title, 1000));
    const publishedAt = timestamp(item.pubDate);
    if (!href || !title || !publishedAt) continue;
    const key = articleKey(href);
    if (seen.has(key)) continue;
    seen.add(key);
    const description = readHtml(string(item.description, MAX_BYTES));
    const enclosure = record(item.enclosure);
    const primaryImage = mediumThumbnailUrl(item.thumbnail) ?? mediumThumbnailUrl(enclosure?.link) ?? mediumThumbnailUrl(enclosure?.url) ?? description.image;
    const content = (!primaryImage || !description.text) ? readHtml(string(item.content, MAX_BYTES)) : undefined;
    const image = primaryImage ?? content?.image;
    const categories = Array.isArray(item.categories) ? [...new Set(item.categories.slice(0, 50).map(value => plain(string(value, 120))).filter(Boolean))].slice(0, 20) : [];
    articles.push({ id: `live-${storyId(href) ?? encodeURIComponent(key)}`, title, href, publishedAt, description: excerpt(description.text || content?.text || ""), image: blogImage(image, (image === description.image ? description.alt : image === content?.image ? content?.alt : undefined) || `${title} thumbnail`), categories });
  }
  if (response.items.length && !articles.length) throw new Error("RSS response contained no valid Medium articles");
  return articles;
}
/** Preserve authored records/IDs and locally optimized images, append newly published posts. */
export function mergeBlogArticles(saved: readonly BlogArticle[], live: readonly BlogArticle[]): BlogArticle[] {
  const merged = new Map<string, BlogArticle>();
  for (const article of saved) { const key = articleKey(article.href); if (!merged.has(key)) merged.set(key, article); }
  for (const article of live) {
    const key = articleKey(article.href), existing = merged.get(key);
    if (!existing) merged.set(key, article);
    else if (existing.image.kind === "fallback" && article.image.kind === "image") merged.set(key, { ...existing, image: article.image });
  }
  return [...merged.values()].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt) || a.id.localeCompare(b.id));
}
async function boundedJson(response: Response): Promise<unknown> {
  if (!response.ok) throw new Error(`RSS service HTTP ${response.status}`);
  const type = response.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json" && !type?.endsWith("+json")) throw new Error("RSS service did not return JSON");
  if (Number(response.headers.get("content-length") ?? 0) > MAX_BYTES) throw new Error("RSS response too large");
  if (!response.body) throw new Error("RSS response was empty");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let size = 0, text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) { await reader.cancel(); throw new Error("RSS response too large"); }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } finally { reader.releaseLock(); }
}
async function fetchArticles(rss: string): Promise<BlogArticle[]> {
  const endpoint = new URL(API);
  endpoint.searchParams.set("rss_url", feedUrl(rss));
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(endpoint.href, { signal: controller.signal, credentials: "omit", referrerPolicy: "no-referrer", redirect: "error", cache: "no-store", headers: { Accept: "application/json" } });
    return parseLiveBlog(await boundedJson(response));
  } finally { clearTimeout(timeout); }
}
interface FeedCache { last?: readonly BlogArticle[]; fetchedAt?: number; pending?: Promise<readonly BlogArticle[]>; }
const feeds = new Map<string, FeedCache>();
export function lastLiveArticles(rss: string): readonly BlogArticle[] { return feeds.get(rss)?.last ?? []; }
/** One bounded request shared by simultaneous mounts and React Strict Mode. */
export function loadLiveArticles(rss: string, force = false): Promise<readonly BlogArticle[]> {
  const cache = feeds.get(rss) ?? {};
  feeds.set(rss, cache);
  if (cache.pending) return cache.pending;
  if (!force && cache.last && cache.fetchedAt && Date.now() - cache.fetchedAt < REUSE_MS) return Promise.resolve(cache.last);
  cache.pending = fetchArticles(rss).then(articles => {
    // Retain posts already observed in this document even after RSS truncation.
    cache.last = mergeBlogArticles(cache.last ?? [], articles);
    cache.fetchedAt = Date.now();
    return cache.last;
  }).finally(() => { cache.pending = undefined; });
  return cache.pending;
}
