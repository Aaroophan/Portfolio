import type { FoundationInput } from "./schema";
import type { Portfolio } from "./types";

/** Explicit allowlist. Never spread a legacy account or reference record. */
export function normalizeFoundation(input: FoundationInput): Portfolio {
  return Object.freeze({
    owner: Object.freeze({ slug: input.User.PortfolioURL, name: input.User.Name }),
    hero: Object.freeze({ name: input.Hero.Name, tagline: input.Hero.Tagline }),
    sectionTitles: Object.freeze({
      home: input.Hero.Name,
      about: input.About.Title,
      experience: input.Experience.Title,
      projects: input.Projects.Title,
      skills: input.Skills.Title,
      // The supplied Blogs object has RSS and URL, but no title. This is
      // the original navigation label, not an invented article or biography.
      blog: "Blog",
      education: input.Education.Title,
      references: input.References.Title,
      contact: input.Contact.Title,
    }),
  });
}
