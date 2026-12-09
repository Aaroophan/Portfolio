# Issue 2 — Content model and authoring guide

`portfolio.json` is the single human-edited content authority. Preserve the legacy PascalCase structures and positional tuples so the GildedIn export is recognizable. `SchemaVersion: 1` identifies the adapter. The `Site` and optional `Presentation` extensions belong in the same document; there is no `projects.json`, `skills.json` or `blog.json`.

## Pipeline and boundaries

1. `scripts/prepare-portfolio.mjs` reads the root document and calls `parsePortfolio()` from `src/content/schema.ts`. Zod validates strict objects, required text, tuple lengths, URL schemes, legacy timestamps, 0–100 interest levels, navigation order, owner-slug consistency and project-lane references. Error paths use dot/bracket notation. Unknown fields are rejected; extend the schema explicitly rather than adding undeclared keys.
2. `collectMediaRequests()` traverses the same normalized projection used by rendering. Normalization checks stable ID collisions and the configured default project lane before media work. The media script validates the real files and signatures, generates derivatives and records their fingerprints, dimensions, byte sizes and checksums. No remote request occurs in this workflow. An explicitly omitted optional image or unimported remote image gets a local neutral fallback; a missing referenced local file or invalid signature aborts preparation with its JSON path.
3. `src/content/load.ts` is build/server-only. It parses the raw JSON, resolves the prepared manifest and caches one deeply frozen `Portfolio`. Static routes consume the whole model only within the server graph or use the narrow selectors below. `src/content/types.ts` is safe to import using `import type` in client components. The raw import, legacy fields and generated provenance are not island props. Only explicitly approved remote image URLs (Medium thumbnails and skill logos) may be projected to the relevant media models. The published artifact is `out/`, not the repository or `.next/`.
4. Client components receive only the data they need to render or interact. Their state is selection, disclosure, hover, theme, motion, etc.; do not copy owner records into global React state.

## Input / public mapping

| Source | Public projection | Notes |
|---|---|---|
| `User.PortfolioURL`, `User.Name` | `owner.slug`, `owner.name` | Short name for brand, exact case-sensitive slug. Full display name comes from `Hero.Name`. Other User fields are legacy, not session data. |
| `Hero.Title/Greeting/Name/Tagline/Tags/Links` | `hero.title/greeting/name/tagline/tags/links` | Link model is `{id,name,icon,href,display}`. Case-file number derived from first name. `Hero.Greetings` is source time-of-day copy for Issue 5. |
| `Hero.Image`, `Backgrounds[]`, `Images[]` | `hero.image/backgrounds/images` | Typed media objects with variants and poster metadata. Background alt empty; profile alt uses owner name. |
| `About.About.Description/Image` | `about.biography.description/image` | Multiline original prose remains unchanged. |
| `About.Values/Interests/FunFacts/Day` | `about.values/interests/funFacts/day` | Stable IDs, icon allowlist, finite gradient/solid tokens; retain numeric interest levels and source order. `TabLabels` supplies original labels. |
| `Experience.Experiences[]` | `experience.experiences[]` | `{id,logo,title,company,jobType,location,locationType,dateLabel,achievements}`. Source ordering and dates, blank bullets omitted. |
| `Education.Educations[]` | `education.educations[]` | `{id,logo,institution,title,dateLabel,details}`. Membership retained as supplied. |
| `Skills.Skills[]` | `skills.lanes[]` | Each lane `{id,title,description,skills}`; each skill `{id,icon,name,description}`. |
| `Projects.Projects[]` | `projects.projects[]`, `projects.byId` | `{id,name,image,links,date,description,skills}`. Comma-separated skill string is split and trimmed into chips. |
| `Projects.Lanes[]` | `projects.lanes[]` | `{id,title,description,projectIds}`. Exact source-name lookup. All remains the full array, including future unclassified projects. |
| `Blogs` | `blog` | RSS feed configuration, profile link, title, empty message and optional snapshot; article shape, archive UI and opt-in importer are implemented. |
| `References.References[]` | `references.references[]` | `{id,name,education?,job,company,publishContact,contact?}`. No unapproved contact data. Owner Contact route and neutral message are in the section model. |
| `Contact.Contact` | `contact` | `email` and `phone` each have `href/display`. WhatsApp leading plus is omitted from wa.me destination only, preserving digits. Location is plain text unless MapHref is provided. |
| `Site` | `site`, `navigation`, `footer` | Brand, author link, profile image fallback, SEO values, labels and fixed section-key navigation. Social links come from Hero, not duplicate strings. |
| `Presentation` | `presentation` | Bounded presets for motion, carousel timing, scene/particles, project journey, default lane and skills view. No executable CSS/JS, shader text or import paths. |

## Stable identity

