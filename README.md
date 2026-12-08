# Static portfolio — Issue 1

A new single-owner, JSON-driven portfolio with the original GildedIn public design as its reference. The final result will be exported HTML, CSS, JavaScript and static media, with progressively enhanced motion and 3D. This snapshot implements **Issue 1 — Establish the static portfolio architecture, development foundation and GildedIn migration contract**. It is deliberately a small, non-indexable development scaffold, not the finished GildedIn UI.

## Prerequisites

- Node.js **24.14.0** (LTS line), npm **11.12.1**. This exact pair matches the owner's installed Windows toolchain. `.nvmrc` and `package.json` record the versions; `.npmrc` enforces them through strict engines. Windows users with nvm-windows can run `nvm use 24.14.0` (install that version first only if absent). POSIX nvm users can run `nvm install` then `nvm use` from this directory. Verify both `node --version` and `npm --version` before installing.
- Internet access for npm package installation. No database, API credential, `.env`, account or separate backend.
- This ZIP contains private working content, including legacy account metadata and third-party reference fields. Keep the repository private until Issue 2 has resolved and removed all unapproved public content. Do not publish this snapshot.

**Dependency limitation:** package versions are the original source-locked development baseline (including Next 16.2.4), not the current security-patched production selection. Registry DNS was unavailable during implementation. See [docs/decisions.md](docs/decisions.md) for the security refresh requirement, lock provenance and verification limits. Refresh the framework/React pins and lockfile together with internet access before any network-facing use or deployment. The dev/preview commands bind to loopback. The container could validate the lock by npm dry-run only, not actually install or compile.

## Local setup

Extract the ZIP and open a terminal in the `portfolio/` directory (the directory containing both `package.json` and `package-lock.json`). Preserve the supplied lockfile; `npm ci` cannot create one. If it was deleted, restore it from this archive before running the following commands.

```bash
node --version
npm --version
npm ci
npm run dev
```

Open `http://localhost:3000/` or `http://localhost:3000/Aaroophan/`. The page should show the owner name, tagline and a development-only scaffold navigation. Stop development with Ctrl+C before starting static preview on the same port.

```bash
npm run build
npm run preview
```

Open `http://localhost:3000/Aaroophan/Projects/` to access the exported route. `next build` is configured to write `out/`. `npm run preview` serves files using a pinned `http-server` on 127.0.0.1:3000, with no proxy or SPA fallback, not `next start`. The static host in production must serve directory indexes and `404.html` with genuine HTTP 404 for missing routes. The build and preview commands are intended for a dependency-installed environment; no successful local Next build is claimed in this delivery. If the source-derived lock requires online repair, run `npm install --package-lock-only` under the pinned tools and review/commit the resulting lock alongside the security refresh; then run `npm ci` again. Do not use `--force` or `--legacy-peer-deps` to bypass dependency constraints.

`npm run lint` and `npm run typecheck` are ordinary developer tooling, not a testing framework. Next generates `next-env.d.ts` on `dev`/`build`; it is not copied from the old archive. No test suite is included. The development scaffold uses system font fallbacks; exact local font assets and complete design system are Issue 3.

## Static routes

The slug is read from `User.PortfolioURL` in `portfolio.json`, preserving case. For the supplied JSON:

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
| Legacy references alias | `/Aaroophan/Reference/` |
| Contact | `/Aaroophan/Contact/` |

Every dedicated page has a real case-sensitive route entrypoint and renders the same preview scaffold component. Unknown owners and pages are not generated. Original home composition and full navigation are Issue 4; real section bodies are Issues 5–8. `robots.txt` disallows indexing, `sitemap.xml` is empty, and page metadata is noindex. These are not access controls; do not deploy this scaffold publicly.

## Repository guide

```text
portfolio.json                  # sole private authoring document
src/app/                        # root and owner routes, metadata, global CSS
src/content/                    # narrow build-only schema, normalization, getPortfolio, public types
src/components/shell/           # development scaffold; future header/footer/navigation
src/components/sections/        # Issues 5–8: reusable server wrappers and client islands
src/components/ui/              # Issue 3: Technical Corners and UI primitives
src/components/motion/          # Issue 9: isolated animation hooks and wrappers
src/components/scenes/          # Issue 9: lazy 3D and fallback scenes
src/lib/                        # route grammar, future pure URL/format helpers
src/styles/                     # future component-specific CSS
scripts/                        # Issue 2: build-time preparation
public/images/                  # 36 original referenced assets + original ICO
public/media/                   # generated variants (Issue 2)
public/icons/                   # approved icons (later)
public/scenes/                  # approved scene assets (later)
docs/                           # original source evidence and implementation contracts
```

The build-only loader is `src/content/load.ts`; never import it or the raw JSON into client components. `src/content/types.ts` contains readonly public contracts. `src/lib/routes.ts` owns source-compatible route order, capitalization and fragments. The minimal `FoundationPage` consumes only name, tagline and section titles. Extend the existing loader and projections in Issue 2 rather than creating a fake service per section. The user-facing content is not duplicated in React state. Optional libraries are introduced only with the issue that uses them.

## Editing content and assets

For this foundation, edit `portfolio.json` to change scaffold-rendered name, slug, tagline and headings. Other original fields are retained for the later sections. To add a project, modify the original `Projects.Projects` array and the appropriate `Projects.Lanes` name list; Issue 2 will validate and normalize the complete contract, Issue 7 renders it. Do not copy component UI for each project or invent another content JSON. Add owner-approved originals under `public/images/` and refer to their exact path. The supplied original media have not yet been optimized or converted. Issue 2 adds `prepare-content`/`prepare-media` and a generated manifest, responsive variants and posters. Until then no asset preparation command is required; the original referenced media are present. Do not call nonexistent future scripts.

The final update process: edit one JSON, add approved assets, regenerate derived media, build, commit source and approved content, deploy `out/`. No edit dashboard, account creation, upload API, message database, dynamic preview API or runtime content writes. The eventual Contact form composes an email locally. Hosting configuration may add redirects/headers in Issue 10, but must not introduce a runtime backend.

## Implementation handoff

- [Complete implementation plan (10 main issues / 100 sub-issues)](docs/implementation-plan.md)
- [Migration map and original asset checksums](docs/migration-map.md)
- [Original component inventory: exact source classes, imports, icons, dependencies](docs/source-component-inventory.md)
- [Architecture, state boundaries and next-issue dependencies](docs/architecture.md)
- [Technical Dossier / Living Blueprint motion direction](docs/motion-direction.md)
- [Architecture decisions, dependency limitations and open content decisions](docs/decisions.md)

Issue 1's deliverable is the clean architecture and static foundation. The actual original fonts, header/footer, Technical Corners, photographs in layout, section components, cinematic transitions, particle fields and 3D enhancements are implemented in their own subsequent issues. Do not treat the scaffold as a completed visual portfolio.
