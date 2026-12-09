# Issue 5 — Hero and About implementation

## Source and scope

The source authority is `sections/Hero.tsx`, `sections/About.tsx` and the supplied `FadingBackground.tsx`. The supplied `HeroScene.tsx` is reference for Issue 9 only. No Three.js or animation dependency is added; this issue implements native, readable HTML and small client islands. All other section bodies remain the Issue 4 implementations. The shared shell, canonical routes, JSON ownership, media preparation and publication policy remain unchanged.

| Plan | Implementation |
|---|---|
| 5.1 | `HeroSection.tsx`: photographic full-viewport stage, source right-shifted identity dossier, greeting, case label, name, tagline and social evidence links. |
| 5.2 | `ui/FadingBackground.tsx`: two-slot decoded-picture crossfade, poster-first video, timing from Presentation. |
| 5.3 | `HeroIdentity.tsx`: source greeting-note frame, approved time-period copy, normalized case number, stable identity and heading markers. |
| 5.4 | `HeroIdentity.tsx` rotating tags and source-style circular social controls. |
| 5.5 | `AboutSection.tsx`: source panel and shared keyboard-operable TabList; all panels are retained in server HTML; only the selected panel is visible. |
| 5.6 | `AboutSection.tsx` plain-text biography with semantic bullet lists; `AboutProfile.tsx` portrait-first optional video. |
| 5.7 | Core Values source grid, icons, gradient tokens and Technical Corners. |
| 5.8 | Interests source grid, accessible numeric meter and bounded first-reveal animation. |
| 5.9 | Trivia cards and shared rhythm Timeline. |
| 5.10 | `PortfolioHome.tsx`, `SectionPage.tsx`, CSS stage/layer and data-motion contracts. |

## Hero composition

The original owner-specific branch places a blank visual breathing area on the left and the glass dossier on the right over photographs. Instead of copying the old fixed 25rem margin, use a grid with a flexible left track and a bounded right track at 1024px and above. Below that, the dossier centers and fits natural content height; padding accounts for the fixed header. The home main no longer adds a separate top spacer, allowing the background to extend beneath the transparent header. Name tokens wrap independently and the font uses bounded container-relative sizing so long names do not force horizontal scrolling. One semantic h1 contains the original name; no per-character replacement before hydration. The Technical Corners retain the original 2/25/25 unit contract. The blue case label uses `Site.Labels.CaseFileNumber` and the normalized hexadecimal first-name identifier. The source 20% glass opacity is increased to 36% for reading contrast, with a theme scrim behind it and a stronger no-blur fallback. The source social icon shapes, order and round controls are retained; visible short labels, a smaller hover lift, section-jump link and shared ambient pause control improve keyboard/touch interaction. No full-screen portrait is inserted into Hero.

The greeting note uses `Hero.Title` on the first render when optional `Hero.Greetings` exists, and resolves the approved morning/afternoon/late-afternoon/evening strings from the visitor's local clock after hydration. Without the mapping, it uses `Hero.Greeting`. It does not reproduce unapproved late-night variants or concatenate the greeting and title. Tags start with the first JSON entry, rotate every 4 seconds and reserve the tallest wrapped text. Pointer hover, focus, hidden tab, offscreen position, global pause and overlays suspend rotation. Screen readers can read the static list without a constantly changing live region. Reduced motion shows the first tag and photo. Empty tags or links omit their regions.

## Media lifecycle

The `FadingBackground` receives normalized `Media[]` and `Presentation.HeroHoldMs`/`HeroFadeMs` (currently 5000/1000). The first picture is eager and high priority; no other background receives a source until requested. `ResponsiveMedia` now has optional `eager`, `onReady` (actual responsive image/poster decoded) and `onMediaUnavailable` callbacks; existing consumers keep their original defaults. A next image is queued up to 800ms before the hold finishes. It remains transparent until both the hold and decode are complete; the current picture remains underneath, at the same group opacity (.4), throughout the fade. Promotion preserves the keyed incoming DOM node. Only the visible and incoming assets are mounted. Optional fallback assets or failed/undecodable incoming images are skipped for that mount; a 10-second readiness deadline avoids a permanently stuck sequence. If no usable successor remains, retain the current frame. An empty list renders a neutral grid. A single image has no carousel timer.