Ids are lower-case ASCII slugs built from normalized names, not array indexes or random values. Projects derive e.g. `harkdb`; experience uses company + role to distinguish duplicate job titles; education uses institution + qualification. A skill defaults to lane ID + skill name. Tuples support an optional fourth item as explicit ID (`[title,description,records,"stable-lane-id"]` and `[iconUrl,name,description,"stable-skill-id"]`). Three-item tuples remain fully supported. Records with PascalCase fields accept optional `Id`; lowercase About records accept `id`. Ids must match `^[a-z0-9]+(?:-[a-z0-9]+)*$` and be no more than 160 characters. Collisions abort preparation with the record path; explicitly disambiguate without guessing. Exact duplicate project Names are invalid even with distinct Ids because lane membership refers to Name. Reserve the lane ID `all` for the complete archive. Keep explicit IDs unchanged when renaming records whose URLs need to survive.

## Editing examples

### Hero and resume

Find the existing `Hero.Links` record whose `Name` is `Resume`; edit `Href` to the approved HTTPS resume URL. Do not duplicate the same link in Footer. `Site.FooterLinkOrder` is the ordered list of stable Hero link IDs; absent optional links are omitted. `Site.ProfileImage` optionally overrides the local hero portrait; otherwise the portrait is reused. Edit `Hero.Backgrounds` in the desired carousel order, using original logical media paths. The file's first background is the initial static frame. `Hero.Images` is the separate profile-media list. Both lists may contain local MP4; other media slots expect still images. `Site.Poster`, if supplied, is an approved still. Keep new files outside public in `assets/originals`.

### Skills and projects

The source skill lane shape stays `[laneTitle, laneDescription, [[iconUrl, skillName, description], ...]]`. For example, the Experience Layer's existing Next.js record becomes `{id:"experience-layer-next-js",icon: Media,name:"Next.js",description: ...}`. To add a skill, append a complete tuple, referencing an approved local icon or an approved HTTPS source. `src/lib/skill-media.ts` accepts the existing `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/<name>/<file>.svg` and `https://cdn.simpleicons.org/<slug>/<hex-color>` forms (optional hex colors). Approved local variants take priority; otherwise the original CDN image is displayed. Other unimported remote images show the neutral icon. No arbitrary host, credentials, queries or path traversal is permitted by this runtime exception. Use existing icon descriptions, not invented proficiency scores.

For a new project, follow the existing record's shape:

```json
{
  "Id": "new-project",
  "Image": "/images/new-project.jpg",
  "Name": "New Project",
  "Links": [],
  "Date": "Owner-provided date",
  "Description": "Owner-provided description",
  "Skills": "TypeScript, React"
}
```

This is a format example, not a record added to the real portfolio. Copy the approved original to `assets/originals/images/new-project.jpg`. Append the exact `New Project` name to the appropriate `Projects.Lanes[n][2]` array if desired. A record with no links is valid; no placeholder links are manufactured. Optional `ImageAlt` supplies owner-provided screenshot detail. Change `Presentation.DefaultProjectLane` to its stable ID only if you want it to be the default later; otherwise leave `all`.

### Blog snapshot (Issue 8)

`Blogs.Articles` is currently empty because the uploaded JSON supplied only an RSS URL. When you have an approved article, add `{Id?, Title, Href, Description, PublishedAt, Image?, ImageAlt?, Categories?}` to `Blogs.Articles`. `PublishedAt` is an ISO date-time with offset, not the human-readable career date format. Normalization deduplicates by canonical URL (ignores fragment and utm tracking parameters), uses explicit Id or a deterministic URL-derived ID and orders newest first. No invented article or automatic refresh was part of Issue 2. The post-Issue-8 owner correction enables automatic client refresh by default (`Blogs.LiveRefresh`, optional boolean). Issue 8 implements the reviewed RSS snapshot workflow (`npm run refresh:blog`, then `npm run refresh:blog -- --apply`). Feed parsing uses Python 3.10+ only for that command; ordinary builds never fetch RSS. Existing articles are preserved. `Blogs.ProfileHref` can override the profile link derived from Hero's Medium link.

### Contact and privacy

Use an approved `mailto:address` in `Contact.Contact.Email`; `Contact.Contact.Phone` is a wa.me link or tel link. Owner contact prose is retained verbatim. `ComposeLabel` configures the future form's truthful email-compose action. For a reference, omit `Phone` and `Email` entirely unless explicit consent was obtained. With consent, set `PublishContact: true`, add valid approved contact values and understand they will become publicly readable after build. Setting the flag false requires deleting the private fields from the repository, not merely hiding them in CSS. No approval to publish third-party contact details was inferred from upload. CSS blur is not privacy.

### Site metadata and presentation

`Site.Origin` is the source-proposed HTTPS origin; `OriginApproved` remains false until the owner confirms. Issue 4 uses this approval when implementing canonical metadata. `Site.Navigation` contains the nine original section keys in canonical order, with editable `Label` and optional known Lucide `Icon`. Fixed route suffixes/fragments are owned by `src/lib/routes.ts`. `Site.SEO.Title/Description` and per-key `Site.SectionSEO` are optional; defaults derive from Hero/title/tagline. `Site.Labels` provides the technical and privacy-aware UI copy. `Site.Brand`, `FooterCredit`, `FooterAuthorHref`, `FooterLinkOrder`, `Language`, `ThemeDefault`, `Favicon`, optional `ShareImage` and `Poster` supply site-wide metadata. No status availability badge.

