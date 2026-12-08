# Static architecture and module boundaries

## 1. System contract

This project is a one-owner portfolio, visually migrated from GildedIn. Node and Next.js are development/build tools; they are not the production application. The deployed artifact is `out/` only. A CDN or static host serves directory indexes, static assets and a genuine 404 response. A request cannot authenticate, write data, run a handler or query a database. No runtime API, OAuth, cookies, ISR, server actions, server-only request-time rendering, runtime image optimizer, proxy, universal SPA fallback or runtime Next server is allowed. Static server components execute at build time; client islands add browser behavior after HTML is available.

`next.config.ts` locks `output: "export"`, `trailingSlash: true` and `images.unoptimized: true`. Do not change these to add a dynamic feature. For local preview use the pinned static HTTP server (`npm run preview`) rather than `next start`. Host `/Aaroophan/Projects/` from `out/Aaroophan/Projects/index.html`; directory normalization resolves slashless links. The static host must serve `404.html` on unknown requests with HTTP 404, not return the home page as a fallback. Issue 10 sets hosting headers and cache policy.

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

Issue 1 implements `src/content/schema.ts`, `normalize.ts`, `load.ts` and `types.ts` for the narrow scaffold projection. The root JSON is copied without modifying any author data and is a **private working import**. It contains contact details and legacy account metadata. `load.ts` is marked `server-only`; Next handles this marker internally (no runtime `server-only` package is required). It imports JSON from outside `public/`, parses required owner/hero/section headings, reports dotted field paths for invalid input, caches the normalized object and freezes every nested object. The server-only marker prevents direct client imports. The schema strips extra fields rather than spreading source objects. No account record, raw reference, full document or remote token is projected. The current `Portfolio` type contains `owner`, `hero` and `sectionTitles`; this is intentional minimal scaffold scope, not the final schema. Issue 2 expands the schemas and models for the nine sections, validates links and media, normalizes tuples/IDs and consent, and adds metadata and presentation configuration in this same JSON. It must preserve the `getPortfolio()` entrypoint. Never introduce a `projects.json`, `skills.json`, API endpoint or fetch to read the file. Do not publish the private raw import or commit it to a public repository before completing Issue 2's consent decisions.

Route entrypoints consume `getPortfolio()`. Final home composition selects the nine section projections; dedicated section routes import the same server-first wrappers with the relevant single projection. Header/footer receive only identity, nav and footer links. Interactive children receive minimal serializable readonly lists and stable IDs. Client code imports shared types via `import type`, never `load.ts`, raw JSON or server schema. Browser clients can access HTML and serialized props, so omit anything that has not been approved for publication. `GridBackground` must display bounded designed labels, not raw JSON or executable source. Assets under `public/images/` are byte-identical originals from the archive. Issue 2 derives binary media and a machine-generated manifest reproducibly; the manifest cannot become another editable source. `public/media/` is generated and ignored by Git until an explicit asset publishing policy is adopted.

## 3. Module ownership and direction

| Directory | Ownership / import policy |
|---|---|
| `src/app/` | Route entrypoints, layout, metadata, global CSS. May import loader and section wrappers. The root and `[username]` home share a single skeleton now; replace both with one composition in Issue 4. |
| `src/content/` | Input validation and typed projections. `schema.ts` can be imported by build scripts; `load.ts` only from server rendering. Public types may be imported anywhere via type-only imports. No UI or browser code. |
| `src/components/shell/` | Issue 1 FoundationPage is preview-only. Issues 3/4 add Header, MobileNav, Footer, PortfolioShell, small presentation provider. No raw JSON. |
| `src/components/sections/` | Server section wrappers plus scoped client islands. Depend on public types, UI and motion wrappers, never another route. |
| `src/components/ui/` | Design primitives (TechCorners, cards, icons, modal, timeline, tooltip, media); use props, tokens and pure helpers. Must not import sections. |
| `src/components/motion/` | Scoped effects/hooks; no biography, route lookup, network or global event bus. |
| `src/components/scenes/` | Lazy shared WebGL lifecycle, scene modules and fallback surfaces. Depend on presentation capabilities only. |
| `src/lib/` | Pure route grammar, safe URL helpers, formatting, asset helpers. No DOM APIs at module initialization. `routes.ts` owns path casing, fragment names and original section order. |
| `src/styles/` | Component/motion CSS; global variables begin in `app/globals.css`. |
| `scripts/` | Build-only content/media preparation (Issue 2). May import schema and normalization, not React or routes. Writes reproducible generated assets, never edits author content silently. |
| `public/` | Source images, generated media, icons and scene assets. Everything here is publicly readable after export. No JSON authoring data, secrets, server code or reference contact documents. |
| `docs/` | Source evidence, decisions, architecture, plan and operational notes. Not served by static host. |

Dependency direction: `app → content + shell + sections`; `sections → public types + ui + motion`; `shell → public types + ui + lib`; `ui → tokens + lib + optional motion`; `scenes → capabilities + presentation props`. No reverse imports into routes, no section-to-section coupling, no server modules in the client graph. Empty future directories are represented in the ZIP; add source files as the relevant issue is implemented rather than stubbing runtime components.

## 4. State boundaries and hydration

