# Issue 2 — Media provenance and preparation

## Source ownership and migration

The owner's supplied GildedIn archive and Issue 1 project are the provenance for all 36 referenced local media files and the original ICO. No unrelated owner asset, OBJ model, `.env` or proprietary font has been copied. The original image/video bytes remain unchanged, now under `assets/originals/images/` except the published ICO under `public/images/`. Five original names had misleading file extensions, corrected explicitly in the source paths and the JSON without re-encoding the originals:

| Original name | Corrected name | Actual format |
|---|---|---|
| `Aaroophan-Main.png` | `Aaroophan-Main.jpg` | JPEG |
| `HarkBase-min.JPG` | `HarkBase-min.png` | PNG |
| `SkrinePlae-min.JPG` | `SkrinePlae-min.png` | PNG |
| `UoB-min.JPG` | `UoB-min.png` | PNG |
| `UoM-min.JPG` | `UoM-min.png` | PNG |

All other names preserve exact original spelling/case. The migration map's original checksums remain historical source evidence. Project screenshots and employer/institution marks are supplied by the owner; redistribution rights are not independently verified. Confirm the rights to publish before final deployment. Local neutral fallback SVGs are newly authored geometry, not copies of third-party logos. `logo-fallback.svg` is square and `media-fallback.svg` is landscape.

## Original Issue 2 remote inventory and publication status

| Source | Count / use | Status |
|---|---|---|
| `lh3.googleusercontent.com` | Legacy owner avatar, AxleRook logo | Owner avatar retained as unused legacy source data; approved local portrait is preferred. AxleRook uses neutral fallback. |
| `eldulabs.com` | Eldu Labs logo | No approved local copy; fallback. |
| `firebasestorage.googleapis.com` | CSSL education image | Original URL included access token; removed from working JSON, explicit null and fallback. Original private upload remains with owner. |
| `cdn.jsdelivr.net/gh/devicons/devicon/` | 20 skill logos | Source URLs remain in JSON; no copy or license approval assumed. |
| `cdn.simpleicons.org` | 10 skill icons | Source URLs remain in JSON; no copy or license approval assumed. |
| Medium images | No articles in source yet | Issue 8 uses same importer when approved. |

The 32 active remote media requests (two employer marks, 30 skill icons) resolve to local fallback. The CSSL record has a separate missing-image fallback. No viewer request is sent to these third-party asset hosts by Issue 2. Their live availability and licenses were not verified because external network downloads were unavailable and approval was not supplied. Preserve actual external project/social navigation links; legacy project links are syntactically validated but not certified live. Do not infer that any link is dead. The owner's original URLs and descriptions remain as supplied except the documented wa.me outbound formatting and the token-bearing image removal.

## Current skill-logo delivery policy

The owner explicitly requested the 30 skill CDN logos to be used directly. `src/lib/skill-media.ts` preserves the supplied 20 Devicon/jsDelivr SVG URLs and 10 Simple Icons slug/color URLs when no approved local copy exists. Normalization gives the prepared image priority, otherwise resolves an allowed CDN URL to a square image model. `SkillIcon` uses the existing `ResponsiveMedia` component in the stream, badges and detail panel. The pale inner tile preserves contrast for dark brand artwork. Images are lazy-loaded with no referrer and a local fallback on error. The static export CSP shares the approved source constants; no arbitrary image origins or remote scripts are enabled. The manifest and checksum verifier continue to track local files only. CDN availability and individual icon licensing were not verified by this change; owner-approved local import remains available for a network-independent copy. The ordinary build still performs no remote media downloads. Other unapproved remote media retains its previous local-fallback policy; Medium thumbnails retain their separate existing exception.

## Conversion and cache policy

`prepareMedia()` walks normalized references, resolves case-sensitive local file paths (private originals first, public approved source second), disallows traversal/symlinks/ambiguous copies, validates file signatures and size. A missing local referenced file is an actionable error; omitted optional and unimported remote assets use local fallback. Maximum original size is 64 MiB, max decoded pixels 64 million, max video length 180 seconds. Private high-resolution originals are not copied into static `out/`. The static ICO remains byte-identical.

For each source/role, a SHA-256 fingerprint combines original bytes, media policy version, quality/caps and width policy. Derived files are under `public/media/<fingerprint>/`; metadata is at `src/content/generated/media-manifest.json`, outside `public`. `src/content/generated/media-manifest.json` and `public/media/` are versioned by explicit policy so offline builds can reuse known-good outputs, including video posters without FFmpeg. Do not edit the manifest or derived files. Each file has a hash; cache reuse checks the actual bytes. Changed source bytes or conversion settings invalidate the relevant fingerprint. The build writes staged output and atomically updates the manifest; only previously manifest-owned obsolete hash directories are pruned. A failed preparation aborts the next build. Do not run simultaneous preparation commands on the same working tree.