`Presentation` chooses `MotionDefault: full|balanced|reduced`, `HeroHoldMs` (3000–15000), `HeroFadeMs` (200–2000), `DecorativeScenes`, `ParticleDensity: off|low|balanced`, `ProjectJourney`, `DefaultProjectLane`, `SkillsMode: stream|orbit`. These are data contracts, not effects implemented in Issue 2. Later UI must honor OS motion preference and safety caps independently.

## Server accessors

```ts
import { getPortfolio, getSection, getProject, getSocialLinks, getNavigation } from "@/content/load";
const owner = getPortfolio().owner;
const hero = getSection("home");
const about = getSection("about");
const project = getProject("harkdb");
const nav = getNavigation();
const links = getSocialLinks();
```

The `getSection` generic maps each key to its exact readonly section model. `getPreparedMedia(request)` resolves a prepared source/role by manifest entry and returns an immutable media object with per-use alt. Do not call it with raw unvalidated client input. A `Media` contains `kind` (`image`, `video`, `fallback`), `src`, `width`, `height`, `variants[]` (`src,format,width,height,bytes`), optional `poster`, `posterVariants`, `duration`, `fallback` and `alt`. In Issue 3, responsive `<picture>` selects AVIF/WebP and JPEG/PNG fallback with real sizes; video initially displays poster and attaches source only when eligible. `fallback` kind lets logo/card components show neutral marks or initials. All source URLs are build-only; projected media URLs are local.

`src/lib/urls.ts` supplies scheme and local-path checks, mail/WhatsApp formatting, and outbound link attributes. `src/lib/display-tokens.ts` maps source icon aliases and full Tailwind class strings to finite tokens; `src/lib/icons.ts` resolves Lucide components using static imports. Unknown optional icons use `CircleHelp`; unknown colors use the source blue preset. `src/lib/format.ts` supplies date labels, two-digit counters, chip extraction and reference formatting. Do not render arbitrary source HTML, arbitrary classes, executable URL schemes or dynamic icon namespaces.

## Extending the contract

When adding a real content field, update the strict Zod schema, explicit public types and the normalizer together. Do not use an unconstrained spread of legacy objects. Put author-specific values in the root JSON and rendering policy in code. Run `npm run prepare:portfolio` after edits and rebuild. A normal build does not rewrite the authoring JSON. Generated manifest and binary derivatives may be versioned because they are reproducible by the conversion policy, not authoring authority. See [media attribution](media-attribution.md) and [decisions](decisions.md).

## Issue 5 display fields

`About.ProfileSkills` is an optional array of unique exact skill names from the existing `Skills.Skills` tuples. The five source-selected names are configured in the supplied JSON. Unknown names fail preparation with a dotted path; omission produces no profile chips. `About.DayLabel` defaults to `Typical Day`. Both become readonly `about.profileSkills` and `about.dayLabel` in the public model. `Hero.Backgrounds`, `Hero.Images`, `Hero.Greetings`, `Presentation.HeroHoldMs` and `Presentation.HeroFadeMs` drive the original media and greeting experience; see [Hero/About](hero-about.md).

### Issue 8 communication projection

`Contact.Contact.Email`, `Phone` and `Location` may be omitted; invalid nonempty destinations still fail schema validation. The normalized contact projection exposes optional channels; omit the form when the approved email address is absent. `ComposeLabel` configures the button. Contact prose stays unchanged. No visitor fields belong in the JSON, public data, analytics or persistent storage. `Blogs.Articles` records are deduplicated using the shared canonical URL helper (fragment, UTM and RSS source tracking stripped from identity); the snapshot importer appends only new records. See [blog-contact.md](blog-contact.md).

### Issue 9 presentation extension

`Presentation.AnimatedFavicon` is an optional boolean (defaults to `true`). `DecorativeScenes`, `ParticleDensity`, `ProjectJourney` and `SkillsMode` govern the cinematic layer. No other content fields change.


## Production publication

The approved canonical origin is `Site.Origin` plus `Site.OriginApproved`. Approval alone does not index a preview; use `npm run release` after the security audit passes. Keep all private reference details out of the committed authoring document. The generated `src/content/generated/social-card.json` describes a derived 1200×630 share image; do not edit it or duplicate content into it. Update the approved profile/share media or SEO description through the root JSON. See `production-release.md` for publication and rollback.

## Public SEO identity

`Site.SEO` is the homepage title/description override; `Site.SectionSEO` is keyed by the nine existing section keys. `Site.Identity` optionally supplies `AlternateName`, `JobTitles`, `Keywords`, `Profiles` (HTTPS social identity URLs) and `AdditionalWorks` (name, optional HTTPS URL/repository; omit missing links, or use a blank string which is normalized to absence). These values are validated and normalized server-side. Projects retain their own records; additional historic links are displayed separately. `OriginApproved` is true for the explicitly confirmed live origin. See [SEO and Analytics](seo-analytics.md).
