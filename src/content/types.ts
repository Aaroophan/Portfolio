/** Issue 1's deliberately narrow public projection. Issue 2 extends this contract. */
export type SectionKey =
  | "home" | "about" | "experience" | "projects" | "skills"
  | "blog" | "education" | "references" | "contact";

export interface Portfolio {
  readonly owner: Readonly<{ slug: string; name: string }>;
  readonly hero: Readonly<{ name: string; tagline: string }>;
  readonly sectionTitles: Readonly<Record<SectionKey, string>>;
}
