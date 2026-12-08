import type { SectionKey } from "../content/types.ts";

/** Fixed route grammar (design policy); content supplies the owner slug. */
export const SECTION_ROUTES = Object.freeze([
  { key: "home", suffix: "", fragment: "Hero" },
  { key: "about", suffix: "About", fragment: "about" },
  { key: "experience", suffix: "Experience", fragment: "Experience" },
  { key: "projects", suffix: "Projects", fragment: "Projects" },
  { key: "skills", suffix: "Skills", fragment: "Skills" },
  { key: "blog", suffix: "Blog", fragment: "Blog" },
  { key: "education", suffix: "Education", fragment: "Education" },
  { key: "references", suffix: "References", fragment: "References" },
  { key: "contact", suffix: "Contact", fragment: "Contact" },
] as const satisfies readonly { key: SectionKey; suffix: string; fragment: string }[]);

export function sectionHref(slug: string, section: SectionKey): string {
  const route = SECTION_ROUTES.find((candidate) => candidate.key === section);
  if (!route) throw new Error(`Unknown section: ${section}`);
  return `/${slug}/${route.suffix ? `${route.suffix}/` : ""}`;
}

export const REFERENCE_ALIAS = "Reference";

/** Normalize only the optional directory slash, never case or unknown suffixes. */
export function directoryPath(pathname: string): string {
  return pathname === "/" ? "/" : `${pathname.replace(/\/$/, "")}/`;
}
export function sectionFromPath(slug: string, pathname: string): SectionKey | undefined {
  const path = directoryPath(pathname);
  if (path === "/") return "home";
  if (path === `/${slug}/${REFERENCE_ALIAS}/`) return "references";
  return SECTION_ROUTES.find(route => sectionHref(slug, route.key) === path)?.key;
}
export function sectionFragment(section: SectionKey): string {
  const route = SECTION_ROUTES.find(item => item.key === section);
  if (!route) throw new Error(`Unknown section: ${section}`);
  return route.fragment;
}
export function sectionJumpHref(slug: string, section: SectionKey): string {
  return `${sectionHref(slug, "home")}#${sectionFragment(section)}`;
}
export function canonicalSectionUrl(origin: string, slug: string, section: SectionKey): string {
  return new URL(sectionHref(slug, section), origin).href;
}
