# GildedIn migration map

## 1. Reference authority and archive provenance

Original GildedIn is the visual and behavioral baseline. The supplied JSON is the content authority. This is a new static single-owner application, not a fork with platform features disabled. The original archives remain outside the new source tree. No `.env` or authentication/session information was extracted into executable code. Exact source line numbers, original imported dependencies/icons, browser API markers, possible unused imports and classes are recorded in [source-component-inventory.md](source-component-inventory.md). The complete requested roadmap is retained as [implementation-plan.md](implementation-plan.md).

| Input | Bytes | SHA-256 |
|---|---:|---|
| `GildedIn-OG.zip` | 16,168,403 | `38736029a1590db7272b5d2d227530257b98517d30239db176353e517bf2fb78` |
| `components.zip` | 16,574 | `ee3c8b16cbdaa70e315d15f13d6710c271cafa811921518fee0bea5b898d3189` |
| `sections.zip` | 40,586 | `3dfa4c921529f8c0d6e4a1abb48a28d1fdc79a3faf0897a62eedb4a1d2ccd098` |
| `username.zip` | 24,195 | `6664317d06709931530b6559a4e709b0a26b04e5dc721fea6c418f49a9a85044` |
| `portfolio.json` | 45,199 | `b0b19ecf3717281b1dc5a94da65ba2f2c37abba8fee745086e0f431767ce6c47` |

### Overlap verification

- `components.zip` → `src/components/`: 15 byte-identical overlapping files, 0 differing, 0 absent from original. Original archive is authoritative for all these paths.
  - `ui/Button.tsx` → `src/components/ui/Button.tsx`
  - `ui/CursorTechCorners.tsx` → `src/components/ui/CursorTechCorners.tsx`
  - `ui/ErrorMessage.tsx` → `src/components/ui/ErrorMessage.tsx`
  - `ui/FadingBackground.tsx` → `src/components/ui/FadingBackground.tsx`
  - `ui/GridBackground.tsx` → `src/components/ui/GridBackground.tsx`
  - `ui/HeroScene.tsx` → `src/components/ui/HeroScene.tsx`
  - `ui/Loading.tsx` → `src/components/ui/Loading.tsx`
  - `ui/Modal.tsx` → `src/components/ui/Modal.tsx`
  - `ui/ParticleNetwork.tsx` → `src/components/ui/ParticleNetwork.tsx`
  - `ui/RainEffect.tsx` → `src/components/ui/RainEffect.tsx`
  - `ui/TechCorners.tsx` → `src/components/ui/TechCorners.tsx`
  - `ui/ThemeToggle.tsx` → `src/components/ui/ThemeToggle.tsx`
  - `ui/Timeline.tsx` → `src/components/ui/Timeline.tsx`
  - `ui/Tooltip.tsx` → `src/components/ui/Tooltip.tsx`
  - `ui/WireframeGlobe.tsx` → `src/components/ui/WireframeGlobe.tsx`
- `sections.zip` → `src/components/`: 9 byte-identical overlapping files, 0 differing, 0 absent from original. Original archive is authoritative for all these paths.
  - `sections/About.tsx` → `src/components/sections/About.tsx`
  - `sections/Blog.tsx` → `src/components/sections/Blog.tsx`
  - `sections/Contact.tsx` → `src/components/sections/Contact.tsx`
  - `sections/Educations.tsx` → `src/components/sections/Educations.tsx`
  - `sections/Experiences.tsx` → `src/components/sections/Experiences.tsx`
  - `sections/Hero.tsx` → `src/components/sections/Hero.tsx`
  - `sections/Projects.tsx` → `src/components/sections/Projects.tsx`
  - `sections/References.tsx` → `src/components/sections/References.tsx`
  - `sections/Skills.tsx` → `src/components/sections/Skills.tsx`
