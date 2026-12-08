# Technical Dossier / Living Blueprint

## Creative direction

GildedIn's original visual grammar stays recognizable: blue #0f73ff, light/dark navy background, Oswald display type, mono/handwritten accents, framed sections, card geometry, original photography and navigation. The Technical Corner is the recurring signature on the hero dossier, archive/timeline cards, skill focus panel, modal and optional cursor effect. Generative technical lines and glass sit behind or around semantic content, not instead of it. The spatial narrative should feel like entering a living engineering blueprint, then examining its projects and systems. No replacement brand, full-screen blocking loader, availability pill, forced scrolling or back-to-top control. Original source establishes the geometry; Igloo is inspiration for coherent spatial continuity, not a pixel-level clone or permission to reuse its assets.

## Hierarchy and choreography (Issue 9)

| Motion level | Role | Planned component ownership |
|---|---|---|
| Ambient | Low-distraction blueprint motion, fading media, Technical Corner growth, seeded particles and favicon | Decorative background/corner layers, shared frame scheduler and one scene renderer; pause offscreen and on document hidden. |
| Interaction | Intentional feedback for hover/focus, selection, scramble, magnetic controls, pointer spotlight, drag rotation | Dedicated local wrappers around unchanged semantic links/buttons/cards; CSS/WAAPI for simple states, scoped Anime.js for glyph changes, Motion for existing springs and dialog layout. |
| Narrative | Identity reveal, cinematic Hero → About takeover, scroll image expansion, horizontal project journey, circular scene transitions | Native vertical scroll, measured local progress and sticky sections; desktop enhancement only when room and capability allow. No interception of wheel/touch or scroll position resets. |
| Fallback | Equal content and navigation with little or no motion | CSS static colors/corners, still posters, original grid/list archive, text remains readable; reduced-motion or WebGL failure never hides content. |

One high-detail generative anchor object in the Hero establishes a recognizable visual language (an angular technical crystal/blueprint form; procedural, not copied). Camera choreography, restrained depth, subtle refraction, particles and glow are coordinated with the existing fading photographic background. Reuse its palette and line geometry around the Contact globe. Do not create a separate Canvas for every card. Scenes lazy-load only when visible and capabilities permit, with static CSS/SVG/poster fallbacks. The scene remains decorative unless a genuine user-initiated rotation control is available; pointer drag must not take over page scroll.

## Property ownership and budgets

Use nested wrappers whenever multiple systems affect one element. Never let two libraries write `transform` or `opacity` on the same node. These are initial design limits, not claims of measured performance; Issue 9 implements and Issue 10 refines against actual performance.

| Layer | Property owner | Limit / intent |
|---|---|---|
| Outer static layout | CSS/Tailwind | Position, intrinsic dimensions, breakpoints; no frame-by-frame layout writes. |
| Reveal wrapper | Anime.js or CSS/WAAPI, choose one per component | opacity and translate, approximately 300–700ms; original text present in HTML and visually accessible before/after animation. |
| Magnetic wrapper | Motion spring or damped pointer math | translate max 6–10px desktop, no coarse-pointer magnetism; hit target remains in original position. |
| Tilt wrapper | Motion/pointer math | rotateX/Y max 8° for general cards, preserve original Hero's geometry; disable on reduced-motion. No nested pointer loops. |
| Glyph wrapper | Anime.js text/scramble | original glyph preserved for accessible name, temporary substitution bounded to a brief 250–500ms cycle, restore on leave/unmount/focus; no permanent scrambling. |
| Shared scene | Three/R3F | one reusable renderer; frame loop active only when visible; prefer on-demand invalidation where static. Dispose geometries, materials, observers and listeners. |
| Particle field | lazily loaded tsParticles engine/slim | one active field, low-count mobile variant, no duplicate 3D particle canvases; reduce density on slow devices and pause when hidden. |
| Cursor spotlight / glow | CSS custom properties updated by coalesced RAF | one passive pointer stream, pointer-events-none overlay, no OS cursor suppression. |
| Technical Corners | CSS/SVG, optional shared clock | no per-corner random timers, no hit interception, stable two-pixel geometry and deterministic dimensions. |
| Animated favicon | canvas or local generated frames | rate-limit to low FPS and stop on hidden tab; retain static ICO when reduced-motion or canvas unsupported. |

Desktop full motion: fine pointer, visible scene, opt-in to full effect quality when capable; DPR capped at ~1.5–2 initially, one active WebGL renderer, bounded particle counts and frame work, no simultaneous heavy background video and large postprocess stack. Balanced mobile: native vertical scroll, touch-friendly targets, still image/poster or lightweight scene, no forced horizontal pinning, no hover-only discovery, DPR lower, optional effects lazy/off. Reduced motion: no perpetual marquees, auto-scrolling, background video, scrambles, magnetic motion, parallax or WebGL effects by default; static images and original list/card geometry. A system preference and explicit override will be resolved by the shell provider; the first paint should respect CSS media queries, without making access depend on localStorage.

## Interaction and lifecycle requirements

- Keep primary content and section links in DOM in all variants; use only ordinary anchors for navigation and preserve scroll/keyboard/touch defaults. Section active state and scroll progression are enhancements, not replacement routing.
- Scroll narrative coordinates hero opacity, image expansion and project journey in bounded local progress; circular transition is a decorative mask. Avoid full-screen overlays intercepting pointer events. On smaller screens, reduced motion or unsupported sticky behavior, use the ordinary vertically stacked project archive.
- Fading media may have at most active/next media loaded in the viewport; first visual should be a static source/poster. Cancel timers and pause video when hidden. Use optimized assets from Issue 2.
- Hover/focus and tap paths must produce equivalent useful results; show project/skill details by keyboard or touch. Drag-to-rotate provides reset and keyboard alternatives. Do not announce every animation frame via aria-live. Never animate screen-reader names by replacing their text.
- Each effect owns cleanup, visibility and cancellation. Cancel timelines/frames on unmount, release pointer capture, disconnect observers and restore styles. Use stable deterministic initial markup and defer browser queries to effects.
- Keep separate ownership for CSS appearance, text effects, transitions and Three rendering. Motion, Anime.js, tsParticles, Drei and Three are deferred dependencies, not included in Issue 1's runtime bundle.

Implementation details and specific Issue 9 tasks are in [implementation-plan.md](implementation-plan.md). The Issue 1 deliverable records the design and performance contract; it does not yet activate any of the advanced effects.
