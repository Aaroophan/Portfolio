# Static architecture and module boundaries

## 1. System contract

This project is a one-owner portfolio, visually migrated from GildedIn. Node and Next.js are development/build tools; they are not the production application. The deployed artifact is `out/` only. A CDN or static host serves directory indexes, static assets and a genuine 404 response. A request cannot authenticate, write data, run a handler or query a database. No runtime API, OAuth, cookies, ISR, server actions, server-only request-time rendering, runtime image optimizer, application-owned proxy, universal SPA fallback or runtime Next server is allowed. Static server components execute at build time; client islands add browser behavior after HTML is available.

`next.config.ts` locks `output: "export"`, `trailingSlash: true` and `images.unoptimized: true`. Do not change these to add a dynamic feature. For local preview use the local Node static server (`npm run preview`) rather than `next start`. Host `/Aaroophan/Projects/` from `out/Aaroophan/Projects/index.html`; directory normalization resolves slashless links. The static host must serve `404.html` on unknown requests with HTTP 404, not return the home page as a fallback. Issue 10 finalizes the export with security headers, per-document CSP, immutable asset caching and a release report.

## 2. Data flow and trust boundaries

```mermaid
flowchart TD
    A[portfolio.json - sole authoring source] --> B[Build-only Zod parse]
    B --> C[Explicit readonly public projections]
    A --> D[Issue 2 media preparation]
    D --> E[Generated media and derived manifest]
    E --> C
    C --> F[App Router static routes]
    F --> G[Server-rendered section wrappers]
    G --> H[Minimal client-island props]
    G --> I[Exported HTML CSS and assets]
    H --> I
    I --> J[Static hosting]
```

Issue 2 implements the complete source schema and public projections in `src/content/schema.ts`, `normalize.ts`, `load.ts`, `types.ts` and `media.ts`. The root authoring document is the original source plus documented `SchemaVersion`, `Site` and `Presentation` extensions, with unapproved reference contacts and credential-bearing image URL removed and five MIME filename corrections. `load.ts` is marked `server-only`; Next handles this marker internally. It parses via Zod, normalizes explicit allowlisted fields, resolves prepared media, caches and deeply freezes the public object. Shared client code imports public types only. The schema rejects unknown source fields; extend the schema, types and normalizer together. No runtime portfolio-content API or global content store. Owner-requested exception: the Blog client island reads its configured public Medium feed through the original RSS2JSON service, merges read-only results with the static JSON snapshot, and allows Medium CDN thumbnails when no prepared local copy exists. No application backend or runtime Next handler is added.

`npm run prepare:portfolio` runs before dev/build. It traverses normalized media requests, validates case-sensitive source files/signatures, encodes raster/video variants and writes a checksum-verified generated manifest outside the public directory. `assets/originals/` and approved `assets/imported/` are build inputs, not public assets; only the original ICO, generated derivatives and neutral fallback SVGs are published. `public/media/` and `src/content/generated/media-manifest.json` are deliberately versioned machine output so a cached offline build works after installing dependencies. `import:media` and `refresh:blog` are opt-in remote importers. Neither is invoked by ordinary builds. Direct remote-image exceptions are the approved Medium thumbnail hosts and the owner-requested skill logo CDNs. `skill-media.ts` resolves only Devicon SVGs in the configured jsDelivr repository path and Simple Icons slug/hex-color URLs. Both prefer prepared local copies; other unapproved media retains the local fallback. The manifest remains local-only and the static CSP includes both skill CDN sources. See [content-model.md](content-model.md) and [media-attribution.md](media-attribution.md).

Route entrypoints consume `getPortfolio()` and `getSection(key)`. Final home composition selects nine models, and dedicated section routes reuse the matching model. Header/footer receive only identity and nav/footer projections. Client islands receive minimal serializable readonly data, not the root input or media provenance. Use `getProject(id)` for stable-ID lookup. All nine section implementations are now present. The proposed source origin is recorded but not approved for production metadata. Public release remains gated by origin approval, dependency audit and successful compilation.

## 3. Module ownership and direction