- `username.zip` → `src/app/`: 21 byte-identical overlapping files, 0 differing, 0 absent from original. Original archive is authoritative for all these paths.
  - `[username]/About/layout.tsx` → `src/app/[username]/About/layout.tsx`
  - `[username]/About/page.tsx` → `src/app/[username]/About/page.tsx`
  - `[username]/Blog/layout.tsx` → `src/app/[username]/Blog/layout.tsx`
  - `[username]/Blog/page.tsx` → `src/app/[username]/Blog/page.tsx`
  - `[username]/Contact/layout.tsx` → `src/app/[username]/Contact/layout.tsx`
  - `[username]/Contact/page.tsx` → `src/app/[username]/Contact/page.tsx`
  - `[username]/Education/layout.tsx` → `src/app/[username]/Education/layout.tsx`
  - `[username]/Education/page.tsx` → `src/app/[username]/Education/page.tsx`
  - `[username]/Experience/layout.tsx` → `src/app/[username]/Experience/layout.tsx`
  - `[username]/Experience/page.tsx` → `src/app/[username]/Experience/page.tsx`
  - `[username]/layout.tsx` → `src/app/[username]/layout.tsx`
  - `[username]/page.tsx` → `src/app/[username]/page.tsx`
  - `[username]/Projects/layout.tsx` → `src/app/[username]/Projects/layout.tsx`
  - `[username]/Projects/page.tsx` → `src/app/[username]/Projects/page.tsx`
  - `[username]/Reference/layout.tsx` → `src/app/[username]/Reference/layout.tsx`
  - `[username]/Reference/page.tsx` → `src/app/[username]/Reference/page.tsx`
  - `[username]/Skills/layout.tsx` → `src/app/[username]/Skills/layout.tsx`
  - `[username]/Skills/page.tsx` → `src/app/[username]/Skills/page.tsx`
  - `robots.ts` → `src/app/robots.ts`
  - `sitemap.ts` → `src/app/sitemap.ts`
  - `manifest.ts` → `src/app/manifest.ts`

The original manifest declares Next.js ^16.2.4, React 19.2.0, Tailwind CSS ^4, Framer Motion ^12.23.25, Three ^0.182.0, R3F ^9.4.2 and Drei ^10.7.7. These are compatibility context, not the final version policy. Issue 1 retains the source-locked core for local development only; see the dependency limitations in [decisions.md](decisions.md).

## 2. Public page and route crosswalk

`original:src/app/[username]/layout.tsx` generated repeated dynamic metadata, redirected unknown owners and mounted ChatBot and CursorTechCorners. `original:src/app/[username]/page.tsx` called services then passed results to LandingPageClient. The new root `/` and owner home both render the same content; no marketing/login page. New `[username]/layout.tsx` enumerates exactly one validated slug from JSON, rejects other owners, and requires static generation. All dedicated route files render a shared development skeleton in Issue 1; Issues 4–8 replace it with the same real section components used on the landing page.

| Section / navigation order | Source dedicated route (under `[username]`) | Source component (under `src/components/sections/`) | HTML fragment | Target canonical suffix | Body issue |
|---|---|---|---|---|---|
| Home | `page.tsx` | `Hero.tsx` | `Hero` | `/` | 5 |
| About | `About/page.tsx` | `About.tsx` | `about` | `/About/` | 5 |
| Experience | `Experience/page.tsx` | `Experiences.tsx` | `Experience` | `/Experience/` | 6 |
| Projects | `Projects/page.tsx` | `Projects.tsx` | `Projects` | `/Projects/` | 7 |
| Skills | `Skills/page.tsx` | `Skills.tsx` | `Skills` | `/Skills/` | 7 |
| Blog | `Blog/page.tsx` | `Blog.tsx` | `Blog` | `/Blog/` | 8 |
| Education | `Education/page.tsx` | `Educations.tsx` | `Education` | `/Education/` | 6 |
| References | `Reference/page.tsx` | `References.tsx` | `References` | `/References/` | 6 |
| Contact | `Contact/page.tsx` | `Contact.tsx` (`Contacts`) | `Contact` | `/Contact/` | 8 |

The root prefix for the table is `/${User.PortfolioURL}`. Preserve capitalization and directory-index trailing slashes. The source header links to plural References, while singular Reference is the real original page. Keep both as static documents. Each original dedicated page has a sibling `layout.tsx` with similar metadata; consolidate metadata into the root and route entries, not nine repeated hard-coded owner biographies. Canonical production origin is pending owner approval. The scaffold has noindex, a disallow-all robots.txt and an empty sitemap to avoid publishing unfinished content.

