# Architecture decisions and open content items

Status: Issues 1–2 source, content and media foundation. This is a private development snapshot, not a production release. No external deployment, Git push, or content publication has occurred.

## Accepted architecture decisions

| Decision | Reason / consequences |
|---|---|
| ADR-001: Fresh single-owner repository | Do not modify or ship the old multi-user platform. Original archive is a visual reference, no inherited `.env`, auth, DB, API, Redux, chatbot, analytics or dashboard. |
| ADR-002: Next App Router static export | Static HTML plus progressively enhanced islands, `out/` deployed alone; no Next runtime, dynamic APIs or ISR. |
| ADR-003: One source JSON | The root file retains author values except documented privacy and filename corrections. Strict build-only Zod validation, explicit frozen projections, Site/Presentation extensions and publication flags are implemented in Issue 2. |
| ADR-004: Static route compatibility | Keep root entry and owner prefix, exact casing, trailing slash. Both Reference and References exist. Source header's plural route mismatch is repaired. The source-proposed origin is recorded in Site with approval pending; final canonical metadata awaits Issue 4. |
| ADR-005: Source-first fidelity | Original component classes, icon imports, exact source paths and original images recorded. No unrelated visual redesign. Issue 1 foundation intentionally minimal, not claimed to be final UI. |
| ADR-006: Browser enhancement only | Native scrolling, OS cursor, accessible DOM and static fallbacks. Optional effects load only where needed. No availability indicator, back-to-top button, chatbot or login Info link. |
| ADR-007: Reproducible media | 36 JSON-referenced source assets + original ICO preserved byte-identical. No unrelated images or old build artifacts. Fonts and media derivatives follow Issue 2/3. |
| ADR-008: Development privacy | Noindex metadata, robots disallow-all, empty sitemap. No raw JSON endpoint. Reference contact fields and legacy user data not projected. These are not access controls; do not publish the scaffold or raw source publicly. |

## Dependency policy (Issue 1.2 / 1.5)

The selected runtime is Node.js **24.14.0** with npm **11.12.1**, matching the owner's installed nvm-windows toolchain. Issue 1 originally pinned 22.23.5/10.9.9; the owner reported EBADENGINE because neither matched the installed versions. The runtime pin was corrected in `.nvmrc`, `package.json` (`engines` and `packageManager`) and the root package metadata of `package-lock.json`. `.npmrc` still enables exact dependency saves and strict engine enforcement. All declared dependency engine constraints in the existing lock accept the selected pair, including Next 16's Node >=20.9. Windows x64 native package records are present. No previously resolved dependency version, resolution or integrity was changed. Issue 2 promotes already-locked Sharp to a direct build dependency. The available container still uses Node 22.16.0/npm 10.9.2 and cannot fetch packages, so installation and compilation under the new toolchain remain unverified. If the lockfile is missing locally, restore the supplied file rather than invoking npm ci without it.

The execution environment could not resolve registry.npmjs.org (`EAI_AGAIN`), and has no Next package cache. Therefore the scaffold was authored manually using the same App Router/TypeScript/Tailwind configuration rather than running create-next-app. The exact versions below are **a source-locked development baseline, not the latest patched package set**. The lock was reconstructed from actual existing package metadata and pruned via npm's Arborist virtual dependency graph; no invented package hashes or versions. A pinned `http-server` replaces the plan's example `serve out` because a real lock for `http-server` was available. Its preview is bound to 127.0.0.1, no proxy/rewrite and no directory listing. The original lock includes an optional WASM-only Tailwind oxide package with an incomplete bundled dependency record. npm ci dry-run accepted the pruned lock; an online install/refresh is necessary to establish real install success on the target system. Do not copy node_modules from GildedIn.