| Directory | Ownership / import policy |
|---|---|
| `src/app/` | Route entrypoints, layout, metadata, global CSS. May import loader and section wrappers. The root and `[username]` home share the PortfolioHome composition. |
| `src/content/` | Input validation and typed projections. `schema.ts` can be imported by build scripts; `load.ts` only from server rendering. Public types may be imported anywhere via type-only imports. No UI or browser code. |
| `src/components/shell/` | Issue 4 implements Header, MobileNav, Footer, PortfolioShell, PortfolioHome, SectionPage and the page-scoped CASE_FILE URL controller. No raw JSON. |
| `src/components/sections/` | Server section wrappers plus scoped client islands. Depend on public types, UI and motion wrappers, never another route. |
| `src/components/ui/` | Design primitives (TechCorners, cards, icons, modal, timeline, tooltip, media); use props, tokens and pure helpers. Must not import sections. |
| `src/components/motion/` | Scoped effects/hooks; no biography, route lookup, network or global event bus. |
| `src/components/scenes/` | Lazy shared WebGL lifecycle, scene modules and fallback surfaces. Depend on presentation capabilities only. |
| `src/lib/` | Pure route grammar, safe URL helpers, formatting, asset helpers. No DOM APIs at module initialization. `routes.ts` owns path casing, fragment names and original section order. |
| `src/styles/` | Component/motion CSS; global variables begin in `app/globals.css`. |
| `scripts/` | Build-only content/media preparation (Issue 2). May import schema and normalization, not React or routes. Writes reproducible generated assets, never edits author content silently. |
| `public/` | Generated media, original favicon, fallback icons and scene assets. Everything here is publicly readable after export. No JSON authoring data, secrets, server code or reference contact documents. |
| `assets/` | Nonpublic originals and approved imports/provenance. |
| `docs/` | Source evidence, decisions, architecture, plan and operational notes. Not served by static host. |

Dependency direction: `app → content + shell + sections`; `sections → public types + ui + motion`; `shell → public types + ui + lib`; `ui → tokens + lib + optional motion`; `scenes → capabilities + presentation props`. No reverse imports into routes, no section-to-section coupling, no server modules in the client graph. Empty future directories are represented in the ZIP; add source files as the relevant issue is implemented rather than stubbing runtime components.

## 4. State boundaries and hydration

| Category | Authority | Examples / implementation |
|---|---|---|
| Immutable content | `portfolio.json` → frozen public models | Owner name, roles, project descriptions, social links, images, education, reference consent. Keep props, not duplicate content into `useState`, Context or Redux. |
| Design policy | CSS tokens and bounded presentation code | Colors, type, breakpoints, Technical Corner geometry, motion limits, scene quality caps. Issue 2 JSON can select named presets, never CSS/JS injection. |
| Transient presentation | Small local client state or refs | Active project, skill, selected About tab, expanded card, mobile drawer, dialog, drag, focus. Store stable normalized IDs, not cloned source objects. |

The Issue 3 ThemeProvider and MotionProvider own resolved theme and user motion override, with a capability snapshot (reduced-motion, coarse pointer, viewport, graphics support). Its initial state must be deterministic; CSS `prefers-color-scheme` and `prefers-reduced-motion` handle first paint. Storage is optional and guarded: if denied, continue with system preference. Persist only theme/motion preferences. Do not store owner records, contact form data or session state. Future active-section and progress consumers use the implemented `subscribeScrollFrame` scheduler; use passive listeners, coalesced animation frames and threshold updates. High-frequency pointer/scroll data belongs in refs, CSS variables or an external store with `useSyncExternalStore` only for values React actually renders; do not rerender an entire context on every frame. No singleton per section or app-wide event bus.

Server render contains meaningful text before animation. Avoid `window`, `document`, `matchMedia`, `Math.random`, `Date.now` and random IDs in render-time calculations. Use deterministic initial values, source order and collision-checked stable identifiers, then add browser-only enhancement in effects with cleanup. Do not hide all content by default waiting for hydration. Reserve media aspect ratios. Keep native anchors, focus, pointer and touch behavior. No animation blocks reading, navigation or text selection. No WebGL availability required for content.