## 3. Screen-region and behavior baseline

The inventory is exhaustive at source-class level. The table below translates those classes into visual intent and the implementation contract. Do not copy API calls, state duplication, random layout or hard-coded owner endpoint branches.

| Region | Original evidence / geometry | Original interaction | New owner / changes |
|---|---|---|---|
| Global palette & fonts | `globals.css`, `layout.tsx`: mono-0..8, analog-1..3, light #e7f1ff / #000e23, dark #000e23 / #cfe3ff; accent #0f73ff; Geist, Geist Mono, Oswald, Roboto; Arial default, Comic Sans, Consolas, Ink Free and Mistral stacks. Mobile ≤640px swaps comic and inkfree to Roboto. | Theme class plus OS dark media rules; original global cursor suppression. | Issue 3 keeps palette/type/fallbacks, fixes conflicting theme ownership, self-hosts licensed fonts, preserves normal cursor. Issue 1 uses system fallbacks; no build-time font network requests. |
| Header | `shell/Header.tsx:71–140`: fixed top full-width z-50; transparent py-4 then background/70 blur-xs py-2 border/shadow after 50px; container px-4 sm:px-6; Oswald 2xl wordmark; desktop `hidden xl:flex` with gap-6, pill rounded-full px-5 py-1 bg/30; active underline h-0.5. | Letter hover, per-item spring entry, active pathname, toggle theme, mobile overlay and Info/login. | Issue 4 preserves positions, icon sizes 16/20, route order and responsive transitions; remove login/Info and duplicate breakpoint controls. Issue 9 adds magnetic/scramble on nested wrappers. |
| Mobile drawer | `Header.tsx:206`: fixed inset-0 z-50, bg/95 blur-xl, border, flex-col p-6 xl:hidden; top brand and close. | Open/close local state, link click, animated item list. | Issue 4 keyboard focus, Escape, inert background, scroll lock and single close path; no hidden desktop focus targets. |
| Footer | `shell/Footer.tsx:10–50`: relative z-10 py-8 border-t bg/50 blur-sm; flex-col → md:flex-row; author/brand group, horizontal 1px divider, icon group gap-2. Oswald brand, Ink Free author. | Linked social icon hover y=-3, scale=1.1; links to external destinations. | Issue 4 project owner/footer projection from JSON, no old marketing platform link; preserve hierarchy, icon order and hover. |
| Landing composition | `LandingPageClient.tsx:100–154`: fixed hero z-20, viewport spacer, About z-30, later section wrappers z-10 opaque bg. | About coverage determines opacity (1 - coverage ×1.5); hide after >.95. Current implementation reads window for render height. | Issue 4/5 use deterministic viewport CSS and native scrolling, content always in DOM; Issue 9 owns cinematic progress. |
| Hero | `sections/Hero.tsx:216–366`: full-screen centered mono, background photographs; flex-col/lg:flex-row, owner-specific lg spacer and sm:ml-100; dossier max-w-sm/sm:max-w-md/lg:max-w-4xl, rounded-2xl, px/p-4..10, py-25/sm:py-6; case label absolute top-right, corner P2/W25/H25; large Oswald name, monospace tagline and social controls. | Tilt ±20°, perspective 800, scale 1.02; greeting, name entry, rotating tags and link glow; scene render commented. | Issue 5 responsive dossier/portrait and fading media; no username-specific conditional hiding; Issue 9 adds bounded tilt, split text and anchor scene. |
| About | `About.tsx:106–514`: min-h-screen py-20 px-4 mono, max-w-7xl, framed p-6/sm:p-10 bg/25 blur-sm; 4xl/sm:6xl heading, P2/W10/H10. Inner content min-h-60vh; owner portrait 48×48; cards grid 1→2 or 3 columns. | Tabs switch biography, values, interests, fun facts and daily routine; animated interest bars/typing/timeline/tooltip. | Issue 5 keep dossier, tabs and content layout; deterministic first tab, keyboard tab semantics, no raw data/code backgrounds. |
| Experience | `Experiences.tsx:95–390`: min-h-screen py-20 px-4, comic, heading 4xl/sm:6xl Oswald, max-w-8xl; alternating timeline/card layouts; logo w-20 h-20; modal max-w-4xl p-8, P4/W8/H8 corners. | Scroll-driven timeline, active card selection, expandable bullet details and modal. | Issue 6 keep input order, stable keys and local selection; mobile single-column; native controls and focus handling. |
| Education | `Educations.tsx:95–381`: same timeline system, logo w-24 h-24, card P2/W6/H6; modal P4/W8/H8. | Education card expands and opens detail; scroll motion. | Issue 6 reuse timeline primitive but preserve education-specific sizes, data and roles; no fabricated descriptions. |
| Projects | `Projects.tsx:148–521`: px-3 py-16 lg:px-5 lg:py-24, max-w-90rem; xl split 380px + archive; spotlight sticky top-24, rounded 1.75rem, p-5, image 4:3; cards 1→2 columns, image h-60, p-6, P2/W8/H8; modal split 1.45fr/320px, 16:9 image. | Previous/next, hover/focus selection, six visible before expand, skills preview, CASE_FILE detail modal, links. JSON includes lanes but original display is primarily flat archive. | Issue 7 preserve spotlight, six-card expand and modal; lane filtering consumes existing JSON; Issue 9 horizontal journey enhances, never replaces archive. |
| Skills | `Skills.tsx:242–464`: px-3 py-16 lg:px-5 lg:py-24, max-w-7xl; heading 3xl/sm:6xl; xl columns 1.3fr +360px; masked repeating streams; focus card 1.75rem radius, p-5, bg/74, blur-xl, P2/W5/H5. | Alternating infinite lanes, hover/focus active lane and skill; detail panel and related icons. | Issue 7 map positional tuples to stable records, pause streams on focus/hover/reduced motion, no duplicate accessible items. |
| Blog | `Blog.tsx:101–223`: min-h-screen py-20 px-4, max-w-8xl, card grid 1→2 md→3 lg; heading 4xl/sm:6xl, thumbnail/card P2/W8/H8, 3-line title expands on hover. | Cards, publish-date display, expand/collapse, external article link; data from BlogService. | Issue 8 embed owner-reviewed RSS snapshot in same JSON, use static date labels, no browser API. |
| References | `References.tsx:62–175`: two-column md grid max-w-7xl gap-8, P4/W6/H6, job/company/education/contact rows and dividers. | Contact strings are visually blurred but still in DOM. | Issue 6 keep card geometry, publish only approved contact fields, no blur as privacy control. |
| Contact | `Contact.tsx:110–336`: py-20 px-4, max-w-7xl lg:grid-cols-2 gap-12; channel cards p-6 rounded-xl bg accent/5 border accent/10, P2/W4/H4; form p-8 rounded-xl, P6/W8/H8; wireframe globe present. | Channel links, clipboard copy, local name/email/subject/message form that builds mailto after fake delay; globe rotation. | Issue 8 render real JSON data, truthful compose mailto and clipboard status without server or artificial delay; Issue 9 shared renderer and fallback globe. |

