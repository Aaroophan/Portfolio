import { z } from "zod";
import { isLocalAssetPath, isMediaSource, safeHref, safeHttps, safeEmail, telephoneDigits, mailtoAddress, whatsappNumber, hasCredentialQuery } from "../lib/urls.ts";

export const sectionKeys = ["home", "about", "experience", "projects", "skills", "blog", "education", "references", "contact"] as const;
const requiredText = z.string().refine(s => s.trim().length > 0, "Expected nonblank text");
const text = z.string();
const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase stable IDs with hyphens").max(160);
const slug = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/, "Expected a safe case-sensitive owner route segment")
  .refine(s => !["images", "media", "icons", "scenes", "share", "_next"].includes(s.toLowerCase()), "Reserved route segment");
const href = text.refine(safeHref, "Expected an approved HTTPS, mailto or tel destination without credentials");
const https = text.refine(s => safeHttps(s) && !hasCredentialQuery(s), "Expected HTTPS URL without credentials");
// An empty optional project link means it was not provided; populated URLs remain strict.
const optionalIdentityHttps = z.preprocess(value => typeof value === "string" && value.trim() === "" ? undefined : value, https.optional());
const media = text.refine(isMediaSource, "Expected safe local asset path or HTTPS media URL without credentials");
const optionalMedia = media.nullish();
const legacyDate = z.strictObject({ $date: z.iso.datetime({ offset: true }) });
const legacy = { URL: slug.optional(), UpdatedAt: legacyDate.optional(), CreatedAt: legacyDate.optional() };
const identified = { Id: id.optional() };
const link = z.strictObject({ ...identified, Name: requiredText, Icon: text, Href: href });
const highlight = z.strictObject({ ...identified, Title: requiredText, Description: text, Icon: text });
const skillTuple = z.union([z.tuple([media, requiredText, text]), z.tuple([media, requiredText, text, id])]);
const skillLane = z.union([z.tuple([requiredText, text, z.array(skillTuple)]), z.tuple([requiredText, text, z.array(skillTuple), id])]);
const projectLane = z.union([z.tuple([requiredText, text, z.array(requiredText)]), z.tuple([requiredText, text, z.array(requiredText), id])]);
const article = z.strictObject({ ...identified, Title: requiredText, Href: https, Description: text, PublishedAt: z.iso.datetime({ offset: true }), Image: optionalMedia, ImageAlt: text.optional(), Categories: z.array(requiredText).optional() });
const sectionSEO = z.strictObject({ Title: requiredText.optional(), Description: requiredText.optional() });
const sectionKey = z.enum(sectionKeys);
const site = z.strictObject({
  Origin: https.refine(s => { if (!safeHttps(s)) return false; const u = new URL(s); return u.pathname === "/" && !u.search && !u.hash && !u.port; }, "Expected an HTTPS origin, not a route or query"),
  OriginApproved: z.boolean().default(false), Brand: requiredText, Language: text.regex(/^[a-zA-Z]{2,3}(?:-[a-zA-Z0-9]{2,8})*$/), ThemeDefault: z.enum(["system", "light", "dark"]),
  ProfileImage: optionalMedia, Favicon: text.refine(isLocalAssetPath, "Favicon must be local"), ShareImage: optionalMedia, Poster: optionalMedia,
  SEO: sectionSEO.optional(),
  Identity: z.strictObject({
    AlternateName: requiredText.optional(), JobTitles: z.array(requiredText).default([]), Keywords: z.array(requiredText).default([]),
    Profiles: z.array(https).default([]), AdditionalWorks: z.array(z.strictObject({ Name: requiredText, URL: optionalIdentityHttps, Repository: optionalIdentityHttps })).default([]),
  }).optional(), FooterAuthorHref: href, FooterCredit: requiredText, FooterLinkOrder: z.array(id),
  Navigation: z.array(z.strictObject({ Key: sectionKey, Label: requiredText, Icon: text.optional() })),
  Labels: z.strictObject({ CaseFile: requiredText, CaseFileNumber: requiredText, RenderMode: requiredText, SectionId: requiredText, TargetId: requiredText, Info: requiredText, ReferenceContactUnavailable: requiredText, ArchiveEmpty: requiredText }),
  SectionSEO: z.partialRecord(sectionKey, sectionSEO).default({}),
});
const presentation = z.strictObject({
  MotionDefault: z.enum(["full", "balanced", "reduced"]).default("full"), HeroHoldMs: z.number().int().min(3000).max(15000).default(5000), HeroFadeMs: z.number().int().min(200).max(2000).default(1000),
  DecorativeScenes: z.boolean().default(true), AnimatedFavicon: z.boolean().default(true), ParticleDensity: z.enum(["off", "low", "balanced"]).default("balanced"), ProjectJourney: z.boolean().default(true), DefaultProjectLane: z.union([z.literal("all"), id]).default("all"), SkillsMode: z.enum(["stream", "orbit"]).default("stream"),
});

