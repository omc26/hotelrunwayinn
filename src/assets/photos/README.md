# Photo library

The only place hotel and destination photographs live. Policy: `PROJECT_BRIEF.md` §2 (Photography policy)
and §6 (Explore Varanasi imagery policy). `scripts/check-photos.mjs` enforces the rules below before
every build (`npm run check:photos`).

**No photograph is used without owner approval**, on staging or in production. The library holds the 94 distinct,
usable photographs of the owner content package (2026-12-03), all owner-approved, as byte-identical copies of the
package files (the package itself is unchanged; mapping and duplicates: `docs/owner-package-audit.md` §2). The
homepage hero is `exterior-01-main-facade-daylight`. The placeholder (`src/assets/placeholder-hero.jpg`) remains
only for test fixtures.

## House grade (owner, 2026-12-03)

`scripts/grade-photos.mjs` writes one graded derivative per approved original (`derivatives/<id>--grade-v1.webp`):
a uniform, global, non-deceptive grade (white balance, exposure, contrast, colour, light sharpening) so the set reads as
one shoot, plus a top crop on the 13 room photographs that carry the hotel's corner watermark (ceiling only; no pixel
painted). `getPhoto(id)` serves the graded version automatically; pages keep using original ids. The Satvik Bhoj
banner and poster and the logo are never graded. Re-run the script after adding originals; `--stats` reports how
consistent the set is (brightness, colour cast and saturation spread, originals vs graded).

## Folders

| Folder | Holds | Rule |
|---|---|---|
| `originals/` | Original, unedited RI photographs exactly as received | Never edited, overwritten, replaced, renamed in place or deleted. The build fails if a registered original's bytes change or the file disappears. |
| `derivatives/` | AI-assisted or manually edited versions of an original | Always a new file. Its id is `<original id>--<edit tag>`, e.g. `gbp-pool-001--grade-v1`. A revised edit is a new version (`--grade-v2`), never an overwrite. |
| `external/explore-varanasi/` | Licensed external photographs of real places | Explore Varanasi only. Full licence record required. Never AI-generated or AI-reconstructed, never implying the place is RI or its events. |
| `licences/` | Proof-of-licence files (PDF, screenshot, text) for external photographs | Referenced from the external photo's `proofOfLicence`. |

## Adding photographs

1. Copy the file into the right folder, named `<id>.<ext>` (lowercase kebab-case id, for example
   `gbp-exterior-001.jpg`). Originals may be in any format received (JPEG, PNG, WebP, AVIF, HEIC, TIFF).
   Derivatives and external photographs must be web formats (JPEG, PNG, WebP, AVIF).
2. Get its checksum: `node scripts/check-photos.mjs --hash src/assets/photos/originals/gbp-exterior-001.jpg`.
3. Add a record to `manifest.json` (schemas below; full types in `src/photos/rules.ts`).
4. Run `npm run check:photos`.
5. Only after the owner approves it, set `approval` to `{ "status": "approved", "by": "<name>", "date": "YYYY-MM-DD" }`.

Pages use photos only through `getPhoto(id, section)` from `src/photos/index.ts`. It refuses unapproved
photos, external photos outside Explore Varanasi, and photos without alt text. It returns the required
credit for external photos.

## Record schemas

**Original**

```json
{ "id": "gbp-exterior-001", "file": "originals/gbp-exterior-001.jpg", "sha256": "…",
  "source": "Google Business Profile", "sourceRef": "<URL or note>", "originalFilename": "IMG_2041.jpg",
  "receivedOn": "2026-12-02", "subject": "Front exterior at dusk",
  "alt": { "en": "…" }, "approval": { "status": "pending" } }
```

**Derivative** (`edits` from: exposure, white-balance, colour-grading, contrast, noise-reduction,
sharpening, perspective-correction, straightening, cropping, upscaling, retouching)

```json
{ "id": "gbp-exterior-001--grade-v1", "file": "derivatives/gbp-exterior-001--grade-v1.webp", "sha256": "…",
  "derivedFrom": "gbp-exterior-001", "edits": ["exposure", "white-balance"], "aiAssisted": true,
  "editedBy": "…", "date": "2026-12-03", "preservesProperty": true, "notes": "…",
  "alt": { "en": "…" }, "approval": { "status": "pending" } }
```

`preservesProperty: true` records the editor's confirmation that no facilities, furniture, views,
architectural features, backgrounds or amenities were invented, and that rooms and venues were not
materially changed. The prohibited list in brief §2 applies whatever the tool.

**External (Explore Varanasi only)** (`edits` from: exposure, white-balance, colour-grading, contrast,
noise-reduction, sharpening, perspective-correction, straightening, cropping, resizing)

```json
{ "id": "ev-assi-ghat-001", "file": "external/explore-varanasi/ev-assi-ghat-001.jpg", "sha256": "…",
  "section": "explore-varanasi", "place": "Assi Ghat, Varanasi",
  "sourceUrl": "https://…", "creator": "…", "licence": "…", "attribution": "Photo: … (licence)",
  "proofOfLicence": "licences/ev-assi-ghat-001.pdf", "aiGenerated": false, "edits": [],
  "alt": { "en": "…" }, "approval": { "status": "pending" } }
```

Use `"attribution": "none required"` only when the licence really requires no credit.

## Visual references

Photographs of other hotels may be studied for composition, lighting and colour, but are **never stored
here**, never copied, and never presented as RI.