## 4. Shared UI primitives / behaviors

| Original file (under `src/components/`) | Source contract | Migration owner |
|---|---|---|
| `ui/TechCorners.tsx` | 4 absolute two-pixel `border-[var(--mono-4)]` L shapes; offset is `Padding × .25rem`, widths/heights use .25rem units, radius map none 0, sm .125rem, md .375rem, lg .5rem, xl .75rem, full 9999px. Random interval 250–1000ms and 0.5s tween; initial each dimension 10 units. | Issue 3 deterministic geometry, Issue 9 shared animation clock; decorative aria-hidden and pointer-events-none. |
| `ui/CursorTechCorners.tsx` | Tracks mouse and cursor target; P0/W10/H10/Rxl. | Issue 9 optional cursor-following overlay on fine pointers, never suppress OS cursor. |
| `ui/FadingBackground.tsx` | HeroService fetch, theme/store state; image and video cycling, timer 5000ms and fade transitions. | Issue 5 receives typed media props; use one active and next source, offscreen/visibility pauses and video poster fallback. |
| `ui/GridBackground.tsx` | Technical grid with random dimensions and code/data display; original components pass `.toString()` and raw data. | Issue 3 deterministic CSS grid + explicit safe technical labels; never stringify raw owner JSON or form contents. |
| `ui/Button.tsx` | Glow and Tilt wrapper, class variants. | Issue 3 semantic button/link primitive and CSS focus, no global glow dependency. |
| `ui/Modal.tsx` | Fixed z-50 bg/75 backdrop-blur-lg, query handling/scroll lock. | Issue 3 shared dialog focus management, Escape, return focus, local state. Keep readable without JS. |
| `ui/Timeline.tsx` | Animated selected items and timeline labels. | Issue 3/6 reuse, local selection and semantic list. |
| `ui/Tooltip.tsx` | Hover motion and directional positioning. | Issue 3 focus/touch support, accessible association, no essential hover-only info. |
| `ui/ThemeToggle.tsx` | Redux theme controls. | Issue 3/4 shell context and OS preference; native button. |
| `ui/ErrorMessage.tsx`, `ui/Loading.tsx` | API-loading/error components. | Remove API-specific branches; only meaningful media or enhancement failure states remain. |
| `providers/LazySection.tsx` | IntersectionObserver delayed reveal. | Issue 9 observes decorative enhancements; content remains rendered and accessible. |
| `ui/HeroScene.tsx` | R3F Canvas, torus, icosahedron, Float, useFrame. Imported but render commented in Hero. | Issue 9 shared lazy scene runtime; don't mount all old canvases. |
| `ui/ParticleNetwork.tsx`, `ui/RainEffect.tsx` | R3F particle geometry with random seeds; imported/commented in About/Contact or landing. | Issue 9 bounded particle field and deterministic seed; mobile/static fallback. |
| `ui/WireframeGlobe.tsx` | R3F Canvas + Icosahedron + OrbitControls; rendered in Contact. | Issue 9 single renderer lifecycle, drag-to-rotate, keyboard alternative. |
| `shell/AnimatedFavicon.tsx` | Canvas drawing, document favicon mutation, requestAnimationFrame; commented in root layout. | Issue 9 rate-limited animation and original static ICO fallback. |
| `shell/ChatBot.tsx`, `providers/GoogleAnalytics.tsx`, `providers/ReduxProvider.tsx`, `providers/ThemeProvider.tsx` | Runtime chat/analytics/global Redux and theme sync. | Remove old chat, analytics identifiers and Redux; only small presentation capability context later. |

