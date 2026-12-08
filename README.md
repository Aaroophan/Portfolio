# Static portfolio — Issue 3

Single-owner, JSON-driven portfolio, visually based on the original GildedIn project. This development snapshot implements Issues 1–3. The design-system preview uses real normalized data to demonstrate shared primitives. It is not the finished UI; final shell, full section layouts, cinematic motion and production publishing belong to later issues. The final website is exported HTML, CSS, JavaScript and media, without a runtime backend.

## Setup (Windows / PowerShell)

The exact Node/npm pair from the corrected Issue 1 project is unchanged: **Node 24.14.0, npm 11.12.1**. Extract this archive to a clean directory containing both `package.json` and `package-lock.json`. Preserve the supplied lockfile and `public/media` folder. No `.env`, database or service credentials are required. The source font families are bound using `next/font/google`; first compilation requires Google Fonts connectivity, with font files self-hosted in the resulting static export. The media/content pipeline remains offline-capable.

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

Stop the dev server before starting preview. `npm run build` calls `next build` after preparation; Next exports `out/`. `npm run preview` serves that directory on loopback using the pinned static HTTP server, not `next start`. `npm run prepare:content` and `npm run prepare:media` are aliases for the same complete preparation, so one step cannot accidentally leave mismatched content and media. `npm run lint` and `npm run typecheck` remain ordinary development tools; no test framework is added.

## Media tools

- Sharp 0.34.5 is an explicit, pinned development dependency. It produces orientation-normalized, metadata-stripped WebP, AVIF where supported, and JPEG/PNG fallback variants. No runtime Next image optimizer is used.
- FFmpeg and ffprobe must be on PATH to create or regenerate video variants. The supplied generated assets and manifest include both videos and their posters; **FFmpeg is not needed for an unchanged cached build**. If a new/changed video needs encoding without the tools, preparation uses an approved still when available or the local neutral fallback and reports the omission.
- On Windows, install a trusted FFmpeg distribution containing both executables (for example `winget install --id Gyan.FFmpeg --exact`), reopen PowerShell and check `ffmpeg -version` and `ffprobe -version`. On Debian/Ubuntu CI, `apt-get install ffmpeg` is the corresponding system dependency. Pin the CI toolchain when exact encoder output reproducibility matters.
- The media importer is opt-in; ordinary builds do not download any remote asset or refresh the RSS feed. Use only owner-approved, license-compatible media. See [media attribution and importer policy](docs/media-attribution.md).

## Content editing

Edit only the root `portfolio.json` for owner-specific values. The strict source schema retains PascalCase/nested data and skill/project tuples; `SchemaVersion`, `Site` and `Presentation` are extensions in that same file. `src/content/load.ts` is server-only and exposes cached, deeply frozen normalized models. Do not put the raw JSON in `public/`, import it into client components or expose it through an API.

For new media, store the approved original under `assets/originals/images/` (or the appropriate permitted local namespace) and refer to its logical `/images/...` path, with exact filename spelling and correct actual MIME extension. The preparer resolves private originals and generates fingerprinted browser assets. Do not paste fingerprinted output URLs into the authoring document. `public/images/` contains only the original ICO; `public/media/` contains generated variants; `public/icons/` contains local fallback images. The generated manifest at `src/content/generated/media-manifest.json` is machine data, not editable content. The manifest and derived assets are intentionally versioned and shipped with this project to support offline rebuilds after dependency installation.

For a project, add a record to `Projects.Projects`, then use its exact Name in `Projects.Lanes[n][2]`. All projects remain in the complete archive even when no lane lists them. Optional stable `Id` fields keep deep links stable when changing names. See [content model and editing guide](docs/content-model.md) for all structures, IDs, selectors and examples.

### Publication decisions

Reference contact details are removed from the working source and public projection unless explicitly approved (`PublishContact: true`). The original supplied reference records remain in your original upload outside this repository. The credential-bearing remote education image has been replaced with an explicit missing value/local fallback. No fabricated blog articles or changed career dates. `Site.Origin` records the original proposed canonical origin, with `OriginApproved: false` until you approve it. Existing opportunity prose remains unchanged; no availability indicator is introduced. Do not deploy the unfinished scaffold publicly: robots disallows crawling, metadata is noindex, and the sitemap is empty. These are not access controls.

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
src/content/generated/               # generated media manifest (versioned)
src/lib/                             # route grammar, URLs, icons, formatting, tokens
src/components/shell/                # preview scaffold; later real shell
src/components/sections/             # Issues 5–8
src/components/ui/                   # Issue 3 shared surfaces and controls
src/components/motion/               # Issue 3 capabilities and scheduler; Issue 9 choreography
src/components/providers/            # Theme state and preferences
src/components/scenes/               # Issue 9
scripts/                             # prepare-portfolio, media encoders, approved importer
public/media/                        # versioned generated variants
public/images/                       # original static favicon
public/icons/                        # local neutral fallbacks
public/scenes/                       # future approved scene assets
docs/                                # implementation and operational documentation
```

## Implementation handoff and limitations

- [Design system and component integration guide](docs/design-system.md)
- [Complete implementation plan](docs/implementation-plan.md)
- [Content model and authoring guide](docs/content-model.md)
- [Media attribution and preparation workflow](docs/media-attribution.md)
- [Architecture](docs/architecture.md), [decisions and verification](docs/decisions.md)
- [Original migration map](docs/migration-map.md), [source component inventory](docs/source-component-inventory.md), [motion direction](docs/motion-direction.md)

The supplied lockfile retains the historical dependency versions from Issue 1, with Sharp added as a direct build dependency from the same existing resolved package. Registry DNS remained unavailable in the implementation environment. The full npm install, Zod runtime parse, TypeScript semantic check and Next build could not be performed here. Source syntax, actual normalization, media conversion and cached reuse were verified with locally available tools. The delivered media was generated with Sharp 0.34.1 and the installed FFmpeg; the manifest records encoder versions. Its verified hashes permit reuse by the pinned Sharp 0.34.5 toolchain. To regenerate all raster and video derivatives on your own installed tools, remove `src/content/generated/media-manifest.json` and run `npm run prepare:portfolio` (with FFmpeg installed). Old generated media can be cleaned by removing the generated hash directories before regeneration; do not remove authored originals. Keep framework/security dependency refresh on the production checklist before exposing the application to the network; see decisions. Issue 3 adds reusable UI foundations and the temporary development showcase, not the completed sections or cinematic scenes. No new dependencies, testing framework, deployment or Git push are included. The previous reported dependency vulnerabilities remain a production release concern.