Video is prepared offline and starts from its poster. Only full-motion, visible, active current slots attach the muted, playsInline source. A single video loops natively. Multi-asset lists advance on ended, with a bounded duration-based watchdog for stalled playback and timed poster advance on autoplay rejection. Balanced mode advances through stills/posters; reduced mode resets to the first frame. The existing ResponsiveMedia resource-release policy removes video sources when ineligible and starts them again when re-eligible; this prioritizes bandwidth and cleanup over retaining playback position. The shared global pause/overlay/page visibility policies cancel sequence timers and suppress incoming fades. Resuming restarts the current timing phase; it is not a frame-exact playback clock. Route unmount cancels timers and releases video resources. No network fetch for owner content or remote photo is introduced.

## About composition

`AboutSection` is shared by the home and standalone route. The source panel has centered Oswald title and full-width blue gradient line, handwritten access-key buttons with blue active rail, a max-width 80rem glass frame and the original four tabs. The shared TabList supports ArrowLeft/Right, Home/End, normal button activation, ARIA selection, and stable relationships. From the first server render, the four tab buttons appear with only the selected panel visible. Inactive panels remain in HTML but are hidden from layout and keyboard navigation. This preserves the requested original tab presentation instead of displaying every panel before hydration. Without JavaScript, only the initial panel is visible. The default selection is About Me and remains local on theme changes. Standalone About has an h1 and no Hero photographic stage.

The original 192px circular profile uses `About.About.Image`, the owner route slug, and actual About.Tagline. The five profile chips reference existing named skills (the original UI's selected five). The single profile video is opt-in via a compact button inside the portrait group; the still remains the poster and fallback. Full-motion eligibility, visibility and global pause govern playback. If unavailable, the portrait is restored and a truthful status is shown. The first prepared profile video in `Hero.Images` is used for this enhancement. `Hero.Images` does not become another full-page background. No automatic profile video or WebGL scene mounts.

The original biography is not typed out, split into characters or rewritten. Blank-line paragraphs retain original wording, line breaks and left technical rule; contiguous lines starting with a bullet become semantic list items. Core Values, Interests, Trivia and rhythm use their normalized arrays and stable IDs. Interest levels render at the actual width and with a visible number/ARIA meter; first-visible animation uses WAAPI on the bar only and cancels on mode or visibility change. The cards are informational, not fake clickable controls; hover affects icon/glow, not layout. The daily rhythm is descriptive, never a current-activity or availability indicator.

## Content editing

The root JSON adds only `About.ProfileSkills` (optional array of existing exact Skills.Skills names, unique and validated) and `About.DayLabel` (default Typical Day). These preserve the original UI's labels without hardcoding owner-specific chips in TSX. Omit the profile skill list to omit its chips. The biography, career data, social links, media paths, source order, publication flags and all asset bytes are unchanged. Hero backgrounds and profile media use the existing source fields; add approved source files under `assets/originals` and run `npm run prepare:portfolio`. Do not paste generated URLs or enable autoplay on every card.

## Issue 9 handoff

- `.hero-stage` / `data-motion="hero-stage"`: bounded normal-flow stage; its child can become sticky for capable wide viewports, but no extra scroll travel is added in Issue 5. Issue 9 may add measured travel and a fade while preserving focus and native scroll.
- `data-scene-id="hero-blueprint-core"`: empty decorative slot above photography, below the dossier, when the existing presentation setting permits scenes. The supplied HeroScene is not copied as an independent canvas.
- `data-scene-slot="hero-photography"`, `data-motion="hero-composition"`, `hero-dossier`, `identity-name`, `hero-tagline`, `greeting`, `hero-socials`, `hero-link`: stable wrappers for later reveal/parallax/magnet layers. The photo controller owns only slot opacity; avoid writing the same property on the same DOM element from another animation system.
- About is opaque above the hero stage. `profile-media`, `about-profile`, `about-dossier`, `about-biography`, `about-values`, `about-interests`, `about-trivia` identify existing DOM regions for optional bounded motion. Keep text content accessible and native scroll intact.
- `MotionProvider` remains the only global motion preference and overlay pause source. Respect source fonts and palette. Final scene renderer, 3D parallax, split/scramble effects, refraction and scroll choreography belong to Issue 9.
