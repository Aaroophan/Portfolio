# Issue 3 — GildedIn design system and shared primitives

The source baseline is GildedIn-OG `src/app/globals.css`, `src/app/layout.tsx`, `src/components/ui/{TechCorners,GridBackground,ThemeToggle,Button,Tooltip,Modal,Timeline}.tsx`, the nine supplied section files and the separately uploaded `TechCorners.tsx`. The source specifies the layout; `portfolio.json` remains the sole owner-content authority. Issue 3 adds only shared visual and behavioral foundations; the real header/footer and nine section bodies are still Issues 4–8. `FoundationPage` and `DesignSystemPreview` intentionally display a small selection of real content as a development-only preview; remove these temporary components when the actual shell is implemented. Existing noindex/robots restrictions remain.

## Implementation map

| Sub-issue | Implementation |
|---|---|
| 3.1 Palette | `src/app/globals.css`: exact original monochrome/analog palettes, explicit `data-theme` precedence, semantic text/border/focus/surface/shadow aliases and Tailwind 4 variables |
| 3.2 Typography | `src/app/fonts.ts`, root layout, CSS aliases; Geist, Geist Mono, Oswald, Roboto; original handwritten/system fallback stacks and mobile override |
| 3.3 Theme | `public/theme-init.js`, `components/providers/ThemeProvider.tsx`, `theme-policy.ts`, `ui/ThemeToggle.tsx` |
| 3.4 Layout | `ui/surfaces.tsx`: SectionFrame, SectionHeading, TechnicalCard, DossierPanel, Badge, TechnicalLabel, MediaFrame, GlassPanel |
| 3.5 Corners | `ui/TechnicalCorners.tsx`, original-prop `ui/TechCorners.tsx`, shared `motion/scheduler.ts` and CSS |
| 3.6 Grid | `ui/GridBackground.tsx`: independent CSS grid, two-axis mask, bounded seeded modulation, safe decorative labels |
| 3.7 Media/glass | `ui/ResponsiveMedia.tsx`, MediaFallback, MediaFrame, GlassPanel, Issue 2 manifest variants |
| 3.8 Actions | `ui/Buttons.tsx`, Tooltip, CopyAction, existing fixed icon/URL resolvers |
| 3.9 Controls | `ui/CaseFileDialog.tsx`, Disclosure, TabList, Timeline, NumberedList |
| 3.10 Motion | `motion/MotionProvider.tsx`, MotionPauseToggle, visibility, scheduler, timing, LazyEnhancement |

## Tokens, type and layout

| Role | Light | Dark |
|---|---|---|
| Background | `#e7f1ff` | `#000e23` |
| Foreground | `#000e23` | `#cfe3ff` |
| Signature brand / corners | `#0f73ff` | `#0f73ff` |
| Meaningful accent text (`text-accent`) | `#0051c2` | `#5ca0ff` |
| Focus ring (`--focus-ring`) | `#003580` | `#80b5ff` |

`mono-0` through `mono-8` and analog colors preserve the source reversal; `mono-4` and analog-2 remain invariant. Use `text-accent` for small meaningful text, `text-muted` for secondary text, `text-primary` or low-opacity `primary` for decorations. Filled actions use a darkened source-style blue gradient with white text. Panel borders and shadows are decorative; inputs/buttons use the stronger `--control-border`. Glass surfaces are opaque when backdrop-filter is unsupported, otherwise the background is high-opacity with a modest blur and static edge highlight. Avoid nested expensive backdrop filters.

Oswald is the heading/name typeface, Geist Mono is the technical label font, Geist is the UI sans font, and Roboto is the mobile handwritten fallback. Body retains Arial/Helvetica. `font-comic`, `font-inkfree`, `font-consolas`, `font-mistral` retain source system stacks without distributing proprietary fonts. `font-comic` and `font-inkfree` resolve to Roboto at <=640px. `font-geist`, `font-geist-mono`, `font-mono`, `font-oswald`, `font-roboto` are available. The original nonstandard `xs` breakpoint is intentionally not introduced. Use Tailwind's standard sm/md/lg/xl/2xl values 640/768/1024/1280/1536px. The exact source font appearance varies with platform-installed Comic Sans/Ink Free/etc.; no pixel-equivalence claim is made.