| Category | Authority | Examples / implementation |
|---|---|---|
| Immutable content | `portfolio.json` → frozen public models | Owner name, roles, project descriptions, social links, images, education, reference consent. Keep props, not duplicate content into `useState`, Context or Redux. |
| Design policy | CSS tokens and bounded presentation code | Colors, type, breakpoints, Technical Corner geometry, motion limits, scene quality caps. Issue 2 JSON can select named presets, never CSS/JS injection. |
| Transient presentation | Small local client state or refs | Active project, skill, selected About tab, expanded card, mobile drawer, dialog, drag, focus. Store stable normalized IDs, not cloned source objects. |

Future shell provider (Issues 3/4/9) owns resolved theme and user motion override, with a capability snapshot (reduced-motion, coarse pointer, viewport, graphics support). Its initial state must be deterministic; CSS `prefers-color-scheme` and `prefers-reduced-motion` handle first paint. Storage is optional and guarded: if denied, continue with system preference. Persist only theme/motion preferences. Do not store owner records, contact form data or session state. Future active-section and progress consumers subscribe to a narrow shared scroll store; use passive listeners, coalesced animation frames and threshold updates. High-frequency pointer/scroll data belongs in refs, CSS variables or an external store with `useSyncExternalStore` only for values React actually renders; do not rerender an entire context on every frame. No singleton per section or app-wide event bus.

Server render contains meaningful text before animation. Avoid `window`, `document`, `matchMedia`, `Math.random`, `Date.now` and random IDs in render-time calculations. Use deterministic initial values, source order and collision-checked stable identifiers, then add browser-only enhancement in effects with cleanup. Do not hide all content by default waiting for hydration. Reserve media aspect ratios. Keep native anchors, focus, pointer and touch behavior. No animation blocks reading, navigation or text selection. No WebGL availability required for content.

## 5. Route and metadata contract

The owner segment is generated once via `generateStaticParams()` in `[username]/layout.tsx`; `dynamicParams = false` and `dynamic = "error"` prevent request-time owners and route data. The root `/` is the same document scaffold as `/<owner>/`. Case-sensitive section directories are explicit so downstream issues can implement their own server wrappers. `/Reference/` renders the References content through the same shared scaffold; later canonical metadata points to plural. `not-found.tsx` is genuine error content. `manifest.ts` reads identity from the same loader; `robots.ts` disallows indexing and `sitemap.ts` contains no URLs until the approved origin and real sections are implemented. Production canonical and schema.org fields belong to Issues 2/4/10. Build does not require an environment variable, API URL or live network for content. No host domain is guessed or copied into a new content document.

## 6. Authoring and release sequence

1. Edit the root JSON in a private working repository, with owner-approved factual content and media.
2. Issue 2 preparation will validate the full schema and create static responsive image/poster/asset derivatives. For Issue 1 the minimal loader validates required scaffold values during rendering and original assets are already present.
3. Install with the pinned Node/npm versions and `npm ci`; refresh security-sensitive dependency pins before any network-facing development or release (see decisions).
4. `npm run build` compiles and exports files. `npm run preview` serves the exported directory on loopback. No database migration, auth setup, background job, backend URL or `.env` is needed.
5. Commit only reviewed source and approved content, with the lockfile. Do not commit `.next`, `out` or temporary artifacts. Host only `out/` when all issues and publication decisions are complete. Update content by rebuild/redeploy; the runtime cannot modify it.

## 7. Handoff to remaining issues

| Issue | Inputs from Issue 1 / prerequisite | Files to implement or extend |
|---|---|---|
| 2 | Private unchanged JSON, 37 original assets, loader interface, route grammar | Expand `content/schema.ts`, `normalize.ts`, `types.ts`, loader and `lib/urls.ts`; add `Site`, presentation policy and consent, prepare scripts, public media manifest. |
| 3 | Exact source classes/geometry and tokens; Issue 2 projections/assets | Extend `globals.css`, local font bindings, UI components, tokens, theme and motion capability primitives. |
| 4 | Static route files, original ordering and legacy alias; Issues 2–3 | Replace `FoundationPage` with PortfolioShell and shared home composition, JSON nav/footer labels, canonical metadata and active route handling. |
| 5 | Hero/About data, section/UI foundation | `sections/Hero`, `About`, fading media and stable hero takeover wrappers. |
| 6 | Timeline/dialog primitives, normalized experience/education and reference consent | `sections/Experiences`, `Educations`, `References`; no raw reference contact projection. |
| 7 | Typed projects/lanes and skill tuples, media, UI | `sections/Projects`, `Skills` and client explorers; preserve original spotlight/archive and streams. |
| 8 | Blog snapshot in JSON, approved contact fields and UI | `sections/Blog`, `Contact`, static links/copy and mailto; no runtime form service. |
| 9 | Complete semantic DOM sections, motion contract, baseline | `components/motion/`, `scenes/`, animation libraries introduced individually; no route/data regressions. |
| 10 | Completed content, assets, responsive UI and enhancements | Production budgets, accessibility/security implementation, SEO, static host config and release workflow; no test suite. |

No dependency on later issues is required to understand or use the Issue 1 scaffold. No implementation of finished content sections or advanced effects is claimed at this stage.
