# Issue 4 — Static routes, shared shell and navigation contract

This issue ports the Header and Footer from the owner-supplied source files, and completes the route and page-composition layer. It does not implement the final section layouts in Issues 5–8, or the cinematic choreography in Issue 9. `portfolio.json` and all public-data contracts are unchanged.

## Route ownership

`src/lib/routes.ts` is the fixed, case-sensitive route registry. `sectionHref` supplies all canonical path suffixes; `sectionFromPath` recognizes the optional trailing slash, root entry, and singular reference alias without doing prefix matches. `sectionFragment` and `sectionJumpHref` supply the original anchors. `User.PortfolioURL` determines the single owner segment. `generateStaticParams()` returns exactly that slug; unknown owner segments are not generated. All routes are directory-index exports, not request-time handlers or SPA fallbacks.

| Existing URL (trailing slash optional) | Canonical route | Home fragment | Expected export file |
|---|---|---|---|
| `/` | `/Aaroophan/` | `Hero` | `out/index.html` |
| `/Aaroophan/` | `/Aaroophan/` | `Hero` | `out/Aaroophan/index.html` |
| `/Aaroophan/About/` | same | `about` | `out/Aaroophan/About/index.html` |
| `/Aaroophan/Experience/` | same | `Experience` | `out/Aaroophan/Experience/index.html` |
| `/Aaroophan/Projects/` | same | `Projects` | `out/Aaroophan/Projects/index.html` |
| `/Aaroophan/Skills/` | same | `Skills` | `out/Aaroophan/Skills/index.html` |
| `/Aaroophan/Blog/` | same | `Blog` | `out/Aaroophan/Blog/index.html` |
| `/Aaroophan/Education/` | same | `Education` | `out/Aaroophan/Education/index.html` |
| `/Aaroophan/References/` | same | `References` | `out/Aaroophan/References/index.html` |
| `/Aaroophan/Reference/` | `/Aaroophan/References/` | `References` | `out/Aaroophan/Reference/index.html` |
| `/Aaroophan/Contact/` | same | `Contact` | `out/Aaroophan/Contact/index.html` |
| Unknown path | none | none | `out/404.html` |

Expected paths follow `output: 'export'` and `trailingSlash: true`; these are not claims of a verified build in this environment. The canonical path mapping works independently of approval of the external origin. `metadata.ts` emits the approved absolute canonical and OG URL if `Site.OriginApproved` becomes true. Root and singular alias then share the canonical URLs of their matching pages. `sitemap.ts` generates the nine unique canonical URLs (never aliases or query variations) after approval. Until then it is empty; robots and noindex remain restrictive until Issue 10. The proposed origin is not silently approved. `manifest.ts` and static favicon metadata come from the same public projection; icons are the owner ICO and prepared PNG derivatives, not the portrait.

## Shell and state

- `src/app/layout.tsx`: the existing fonts, theme bootstrap, one ThemeProvider and one MotionProvider, metadata and skip link. No duplicate global providers.
- `src/app/[username]/layout.tsx`: validates the statically generated owner and mounts one `PortfolioShell` for sibling routes. Root page mounts that same shell around the same `PortfolioHome`.
- `PortfolioShell`: passes only owner identity, navigation, footer, and Info copy to shared shell components. The main landmark is owned by the page, with a single footer outside it.
- `PortfolioHome`: composes Hero, About, Experience, Projects, Skills, Blog, Education, References, Contact. Each gets a typed normalized section model; there is no client-wide raw portfolio object. The hero stage is normal-flow and marked for the bounded sticky takeover in Issue 9. No blank scroll stage is added at this intermediate milestone.
- `SectionPage`: uses the same section components, with `context.standalone = true`; source anchors stay stable, section headings become h1, entry headings become h2. The home Hero is h1, the other home sections h2. The alias uses the exact same component. Section-specific visual components can be replaced incrementally without changing route ownership.

