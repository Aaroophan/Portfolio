# Issue 8 — Static writing archive and contact experience

## Scope and source fidelity

The original `sections/Blog.tsx` and `sections/Contact.tsx` are the visual references. The source Blog uses a centered Oswald heading and blue scanning underline, masked grid, 1/2/3-column archive with `gap-8`, six initial cards, h-60 thumbnails, Technical Corners (2,8,8), three-line excerpts, `ACCESS_Blog`, date chips and an expandable archive. Contact uses the same heading treatment and handwritten source message, `max-w-7xl`, two columns at `lg`, three stacked channel cards at left and a framed form at right. On mobile both stack. The new source preserves these geometry and icon choices while using the shared Issue 3 controls. Saved article text remains in static HTML; no fake loading states or remote form endpoint. The owner-requested live Blog enhancement loads public Medium articles and approved-host thumbnails in the browser.

## Implementation map

| Sub-issue | Implementation |
|---|---|
| 8.1 | Existing `Blogs` snapshot schema, immutable normalized records, canonical URL identity, UTC date labels, empty-state/profile fallback. |
| 8.2 | `scripts/refresh-blog.mjs` + `scripts/parse-blog-feed.py`; explicit preview/apply and full validation. |
| 8.3 | `BlogSection`, full-card outbound links, responsive media, source scanlines and heading. |
| 8.4 | Six initial articles + native `Disclosure`, local fallbacks, all article records in HTML. |
| 8.5 | `ContactSection`, source layout, `ContactGlobeSlot`, masked procedural SVG. |
| 8.6 | Approved optional channel anchors, separate shared `CopyAction`, plain location unless `MapHref` supplied. |
| 8.7 | `ContactForm`, native constraints, local draft, explicit labels and inline errors. |
| 8.8 | `lib/compose-email.ts`, safe bounded mailto, explicit draft copy, no claim of delivery. |
| 8.9 | Shared finite `CommunicationReveal`, section/card/image/scene markers and reduced-motion fallback. |
| 8.10 | Existing home and standalone routes use these components; same data and theme/motion providers. |

## Owner-controlled blog snapshot

Saved entries live in `portfolio.json` at `Blogs.Articles`. Live entries are a read-only overlay on the static snapshot, not another authoring source. The supplied array is empty. Do not infer posts from profile descriptions or manufacture dates. `Blogs.RSS` is the public feed configuration, `Blogs.ProfileHref` is optional (otherwise the Hero Medium link supplies it), `Title`, `Description`, `Guidance`, and `EmptyMessage` configure presentation. `RefreshedAt` is recorded only on an explicit successful apply. Every article uses this shape (illustrative placeholders, not actual article data):

```text
{ Id?, Title, Href, Description, PublishedAt, Image?, ImageAlt?, Categories? }
```

`Title` is the real title, `Href` is credential-free HTTPS, `Description` is plain text, `PublishedAt` is ISO date-time with offset, `Image` is an approved logical local asset path or a candidate HTTPS URL, and categories are optional strings. The normalizer derives stable IDs from canonical URLs if no explicit ID is supplied, filters duplicate URL identities, and orders by publication time descending with stable ID tie-break. It uses the shared `canonicalArticleUrl` function to remove fragments, UTM and RSS/feed source tracking, not arbitrary query parameters. Explicit IDs are collision checked. An empty snapshot shows the configured message and real Medium/RSS anchors, not a statement that the author has no articles.

### Refresh commands

Use a maintained Python 3 installation (minimum 3.10) for the parser; the npm script defaults to `py -3` on Windows and `python3` elsewhere. Set `PORTFOLIO_PYTHON` to an executable path if your installation uses a different command. Do not include command-line arguments in this variable. Normal development/build does not use Python or fetch RSS. Visitors fetch the public RSS-to-JSON response after hydration, without Python.

```powershell
py -3 --version
npm run refresh:blog
npm run refresh:blog -- --apply
npm run prepare:portfolio
```

The first command prints new titles, dates, links and candidate images without changing the JSON. `--apply` explicitly approves a new fetch/merge, validates the complete candidate document with Zod and the normalizer, checks for intervening file changes and atomically replaces `portfolio.json`. Do not run concurrent content edits, preparation or refresh commands. The feed may change between preview and apply; review the resulting source diff before publishing. Only new canonical URLs are appended; existing records, old articles no longer in RSS, and manually edited fields remain intact. Refresh does not sort or rewrite unrelated content values. On the supplied two-space formatted JSON, unrelated formatting is retained; unusual custom whitespace may be normalized to the detected indent/newline convention. A fetch/parse/validation failure leaves the last-known-good JSON intact. Restart dev after preparation; deploy only the exported site.

The importer accepts only HTTPS `medium.com`/`www.medium.com` `/feed/@author` paths and same-author redirects (up to three). It rejects credentials, non-default ports, query/fragment, private DNS answers, unexpected HTTP status or content type, compressed/oversize responses, and uses a checked public IPv4 address with normal TLS hostname verification. Overall network deadline 20 seconds, feed cap 4 MiB. Python parsing is a bounded subprocess (10 seconds), strict UTF-8; DTD/entity declarations are rejected before ElementTree parsing and HTMLParser never executes HTML or dereferences external URLs. RSS item title, link or URL GUID, timezone-aware publication date, description or content excerpt, and optional categories are extracted. A summary is whitespace-normalized and capped at 320 characters; full post text is not saved. Feed thumbnails are limited to approved Medium CDN hosts and validated again in Node. Feed retrieval is optional and may be blocked by Medium; manually author approved records if so. No paywall bypass, scraping other websites, automatic source-file mutation or scheduled feed refresh.

