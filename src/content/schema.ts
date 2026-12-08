import { z } from "zod";

// The complete record/URL/asset validation belongs to Issue 2. Here validate
// only what the skeleton consumes, plus presence of each source section.
const nonblank = z.string().trim().min(1);
const section = z.object({ Title: nonblank });

export const foundationSchema = z.object({
  User: z.object({
    Name: nonblank,
    PortfolioURL: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{0,79}$/,
      "Expected a single, case-sensitive, safe owner route segment"),
  }),
  Hero: z.object({ Name: nonblank, Tagline: nonblank }),
  About: section,
  Experience: section,
  Projects: section,
  Skills: section,
  Blogs: z.object({ RSS: nonblank }),
  Education: section,
  References: section,
  Contact: section,
});

export type FoundationInput = z.infer<typeof foundationSchema>;
