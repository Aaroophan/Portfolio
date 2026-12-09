import { createHash } from "node:crypto";
import type { PortfolioInput } from "./schema.ts";
import type { Portfolio, PortfolioLink, Highlight, MediaResolver, MediaRole, MediaRequest, Project, ProjectLane, SkillLane, BlogArticle, SectionModels, SectionKey, NavigationItem } from "./types.ts";
import { fallbackAsset } from "./media.ts";
import { resolveIconName, resolveGradient, resolveSolid } from "../lib/display-tokens.ts";
import { dateLabel, skillChips, nonblankLines, stableId, caseFileNumber, referenceContact, contactDisplay } from "../lib/format.ts";
import { normalizeHref } from "../lib/urls.ts";
import { canonicalArticleUrl } from "../lib/article-url.ts";
import { blogImage } from "../lib/blog-media.ts";
import { skillLogoImage } from "../lib/skill-media.ts";
import { SECTION_ROUTES, sectionHref } from "../lib/routes.ts";

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === "object" && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) deepFreeze(child);
    Object.freeze(value);
  }
  return value;
}

/** Collision checking is scoped to a collection; never use an index as identity. */
function identityScope() {
  const seen = new Set<string>();
  return (explicit: string | undefined, name: string, path: string): string => {
    let id: string;
    try { id = explicit ?? stableId(name); }
    catch { throw new Error(`${path}: cannot derive a stable ID; supply Id`); }
    if (seen.has(id)) throw new Error(`${path}: duplicate stable ID '${id}'; provide distinct explicit IDs`);
    seen.add(id);
    return id;
  };
}
function links(records: PortfolioInput["Hero"]["Links"], path: string): PortfolioLink[] {
  const identity = identityScope();
  return records.map((link, i) => ({ id: identity(link.Id, link.Name, `${path}[${i}]`), name: link.Name, icon: resolveIconName(link.Icon), href: normalizeHref(link.Href), display: contactDisplay(link.Href) }));
}
function highlights(records: PortfolioInput["Skills"]["Highlights"], path: string): Highlight[] {
  const identity = identityScope();
  return records.map((h, i) => ({ id: identity(h.Id, h.Title, `${path}[${i}]`), title: h.Title, description: h.Description, icon: resolveIconName(h.Icon) }));
}

