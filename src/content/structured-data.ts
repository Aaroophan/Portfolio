import "server-only";
import type { Portfolio, SectionKey } from "./types";
import { canonicalSectionUrl } from "@/lib/routes";

const serialize = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
const entityIds = (p: Portfolio) => ({ person: `${p.site.origin}/#person`, website: `${p.site.origin}/#website` });

/** Identity is defined once in the root layout; pages refer to its stable ID. */
export function personJsonLd(portfolio: Portfolio): string | undefined {
  const { site, hero, about, owner, education } = portfolio;
  if (!site.originApproved) return;
  const ids = entityIds(portfolio);
  const url = canonicalSectionUrl(site.origin, owner.slug, "home");
  const profile = site.profileImage;
  const image = profile.kind === "image" && profile.src.startsWith("/") ? new URL(profile.src, site.origin).href : undefined;
  const isQualification = (title: string) => /^(?:bsc|msc|ba|ma|phd|bachelor|master|doctor|higher diploma)\b/i.test(title);
  const isCurrent = (date: string) => /present|progress|expected/i.test(date);
  const schools = [...new Set(education.educations.filter(e => isQualification(e.title) && !isCurrent(e.dateLabel)).map(e => e.institution))];
  const currentSchools = [...new Set(education.educations.filter(e => isQualification(e.title) && isCurrent(e.dateLabel)).map(e => e.institution))];
  const organizations = (names: readonly string[]) => names.map(name => ({ "@type": "EducationalOrganization", name }));
  const person = { "@type": "Person", "@id": ids.person, name: hero.name, alternateName: site.identity.alternateName, url, description: site.seo.description ?? about.tagline,
    ...(image ? { image } : {}), ...(site.identity.jobTitles.length ? { jobTitle: site.identity.jobTitles } : {}),
    sameAs: [...new Set(site.identity.profiles.length ? site.identity.profiles : site.socialProfiles.map(link => link.href))],
    ...(schools.length ? { alumniOf: organizations(schools) } : {}), ...(currentSchools.length ? { affiliation: organizations(currentSchools) } : {}) };
  const website = { "@type": "WebSite", "@id": ids.website, name: `${hero.name} | Portfolio`, alternateName: `${site.identity.alternateName} Portfolio`, url: site.origin + "/", publisher: { "@id": ids.person }, inLanguage: site.language };
  return serialize({ "@context": "https://schema.org", "@graph": [person, website] });
}

/** Projects are works, not alternate identities of their creator. */
export function sectionJsonLd(portfolio: Portfolio, section: SectionKey): string | undefined {
  const { site, owner, hero } = portfolio;
  if (!site.originApproved) return;
  const ids = entityIds(portfolio);
  const url = canonicalSectionUrl(site.origin, owner.slug, section);
  const profilePage = section === "home" || section === "about";
  const page = { "@type": profilePage ? "ProfilePage" : "WebPage", "@id": `${url}#page`, url,
    name: site.sectionSEO[section]?.title ?? (section === "home" ? site.seo.title ?? hero.name : `${portfolio.sectionTitles[section]} | ${hero.name}`),
    ...(site.sectionSEO[section]?.description ? { description: site.sectionSEO[section]?.description } : {}),
    isPartOf: { "@id": ids.website }, about: { "@id": ids.person }, ...(profilePage ? { mainEntity: { "@id": ids.person } } : {}), inLanguage: site.language };
  if (section !== "home" && section !== "projects") return serialize({ "@context": "https://schema.org", ...page });
  const archiveUrl = canonicalSectionUrl(site.origin, owner.slug, "projects");
  const works = portfolio.projects.projects.map(p => {
    const links = [...new Set(p.links.map(link => link.href).filter(href => href.startsWith("https://")))];
    const repository = p.links.find(link => link.icon === "Github")?.href ?? links.find(href => href.startsWith("https://github.com/"));
    const publicUrl = links.find(href => href !== repository && new URL(href).origin !== site.origin);
    return { "@type": repository ? "SoftwareSourceCode" : "CreativeWork", "@id": `${archiveUrl}#project-${p.id}`, name: p.name, creator: { "@id": ids.person }, 
      ...(publicUrl ? { url: publicUrl } : {}), ...(repository ? { codeRepository: repository } : {}), ...(links.filter(href => href !== repository && href !== publicUrl && new URL(href).origin !== site.origin).length ? { subjectOf: links.filter(href => href !== repository && href !== publicUrl && new URL(href).origin !== site.origin).map(href => ({ "@type": "CreativeWork", url: href })) } : {}) };
  });
  const historical = site.identity.additionalWorks.map((work, i) => ({ "@type": work.repository ? "SoftwareSourceCode" : "CreativeWork", "@id": `${archiveUrl}#historical-work-${i + 1}`, name: work.name, creator: { "@id": ids.person }, ...(work.url ? { url: work.url } : {}), ...(work.repository ? { codeRepository: work.repository } : {}) }));
  const itemList = { "@type": "ItemList", "@id": `${archiveUrl}#works`, name: `${hero.name}'s project archive`, itemListElement: works.map((work, i) => ({ "@type": "ListItem", position: i + 1, item: { "@id": work["@id"] } })) };
  // Historic supplied project links are retained as separate works, not counted in the visible archive.
  return serialize({ "@context": "https://schema.org", "@graph": [page, itemList, ...works, ...historical] });
}