## 5. Service and state removal

| Original service file (under `src/models/Services/`) | Consumers | Replacement |
|---|---|---|
| `Hero.ts`, `About.ts`, `Experience.ts`, `Education.ts`, `Projects.ts`, `Skills.ts`, `References.ts` | Owner home + sections; Hero also FadingBackground | Build-only `getPortfolio()` and typed projections. Remove singleton, fetch, status-code and loading branches. |
| `Blog.ts` | Home + Blog | Issue 8 offline article snapshot in JSON; no RSS fetch at browser time. |
| `Contact.ts` | Home + Contacts | JSON contact fields; local mailto/WhatsApp and copy. Original form already composed mailto, not a working message store. |
| `Auth.ts`, `API.ts`, `Messages.ts`, `ChatBot.ts` | Login, dashboards, chat, runtime helpers | No replacement; not in scope. |
| `src/lib/mongodb.ts`, `ServerHelpers.ts`, `auth.ts`, `src/app/api/**`, `src/stores/**`, `src/models/store/**` | Multi-owner platform, analytics, service layer, Redux | Do not copy or reintroduce. |

Source component data may include legacy IDs, timestamps, uppercase URL, status and provider roles. Only approved named presentation fields are projected. The private root JSON is not under public and is not serialized wholesale. Resolve publication consent and content discrepancies in Issue 2. Do not copy source `.env`, analytics identifiers, auth config, cache, generated types, unrelated photos, `node_modules` or `.next`.

## 6. Media inventory

