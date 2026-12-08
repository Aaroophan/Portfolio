import "server-only";
import type { Metadata } from "next";
import type { Media, Portfolio, SectionKey } from "./types";
import { getPortfolio } from "./load";
import { canonicalSectionUrl } from "@/lib/routes";

function imageMime(format: Media["variants"][number]["format"]) {
  return format === "ico" ? "image/x-icon" : format === "svg" ? "image/svg+xml" : `image/${format}`;
}
export function faviconVariants(favicon: Media) {
  return favicon.variants.filter(v => v.format === "ico" || v.format === "png" || v.format === "svg");
}
export function faviconMetadata(favicon: Media): Metadata["icons"] {
  const variants = faviconVariants(favicon);
  const apple = variants.find(v => v.format === "png" && v.width === 180 && v.height === 180);
  return {
    icon: variants.length ? variants.filter(v => v.format !== "png" || v.width <= 64).map(v => ({ url: v.src, sizes: `${v.width}x${v.height}`, type: imageMime(v.format) })) : [{ url: favicon.src }],
    ...(apple ? { apple: [{ url: apple.src, sizes: "180x180", type: "image/png" }] } : {}),
  };
}
function descriptionFor(portfolio: Portfolio, section: SectionKey): string {
  const { hero, about, projects, skills, blog, contact, site, sectionTitles } = portfolio;
  const override = site.sectionSEO[section]?.description;
  if (override) return override;
  switch (section) {
    case "home": return site.seo.description ?? hero.tagline;
    case "about": return about.tagline;
    case "projects": return projects.description || `${sectionTitles.projects} — ${hero.name}`;
    case "skills": return skills.description || `${sectionTitles.skills} — ${hero.name}`;
    case "blog": return blog.description || `${blog.title} — ${hero.name}`;
    case "contact": return contact.message;
    default: return `${sectionTitles[section]} — ${hero.name}`;
  }
}
function shareAsset(media: Media | undefined) {
  if (!media || media.kind !== "image") return undefined;
  const variant = media.variants.filter(v => ["jpeg", "png", "webp"].includes(v.format)).sort((a,b) => b.width - a.width)[0];
  return variant ? { url: variant.src, width: variant.width, height: variant.height, alt: media.alt } : undefined;
}
/** The approved domain is the only authority for absolute canonical, sitemap and OG URLs. */
export function portfolioMetadata(section: SectionKey): Metadata {
  const portfolio = getPortfolio();
  const { hero, site, owner, sectionTitles } = portfolio;
  const title = site.sectionSEO[section]?.title ?? (section === "home" ? site.seo.title ?? hero.name : `${sectionTitles[section]} | ${hero.name}`);
  const description = descriptionFor(portfolio, section);
  const canonical = site.originApproved ? canonicalSectionUrl(site.origin, owner.slug, section) : undefined;
  const image = site.originApproved ? shareAsset(site.shareImage ?? site.profileImage) : undefined;
  const openGraph = { title, description, siteName: site.brand, type: "website" as const, ...(canonical ? { url: canonical } : {}), ...(image ? { images: [image] } : {}) };
  return {
    ...(site.originApproved ? { metadataBase: new URL(site.origin) } : {}),
    title: { absolute: title }, description, applicationName: site.brand,
    authors: [{ name: hero.name, ...(canonical ? { url: canonicalSectionUrl(site.origin, owner.slug, "home") } : {}) }],
    ...(canonical ? { alternates: { canonical } } : {}),
    openGraph,
    twitter: { card: image ? "summary_large_image" : "summary", title, description, ...(image ? { images: [{ url: image.url, alt: image.alt }] } : {}) },
    icons: faviconMetadata(site.favicon), manifest: "/manifest.webmanifest",
    // Issue 10 alone lifts development noindex after the full design and owner approval.
    robots: { index: false, follow: false },
  };
}
