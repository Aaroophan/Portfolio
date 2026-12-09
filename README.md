# Static portfolio — Issue 10

Single-owner, JSON-driven portfolio visually based on GildedIn. Issues 1–10 provide the nine original sections, static routes, accessible discovery controls, live Medium Blog, and optional cinematic effects. The final production target is exported HTML, CSS, JavaScript and media without a runtime application server. Issue 10 supplies the build, publication gates, security policy, SEO and release handoff; **the owner-approved domain is now configured for indexable Vercel production builds; dependency remediation and deployment verification remain required**.

All UI actions and Lucide icons now use the shared `ActionButton` and `PortfolioIcon` contract (see `docs/design-system.md`).

## Setup (Windows / PowerShell)

The supported runtime is **Node 24.x and npm 11.x** (strictly enforced). The local reference toolchain remains Node 24.14.0 / npm 11.12.1 in `.nvmrc` and `packageManager`; Vercel may supply a newer compatible patch release. Package dependency versions remain pinned. Extract this archive to a clean directory containing both `package.json` and `package-lock.json`. Preserve the supplied lockfile and `public/media` folder. No `.env`, database or service credentials are required. The source font families are bound using `next/font/google`; first compilation requires Google Fonts connectivity, with font files self-hosted in the resulting static export. The media/content pipeline remains offline-capable.

```powershell
nvm use 24.14.0
node --version
npm --version
npm ci
npm run dev
```

Open `http://localhost:3000/` or `http://localhost:3000/Aaroophan/`. Both `dev` and `build` run content and media preparation first. After a content or original-media edit, restart the dev command (or run `npm run prepare:portfolio` again). Do not run simultaneous preparation commands against the same working tree.

```powershell
npm run prepare:portfolio
npm run build
npm run preview
```

Stop the dev server before starting preview. `npm run build` prepares content, calls `next build`, then hardens and verifies `out/`. Locally it creates a noindex preview export; on Vercel production it creates an indexable export. Both produce a private `.release/build-report.json`. `npm run preview` serves that directory using the local Node static server on loopback, not `next start`. `npm run prepare:content` and `npm run prepare:media` are aliases for the same complete preparation, so one step cannot accidentally leave mismatched content and media. `npm run lint` and `npm run typecheck` remain ordinary development tools; no test framework is added.

## Media tools

- Sharp 0.34.5 is an explicit, pinned development dependency. It produces orientation-normalized, metadata-stripped WebP, AVIF where supported, and JPEG/PNG fallback variants. No runtime Next image optimizer is used.
- FFmpeg and ffprobe must be on PATH to create or regenerate video variants. The supplied generated assets and manifest include both videos and their posters; **FFmpeg is not needed for an unchanged cached build**. If a new/changed video needs encoding without the tools, preparation uses an approved still when available or the local neutral fallback and reports the omission.
- On Windows, install a trusted FFmpeg distribution containing both executables (for example `winget install --id Gyan.FFmpeg --exact`), reopen PowerShell and check `ffmpeg -version` and `ffprobe -version`. On Debian/Ubuntu CI, `apt-get install ffmpeg` is the corresponding system dependency. Pin the CI toolchain when exact encoder output reproducibility matters.
- Skill logos use the original Devicon/jsDelivr and Simple Icons CDN URLs in `Skills.Skills` when no approved local variant exists. They load as ordinary lazy images with no referrer and a local error fallback; no manual import is required. Local prepared variants still take priority.
- The media importer is opt-in; ordinary builds do not download any remote asset or refresh the RSS feed. Use only owner-approved, license-compatible media. See [media attribution and importer policy](docs/media-attribution.md).

## Content editing

Edit only the root `portfolio.json` for owner-specific values. The strict source schema retains PascalCase/nested data and skill/project tuples; `SchemaVersion`, `Site` and `Presentation` are extensions in that same file. `src/content/load.ts` is server-only and exposes cached, deeply frozen normalized models. Do not put the raw JSON in `public/`, import it into client components or expose it through an API.