## 5. Route and metadata contract

The owner segment is generated once via `generateStaticParams()` in `[username]/layout.tsx`; `dynamicParams = false` and `dynamic = "error"` prevent request-time owners and route data. The root `/` renders the same PortfolioHome and shell as `/<owner>/`. Case-sensitive section directories are explicit so downstream issues can implement their own server wrappers. `/Reference/` renders the References content through the same SectionPage; canonical metadata points to plural when the origin is approved. `not-found.tsx` is genuine error content. `manifest.ts` reads identity from the same loader; `robots.ts` disallows indexing and `sitemap.ts` produces the nine canonical URLs only after explicit origin approval and an explicit production release; ordinary builds remain noindex. Production canonical and schema.org fields belong to Issues 2/4/10. Build does not require an environment variable, API URL or live network for content. Issue 3 uses next/font/google during compilation; access to Google Fonts is needed for font preparation, not for content preparation or static serving. No host domain is guessed or copied into a new content document.

## 6. Authoring and release sequence

1. Edit the root JSON in a private working repository, with owner-approved factual content and media.
2. `npm run prepare:portfolio` validates the schema and prepares the responsive image/poster/asset derivatives. It runs automatically before dev/build.
3. Install with the pinned Node/npm versions and `npm ci`; refresh security-sensitive dependency pins before any network-facing development or release (see decisions).
4. `npm run build` compiles and exports files. `npm run preview` serves the exported directory on loopback. No database migration, auth setup, background job, backend URL or `.env` is needed.
5. Commit only reviewed source and approved content, with the lockfile. Do not commit `.next`, `out` or temporary artifacts. Host only `out/` when all issues and publication decisions are complete. Update content by rebuild/redeploy; the runtime cannot modify it.

## 7. Handoff to remaining issues

| Issue | Inputs from Issue 1 / prerequisite | Files to implement or extend |
|---|---|---|
| 2 | Private unchanged JSON, 37 original assets, loader interface, route grammar | Expand `content/schema.ts`, `normalize.ts`, `types.ts`, loader and `lib/urls.ts`; add `Site`, presentation policy and consent, prepare scripts, generated manifest outside public (implemented). |
| 3 | Exact source classes/geometry and tokens; Issue 2 projections/assets | `globals.css`, build-time Google font bindings, UI components, tokens, theme and motion capability primitives (implemented; see `docs/design-system.md`). |
| 4 | Static route files, original ordering and legacy alias; Issues 2–3 | Replace `FoundationPage` with PortfolioShell and shared home composition, JSON nav/footer labels, canonical metadata and active route handling. |
| 5 | Hero/About data, section/UI foundation | `sections/HeroSection`, `AboutSection`, `HeroIdentity`, `AboutProfile`, `InterestMeter`, `ui/FadingBackground`, stable hero takeover wrappers (implemented; see `docs/hero-about.md`). |
| 6 | Timeline/dialog primitives, normalized experience/education and reference consent | `sections/Experiences`, `Educations`, `References`; no raw reference contact projection. |
| 7 | Typed projects/lanes and skill tuples, media, UI | `sections/Projects`, `Skills` and client explorers; preserve original spotlight/archive and streams. |
| 8 | Blog snapshot in JSON, approved contact fields and UI | `sections/Blog`, `Contact`, static links/copy and mailto; no runtime form service. |
| 9 | Complete semantic DOM sections, motion contract, baseline | `components/motion/`, `scenes/`, animation libraries introduced individually; no route/data regressions. |
| 10 | Completed content, assets, responsive UI and enhancements | Production budgets, accessibility/security implementation, SEO, static host config and release workflow; no test suite. |

The foundation is independently usable. Issue 5 implements the Hero and About base experience; remaining section-specific UIs and advanced effects follow in Issues 6–9.

## Issue 4 route and presentation boundaries