**Font preparation:** the plan permits `next/font/google`. These four font families are configured with Latin subsets and swap behavior; Roboto requests weights 400/500/600/700. Next downloads and self-hosts them at build/dev compilation time. There are no Google font requests from the deployed browser. The first compilation needs access to Google Fonts (in addition to the initial npm install), unlike the offline media preparation. No font binaries have been bundled. If an offline build environment is required, prepare approved local licensed font files and replace these declarations with `next/font/local` before the release; do not replace the fonts with unapproved proprietary copies or silently drop the source typography. The registry and font servers were not reachable in the implementation environment.

`SectionFrame` owns standard min-h-svh, py-20, px-4 and `container px-4 sm:px-6 lg:px-8`; archive variant uses source `max-w-[90rem] px-3 py-16 lg:px-5 lg:py-24`. `SectionHeading` takes heading level (1, 2, 3), alignment, description and ID, with 4xl/6xl Oswald scales. Section anchors use `--header-height` scroll offset; Issue 4 sets actual measured header height. `TechnicalCard` and `DossierPanel` own isolated relative surfaces; set `corners={false}` when none required, or `surface="solid"` to disable glass. Never clip the outer frame; clip image in `MediaFrame` (card 4:3, square, wide or natural). Use `min-w-0`, `minmax(0,1fr)` tracks and wrap long labels. Safe area and exact final header geometry are shell responsibilities.

Layer order inside a section: grid 0, scene 1, content 2, local corner decoration 3. Header 50, cursor 60, tooltip 70; a modal uses the native dialog top layer, above ordinary z-index. Place all decorations in separate pointer-events-none layers; retain native cursor and selection.

### Global visual scale (80%)

The root stylesheet (`src/app/globals.css`) defines `--portfolio-scale: 0.8`. The root font size is `calc(100% * var(--portfolio-scale))`, so Tailwind spacing, typography, rem-based container widths, panels and rounded corners follow this single token while honoring the browser's preferred base font size. Set the token to `1` to restore the original nominal density. New fixed design dimensions should use rem rather than hard-coded pixels. `PortfolioIcon` still accepts its existing numeric size API (original 16px baseline); its SVG dimensions resolve to rem. Skill-logo frames use the same convention. The project spotlight and skill detail rails use 23.75rem and 22.5rem respectively (304px and 288px at the default 80% scale).

Viewport-sized sections, full-bleed media, layout breakpoints, measured scroll/pointer positions and raster asset dimensions remain in their original coordinate systems. The header reserve combines the measured inner row with scalable spacing. Sticky panels retain their viewport-bounded inner scrolling. Hairline borders and focus outlines are preserved. Coarse-pointer controls retain larger touch targets, and contact inputs keep at least 16 CSS px for comfortable mobile entry. This is responsive density, not CSS `zoom` or a global transform.

## Theme and motion state

The root sets `data-theme-default` from `Site.ThemeDefault`; a same-origin blocking script reads only the validated theme choice and sets `data-theme` / `data-theme-mode` before first paint. `:root:not([data-theme])` uses system dark preference without JS, while explicit light/dark always wins. Only root intentional attribute hydration differences are suppressed. The ThemeProvider keeps `system | light | dark` mode plus resolved light/dark. LocalStorage key `portfolio:theme`; system listener attaches only in system mode; storage errors leave working in-memory state. `ThemeToggle` is the Sun/Moon quick toggle, `ThemePreferences` includes system mode. Use `useTheme()` in the future scene renderer to resolve concrete CSS colors, not the CSS string `var(...)` inside Three materials.

MotionProvider takes `Presentation.MotionDefault`, honors OS reduced motion regardless of override, limits full motion to fine-pointer wide/adequate-height viewports (>=1024x600), and falls back to balanced on smaller/coarse devices. A persistent optional mode lives in `portfolio:motion`; pause is a session/document interaction, not content. `MotionPauseToggle` provides a visible pause on every scaffold route; `MotionPreferences` can be placed in the future Info dialog. `ambientEnabled` is false when reduced, page hidden, paused, or overlay active. `suspendAmbientMotion()` returns an idempotent release function; use this for future drawers and modals. Reference count prevents premature resume with overlapping overlays. CSS media rules apply reduced motion before JS. The root provider supplies ambient pause attributes for CSS.

`observeVisibility(element, listener)` shares one IntersectionObserver; use `useVisibility<T>()` for React callback ref/boolean state. If IntersectionObserver is unavailable, optional decoration stays static. `usePageVisibility`, `usePointerCapabilities` use browser subscriptions. `registerAmbient(element, delay, tick)` shares a single 100ms tick timer, starts only with visible registrations, stops when none remain; always register only when ambientEnabled and return its cleanup. The deterministic seeded PRNG is used in effects, never random rendering. `subscribeScrollFrame(callback)` is one passive scroll/resize listener plus a coalesced RAF and document ResizeObserver, released when last consumer leaves; it supplies a frame opportunity, not a global React scroll state. `motionTiming` supplies durations/easing. `LazyEnhancement` gates only optional decorative children on visibility/motion; use a dynamic import separately when deferring a heavy module. Server content must remain visible. Nested wrappers own separate transforms (outer reveal, magnet offset, inner tilt). No new animation/3D dependencies are installed until they are actually needed.