For new media, store the approved original under `assets/originals/images/` (or the appropriate permitted local namespace) and refer to its logical `/images/...` path, with exact filename spelling and correct actual MIME extension. The preparer resolves private originals and generates fingerprinted browser assets. Do not paste fingerprinted output URLs into the authoring document. `public/images/` contains only the original ICO; `public/media/` contains generated variants; `public/icons/` contains local fallback images. The generated manifest at `src/content/generated/media-manifest.json` is machine data, not editable content. The manifest and derived assets are intentionally versioned and shipped with this project to support offline rebuilds after dependency installation.

For a project, add a record to `Projects.Projects`, then use its exact Name in `Projects.Lanes[n][2]`. All projects remain in the complete archive even when no lane lists them. Optional stable `Id` fields keep deep links stable when changing names. See [content model and editing guide](docs/content-model.md) for all structures, IDs, selectors and examples.

### Publication decisions

Reference contact details are removed from the working source and public projection unless explicitly approved (`PublishContact: true`). The original supplied reference records remain in your original upload outside this repository. The credential-bearing remote education image has been replaced with an explicit missing value/local fallback. No fabricated blog articles or changed career dates. `Site.Origin` records the original proposed canonical origin, now with `OriginApproved: true` after the owner confirmed the live domain. Existing opportunity prose remains unchanged; no availability indicator is introduced. Do not deploy the unfinished scaffold publicly: robots disallows crawling, metadata is noindex, and the sitemap is empty while `Site.OriginApproved` is false. These are not access controls.

## Automatic Blog refresh and optional offline snapshot

The Blog automatically refreshes the public Medium feed on page load through the original GildedIn RSS2JSON service. No backend, API key or manual import is required for live posts. `Blogs.RSS` remains the single feed configuration. The saved `Blogs.Articles` array provides a static/offline archive and is merged with live posts without overwriting JSON. To disable client refresh, set `Blogs.LiveRefresh` to `false`. Populate the optional snapshot by reviewing the owner's feed or adding approved articles to `portfolio.json`. Install a maintained Python 3 release if you want to use the RSS importer (Windows: `py -3 --version`; Linux/macOS: `python3 --version`). Python is not required for `npm ci`, dev, normal build or deployment.

```powershell
npm run refresh:blog
npm run refresh:blog -- --apply
npm run prepare:portfolio
```

The first command previews new records only. The second explicitly authorizes a fresh feed merge and atomic source update; previous articles and manual edits to existing records are retained. Medium CDN thumbnail URLs render directly when no approved local variant is available. They use a lazy image request, no referrer and a local error fallback. The optional approved media-import workflow still provides optimized, offline thumbnail copies. Restart dev to load changed content. See [blog and contact guide](docs/blog-contact.md).

## Static routes

The slug comes from `User.PortfolioURL`. The original case and trailing slash policy are retained; the singular reference route remains a static compatibility alias.

| Page | Static route |
|---|---|
| Root | `/` |
| Portfolio home | `/Aaroophan/` |
| About | `/Aaroophan/About/` |
| Experience | `/Aaroophan/Experience/` |
| Projects | `/Aaroophan/Projects/` |
| Skills | `/Aaroophan/Skills/` |
| Blog | `/Aaroophan/Blog/` |
| Education | `/Aaroophan/Education/` |
| References | `/Aaroophan/References/` |
| References alias | `/Aaroophan/Reference/` |
| Contact | `/Aaroophan/Contact/` |

## Repository guide

```text
portfolio.json                       # sole authoring document
assets/originals/                    # private source images/videos, not exported
assets/imported/                     # approved remote imports and provenance
src/app/                             # static App Router routes, metadata, global CSS
src/content/schema.ts                # original shape + extensions; Zod parsing
src/content/normalize.ts             # explicit public projections and media requests
src/content/types.ts                 # readonly public types
src/content/load.ts                  # server-only accessors
src/content/metadata.ts              # per-route metadata and favicon projections
src/content/generated/               # generated media manifest (versioned)
src/lib/                             # route grammar, URLs, icons, formatting, tokens
src/components/shell/                # shared shell, route composition and case-file URL controller
src/components/sections/             # all nine source-faithful section bodies
src/components/ui/                   # Issue 3 shared surfaces and controls
src/components/motion/               # Issue 3 capabilities and scheduler; Issue 9 choreography
src/components/providers/            # Theme state and preferences
src/components/scenes/               # Issue 9
scripts/                             # prepare-portfolio, media encoders, approved importers
public/media/                        # versioned generated variants
public/images/                       # original static favicon
public/icons/                        # local neutral fallbacks
public/scenes/                       # static contact globe and future approved scene assets
docs/                                # implementation and operational documentation
```

