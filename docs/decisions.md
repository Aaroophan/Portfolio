# Architecture decisions and open content items

Status: Issue 1 source foundation. This is a private development snapshot, not a production release. No external deployment, Git push, or content publication has occurred.

## Accepted architecture decisions

| Decision | Reason / consequences |
|---|---|
| ADR-001: Fresh single-owner repository | Do not modify or ship the old multi-user platform. Original archive is a visual reference, no inherited `.env`, auth, DB, API, Redux, chatbot, analytics or dashboard. |
| ADR-002: Next App Router static export | Static HTML plus progressively enhanced islands, `out/` deployed alone; no Next runtime, dynamic APIs or ISR. |
| ADR-003: One source JSON | Original author values are preserved unchanged in the private root file. Build-only allowlist projection prevents leaking the raw object into HTML/props. Issue 2 adds approved metadata, full validation/normalization and publication flags in this file. |
| ADR-004: Static route compatibility | Keep root entry and owner prefix, exact casing, trailing slash. Both Reference and References exist. Source header's plural route mismatch is repaired. Canonical origin and final metadata await Issue 2/4. |
| ADR-005: Source-first fidelity | Original component classes, icon imports, exact source paths and original images recorded. No unrelated visual redesign. Issue 1 foundation intentionally minimal, not claimed to be final UI. |
| ADR-006: Browser enhancement only | Native scrolling, OS cursor, accessible DOM and static fallbacks. Optional effects load only where needed. No availability indicator, back-to-top button, chatbot or login Info link. |
| ADR-007: Reproducible media | 36 JSON-referenced source assets + original ICO preserved byte-identical. No unrelated images or old build artifacts. Fonts and media derivatives follow Issue 2/3. |
| ADR-008: Development privacy | Noindex metadata, robots disallow-all, empty sitemap. No raw JSON endpoint. Reference contact fields and legacy user data not projected. These are not access controls; do not publish the scaffold or raw source publicly. |

## Dependency policy (Issue 1.2 / 1.5)

The selected runtime is Node.js **24.14.0** with npm **11.12.1**, matching the owner's installed nvm-windows toolchain. Issue 1 originally pinned 22.23.5/10.9.9; the owner reported EBADENGINE because neither matched the installed versions. The runtime pin was corrected in `.nvmrc`, `package.json` (`engines` and `packageManager`) and the root package metadata of `package-lock.json`. `.npmrc` still enables exact dependency saves and strict engine enforcement. All declared dependency engine constraints in the existing lock accept the selected pair, including Next 16's Node >=20.9. Windows x64 native package records are present. No dependency version, resolution or integrity was changed. The available container still uses Node 22.16.0/npm 10.9.2 and cannot fetch packages, so installation and compilation under the new toolchain remain unverified. If the lockfile is missing locally, restore the supplied file rather than invoking npm ci without it.

The execution environment could not resolve registry.npmjs.org (`EAI_AGAIN`), and has no Next package cache. Therefore the scaffold was authored manually using the same App Router/TypeScript/Tailwind configuration rather than running create-next-app. The exact versions below are **a source-locked development baseline, not the latest patched package set**. The lock was reconstructed from actual existing package metadata and pruned via npm's Arborist virtual dependency graph; no invented package hashes or versions. A pinned `http-server` replaces the plan's example `serve out` because a real lock for `http-server` was available. Its preview is bound to 127.0.0.1, no proxy/rewrite and no directory listing. The original lock includes an optional WASM-only Tailwind oxide package with an incomplete bundled dependency record. npm ci dry-run accepted the pruned lock; an online install/refresh is necessary to establish real install success on the target system. Do not copy node_modules from GildedIn.

| Library | Pinned in Issue 1 | Responsibility / entrypoint |
|---|---|---|
| Next | 16.2.4 | `next`, `next/navigation`; static App Router and metadata. |
| React + React DOM | 19.2.0 | `react`, `react-dom`; document composition, later interactive islands. |
| Tailwind CSS + PostCSS plugin | 4.1.17 | `@import "tailwindcss"`, `@tailwindcss/postcss`; source tokens, layout. |
| Lucide React | 0.555.0 | `lucide-react`; fixed icon imports, allowlist Issue 2/3. Not mounted yet. |
| Zod | 4.1.13 | `zod`; schema validation in build-only content layer. |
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

## Open publication and content decisions (Issue 2/8)

| Item | Current state / resolution |
|---|---|
| Canonical origin | Original metadata used `https://aaroophan.dev`; approval still needed for final `Site` origin. No runtime environment value. |
| Eldu Labs dates | Source literal `May 2026 - August 2025` appears reversed. Do not silently correct; owner decides. |
| Empty bullets | AxleRook descriptions include empty strings, CSSL has a blank bullet. Issue 2 filters empty display items without changing facts. |
| Blogs | JSON contains only RSS; no fabricated articles. Issue 8 captures reviewed article snapshot in same document. |
| Reference contacts | Private working JSON has third-party phone/email. Source visually blurred them but exposed them in DOM. No consent assumed. Issue 2 must omit unapproved contact fields from public models and any public Git version; obtain explicit publication approval. |
| Remote images and access tokens | Use approved local copies where possible; preserve values initially, avoid publishing unnecessary token-bearing links, resolve asset licenses and fallback in Issue 2. |
| Contact availability wording | Original Message is prose about opportunities; owner explicitly prohibits availability indicators. Keep prose unless changed by owner; no badge/dot/pill. |
| Branding / navigation labels | Current scaffold uses original fixed nav labels and Blog label (Blogs has no Title). Issue 2 adds missing values to `Site.Navigation` and footer config in the same JSON, Issue 4 consumes them. |
| Static fonts | Original families/fallbacks and palette recorded. Current scaffold uses system fonts; licensed self-hosted font bindings and accurate type metrics in Issue 3. |
| Runtime contact | Original form used a mailto URL after an artificial delay; implement truthful compose action and local copy feedback in Issue 8, not a message database. |

## Implementation limits and verification status

- Source archive overlap and original media checksums inspected; source inventory is lexical evidence, not browser pixel verification.
- Source TypeScript/TSX syntax parsed without diagnostics; raw JSON and all 37 original asset bytes match the inputs. This was not full TypeScript type checking or a browser test.
- The package-lock dependency dry-run resolved successfully on the available Node/npm with engine strictness temporarily overridden for inspection. Full package installation, Next compilation and static export could not be performed because the registry is unreachable. No `out/` is included and no build success is claimed.
- The supplied lock versions are historical. Resolve patched packages online as explained above; keep lock and manifest consistent. No direct service or deployment changes were made.
- Only Issue 1 foundation is implemented. Full JSON schema, content consent, asset optimization, GildedIn visual port, animations, scenes, production metadata and deployment are remaining issues. No testing framework, test suite or testing issue has been added.