export function normalizePortfolio(input: PortfolioInput, resolveMedia: MediaResolver): Portfolio {
  const asset = (source: string | null | undefined, role: MediaRole, alt: string, path: string, posterSource?: string) => resolveMedia({ source: source ?? null, role, alt, path, posterSource });
  const owner = { slug: input.User.PortfolioURL, name: input.User.Name };
  const h = input.Hero, a = input.About, s = input.Site, p = input.Presentation;
  const heroLinks = links(h.Links, "Hero.Links");
  const heroImage = asset(h.Image, "portrait", h.Name, "Hero.Image");
  const profileImage = s.ProfileImage ? asset(s.ProfileImage, "portrait", h.Name, "Site.ProfileImage") : heroImage;
  const navigation: NavigationItem[] = s.Navigation.map(n => {
    const route = SECTION_ROUTES.find(r => r.key === n.Key);
    if (!route) throw new Error(`Site.Navigation: unknown section '${n.Key}'`);
    return { key: n.Key, label: n.Label, ...(n.Icon ? { icon: resolveIconName(n.Icon) } : {}), href: sectionHref(owner.slug, n.Key), fragment: route.fragment };
  });
  const idValue = identityScope(), idInterest = identityScope(), idFact = identityScope(), idDay = identityScope(), idExp = identityScope(), idEdu = identityScope(), idSkillLane = identityScope(), idSkill = identityScope(), idProject = identityScope(), idLane = identityScope(), idReference = identityScope(), idArticle = identityScope();
  const projects: Project[] = input.Projects.Projects.map((record, i) => {
    const path = `Projects.Projects[${i}]`;
    return { id: idProject(record.Id, record.Name, `${path}.Name`), name: record.Name, image: asset(record.Image, "card", record.ImageAlt ?? `${record.Name} screenshot`, `${path}.Image`), links: links(record.Links, `${path}.Links`), date: dateLabel(record.Date), description: record.Description, skills: skillChips(record.Skills) };
  });
  const projectByName = new Map(projects.map(project => [project.name, project]));
  const projectById = Object.fromEntries(projects.map(project => [project.id, project]));
  const projectLanes: ProjectLane[] = input.Projects.Lanes.map(([title, description, names, explicit], i) => ({
    id: idLane(explicit, title, `Projects.Lanes[${i}][0]`), title, description,
    projectIds: names.map((name, j) => { const project = projectByName.get(name); if (!project) throw new Error(`Projects.Lanes[${i}][2][${j}]: unknown project name`); return project.id; }),
  }));
  if (projectLanes.some(lane => lane.id === "all")) throw new Error("Projects.Lanes: 'all' is reserved for the complete archive");
  const defaultProjectLane = p?.DefaultProjectLane ?? "all";
  if (defaultProjectLane !== "all" && !projectLanes.some(l => l.id === defaultProjectLane)) throw new Error("Presentation.DefaultProjectLane: unknown project lane ID");
  const skillLanes: SkillLane[] = input.Skills.Skills.map(([title, description, records, explicit], i) => {
    const laneId = idSkillLane(explicit, title, `Skills.Skills[${i}][0]`);
    return { id: laneId, title, description, skills: records.map(([source, name, detail, skillId], j) => ({ id: idSkill(skillId, `${laneId}-${name}`, `Skills.Skills[${i}][2][${j}][1]`), icon: skillLogoImage(source, asset(source, "icon", "", `Skills.Skills[${i}][2][${j}][0]`)), name, description: detail })) };
  });
  const seenArticles = new Set<string>();
  const articles: BlogArticle[] = [];
  for (const [i, article] of input.Blogs.Articles.entries()) {
    const key = canonicalArticleUrl(article.Href);
    if (seenArticles.has(key)) continue;
    seenArticles.add(key);
    articles.push({ id: idArticle(article.Id, `article-${createHash("sha256").update(key).digest("hex").slice(0, 20)}`, `Blogs.Articles[${i}].Id`), title: article.Title, href: article.Href, description: article.Description, publishedAt: article.PublishedAt, image: blogImage(article.Image, article.ImageAlt ?? `${article.Title} thumbnail`, asset(article.Image, "card", article.ImageAlt ?? `${article.Title} thumbnail`, `Blogs.Articles[${i}].Image`)), categories: article.Categories ?? [] });
  }
  articles.sort((a,b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const portfolio: Portfolio = {
    owner,
    site: {
      origin: new URL(s.Origin).origin, originApproved: s.OriginApproved, brand: s.Brand, language: s.Language, themeDefault: s.ThemeDefault, profileImage, favicon: asset(s.Favicon, "favicon", "", "Site.Favicon"),
      ...(s.ShareImage ? { shareImage: asset(s.ShareImage, "share", h.Name, "Site.ShareImage") } : {}), ...(s.Poster ? { poster: asset(s.Poster, "background", "", "Site.Poster") } : {}),
      identity: { alternateName: s.Identity?.AlternateName ?? owner.slug, jobTitles: s.Identity?.JobTitles ?? [], keywords: s.Identity?.Keywords ?? [], profiles: s.Identity?.Profiles ?? [], additionalWorks: (s.Identity?.AdditionalWorks ?? []).map(work => ({ name: work.Name, url: work.URL, repository: work.Repository })) },
      seo: { title: s.SEO?.Title ?? h.Name, description: s.SEO?.Description ?? a.Tagline },
      socialProfiles: heroLinks.filter(link => ["Linkedin", "Github", "Instagram", "PenLine"].includes(link.icon) && link.href.startsWith("https://")),
      sectionSEO: Object.fromEntries(Object.entries(s.SectionSEO).map(([key, seo]) => [key, { title: seo?.Title, description: seo?.Description }])),
      labels: { caseFile: s.Labels.CaseFile, caseFileNumber: s.Labels.CaseFileNumber, renderMode: s.Labels.RenderMode, sectionId: s.Labels.SectionId, targetId: s.Labels.TargetId, info: s.Labels.Info, referenceContactUnavailable: s.Labels.ReferenceContactUnavailable, archiveEmpty: s.Labels.ArchiveEmpty },
    },
    presentation: { motionDefault: p?.MotionDefault ?? "full", heroHoldMs: p?.HeroHoldMs ?? 5000, heroFadeMs: p?.HeroFadeMs ?? 1000, decorativeScenes: p?.DecorativeScenes ?? true, animatedFavicon: p?.AnimatedFavicon ?? true, particleDensity: p?.ParticleDensity ?? "balanced", projectJourney: p?.ProjectJourney ?? true, defaultProjectLane, skillsMode: p?.SkillsMode ?? "stream" },
    navigation,
    footer: { brand: s.Brand, credit: s.FooterCredit, authorName: h.Name, authorHref: s.FooterAuthorHref, image: profileImage, homeLink: { id: "portfolio", name: "Portfolio", icon: "User", href: sectionHref(owner.slug, "home"), display: h.Name }, links: s.FooterLinkOrder.flatMap(id => { const link = heroLinks.find(l => l.id === id); return link ? [{ ...link, icon: link.icon === "Smartphone" ? "Phone" as const : link.icon }] : []; }) },
    hero: { title: h.Title, greeting: h.Greeting, name: h.Name, tagline: h.Tagline, image: heroImage, tags: h.Tags, links: heroLinks, backgrounds: h.Backgrounds.map((src, i) => asset(src, "background", "", `Hero.Backgrounds[${i}]`, s.Poster ?? h.Backgrounds.find(src => src.startsWith("/") && !/\.mp4$/i.test(src)) ?? h.Image)), images: h.Images.map((src, i) => asset(src, "portrait", h.Name, `Hero.Images[${i}]`, h.Image)), greetings: h.Greetings, caseFileNumber: caseFileNumber(h.Name) },
    about: { title: a.Title, tagline: a.Tagline, biography: { description: a.About.Description, image: asset(a.About.Image, "portrait", h.Name, "About.About.Image") },
      values: a.Values.map((v, i) => ({ id: idValue(v.id, v.title, `About.Values[${i}].title`), title: v.title, description: v.description, icon: resolveIconName(v.icon), color: resolveGradient(v.color) })),
      interests: a.Interests.map((v, i) => ({ id: idInterest(v.id, v.name, `About.Interests[${i}].name`), name: v.name, level: v.level, icon: resolveIconName(v.icon), color: resolveGradient(v.color) })),
      funFacts: a.FunFacts.map((v, i) => ({ id: idFact(v.id, v.fact, `About.FunFacts[${i}].fact`), fact: v.fact, icon: resolveIconName(v.icon), color: resolveGradient(v.color) })),
      day: a.Day.map((v, i) => ({ id: idDay(v.id, v.time, `About.Day[${i}].time`), time: v.time, activity: v.activity, color: resolveSolid(v.color) })), tabLabels: a.TabLabels, profileSkills: a.ProfileSkills, dayLabel: a.DayLabel },
    experience: { title: input.Experience.Title, experiences: input.Experience.Experiences.map((v, i) => ({ id: idExp(v.Id, `${v.Company}-${v.Title}`, `Experience.Experiences[${i}]`), logo: asset(v.Image, "logo", "", `Experience.Experiences[${i}].Image`), title: v.Title, company: v.Company, jobType: v.JobType, location: v.Location, locationType: v.LocationType, dateLabel: dateLabel(v.Date), achievements: nonblankLines(v.Description) })) },
    education: { title: input.Education.Title, educations: input.Education.Educations.map((v, i) => ({ id: idEdu(v.Id, `${v.Name}-${v.Title}`, `Education.Educations[${i}]`), logo: asset(v.Image, "logo", "", `Education.Educations[${i}].Image`), institution: v.Name, title: v.Title, dateLabel: dateLabel(v.Date), details: nonblankLines(v.Description) })) },
    skills: { title: input.Skills.Title, description: input.Skills.Description, guidance: input.Skills.Guidance, highlights: highlights(input.Skills.Highlights, "Skills.Highlights"), lanes: skillLanes },
    projects: { title: input.Projects.Title, description: input.Projects.Description, guidance: input.Projects.Guidance, highlights: highlights(input.Projects.Highlights, "Projects.Highlights"), lanes: projectLanes, projects, byId: projectById },
    blog: { title: input.Blogs.Title, rss: input.Blogs.RSS, liveRefresh: input.Blogs.LiveRefresh, profileHref: input.Blogs.ProfileHref ?? heroLinks.find(l => l.id === "medium")?.href, description: input.Blogs.Description, guidance: input.Blogs.Guidance, emptyMessage: input.Blogs.EmptyMessage, articles, refreshedAt: input.Blogs.RefreshedAt },
    references: { title: input.References.Title, references: input.References.References.map((v, i) => ({ id: idReference(v.Id, v.Name, `References.References[${i}].Name`), name: v.Name, education: v.Education?.trim() || undefined, job: v.Job, company: v.Company, publishContact: v.PublishContact, ...(v.PublishContact ? { contact: referenceContact(true, v.Email, v.Phone) } : {}) })), unavailableMessage: s.Labels.ReferenceContactUnavailable, requestHref: sectionHref(owner.slug, "contact") },
    contact: { title: input.Contact.Title, email: input.Contact.Contact.Email ? { href: normalizeHref(input.Contact.Contact.Email), display: contactDisplay(input.Contact.Contact.Email) } : undefined, phone: input.Contact.Contact.Phone ? { href: normalizeHref(input.Contact.Contact.Phone), display: contactDisplay(input.Contact.Contact.Phone) } : undefined, location: input.Contact.Contact.Location, message: input.Contact.Contact.Message, mapHref: input.Contact.Contact.MapHref, composeLabel: input.Contact.ComposeLabel },
    sectionTitles: { home: h.Name, about: a.Title, experience: input.Experience.Title, education: input.Education.Title, projects: input.Projects.Title, skills: input.Skills.Title, blog: input.Blogs.Title, references: input.References.Title, contact: input.Contact.Title },
  };
  return deepFreeze(portfolio);
}

/** Walk the same projection used by routes, not a second hand-maintained media list. */
export function collectMediaRequests(input: PortfolioInput): readonly MediaRequest[] {
  const requests: MediaRequest[] = [];
  normalizePortfolio(input, request => { requests.push(request); return { ...fallbackAsset, alt: request.alt }; });
  return requests;
}

export function selectSection<K extends SectionKey>(portfolio: Portfolio, section: K): SectionModels[K] {
  const sections: SectionModels = { home: portfolio.hero, about: portfolio.about, experience: portfolio.experience, projects: portfolio.projects, skills: portfolio.skills, blog: portfolio.blog, education: portfolio.education, references: portfolio.references, contact: portfolio.contact };
  return sections[section];
}
