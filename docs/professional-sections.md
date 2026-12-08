# Issue 6 — Professional timelines and reference dossiers

## Scope and source mapping

Original `sections/Experiences.tsx`, `sections/Educations.tsx`, `sections/References.tsx` from the uploaded sections archive define the layout. `components.zip` supplies `TechCorners`, `Modal`, `Timeline` and `GridBackground` reference primitives; the route archive establishes standalone pages. The existing Issue 4 route registry, case-file host and Issue 3 primitives remain authoritative. No original service, Redux store or network loader is imported.

| Plan issue | Implementation |
|---|---|
| 6.1 | `ui/ProfessionalTimeline.tsx` owns alternate right/left rows, square nodes, real anchor targets, dashed rail and one responsive layout. `sections/ProfessionalDetails.tsx` owns the discriminated experience/education card display contract; normalized DTOs remain unchanged. |
| 6.2 | `ExperienceSection.tsx` renders the five records in author order. Company logos, job type, location and arrangement, date and numbered responsibilities use the source-inspired geometry and typography. |
| 6.3 | Shared `subscribeScrollFrame` reads the first/last node centers and clamps rail fill to 0–1, with a reading line at 35% of viewport. A scoped ResizeObserver tracks expanded card geometry; a small first-entry WAAPI effect never hides text. Nodes are 44px targets with 32px visible squares. |
| 6.4 | The first three descriptions are visible in static HTML; native `Disclosure` reveals subsequent entries with continuous numbering. The explicit case-file action is separate from the disclosure. |
| 6.5 | `ExperienceCaseFile` supplies a framed logo/title/company/date/job/location/achievement dossier to the existing case-file host and native dialog. |
| 6.6 | `EducationSection.tsx` uses the same timeline and distinct institution/qualification details; membership stays in author order. Empty detail lists omit their region. |
| 6.7 | `EducationCaseFile` uses the same dialog and appropriate academic metadata, with no fake job metadata. |
| 6.8 | `ReferencesSection.tsx` renders source-style two-column glass cards, Quote decoration, Technical Corners 4/6/6, job/company/education and contact region. |
| 6.9 | Existing build-only `PublishContact` policy remains the authority. Only approved fields can be rendered, with native disclosure, safe links and CopyAction. Otherwise the JSON-configured message links to the owner's Contact route. |
| 6.10 | Existing home and dedicated route entrypoints now consume these complete section implementations; `/Reference/` and `/References/` remain identical projections. |

## Interaction and ownership

Timeline rows are server-rendered content slots. The small timeline client island receives stable IDs, labels and slots, not the raw portfolio document. It does not mutate the source array or own modal state. DOM IDs are `experience-<id>` and `education-<id>`. Node links are native fragment links without JS; after hydration an ordinary click focuses the target and scrolls within the page without rewriting the URL. Modified clicks retain native behavior. Scroll offset includes fixed-header clearance. Active emphasis follows the closest node without automatically scrolling or moving focus. Geometry reads are coalesced by the existing shared scheduler on scroll; the scoped resize observer also refreshes after expansion. No per-card timer or wheel interception is introduced. Short entry effects run once per record while eligible, cancel on pause/overlay/unmount or leaving the viewport; reduced motion keeps a fully visible static rail. The existing global provider pauses Technical Corners during overlays.

The existing query controller owns `?action=experience:<id>` and `?action=education:<id>`, with existing push/replace/back semantics. A unique old title is accepted, and an optional exact `Title (Company)` or `Title (Institution)` discriminator is accepted. Duplicate bare titles do not select arbitrarily. Opening uses a real button; dialog navigation is scoped by kind and the registry contains only records mounted on that page. Focus containment, Escape, overlay dismissal, scroll lock and focus restoration are inherited from the native shared dialog. There is one close control rather than the original duplicate close buttons. Modal detail text is provided as server-rendered slots and only the active slot is displayed.

## Editing and privacy

Edit `Experience.Experiences`, `Education.Educations` and `References.References` in the root `portfolio.json`. Use an explicit `Id` to preserve deep links if renaming a record. The normalizer filters blank detail entries and preserves source order and literal human-readable dates. In particular, the reversed Eldu Labs range is not corrected or reinterpreted. The CSSL membership stays in Education. Logos use the existing media manifest, with initials fallback if unavailable. No new assets or content values were added.

The existing schema rejects unapproved reference phone/email fields. The current two references are not approved for contact publication, so those fields remain absent from the JSON and public projection. To enable a contact, first obtain explicit permission, then set `PublishContact: true` and add only approved fields. The reveal control is a presentation choice, not privacy or encryption; any approved values are public in the static page. CopyAction reports clipboard success/failure truthfully. No private values are hidden by CSS or stored in the browser.

## Intentional source differences

- Source desktop alternating layout and mobile rail are retained, with natural card sizing and more robust wrapping. Logos are contained rather than cropped. The original current-job/studying badges and pulsing reference dots are omitted to avoid availability-like status indicators; literal dates remain visible.
- Source click-anywhere cards are replaced with explicit accessible actions so disclosure, text selection and links do not open dialogs accidentally. Native details works without hydration. The original offscreen fade from invisible is replaced with a restrained reveal that never blocks access to text.
- Existing dependency graph, fonts, static export, routes, JSON, source/derived media and privacy rules are unchanged. Advanced cinematics remain Issue 9. No changes to the project/skill/blog/contact base bodies.
- The supplied ZIP included unrelated `.github/modernize/.runtime/agent-hooks` tooling (including telemetry scripts); it is not part of the portfolio runtime and is omitted from the clean output. No scripts from that directory were executed.

## Verification boundary

Source syntax and local imports, CSS parsing, media checksums and source preservation were checked. The container has Node 22.16.0/npm 10.9.2 rather than the required Node 24.14.0/npm 11.12.1 and no accessible npm registry. Full dependency installation, semantic type checking, Next compilation and browser visual behavior are not verified. Previously reported dependency vulnerabilities remain open. No testing framework or new testing issue is introduced.