All 36 distinct local paths referenced by the supplied JSON are present byte-for-byte. The original owner favicon is also preserved, for 37 files. `public/images/` is original approved working media; generated variants and optimized posters are Issue 2. No other owners' assets, generic Next SVGs, unused OBJ or profile assets were migrated. The original fallback `/images/default-profile.png` is referenced by source but absent from the archive; use an explicit local fallback derived in Issue 2 rather than claiming it exists. Remote company/education avatars and skill icon URLs remain unchanged in private JSON; local caching/licensing and removal of access tokens follow in Issue 2. Avoid serving the raw JSON or exposing unapproved reference contacts in HTML or source control.

| Source and destination path | Bytes | SHA-256 |
|---|---:|---|
| `public/images/2D-min.JPG` | 39,023 | `f6a051f971f1d06617b956fcda8d17fc5114d52c799e0f2134e43b793953a6e1` |
| `public/images/AFCLOD-min.JPG` | 27,473 | `9486f7dbaa1db43690c0cc175ef44f1a4296d77ff99754f611b5853f1bbf20b0` |
| `public/images/Aaroophan-Main.ico` | 270,398 | `9c48406001d16987f2a77672e2706559d9b9f593caa4cf6e802619efab3ee4f0` |
| `public/images/Aaroophan-Main.png` | 5,743,417 | `b2a636c9dd0e66864455ee350a875d27395cf416e268a1d3b784b36898ff75ed` |
| `public/images/BB1-min.JPG` | 37,897 | `5f93210670c9ed8bb187b0bf2fb3aa4542fb988f875972ecd200d49634a6dc0c` |
| `public/images/BG_1-min.JPG` | 150,569 | `4d8825fc37bb34f31449c7c6e9626c62cf54505044a53c6eb75a80dfae9276ad` |
| `public/images/BG_10-min.JPG` | 410,323 | `7f483827c8ccaec66be0112f712a211a3b3ca44b65120a2cf46c6b43adfff68b` |
| `public/images/BG_11-min.mp4` | 3,207,048 | `26f0a68ea7355f8734072803b57a75fa7846b8758e4e28e37180ce51a15e0835` |
| `public/images/BG_2-min.JPG` | 131,664 | `453a5550e09e77fb3b8178651346c67e0e7c30c476debb2869519c7c4129166d` |
| `public/images/BG_3-min.JPG` | 173,331 | `353edc8bb6f32ef203db9b04c705c88d3451e245bec5f21818c566580150d874` |
| `public/images/BG_4-min.JPG` | 251,691 | `dbf7642829a64dcaa0a16235f8be369138bbc673dd34c35b9c487dca5293d5fb` |
| `public/images/BG_5-min.JPG` | 148,375 | `865ca3044639ffd6d19d194c2c2bf385e84ebc73b2d226ae19d9ca6d08b521ac` |
| `public/images/BG_6-min.JPG` | 219,370 | `a9935c05fd087f737dabe2e5e6653de526dc15ab310fc1f5f1b2eb98a393acbe` |
| `public/images/BG_7-min.JPG` | 161,382 | `337c81510832587a38102ecb782ad0d94a2a27ee974267d5933e49241ea3a747` |
| `public/images/BG_8-min.JPG` | 178,775 | `49bb94f13e32d8f0112660ef146daa9bd63e1e0fbd7c4b8576e6fdd304867000` |
| `public/images/BG_9-min.JPG` | 71,255 | `537b580e71de0c1dd18ffed6c92e7ae2a4c61249091256e7c8b1861d46629250` |
| `public/images/Dom-min.JPG` | 23,005 | `fd1dab21f0d36a3a093a4139c298b514be12a9635fd71c421d25d21c3d06ac6c` |
| `public/images/EveryMoveProgress-min.JPG` | 53,985 | `a12dc2c546a66e85531eb9217c8733024ca6f43791fb600ffabfb51d118284d1` |
| `public/images/Grid-ify-min.JPG` | 48,113 | `bb512a34734f686199673ee8f3ddb65c452853e160c31f674a8f16c7b033f159` |
| `public/images/HarkBase-min.JPG` | 86,309 | `cc840a7ceff023cefb882b73c58d28774bd9ef569a7ea167ff1ae9176a647acb` |
| `public/images/LocDev-min.JPG` | 35,592 | `ab75c5a81a885f36def3cb1f5af0521857434b60883439f11d9655db55efbc37` |
| `public/images/MDZ_logo-min.JPG` | 16,501 | `6fb49ea4bd3745b4ea9c94a784145b62f8fbd77ba8ca61593c60b208d28761ab` |
| `public/images/ML-min.JPG` | 22,169 | `53f33a58da32554422e43682dbd791aa01b5ea1ae82cd173a5def6fc1689fcd7` |
| `public/images/MT-min.JPG` | 46,605 | `457e29ad419cfbf9dca65faaed499de363026355b14f9fed645c7495e103ffe9` |
| `public/images/OneWorkLoc-min.JPG` | 43,850 | `599999e63dd05c3d5fdfac0ad677aa9b6ce66a1656f9c425c56cf33c9bf20c7c` |
| `public/images/PixelPainter-min.JPG` | 47,547 | `fad617491327a1115d9cac9fef73d529415587d6ff80300c7b12cdce1ecbdfd4` |
| `public/images/Profile_8-min.mp4` | 2,463,689 | `b985ac6592309793c0c32a7291c0745ee4c03dc17038fd283e26e383667d58e7` |
| `public/images/SCU-min.JPG` | 9,084 | `840d5daeb4579ad68d2d49caaea265d81e2bc631080ac807763a9546169a9b14` |
| `public/images/SMC-min.JPG` | 12,702 | `227907dd7349fa19bf9ba9ed3d34fbfc6b119c6c8a5a6bea30b9bb35dfb0b517` |
| `public/images/SVG-ify-min.JPG` | 20,377 | `f7d2a085a2c96552ed7e692057db93c6e673c7248ed00b5cf40a061f4e7c7c0d` |
| `public/images/SkrinePlae-min.JPG` | 60,868 | `7ca9c0bb69defb17884e625d5ea21a4afe24c2e16c8613802f964f0f19c5dc23` |
| `public/images/TT-min.JPG` | 29,103 | `abd08afff5eadb4950d81a2434ee0f4d67c14c83f6e1ed4f202755333cc666ff` |
| `public/images/Tic-Tac-Bot-min.JPG` | 34,784 | `bd700f64d984cc9a1365286faab79d9cb9f2cdbabaee27f1014def3e481d765a` |
| `public/images/UoB-min.JPG` | 8,949 | `c046586d07fa4ded3afbfad2b35b8520f5229a33aac9737ec73e5b40006882e2` |
| `public/images/UoM-min.JPG` | 104,331 | `0ac4e4ead68d6a43925e4a81456ceec584b09ff06942fcc1014f26f57e0810bb` |
| `public/images/afcplc_logo-min.JPG` | 2,730 | `c99782ae1e12708a65019f3368c6ea3dd8917d27542db7ee2a61120d5910bc03` |
| `public/images/anaphora-min.JPG` | 82,278 | `b2fae9f0bab890a23dc1e492081673a59d6ea149244e4cefc8086851f2332f1d` |

## 7. Fidelity priority and intentional deviations

1. Supplied GildedIn code provides layout, positions, geometry, typography, visual hierarchy and source behavior. Preserve exact classes where they express valid design; repair invalid classes and hydration hazards deliberately.
2. `portfolio.json` is the owner-content authority. Do not take other portfolio content, hard-coded fallback biographies, private account fields or live service responses as authority.
3. New owner motion requirements take priority over old implementation mechanics. No availability indicator, back-to-top button, forced scroll, blocking loader, cursor hiding or chatbot. Technical Corners remain the signature motif.
4. Inspiration from public references is conceptual, not an audited pixel match. See [decisions.md](decisions.md) for evidence limits. New enhancements are additive; do not replace the original archive, career timeline or header with an unrelated cinematic design.

Issue 1's plain scaffold is not the finished visual port. Source classes, icon imports, media checksums and the detailed roadmap are the handoff for Issues 2–10.