For an approved candidate thumbnail, use the existing importer after the record has been added to `portfolio.json`:

```powershell
npm run import:media -- --source "<candidate HTTPS URL>" --license "<permission or license record>" --attribution "<creator/provenance>" --approved
npm run prepare:portfolio
```

Otherwise a valid Medium CDN `Image` renders directly without manual import; invalid/missing sources or unsuccessful image requests use the local fallback. Other image hosts still need an approved local import. To use an approved local thumbnail, add the original to `assets/originals/images/` and set its exact logical `/images/...` path. No second editable data document is created.

## Contact behavior and privacy

Email/WhatsApp/phone/location are derived from `Contact.Contact`; values may be omitted if not published. `mailto:` must contain only a validated destination. WhatsApp link normalization removes the leading plus from the URL path but retains the same digits and display number. Location is not an inferred precise address and is text unless `MapHref` is provided. Each link and copy button is a separate semantic control; `CopyAction` reports success only after clipboard resolution, and displays selectable text if copying is denied. Original opportunities prose remains ordinary text, never an availability indicator.

`ContactForm` receives only the approved recipient, `ComposeLabel` and heading context. No backend or third-party service receives the draft. Form controls have associated labels, native constraints and inline validation (120/254/160/2000 character limits). Nonblank fields are required, the visitor email must satisfy native email validation, and control characters are rejected outside allowed message line breaks. `composeEmail()` validates the approved destination, percent-encodes subject/body separately and normalizes message line breaks. It bounds encoded URI length to 1800 characters as a conservative compatibility policy. The fallback is deliberate Copy message draft + Open email app; it includes the subject and body in selectable plain text. Drafts are not cleared after composing, logged or persisted; no auto-copy. Without JS, controls are disabled and direct contact links remain usable. Inputs have no native submission names, so draft values cannot leak into default URL query serialization. The status says that the email app should open, not that a message was sent. Users must review/send in their own email client.

## Issue 9 integration

`ContactGlobeSlot` owns `data-scene-id="contact-globe"`, `data-scene-visible` and `data-scene-eligible`. The host's `getBoundingClientRect()` is the slot bounds; use the shared scroll/resize controller rather than introducing a new RAF. The SVG is an original detail-2 icosphere wireframe, using the source invariant `--mono-4` blue (#0f73ff). It is decorative, masked, pointer-events none, no animation loop. `Presentation.DecorativeScenes` controls the fallback, while eligibility additionally requires visibility, ambient motion and non-reduced mode; typing in a form field disables eligibility. Issue 9 can replace only the visible fallback layer after its shared scene is ready; do not mount a second persistent Canvas or move form content. `data-motion="section-heading"`, `blog-card`, `blog-image`, `contact-channel`, `contact-form` remain stable for later choreography. `CommunicationReveal` only animates visible cards/underline once using the existing shared observer; no hidden initial text. It cleans up animations on visibility loss, focus, pause and unmount. Hover transforms are bounded and disabled for reduced motion.

## Handoff limitations

The supplied snapshot remains empty. No live feed download is needed to run an ordinary build. Live Medium network access, the pinned npm environment, Next compilation and browser verification are not available in the implementation sandbox; do not infer a successful production build. The existing npm security audit findings remain a separate Issue 10 concern. No new dependency versions or lockfile changes were made.

## Automatic refresh (owner correction)

`BlogSection` remains a static server wrapper. Its `BlogArchive` client island prerenders the saved articles and calls `loadLiveArticles` on mount on the root, portfolio home and dedicated Blog routes. `Blogs.LiveRefresh` is an optional boolean defaulting to true, so existing JSON documents need no edit. `src/lib/live-blog.ts` uses the same public RSS2JSON endpoint as original GildedIn, with the configured Medium feed URL as an encoded parameter, no API key or credentials, a 12-second deadline, 4 MiB response limit and shared in-flight request/30-second recent-result reuse for rapid client navigation. Each hard page load makes a new attempt. A failure leaves the static and last successfully retrieved in-memory posts intact, exposes a retry, and retains the Medium/RSS links. The upstream may cache or rate-limit responses; exact real-time freshness is not guaranteed.

Incoming records are validated, excerpts are extracted as plain text in an inert template (never inserted as feed HTML), thumbnails are selected from thumbnail/enclosure/description/content fields and only accepted on the three Medium CDN hosts. Medium story IDs deduplicate URL variants; authored records retain their IDs and content, while new articles are sorted newest-first and missing saved thumbnails can be filled. No live changes are written to `portfolio.json` or persisted to visitor storage. Static snapshots remain optional for retaining posts beyond the recent feed window.

`blogImage` prefers a prepared local image and otherwise permits the Medium thumbnail URL. The ordinary build remains network-free for content/media preparation. Images load lazily, use no-referrer, and fall back once on error. This is a deliberate remote-media exception. The later owner-approved skill-logo CDN exception is documented in media-attribution.md; company media still requires an approved local source/import. Browser visitors contact RSS2JSON and the Medium CDN; deploy CSP should allow `connect-src https://api.rss2json.com` and `img-src https://cdn-images-1.medium.com https://cdn-images-2.medium.com https://miro.medium.com` in addition to existing requirements. Do not put secret keys in public source.