The owner layout mounts `PortfolioShell` once around its sibling routes. Root mounts the same shell around `PortfolioHome`. Only owner identity, navigation, Info copy and footer projection are passed to the shell. Static server components render each content section using its own normalized model, not a complete client-side portfolio store. `CaseFileHost` accepts only public identities and server-rendered detail slots for the current page. The URL controller observes query state after hydration without `useSearchParams`, dynamic request reads or additional routes. The selected slot mounts within the shared native dialog. The header's reading-line observer and scroll progress share the existing scroll/resize frame scheduler. See `docs/navigation.md` for the route registry, layout and extension contracts.

## Issue 5 section boundaries

HeroSection and AboutSection are server-rendered wrappers over the existing public DTOs. The background controller, greeting, rotating tags, optional profile video, tabs and interest reveal are narrow client islands. Both home and standalone About receive the same model, the public owner slug and profile media from Hero.Images, with no raw JSON import in clients. The shared motion policy gates all ambient media. The empty hero scene slot and normal-flow stage reserve the Issue 9 integration boundary; no additional renderer or data service is introduced.


## Issue 6 handoff

Experience and Education now render server-owned professional card and case-file slots through the shared `ProfessionalTimeline` client island. Only the timeline geometry, focus, active node and entry effects are browser state. References use consent-gated normalized fields and the shared native disclosure/copy primitives. No new service, data file or route was introduced. `docs/professional-sections.md` describes the interfaces for later motion work.


## Issue 7 handoff

ProjectsSection and SkillsSection are server wrappers over typed, section-specific client explorers. The project explorer owns lane/active ID/disclosure state; the shared CASE_FILE host owns URL/history and modal sibling navigation, with lane order registered by the explorer. No raw JSON or services enter client components. SkillsExplorer owns lane/skill selection and CSS stream state; the measured visual clone is inert and hidden from assistive technology. Both use the existing shared MotionProvider for ambient/overlay coordination. Native project journey and skill orbit selection markers define Issue 9 integration; WebGL remains deferred. See `docs/discovery-sections.md`.

## Issue 8 handoff

Blog and Contact replace the remaining simplified section bodies. `BlogSection` renders the immutable article snapshot using shared media, Technical Corners and native Disclosure; `refresh-blog.mjs` is an author-only bounded HTTPS feed importer with a Python standard-library parser and the existing Zod/content pipeline, never called by dev/build. `ContactSection` is server-rendered and `ContactForm` receives only the approved mailto destination and button label. No form endpoint, storage, analytics or automatic sending exists. The `contact-globe` slot renders a local SVG and exposes DOM geometry/eligibility for Issue 9. `CommunicationReveal` uses the shared observer and cancels finite WAAPI enhancements when not eligible. The existing routes, navigation, theme and motion providers are unchanged. See [blog-contact.md](blog-contact.md).

## Issue 9 cinematic layer

`RootLayout` mounts one `CinematicLayer` under the existing providers. Native scroll produces measured chapter progress; text and pointer feedback update isolated visual layers; a lazy shared scene portal owns the only active WebGL canvas; bounded Canvas2D particles and the favicon have independent lifecycle gates. Owner data remains build-time JSON except the existing live Blog refresh. See `docs/cinematic-layer.md` for effect and fallback contracts.


## Issue 10 publication boundary

`portfolio.json` -> strict schema -> immutable public models -> static route rendering -> `out/` -> finalizer checks routes/media/privacy, adds per-document CSP and host headers -> static host. Derived media and the generated social card are the only content-related build artifacts; the private release report stays outside `out/`. `npm run release` requires approved origin and successful high-severity npm audit. The single runtime content exception remains the user-requested public RSS2JSON Blog refresh, which merges into the rendered snapshot without writing author data. Case-file bodies load lazily on deliberate opening. A shared adaptive graphics budget manages WebGL and Canvas2D; the static document remains the authority. See `docs/production-release.md`.

## Deployed portfolio: indexing and Analytics

The owner-approved Vercel production environment selects indexable metadata, while local/preview builds remain noindex. Each section has a server layout wrapping existing section pages; metadata and stable structured data are generated from the validated public JSON. Optional GA4 uses a root consent provider, existing ActionButton controls, a compact first-visit prompt and footer settings action, and a conditional export CSP. The Information dialog has no analytics section. See [SEO and Analytics](seo-analytics.md).
