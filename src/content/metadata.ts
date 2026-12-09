import "server-only";
import type { Metadata } from "next";
import type { Media, Portfolio, SectionKey } from "./types";
import { getPortfolio } from "./load";
import { mayIndex } from "./publication";
import socialCard from "./generated/social-card.json";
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
    shortcut: [{ url: favicon.src }],
    ...(apple ? { apple: [{ url: apple.src, sizes: "180x180", type: "image/png" }] } : {}),
  };
}
function descriptionFor(portfolio: Portfolio, section: SectionKey): string {
  const { hero, about, projects, skills, blog, contact, site, sectionTitles } = portfolio;
  const override = site.sectionSEO[section]?.description;
  if (override) return override;
  switch (section) {
    case "home": return site.seo.description ?? about.tagline;
    case "about": return about.tagline;
    case "projects": return projects.description || `${sectionTitles.projects} — ${hero.name}`;
    case "skills": return skills.description || `${sectionTitles.skills} — ${hero.name}`;
    case "blog": return blog.description || `${blog.title} — ${hero.name}`;
    case "contact": return contact.message;
    default: return `${sectionTitles[section]} — ${hero.name}`;
  }
}
/** The approved domain is the only authority for absolute canonical, sitemap and OG URLs. */
export function portfolioMetadata(section: SectionKey): Metadata {
  const portfolio = getPortfolio();
  const { hero, site, owner, sectionTitles } = portfolio;
  const title = site.sectionSEO[section]?.title ?? (section === "home" ? site.seo.title ?? hero.name : `${sectionTitles[section]} | ${hero.name}`);
  const description = descriptionFor(portfolio, section);
  const canonical = site.originApproved ? canonicalSectionUrl(site.origin, owner.slug, section) : undefined;
  const image = site.originApproved ? { url: socialCard.src, width: socialCard.width, height: socialCard.height, alt: socialCard.alt } : undefined;
  const indexable = mayIndex(site.originApproved);
  const openGraph = { title, description, siteName: `${hero.name} | Portfolio`, locale: "en_US", type: "website" as const, ...(canonical ? { url: canonical } : {}), ...(image ? { images: [image] } : {}) };
  return {
    ...(site.originApproved ? { metadataBase: new URL(site.origin) } : {}),
    title: { absolute: title }, description, applicationName: `${hero.name} | Portfolio`,
    keywords: [...site.identity.keywords], creator: hero.name, publisher: hero.name, category: "technology",
    formatDetection: { email: false, address: false, telephone: false },
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION.trim() } } : {}),
    authors: [{ name: hero.name, ...(canonical ? { url: canonicalSectionUrl(site.origin, owner.slug, "home") } : {}) }],
    ...(canonical ? { alternates: { canonical } } : {}),
    openGraph,
    twitter: { card: image ? "summary_large_image" : "summary", title, description, creator: `@${site.identity.alternateName}`, ...(image ? { images: [{ url: image.url, alt: image.alt }] } : {}) },
    icons: faviconMetadata(site.favicon), manifest: "/manifest.webmanifest",
    robots: { index: indexable, follow: indexable, googleBot: indexable ? { index: true, follow: true, "max-video-preview": -1, "max-image-preview": "large", "max-snippet": -1 } : { index: false, follow: false } },
  };
}