The attached Header defines the source fixed transparent header, blue active underline, Oswald slug mark, Ink Free bold navigation, pill border, 16px icons, desktop `xl` threshold and compact padding on scroll. The implementation preserves those roles and uses responsive CSS gaps to fit the supplied nine labels. A 55/45px hysteresis controls the compact surface. The invariant inner row supplies the measured expanded header clearance, preventing anchor offsets from changing while the outer header transforms. An explicit 1280px CSS rule prevents the mobile menu control from reappearing because of utility-layer precedence. Navigation and footer icons come from the existing fixed resolver. Source social lift and brand letter hover are CSS effects; later magnetic/scramble behavior is not implemented here. Info opens a compact accessible preferences dialog instead of the obsolete login link. No availability badge or back-to-top control.

`MobileNav` is a native top-layer dialog: background inertness, Escape handling, focus containment and restore, and scroll lock use the existing shared mechanisms. The drawer is full-width on phones and bounded on tablets, closes on desktop resize or deliberate navigation, and suspends ambient motion while open. The dotted source menu grid and source-colored active row are preserved. With scripting disabled, ordinary mobile links remain accessible in the noscript navigation; desktop links are real server-rendered anchors. The original source footer's brand / by / author mark and social icon order come from the existing footer projection, including the normalized source Phone icon. The 20px circular avatar is local prepared profile media. The footer's links wrap without introducing an additional menu.

`useActiveSection` resolves dedicated route state exactly and uses a single home intersection observer plus the shared scroll frame scheduler to select the section crossing the reading line (30% viewport, below the fixed header), falling back to the nearest passed section. Only a changed key is committed to React. Active hrefs stay dedicated routes, not automatically rewritten fragments. `ScrollProgress` writes a scale transform to a thin decorative line through the same scheduler; it never stores frame progress in React. Root/body resize, font readiness, media load, hash/history events and route mounts schedule updates. `SectionJump` uses a native fragment anchor and opts into smooth scrolling only for deliberate navigation when motion allows. Browser history and ordinary wheel/keyboard/touch scrolling are untouched. `requestRouteFocus`/`focusRouteHeading` handle deliberate Next link navigation without scrolling the user away from native route behavior or focusing on passive scroll.

## CASE_FILE URL contract

`src/lib/case-files.ts` is pure identity matching; `src/components/shell/useCaseFileUrl.ts` owns URL synchronization. `case-file-entries.tsx` creates only public, mounted records as identity plus server-rendered detail slot. `CaseFileHost` provides page-local open/replace/close actions, and only mounts the selected slot in the existing `CaseFileDialog`. `CaseFileTrigger` is the standard real button. Issues 6–7 can replace the basic detail slots with full section-specific case-file components without introducing a second URL controller.

Examples:

- `/Aaroophan/Projects/?action=project:harkdb`
- `/Aaroophan/Projects/?action=CASE_FILE%3A%20HarkDB` (legacy)
- `/Aaroophan/Experience/?action=experience:<stable-id>`
- `/Aaroophan/Education/?action=education:<stable-id>`

The resolver accepts canonical keys and exact unambiguous legacy titles in the current page registry. For example, `Software Engineer` is ambiguous in Experience and does not select either record. Unknown, empty and duplicated `action` parameters do not open a dialog. Query state is read after hydration with `useSyncExternalStore`; no request-time `searchParams` or new dynamic route. Opening pushes one history entry; next/previous changes replace it. Closing goes back only when the current action-free URL exactly matches the controller's recorded previous entry; otherwise it removes just `action` with replace. It preserves unrelated query values and fragments, listens to popstate and cleans up on page leave. Native History methods integrate with Next's App Router; fresh application state is supplied rather than manually copying Next's private tree. The existing dialog controls focus containment and return, scroll locking and ambient motion suspension. Only public approved content is serialized.

## Implementation boundaries for subsequent issues

Keep `HeroSection`, `AboutSection`, `ExperienceSection`, `EducationSection`, `ReferencesSection`, `ProjectsSection`, `SkillsSection`, `BlogSection`, and `ContactSection` as the single reusable server-first entrypoints. Each currently has a readable base implementation from its actual model (including native disclosure for full descriptions and actual available links). The final Hero/About photography, dossier tabs, professional timelines, project spotlight/archive, skill streams, article thumbnails/snapshot, Contact form/globe and cinematic effects must be implemented in their respective subsequent issues. Section-specific client islands receive only the data needed. No extra runtime API, no alternate URL grammar, no duplicate header or footer, and no change to the content-authoring file. The existing noindex policy remains in effect.