## Technical Corners and grid

```tsx
<div className="relative">
  <TechnicalCorners padding={2} width={25} height={25} radius="lg" />
  {/* content */}
</div>
// Original component signature remains supported:
<TechCorners Padding={2} Width={25} Height={25} Radius="lg" />
```

All inset and dimensions are quarter-rem units. Four independent 2px top/left, top/right, bottom/left, bottom/right L shapes; negative inset, `--mono-4`, exact source radius map. Static first lengths are deterministic from props. The shared ambient timer chooses a per-instance seeded interval 250–1000ms (balanced twice as slow), random independent integer lengths 1..2*width/height, 500ms ease-in-out CSS transitions. Only decoration style variables change; no per-tick React state. CSS caps lengths to 46% of each container axis to prevent overlap. Visibility, overlay and pause suspend new changes; reduced mode resets to fixed marks. Optional `animate={false}`. Parent must be positioned and allow protruding marks. Do not use source global cursor suppression. Cursor variant remains Issue 9.

`GridBackground` takes `{ sectionId, ownerName, labels: { renderMode, sectionId, targetId }, extraLabels? }`; pass only normalized public strings, never raw owner data or component source. Grid is ~10–11px with 20%-opacity blue, independent CSS backgrounds (no duplicate SVG IDs), horizontal+vertical masks, seeded subtle offset/scanline only on eligible full mode, and static balanced/reduced mode. Extra labels must be approved neutral text, not security/availability claims. `RENDER_MODE: STATIC`, `TARGET_ID`, `SECTION_ID` come from Site labels.

## Responsive media

```tsx
<MediaFrame aspect="card">
  <ResponsiveMedia media={project.image} sizes="(min-width: 1280px) 40vw, 90vw" fallbackLabel={project.name} />
</MediaFrame>
```

`Media` comes from the build-only normalized projection, not a raw string or URL. The picture selects AVIF then WebP then JPEG/PNG responsive `srcset` with widths from the manifest, actual dimensions, and supplied `sizes`. Default lazy/async decoding, opt-in `priority` for only the actual LCP candidate. `fit="contain"` for logos, `cover` for photos/cards. Asset failures replace the picture once with a local CSS technical/initials mark, no recursive fetch or remote placeholder. Adjacent text can make an image decorative (alt empty); meaningful asset alt stays in fallback ARIA. Video renders a poster first; playback must be explicitly requested with `playVideo`, only full/visible/ambient-enabled mode assigns MP4 `src`, muted/playsInline/preload none. Cleanup pauses, removes src and calls load to release media; poster remains if paused, failed or in balanced/reduced mode. `loop`, `onEnded`, `onPlaybackUnavailable` are caller-owned; the future Hero background controller owns timing and handles skipped/unavailable videos. No new media processing or manifest changes in Issue 3.

## Actions, dialogs, tabs and timelines

