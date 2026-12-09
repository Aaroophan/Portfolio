import type { GradientToken, IconName, SolidToken } from "../lib/display-tokens.ts";

export type SectionKey = "home" | "about" | "experience" | "projects" | "skills" | "blog" | "education" | "references" | "contact";
export type MediaRole = "portrait" | "background" | "logo" | "card" | "icon" | "favicon" | "share";
export type ImageFormat = "webp" | "avif" | "jpeg" | "png" | "svg" | "ico";
export interface ImageVariant { readonly src: string; readonly format: ImageFormat; readonly width: number; readonly height: number; readonly bytes: number; }
export interface MediaAsset {
  readonly kind: "image" | "video" | "fallback";
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly variants: readonly ImageVariant[];
  readonly poster?: string;
  readonly posterVariants?: readonly ImageVariant[];
  readonly duration?: number;
  readonly fallback?: string;
}
export interface Media extends MediaAsset { readonly alt: string; }
export interface MediaRequest { readonly source: string | null; readonly role: MediaRole; readonly alt: string; readonly path: string; readonly posterSource?: string; }
export type MediaResolver = (request: MediaRequest) => Media;
export interface PortfolioLink { readonly id: string; readonly name: string; readonly icon: IconName; readonly href: string; readonly display: string; }
export interface Highlight { readonly id: string; readonly title: string; readonly description: string; readonly icon: IconName; }
export interface Skill { readonly id: string; readonly icon: Media; readonly name: string; readonly description: string; }
export interface SkillLane { readonly id: string; readonly title: string; readonly description: string; readonly skills: readonly Skill[]; }
export interface Project { readonly id: string; readonly name: string; readonly image: Media; readonly links: readonly PortfolioLink[]; readonly date: string; readonly description: string; readonly skills: readonly string[]; }
export interface ProjectLane { readonly id: string; readonly title: string; readonly description: string; readonly projectIds: readonly string[]; }
export interface Experience { readonly id: string; readonly logo: Media; readonly title: string; readonly company: string; readonly jobType: string; readonly location: string; readonly locationType: string; readonly dateLabel: string; readonly achievements: readonly string[]; }
export interface Education { readonly id: string; readonly logo: Media; readonly institution: string; readonly title: string; readonly dateLabel: string; readonly details: readonly string[]; }
export interface ContactLink { readonly href: string; readonly display: string; }
export interface Reference { readonly id: string; readonly name: string; readonly education?: string; readonly job: string; readonly company: string; readonly publishContact: boolean; readonly contact?: { readonly email?: ContactLink; readonly phone?: ContactLink }; }
export interface BlogArticle { readonly id: string; readonly title: string; readonly href: string; readonly description: string; readonly publishedAt: string; readonly image: Media; readonly categories: readonly string[]; }
export interface NavigationItem { readonly key: SectionKey; readonly label: string; readonly icon?: IconName; readonly href: string; readonly fragment: string; }
export interface Seo { readonly title?: string; readonly description?: string; }
export interface Identity { readonly alternateName: string; readonly jobTitles: readonly string[]; readonly keywords: readonly string[]; readonly profiles: readonly string[]; readonly additionalWorks: readonly { readonly name: string; readonly url?: string; readonly repository?: string }[]; }
export interface Site { readonly identity: Identity; readonly origin: string; readonly originApproved: boolean; readonly brand: string; readonly language: string; readonly themeDefault: "system" | "light" | "dark"; readonly profileImage: Media; readonly favicon: Media; readonly shareImage?: Media; readonly poster?: Media; readonly seo: Seo; readonly socialProfiles: readonly PortfolioLink[]; readonly sectionSEO: Readonly<Partial<Record<SectionKey, Seo>>>; readonly labels: { readonly caseFile: string; readonly caseFileNumber: string; readonly renderMode: string; readonly sectionId: string; readonly targetId: string; readonly info: string; readonly referenceContactUnavailable: string; readonly archiveEmpty: string }; }
export interface Presentation { readonly motionDefault: "full" | "balanced" | "reduced"; readonly heroHoldMs: number; readonly heroFadeMs: number; readonly decorativeScenes: boolean; readonly animatedFavicon: boolean; readonly particleDensity: "off" | "low" | "balanced"; readonly projectJourney: boolean; readonly defaultProjectLane: string; readonly skillsMode: "stream" | "orbit"; }
export interface Hero { readonly title: string; readonly greeting: string; readonly name: string; readonly tagline: string; readonly image: Media; readonly tags: readonly string[]; readonly links: readonly PortfolioLink[]; readonly backgrounds: readonly Media[]; readonly images: readonly Media[]; readonly greetings?: Readonly<Record<"morning"|"afternoon"|"lateAfternoon"|"evening", string>>; readonly caseFileNumber: string; }
export interface About { readonly title: string; readonly tagline: string; readonly biography: { readonly description: string; readonly image: Media }; readonly values: readonly { readonly id: string; readonly title: string; readonly description: string; readonly icon: IconName; readonly color: GradientToken }[]; readonly interests: readonly { readonly id: string; readonly name: string; readonly level: number; readonly icon: IconName; readonly color: GradientToken }[]; readonly funFacts: readonly { readonly id: string; readonly icon: IconName; readonly fact: string; readonly color: GradientToken }[]; readonly day: readonly { readonly id: string; readonly time: string; readonly activity: string; readonly color: SolidToken }[]; readonly tabLabels: Readonly<Record<"about"|"values"|"interests"|"trivia", string>>; readonly profileSkills: readonly string[]; readonly dayLabel: string; }
export interface Portfolio {
  readonly owner: { readonly slug: string; readonly name: string };
  readonly site: Site;
  readonly presentation: Presentation;
  readonly navigation: readonly NavigationItem[];
  readonly footer: { readonly brand: string; readonly credit: string; readonly authorName: string; readonly authorHref: string; readonly image: Media; readonly homeLink: PortfolioLink; readonly links: readonly PortfolioLink[] };
  readonly hero: Hero;
  readonly about: About;
  readonly experience: { readonly title: string; readonly experiences: readonly Experience[] };
  readonly education: { readonly title: string; readonly educations: readonly Education[] };
  readonly skills: { readonly title: string; readonly description: string; readonly guidance: string; readonly highlights: readonly Highlight[]; readonly lanes: readonly SkillLane[] };
  readonly projects: { readonly title: string; readonly description: string; readonly guidance: string; readonly highlights: readonly Highlight[]; readonly lanes: readonly ProjectLane[]; readonly projects: readonly Project[]; readonly byId: Readonly<Record<string, Project>> };
  readonly blog: { readonly title: string; readonly rss: string; readonly liveRefresh: boolean; readonly profileHref?: string; readonly description?: string; readonly guidance?: string; readonly emptyMessage: string; readonly articles: readonly BlogArticle[]; readonly refreshedAt?: string };
  readonly references: { readonly title: string; readonly references: readonly Reference[]; readonly unavailableMessage: string; readonly requestHref: string };
  readonly contact: { readonly title: string; readonly email?: ContactLink; readonly phone?: ContactLink; readonly location?: string; readonly message: string; readonly mapHref?: string; readonly composeLabel: string };
  readonly sectionTitles: Readonly<Record<SectionKey, string>>;
}
export type SectionModels = { home: Hero; about: About; experience: Portfolio["experience"]; projects: Portfolio["projects"]; skills: Portfolio["skills"]; blog: Portfolio["blog"]; education: Portfolio["education"]; references: Portfolio["references"]; contact: Portfolio["contact"] };
