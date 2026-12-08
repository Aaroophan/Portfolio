import type { SectionKey } from "@/content/types";

/** Fixed route grammar (design policy); content supplies the owner slug. */
export const SECTION_ROUTES = Object.freeze([
  { key: "home", suffix: "", label: "Home", fragment: "Hero" },
  { key: "about", suffix: "About", label: "About", fragment: "about" },
  { key: "experience", suffix: "Experience", label: "Experience", fragment: "Experience" },
  { key: "projects", suffix: "Projects", label: "Projects", fragment: "Projects" },
  { key: "skills", suffix: "Skills", label: "Skills", fragment: "Skills" },
  { key: "blog", suffix: "Blog", label: "Blog", fragment: "Blog" },
  { key: "education", suffix: "Education", label: "Education", fragment: "Education" },
  { key: "references", suffix: "References", label: "References", fragment: "References" },
  { key: "contact", suffix: "Contact", label: "Contact", fragment: "Contact" },
] as const satisfies readonly { key: SectionKey; suffix: string; label: string; fragment: string }[]);

export function sectionHref(slug: string, section: SectionKey): string {
  const route = SECTION_ROUTES.find((candidate) => candidate.key === section);
  if (!route) throw new Error(`Unknown section: ${section}`);
  return `/${slug}/${route.suffix ? `${route.suffix}/` : ""}`;
}