- `ActionButton` is the single renderer for native buttons, native anchors (`as="a"`), Next links (`as="link"`) and native disclosure summaries (`as="summary"`). `variant="primary|outline|ghost"` applies shared button styling; `variant="custom"` preserves an existing specialized layout. `IconButton`, `ExternalLink`, `SocialLink` and `RouteLink` delegate to it. Refs, native events, ARIA, submit types and disclosure semantics are retained. `PortfolioIcon` is the only renderer of Lucide UI icons and uses the finite allowlist; unknown optional names fall back to CircleHelp. See the consolidated component contract below.
- `Tooltip` accepts one real trigger element and content, top/bottom/left/right preference. A hidden description is connected with aria-describedby. Hover/focus opens, Escape/blur/leave closes; the visual bubble is portaled and flips/clamps to viewport, including within native dialogs. Do not rely on tooltip alone for a touch target name.
- `CopyAction` takes a permitted value and descriptive label. Feedback is based on actual Clipboard API result. If blocked, selectable fallback text remains visible. Never pass private reference contact data.
- `CaseFileDialog` takes `open`, `title`, `onClose`, children and optional `restoreFocus`. Native `showModal` provides top-layer inertness/focus containment; initial heading focus, Escape, genuine backdrop click, close icon, internal scroll, body/root scroll lock with restoration and overlay ambient suspension. Cleanup closes and releases resources; restore focus only if connected. No URL mutation in the primitive. Do not use form method=dialog; use the controlled onClose. Route/query synchronization belongs to Issue 4; selected data and content belong to each section. Caller should keep meaningful detail available in normal HTML/disclosure for no-JS users.
- `Disclosure` uses native details/summary, enhanced aria-expanded/controls, optional initial open/alternate collapse label/onOpenChange, focus return on collapse. No-JS disclosure stays functional.
- `TabList` takes stable `{id,label,content}` items, optional initialId or controlled selectedId/onSelect, label and orientation. Server and client render the same tab/tabpanel semantics and initial selection: only the selected panel is visible, with inactive panels retained in HTML using the hidden attribute and explicit CSS. Roving tab index and arrow/Home/End activation work after hydration. Without JavaScript only the initial panel is displayed. The panel content can be a server-rendered slot. Do not duplicate full portfolio JSON as client props.
- `Timeline` takes stable `{id,time,activity?,color?,content?}` records, a unique idPrefix and rhythm/professional variant, optional activeId/onSelect. Static marker unless explicit selection callback supplied; node button uses 44px target. `NumberedList` handles source-style two-digit achievement labels. Full career alternating cards, scroll-fill and record-specific modals belong to Issue 6; this primitive does not implement those later features.

## Scope, compatibility and verification

No changes to package.json/package-lock.json, Node/npm pins, JSON, static route directories, normalized schema or generated media files. No runtime backend, new availability indicator, back-to-top button or analytics. The npm audit findings from the user's Issue 2 run remain unresolved; review and patch before production, do not use force upgrades blindly. The dependency registry is unavailable here, so Next.js install, full TypeScript semantic checking, browser rendering and production compilation could not be verified. The source and CSS were checked with available local parsers; this is not a claim of full accessibility conformance or pixel-level visual verification. The optional font build network requirement is the one deliberate exception to the offline content/media pipeline.

### Issue 4 handoff

The temporary `DesignSystemPreview`, `FoundationPage` and `FoundationControls` were removed. Their shared UI primitives remain. The live development shell now exercises the same theme, motion, Technical Corners, native CASE_FILE dialog and other primitives through the actual route/section composition. See `docs/navigation.md`.

## Unified action and icon contract

All controls and UI icons use `src/components/ui/Buttons.tsx` (directly or through its existing adapters). Do not introduce raw `button`, `a`, `summary` or direct Next Link/Lucide imports in a section. The existing ESLint configuration enforces this for application source files.

```tsx
import { ActionButton, PortfolioIcon } from "@/components/ui/Buttons";

<ActionButton variant="primary" onClick={openCaseFile}>
  <PortfolioIcon name="FileText" size={18} /> Open case file
</ActionButton>
<ActionButton as="link" href={homeHref} variant="custom" className="header-brand">
  Home
</ActionButton>
<ActionButton as="button" variant="custom" type="submit" className="contact-submit">
  <PortfolioIcon name="Send" size={20} /> Compose email
</ActionButton>
<details>
  <ActionButton as="summary" variant="custom" className="archive-trigger">
    Expand archive <PortfolioIcon name="ChevronDown" size={16} />
  </ActionButton>
  <div>Archive content</div>
</details>
```

The default native button type is `button`, not `submit`; opt in to submission explicitly. `as="a"` accepts safe internal paths/fragments and approved outbound URLs, applying the established external target/rel policy. `as="link"` accepts internal hrefs and uses Next Link with prefetch disabled by default. `RouteLink` additionally requests destination-heading focus. Use `variant="custom"` for layout-sensitive controls such as tabs, nav, timeline nodes, drag targets, full-card links and disclosure summaries. They keep their own class names and direct child geometry; the shared action layer does not force a border, min-height or padding. The optional `magnetic` flag controls the inner Magnetic wrapper; existing nav/icon-only effects retain their delegated selectors. Do not wrap a summary or a full-card link in another interactive element.

Register any additional UI icon by adding its exact name to the finite `src/lib/display-tokens.ts` list and the corresponding static Lucide import in `src/lib/icons.ts`. Use `PortfolioIcon` with a name, size and className; attach the accessible name to the action itself. Decorative SVG scenes, procedural geometry, favicon/brand artwork and prepared skill/company logos remain media, not Lucide controls. Actual skill-logo images still use `ResponsiveMedia` rather than replacing them with generic UI symbols.