export const portfolioSchema = z.strictObject({
  SchemaVersion: z.literal(1), Site: site, Presentation: presentation.optional(),
  User: z.strictObject({ Name: requiredText, PortfolioURL: slug, Email: text.refine(safeEmail, "Invalid legacy email").optional(), Image: optionalMedia, Provider: text.optional(), Role: text.optional(), CreatedAt: legacyDate.optional(), UpdatedAt: legacyDate.optional() }),
  Hero: z.strictObject({ ...legacy, ID: text.optional(), Title: requiredText, Image: media, Greeting: requiredText, Name: requiredText, Tagline: requiredText, Tags: z.array(requiredText), Links: z.array(link), Backgrounds: z.array(media), Images: z.array(media), Greetings: z.strictObject({ morning: requiredText, afternoon: requiredText, lateAfternoon: requiredText, evening: requiredText }).optional() }),
  About: z.strictObject({ ...legacy, Title: requiredText, Tagline: requiredText, About: z.strictObject({ Description: requiredText, Image: media }),
    Values: z.array(z.strictObject({ id: id.optional(), title: requiredText, description: text, icon: text, color: text })),
    Interests: z.array(z.strictObject({ id: id.optional(), name: requiredText, level: z.number().finite().min(0).max(100), icon: text, color: text })),
    FunFacts: z.array(z.strictObject({ id: id.optional(), icon: text, fact: requiredText, color: text })),
    Day: z.array(z.strictObject({ id: id.optional(), time: requiredText, activity: requiredText, color: text })),
    TabLabels: z.strictObject({ about: requiredText, values: requiredText, interests: requiredText, trivia: requiredText }),
    ProfileSkills: z.array(requiredText).default([]), DayLabel: requiredText.default("Typical Day"),
  }),
  Experience: z.strictObject({ ...legacy, Title: requiredText, Experiences: z.array(z.strictObject({ ...identified, Image: optionalMedia, Title: requiredText, Company: requiredText, JobType: requiredText, Location: requiredText, LocationType: requiredText, Date: requiredText, Description: z.array(text) })) }),
  Education: z.strictObject({ ...legacy, Title: requiredText, Educations: z.array(z.strictObject({ ...identified, Image: optionalMedia, Name: requiredText, Title: requiredText, Date: requiredText, Description: z.array(text) })) }),
  Skills: z.strictObject({ ...legacy, Title: requiredText, Description: text, Guidance: text, Highlights: z.array(highlight), Skills: z.array(skillLane) }),
  Projects: z.strictObject({ ...legacy, Title: requiredText, Description: text, Guidance: text, Highlights: z.array(highlight), Lanes: z.array(projectLane), Projects: z.array(z.strictObject({ ...identified, Image: optionalMedia, ImageAlt: text.optional(), Name: requiredText, Links: z.array(link), Date: requiredText, Description: text, Skills: text })) }),
  Blogs: z.strictObject({ ...legacy, Title: requiredText, RSS: https, LiveRefresh: z.boolean().default(true), ProfileHref: https.optional(), Description: text.optional(), Guidance: text.optional(), EmptyMessage: requiredText, Articles: z.array(article).default([]), RefreshedAt: z.iso.datetime({ offset: true }).optional() }),
  References: z.strictObject({ ...legacy, Title: requiredText, References: z.array(z.strictObject({ ...identified, Name: requiredText, Education: text.nullish(), Job: requiredText, Company: requiredText, Phone: text.optional().refine(s => s === undefined || s === "" || !!telephoneDigits(s), "Invalid telephone number"), Email: text.optional().refine(s => s === undefined || s === "" || safeEmail(s), "Invalid email address"), PublishContact: z.boolean().default(false) })) }),
  Contact: z.strictObject({ ...legacy, Title: requiredText, ComposeLabel: requiredText, Contact: z.strictObject({ Email: href.refine(s => !!mailtoAddress(s), "Expected mailto address").optional(), Phone: href.refine(s => !!whatsappNumber(s) || s.startsWith("tel:"), "Expected WhatsApp or telephone link").optional(), Location: requiredText.optional(), Message: requiredText, MapHref: https.optional() }) }),
}).superRefine((input, ctx) => {
  const issue = (path: (string | number)[], message: string) => ctx.addIssue({ code: "custom", path, message });
  const sections = ["Hero", "About", "Experience", "Education", "Skills", "Projects", "Blogs", "References", "Contact"] as const;
  for (const section of sections) if (input[section].URL !== undefined && input[section].URL !== input.User.PortfolioURL) issue([section, "URL"], "Must match User.PortfolioURL exactly");
  if (input.Site.Navigation.length !== sectionKeys.length || input.Site.Navigation.some((n, i) => n.Key !== sectionKeys[i])) issue(["Site", "Navigation"], "Provide each of the nine original section keys in canonical order");
  const unique = (values: readonly string[], path: (string | number)[]) => {
    const seen = new Set<string>(); values.forEach((value, i) => { const key = value.trim(); if (seen.has(key)) issue([...path, i], "Duplicate value"); seen.add(key); });
  };
  unique(input.Projects.Projects.map(p => p.Name), ["Projects", "Projects"]);
  const skillNames = new Set(input.Skills.Skills.flatMap(lane => lane[2].map(skill => skill[1])));
  unique(input.About.ProfileSkills, ["About", "ProfileSkills"]);
  input.About.ProfileSkills.forEach((name, i) => { if (!skillNames.has(name)) issue(["About", "ProfileSkills", i], "Unknown skill name; use an existing Skills.Skills name"); });
  unique(input.Site.FooterLinkOrder, ["Site", "FooterLinkOrder"]);
  const projectNames = new Set(input.Projects.Projects.map(p => p.Name));
  input.Projects.Lanes.forEach((lane, i) => { unique(lane[2], ["Projects", "Lanes", i, 2]); lane[2].forEach((name, j) => { if (!projectNames.has(name)) issue(["Projects", "Lanes", i, 2, j], "Unknown project name"); }); });
  input.References.References.forEach((r, i) => { if (!r.PublishContact && (r.Email || r.Phone)) issue(["References", "References", i], "Remove private contact fields or set PublishContact only after explicit consent"); });
});

export type PortfolioInput = z.infer<typeof portfolioSchema>;
export function jsonPath(path: readonly PropertyKey[]): string {
  return path.reduce<string>((result, part) => typeof part === "number" ? `${result}[${part}]` : `${result}${result ? "." : ""}${String(part)}`, "") || "portfolio.json";
}
export function parsePortfolio(raw: unknown): PortfolioInput {
  const result = portfolioSchema.safeParse(raw);
  if (!result.success) throw new Error(`Invalid portfolio.json:\n${result.error.issues.map(i => `${jsonPath(i.path)}: ${i.message}`).join("\n")}`);
  return result.data;
}