Raster widths: portrait/card 320/640/960, background 640/1280/1920, logos/icons 64/128, share 640/1200, favicon 32/64/128/192. Widths are capped at intrinsic source width (no upscaling). Sharp normalizes EXIF orientation, strips metadata, preserves alpha, encodes WebP quality 82, AVIF quality 53 when the encoder is supported, JPEG quality 82 or lossless PNG fallback. Dimensions recorded from actual output. Use `<picture>` in Issue 3; fallback `src` is JPEG/PNG, the chosen AVIF or WebP can be much smaller. Original portrait is actually JPEG and was 5.74 MB; generated 960 px WebP is about 48 KB and AVIF about 20 KB. Each view must request the appropriate single variant, not preload every asset.

MP4: FFmpeg/ffprobe encode H.264, 960 maximum dimension, 24 fps, yuv420p, faststart, silent (no audio stream), CRF 24, bounded bitrate. Posters are extracted from a real frame near the beginning and encoded through the raster pipeline. Both delivered videos are 960×540, about 514 KB and 1.29 MB. Issue 3/5 handles visibility-based source attachment and playback. If FFmpeg is unavailable and verified cached outputs exist, reuse them. For a new/changed video without FFmpeg, show an already-approved local still (Site.Poster, first still background or hero portrait) or neutral placeholder, not an original MP4 or broken URL; preparation warns. The next preparation with FFmpeg regenerates the video.

The cached media was genuinely generated with local Sharp 0.34.1 and FFmpeg; `encoder` in each manifest entry records the actual version. The application pins Sharp 0.34.5 from its existing Next lock. Cache validity is governed by source/settings hashes and derivative checksums, not the currently installed encoder patch. This makes cached assets portable between Windows and CI; bit-for-bit regeneration across different encoder versions is not claimed. To force regeneration, remove the generated manifest and known generated hash directories then run `npm run prepare:portfolio` with Sharp and FFmpeg available. Keep approved originals/imports intact. When changing conversion rules, increment `MEDIA_POLICY_VERSION` so stale outputs are not reused.

## Explicit remote import

Normal build never contacts a remote media host. Importing a third-party image is an owner-approved, license-aware developer action:

```powershell
npm run import:media -- --source "https://approved-host/path/from-the-json.svg" --license "VERIFIED-LICENSE-OR-PERMISSION" --attribution "Verified creator and provenance" --approved
npm run prepare:portfolio
```

Replace all example arguments with an exact current JSON media source, actual verified license/permission and attribution. An arbitrary URL, unapproved host, URL credentials/query tokens, non-HTTPS destination, custom port, excessive redirect or private/non-public IP is rejected. The importer resolves only approved hosts, pins the checked public IPv4 address for TLS, verifies each redirect, has a total 15-second deadline, three redirects, maximum 5 MiB and allowed image MIME/signatures. It fully decodes the image before recording approval. SVGs must be inert simple geometry/local gradients: scripts, foreignObject, embedded HTML, external references, DTD/entities, event attributes and unapproved markup are rejected; do not weaken the parser for an unknown icon. Imported SVGs are rendered through Sharp as image derivatives, never injected inline. For more complex legitimately licensed SVGs, obtain a safe approved raster export and place it in private originals.

`assets/imported/<source-hash>-<sha256>.<ext>` stores the approved bytes. `assets/imported/<source-hash>.json` stores source/final URL, retrieval date, approval, license, attribution, filename and checksum. This machine/provenance record is not a second editable portfolio content source. Ordinary preparation reads only verified records, checks the hash, and generates local variants. No author JSON rewrite occurs. To use a manually obtained approved local copy instead, add it under `assets/originals/images/` and update that media reference in the root JSON. Record its attribution here. Never paste a credential-bearing URL into the root document or a public provenance record. Store any unapproved originals only outside the public repository. No copies were downloaded in this delivery, so no false licensing or retrieval dates are asserted.

### Issue 4: favicon derivatives

The owner-supplied ICO is unchanged. `scripts/favicon.mjs` decodes its 256px, 32-bit uncompressed DIB representation (or a PNG-embedded ICO) and Sharp produces 32, 64, 128, 180, 192 and 256px PNG variants in the fingerprinted media directory. They inherit the source icon provenance and appear in the existing generated media manifest. The 180px variant supplies Apple touch metadata, and the 192px variant is available in the web app manifest. A different unsupported ICO encoding is retained without PNG variants and reported; no remote icon lookup or portrait substitution is used.

### December 2026 favicon replacement

`Site.Favicon` now references `/images/Aaroophan-Main-2026.ico`. This icon was generated from the owner-supplied `assets/originals/images/Aaroophan-Main-2026.jpg` (EXIF orientation applied, centered square crop, 16/32/48/64/128/256 px embedded PNGs). The old `Aaroophan-Main.ico` is retained byte-for-byte under `assets/originals/images/` rather than published as an unreferenced public file. The existing preparation pipeline generated the new PNG derivatives and social preview. No schema, dependency, or validation changes are necessary. Use a clean checkout/extraction to avoid retaining obsolete public assets.
