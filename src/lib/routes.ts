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