## Implementation handoff and limitations

- [Blog archive, RSS snapshot and static communication](docs/blog-contact.md)

- [Hero and About composition, media lifecycle and motion handoff](docs/hero-about.md)
- [Project archive, skills ecosystem and Issue 9 discovery handoff](docs/discovery-sections.md)
- [Professional timelines, case files and reference publication policy](docs/professional-sections.md)
- [Shell, routes and navigation integration guide](docs/navigation.md)
- [Design system and component integration guide](docs/design-system.md)
- [Complete implementation plan](docs/implementation-plan.md)
- [Content model and authoring guide](docs/content-model.md)
- [Media attribution and preparation workflow](docs/media-attribution.md)
- [Architecture](docs/architecture.md), [decisions and verification](docs/decisions.md)
- [Original migration map](docs/migration-map.md), [source component inventory](docs/source-component-inventory.md), [motion direction](docs/motion-direction.md)

## Deploy on Vercel

The root `vercel.json` selects the static/Other framework preset, runs `npm ci --include=dev` and `npm run build`, and publishes only `out/`. Set the dashboard Node.js Version to **24.x**; leave the project root at the repository root (or the directory containing this project). Do not override the build with plain `next build`: the project build also prepares media and finalizes security policies. Disable Vercel Toolbar / HTML injection for this hash-based CSP. The normal build automatically selects production publication when Vercel exposes `VERCEL_ENV=production`; local and preview builds remain noindex. The explicit audited `npm run release` remains available. See [SEO and Analytics setup](docs/seo-analytics.md) for Search Console, GA4 and the deployment/security checks. See [Vercel deployment notes](docs/production-release.md#vercel-git-deployments).

## Production release

Read [production release and maintenance](docs/production-release.md) before publishing. The supplied `Site.OriginApproved` remains false. Confirm the actual HTTPS domain and publication decisions in `portfolio.json`, review/update vulnerable dependencies, and commit the reviewed lockfile. Then:

```powershell
npm ci
npm run audit:release
npm run release
npm run preview
```

The release command refuses publication if the origin is unapproved, the audit cannot be retrieved or high/critical vulnerabilities remain. A failed release removes the local output so it cannot be uploaded accidentally. An audited, approved production build emits only the public static artifact to `out/`; upload that folder, not the repository or `.release/`. The optional GitHub Actions workflow produces build artifacts, not deployments. Cloudflare Pages Direct Upload is documented as one compatible host, not an approved destination. Keep the prior successful release artifact for rollback.

The generated 1200×630 social preview uses existing public identity and prepared media. The live Blog stays enabled by default, with saved articles as fallback; no new articles were fabricated. The optional explicit snapshot refresh requires Python 3.10+; ordinary builds do not require it. See [cinematic layer](docs/cinematic-layer.md) for scene ownership and motion settings, and [production release](docs/production-release.md) for the shared graphics-quality budget.

**Current limitations:** The exact Node/npm requirements are unchanged. The obsolete `http-server` dependency and its exclusive dependency closure were removed, but all retained resolved versions remain unchanged. The previously reported dependency findings have not been fully remediated. Registry and pinned toolchain access were unavailable for the implementation, so full Next.js export, full semantic checking, browser/CSP compatibility and performance measurements are not verified. No deploy or DNS change has been performed. The archive contains the complete source, not a claimed successfully generated `out/`.

## Search visibility and Analytics

The owner has approved `https://aaroophan.dev`. See [SEO and Analytics setup](docs/seo-analytics.md) for the production build policy, canonical URLs, per-section layouts, Google Search Console and optional consent-based GA4 configuration.