| Library | Pinned in Issue 1 | Responsibility / entrypoint |
|---|---|---|
| Next | 16.2.4 | `next`, `next/navigation`; static App Router and metadata. |
| React + React DOM | 19.2.0 | `react`, `react-dom`; document composition, later interactive islands. |
| Tailwind CSS + PostCSS plugin | 4.1.17 | `@import "tailwindcss"`, `@tailwindcss/postcss`; source tokens, layout. |
| Lucide React | 0.555.0 | `lucide-react`; fixed icon imports, allowlist Issue 2/3. Not mounted yet. |
| Zod | 4.1.13 | `zod`; full schema validation in build-only content layer. |
| Sharp (Issue 2) | 0.34.5 | `sharp`; build-only raster conversion, existing resolved package. |
| TypeScript | 5.9.3 | strict TS, `tsc`; Next-compatible bundler resolution. |
| ESLint / Next config | 9.39.1 / 16.0.6 | `eslint`, `eslint-config-next/core-web-vitals`, `eslint-config-next/typescript`; normal developer linting, not a test suite. |
| http-server | 14.1.1 | `http-server out`; local preview only. |

**Security refresh required:** Public Next.js release/advisory information shows that later versions fix security vulnerabilities affecting the source-locked Next 16.2.4. See [Next.js advisories](https://github.com/vercel/next.js/security/advisories), [release changelog](https://nextjs-changelog.vercel.app/) and [registry latest metadata](https://registry.npmjs.org/next/latest). On the date of implementation the registry listed Next 16.5.1. Do not expose the development server to the network or consider these old pins production-approved. The production export eliminates request-time image/server features but does not eliminate build/dependency risk. With network access, resolve compatible current security-patched Next/React/React DOM and ESLint-config-next versions together, pin them with npm, regenerate the lock, review peer/engine requirements and run build. A dependency audit and a real install were not possible here. The old baseline is retained rather than fabricating lockfile metadata for unseen latest transitive packages. React Compiler is not configured or enabled.

### Deferred library ownership (install with the implementing issue)

| Issue | Dependency / API | Responsibility |
|---|---|---|
| 3–7 | `framer-motion` (or explicitly chosen compatible Motion package, not both) | Existing spring, entry/exit, layout and modal transitions. Preserve familiar source behavior. |
| 9 | `animejs` 4.x text/timeline APIs | Scoped text reveal and scramble; CSS/WAAPI for simple hover. |
| 9 | `three`, `@react-three/fiber`, minimal `@react-three/drei`, compatible `@types/three` | One lazy renderer, procedural scene, globe, camera and drag; pin matching peers and avoid duplicate Three versions. |
| 9 | `@tsparticles/engine` + `@tsparticles/slim`, optional compatible `@tsparticles/react` | Lazy particles.js-style field; only introduce wrapper if lifecycle merits it. |
| 9 | local Lucide SVG animations or individually licensed animateicons.in components | Preserve source icon shapes; verify license/provenance before copying. |

No Redux, auth, API client, MongoDB, Redis, chat SDK, analytics, global UI kit, competing animation engine for one property, scroll hijacking or full physics engine. Prefer bounded spring math. Optional animation libraries do not belong in Issue 1's dependency list. Check registry peers and commit exact pins when introducing each library. Technical references: [Next static export](https://nextjs.org/docs/app/guides/static-exports), [server/client boundaries](https://nextjs.org/docs/app/getting-started/server-and-client-components), [Anime.js](https://animejs.com/documentation/text/), [R3F](https://r3f.docs.pmnd.rs/), [tsParticles](https://particles.js.org/guide/wrappers-react).

## Original and external visual references

- [Original portfolio](https://aaroophan.onrender.com/Aaroophan): source ZIP is authoritative for exact layout. Prior plan research retrieved no readable body from the live page; no pixel-level verification claim.
- [Shadhujan](https://shadhujan.dev/): prior plan research established JSON-driven cards and skills orbit/stream exploration. Conceptual interaction reference only. Do not import branding, CLI, availability, chatbot or content.
- [Johnsan portfolio](https://johnsan03.github.io/Portfolio/): prior live page yielded no readable body. [Repository README](https://github.com/johnsan03/Portfolio) documented 3D shapes, particles, theme transitions and continuous scroll. No games, counter or backend migration.
- [Igloo Inc.](https://www.igloo.inc/): prior live page yielded no readable body. [Procedural crystal case study](https://webgpu.com/showcase/igloo-inc-procedural-crystals/) and [visual case study](https://uiskills.design/websites/igloo-inc) informed the spatial direction. No asset or heavy all-WebGL interface copying.
- Exact archive file comparison, original layout classes and per-component behavior: [migration-map.md](migration-map.md) and [source-component-inventory.md](source-component-inventory.md).

## Publication and content decisions (Issue 2, remaining approvals)

| Item | Resolution / remaining action |
|---|---|
| Canonical origin | `Site.Origin` records the original proposed `https://aaroophan.dev`; `OriginApproved` is false. Owner confirmation is required before final canonical metadata/indexing. |
| Eldu Labs dates | Source literal `May 2026 - August 2025` appears reversed; unchanged. Owner decides any factual correction. |
| Empty bullets | AxleRook blank strings and CSSL's blank bullet remain in the authoring source, but are filtered from display models. |
| Blogs | Source RSS retained; `Articles: []`, title and empty-state copy added. No invented posts. Issue 8 captures reviewed snapshot. |
| Reference contacts | Unapproved third-party phone/email removed from working JSON, `PublishContact: false` for each record; source upload remains outside the repository. The build rejects private contact fields when the flag is false. No implied consent. Names, roles and qualifications retained. |
| Remote images and credentials | Original CSSL credential-bearing URL removed; optional Image is null. Other remote URLs remain source-only; 32 active remote media requests resolve to local fallback until license/approval and explicit import. Owner profile uses local portrait. No network dependency in ordinary build. |
| Media filenames | Five mismatched extensions corrected to actual MIME; source bytes are unchanged. All 36 original media are now under private assets, plus original ICO under public. See media-attribution.md. |
| Contact availability wording | Source prose retained, no indicator, status pill or badge introduced. WhatsApp outbound links strip the leading plus only; approved digits preserved. |
| Branding and navigation | Original labels, exact header icon choices, footer brand and order, About labels and neutral technical copy stored in Site / section JSON extensions. Motion presets are bounded config, not new implemented effects. |
| Fonts / contact UI | Original font bindings remain Issue 3; actual contact compose form remains Issue 8. |

## Issue 2 implementation and verification

- Complete source schemas, explicit public DTOs, immutable normalization, route and media selectors, icon/color/URL policies and preparation scripts delivered. Normal `dev` and `build` execute validation and media preparation first. Native Node 24 TypeScript stripping avoids adding a second runner.
- 37 local media entries (34 raster source files, two MP4s and original ICO) prepared; 70 distinct source/role entries including 33 fallbacks. Both videos were actually encoded silently with posters. 304 image variants including ICO are recorded. A subsequent conversion run reused every local asset without re-encoding. See media-attribution.md for counts, path changes, provenance and cache behavior.
- The manifest and generated derivatives are versioned machine data, not a second content source. Ordinary offline preparation uses hashes and settings policy. The actual local Sharp encoder was 0.34.1; application pins 0.34.5. Cache provenance records the actual tool version. Cross-version bit-for-bit reproducibility is not claimed.
- Registry DNS remains unavailable. npm's Arborist resolved the existing lock offline and promoted the existing Sharp version from Next's optional dependency to explicit dev dependency; the package version/resolved/integrity triples and package set remain unchanged. `npm ci --dry-run --offline` succeeded with engine strictness overridden solely for the container's different Node/npm. The delivered `.npmrc` and Node/npm pins are unchanged. Windows native package records retained. Full installation, actual Zod parsing, TypeScript semantic compilation and Next static export remain unverified. This is not a claim of a successful production build. Local TS/TSX and JS syntax checks, actual normalization, media encoding/checksums and reuse were verified. No test suite or testing workstream is added.
- Source-locked framework versions require the previously documented security refresh before public deployment. All actual content section UI, animation, fonts and final metadata/hosting remain assigned to Issues 3–10. No Git push or deployment occurred.


## Issue 3 decisions and handoff

- Source visual tokens and Technical Corner unit/radius/border semantics retained. Use seeded independent arms via a single visibility-aware scheduler, not a timer/state update per corner. Grid uses CSS and approved neutral labels, never original unsupported security labels or raw component source.
- Native HTML dialog/details and progressively enhanced tabs are preferred to a new dependency. Small UI feedback uses CSS rather than Framer Motion for now. Root theme and motion providers do not contain portfolio records. Modal URL ownership remains Issue 4.
- Fonts use the plan-approved next/font/google approach (Geist, Geist Mono, Oswald, Roboto, Latin); Google Fonts access during compilation is required. No font binaries bundled. For an offline compiler, an approved next/font/local font preparation step is a future deployment consideration. No remote font requests from the exported browser.
- The temporary home design-system preview exercises real media, cards, theme/pause, disclosure, tabs, copy and dialog without implementing later content sections. Preview and noindex state remain until Issue 4 and later publication.
- Preserve Issue 2 JSON, manifest, source media and lockfile byte-for-byte; retain Node 24.14.0/npm 11.12.1. The user's npm audit reported 22 vulnerabilities; this design-system issue does not modify dependency versions. Address findings before public deployment.
- Source parse and local CSS compilation checks only. Registry DNS is unavailable, so full npm install, Next build, TypeScript semantic and browser verification are not claimed. Component API and accessibility/lifecycle design are documented in `docs/design-system.md`.

## Issue 4 decisions and handoff

- Preserved the provided Header/Footer source layout and icons. The desktop pill and fixed transparent-to-compact transition use CSS instead of another motion dependency; mobile uses a native dialog with source-style right-side entry and dotted grid. Info opens preferences rather than the old `/login`; its perpetual ping is intentionally removed. There is one header action group at all widths. The 20px footer avatar uses the approved prepared profile image, not the original hard-coded remote Google avatar.
- `Site.OriginApproved` remains false. Canonical, OG URL, absolute social preview URLs and sitemap entries are emitted only after explicit approval. The per-route metadata factory, canonical route mapping and local manifest are implemented; noindex/disallow-all stay enabled until Issue 10. No guessed domain or permission change.
- All nine sections have readable, data-driven base bodies shared between home and dedicated routes. Issue 3's temporary component showcase is removed. Final source section geometry and advanced interaction are deliberately deferred to Issues 5–9. No manufactured article data, references or employment details.
- `?action=project:<id>` / `experience:<id>` / `education:<id>` are stable. Legacy project CASE_FILE titles and exact job/education titles are accepted only if unique among mounted records. The query controller preserves unrelated query/hash values and uses native History integration, not request-time Next query parsing.
- Source ICO is preserved and six PNG derivatives are generated by the existing offline media pipeline. Media conversion cache fingerprints are changed only for the favicon role. Unsupported future ICO encodings retain the original icon and report a warning.
- No Node/npm pins, dependency versions, source content or privacy approval flags changed. Registry DNS failed, so no full Next compilation/semantic TypeScript or visual browser verification is claimed. Source-level checks and media generation are not a substitute for an actual build in the installed toolchain. The prior audit findings remain open.

## Issue 5 — Hero and About decisions

The original right-shifted owner dossier and four-tab About panel are the visual baseline. The fixed left margin is replaced by a responsive grid; the full photo extends behind the transparent header. The dossier scrim is strengthened for contrast. The optional profile video is user-initiated and constrained to the circular portrait; the original still remains the default. Source label `Typical Day` and the five original profile chips are now in the single JSON, with exact skill-name references. No personal facts or asset files changed. Reduced motion uses a static first photo/tag; balanced motion uses posters. The original HeroScene is intentionally deferred to Issue 9 and represented only by an empty scene slot. See `docs/hero-about.md`. The package registry remains unavailable; do not infer complete Next.js compilation, semantic type checking, or browser fidelity from source checks.


## Issue 6 — professional timeline decisions

Shared alternating timeline, source square connectors, three-item native disclosures and kind-specific case-file content replace the temporary base cards. Preserve the existing static route registry and URL controller. The source job/study badges and pulsing reference dots are omitted; dates and approved contact policy remain unchanged. No JSON, media, engine or dependency changes. The uploaded IDE modernization agent hooks are omitted from the clean project rather than carrying unrelated telemetry scripts into the portfolio. See `docs/professional-sections.md` for source mappings and verification limits.


## Issue 7 decisions

- Preserve the original two-column archive/spotlight and skills lane/focus layout; additive filters and journey use existing JSON, not invented content. All archive items remain in SSR markup via native disclosure.
- Sticky spotlight only when its measured height fits below the header; static on narrow/short viewports.
- Keep one native shared case-file dialog; project sibling order follows the active lane, direct out-of-lane URLs switch to All, and fixed modal navigation retains focus across record changes.
- Use a single measured CSS translation loop per skill lane, with an inert visual clone, stationary selection controls, pause policy, and native manual fallback. No new motion library or per-frame state.
- Orbit is deferred until Issue 9.5; requesting orbit currently falls back visibly to stream. The existing remote icon approval policy and local fallbacks are unchanged.
- No package, content, media or engine changes. Registry DNS and exact toolchain remain unavailable; no successful full build or browser-level verification is claimed. Unrelated IDE modernization agent hooks/telemetry and transient directories are omitted from the delivery.

## Issue 8 decisions

- Retain the uploaded `portfolio.json` byte-for-byte, including its empty article snapshot, owner prose and approved links. No feed items were fabricated and no article was imported without an explicit author refresh.
- Use the existing strict Zod article contract; extend optional contact channels and canonical article identity. Keep the current dependency graph and lockfile. The reviewed RSS importer uses maintained Python standard-library XML/HTML parsers to avoid a new npm dependency; Python is required only for the opt-in author command.
- Preserve source card geometry, Technical Corners, archive behavior and two-column contact layout; use static SVG wireframe as the Issue 9 scene fallback. No availability badge or false delivery status.
- The form cannot send mail; it opens a bounded, encoded compose URI or offers an explicit copy fallback. The draft is not cleared or persisted. Without hydration fields are disabled and direct communication anchors remain usable.
- External thumbnail candidates remain local fallbacks until the existing media importer receives explicit permission/license provenance.

## Issue 8 correction — Automatic Blog feed and thumbnails

- Owner explicitly requested live refresh on loading and direct rendering of the thumbnails returned in the Medium feed. This supersedes the earlier snapshot-only/approved-local-thumbnail rules for the Blog only. Preserve the original implementation plan as historical scope; the current correction is authoritative.
- Restore the original GildedIn RSS2JSON integration, driven by `Blogs.RSS`; no login, backend, key, Python or new dependency for browser refresh. The public service can cache responses, impose quotas, or fail; the static snapshot and link to Medium remain available.
- `Blogs.LiveRefresh` defaults to true; set it to false for snapshot-only rendering. Merge by Medium story ID or canonical URL without deleting saved articles or modifying the source JSON. No durable visitor storage is introduced.
- Render HTTPS thumbnails from the three existing Medium CDN hosts directly when a local derivative is absent. Keep lazy loading, fixed card geometry, no-referrer requests and the existing one-shot fallback. All other external media import rules remain unchanged.
- The manual RSS import still provides a committed archive for no-JS users, offline builds and posts beyond the feed's recent window. The source and lockfile are preserved.

## Issue 9 decisions

- Retain the original static page composition and all content/URLs. Use procedural Blueprint Core, constellation and globe, with a shared lazy Fiber canvas and static SVGs. Reuse the original Three/Fiber lock versions.
- Use native WAAPI/CSS and Canvas2D for the text/particle requirements instead of unverified Anime.js/tsParticles dependencies. Registry access is unavailable here; no CDN scripts are introduced.
- Bound the Hero overlap and project journey by actual viewport geometry. The journey drives native horizontal scroll instead of a translated duplicate track, so manual/keyboard scrolling stays coherent.
- The native cursor, semantic document, existing motion preferences and live Blog behavior are retained. The schema accepts optional `Presentation.AnimatedFavicon` (default true).
- Scene performance limits are policy, not measured results; GPU behavior and full build remain unverified in this environment. Issue 10 handles production budgets and outstanding security/deployment work. See `docs/cinematic-layer.md`.


## Issue 10 decisions and release blockers

- Keep the original Node 24.14.0 / npm 11.12.1 pins and all retained dependency resolutions. Remove the obsolete `http-server` and its 20 exclusive packages; replace it with a loopback Node preview server. Registry access is unavailable, so no current audit or safe dependency-upgrade resolution is claimed. Known security findings require owner-side remediation and an audit before an indexable release.
- The proposed origin remains unapproved; no domain/host is selected on the owner's behalf. Use noindex default builds and explicitly audited production releases. Cloudflare Pages headers and a manual artifact upload workflow are provided; no credentials, deployment or DNS mutation.
- Generate a fingerprinted 1200×630 public identity share card. Keep the original JSON, biography, contact policy, live Blog and media assets unchanged. Do not publish private originals, unapproved reference contacts, raw JSON, source maps or source code. The old availability prose remains ordinary content, not a status badge.
- Use CSP hashes for inline scripts and same-origin chunks, not unrestricted inline script execution. Inline styles remain necessary for motion/CSS variables. Full browser verification of the exported CSP is pending. No visitor telemetry or storage of contact form values.
- Graphics tiers use session-local timing/resource heuristics, not telemetry or device identity. Shared renderer remains optional; no performance or WCAG conformance certification is claimed.
- No final Next.js `out/` is supplied because actual compilation requires the pinned dependencies and build-time fonts. The generated artifact and security review remain release blockers. See `docs/production-release.md`.

## Post-Issue 10: shared action and icon consolidation

All native buttons, internal/external anchors, Next route links and details summaries now render through `ActionButton`. Existing adapters remain compatible; all direct Lucide UI icon usage has moved to `PortfolioIcon`. The custom variant preserves specialized control geometry, while typed native props and React 19 refs preserve event/focus behavior. The finite icon registry includes the previously direct imports. ESLint prevents new direct bypasses. No owner content, media, dependency version, route, production configuration or scene behavior was intentionally changed.

## Owner-requested skill CDN logo update

- Preserve all original skill tuples and URLs. Prefer a prepared local image, then a validated direct Devicon/jsDelivr or Simple Icons URL, then the existing local fallback. Other remote media policy is unchanged.
- Share the skill image CSP sources between the resolver and static export finalizer. Keep image SVGs as `<img>` resources, not inline markup; no new dependencies or remote scripts.
- Keep the media manifest local-only and make preparation notices describe actual CDN use. Use a pale inner logo tile and smaller badge padding for legibility without changing the discovery layout.
- Verified the normalized projection of all 30 uploaded skill tuples, local precedence, disallowed URL cases and CSP generation. Actual CDN responses and browser rendering remain unverified.


## Vercel managed runtime compatibility

The owner selected Vercel and reported EBADENGINE with Node 24.22.3/npm 11.19.1. Root engines in package.json and package-lock.json now accept Node 24.x/npm 11.x, preserving engine-strict=true, the local reference .nvmrc and packageManager, and every dependency resolution. The root vercel.json publishes the finalized static out/ artifact with Vercel-specific headers. The default build stays noindex; the explicit audited release remains unchanged. No account or domain changes were made.

## Post-deployment SEO and analytics

The owner confirmed the domain is live and requested indexing and GA4. `Site.OriginApproved` is now true. The Vercel build selects production only in the production environment; preview/local builds remain nonindexable. The explicit audited release command is preserved, but regular Vercel Git builds are not gated on that separate command. SEO identity is JSON-driven and section-specific layouts share a metadata factory. GA4 is optional, consent-gated and restricted to the approved origin; configuration comes from public Vercel environment variables. See [SEO and Analytics](seo-analytics.md).

## SEO follow-up corrections

- Six blank optional identity work URLs/repositories caused content preparation to reject the edited JSON. Missing links are omitted in the supplied JSON and blank strings are normalized to absence by the schema. Nonblank values still require HTTPS without embedded credentials or credential-like query parameters.
- Restore the original About tab presentation: tab buttons and one selected panel are rendered consistently before and after hydration; all content remains in HTML, but inactive panels do not participate in layout.
- Remove the analytics block from Information. Preserve the existing explicit visitor consent and production-origin restriction; a small footer settings action reopens the same consent prompt for changing the choice. No measurement ID or environment file is bundled.
