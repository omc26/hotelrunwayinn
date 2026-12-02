# Gallery lightbox: PhotoSwipe vs native `<dialog>`

Required by the architecture decision (PROJECT_BRIEF.md §15, condition 7) before the gallery lightbox was chosen.
Evaluated 2026-12-02 in **Chromium 158 only** (headless Playwright, desktop 1440×900 and emulated phone 390×844 with
real touch events through the DevTools protocol). Firefox, Safari/WebKit and real devices remain untested.

**Test content:** the project's neutral placeholder graphic ("PLACEHOLDER HERO IMAGE") repeated six times. No
photograph, approved or otherwise, was used.

**Candidates:**
- **PhotoSwipe 5.4.4** (MIT, last published May 2024), set up exactly as its documentation shows, with default
  options, on a minimal page in the session scratchpad. It was never added to the project.
- **Native:** `src/components/Lightbox.astro` and `src/scripts/lightbox.ts`, on the `/sample/` test page.

## Results

| Check | Native `<dialog>` | PhotoSwipe 5.4.4 |
|---|---|---|
| Opens from the keyboard (Enter on a thumbnail) | ✅ | ✅ |
| Dialog semantics | ✅ true modal (`:modal`), accessible name; the page behind is inert for assistive technology | ⚠️ `role="dialog"` on a plain element: not modal, no `aria-modal`, no accessible name by default |
| Arrow keys and counter | ✅ "3 of 6" | ✅ "3 / 6" |
| Focus stays inside (Tab ×10) | ✅ | ✅ |
| Escape closes, focus returns to the thumbnail | ✅ | ✅ |
| Touch swipe to the next photograph | ✅ | ✅ |
| Reduced motion: changing photograph | ✅ no animation | ⚠️ still animates (1 running animation) |
| Download size (gzipped) | ~1.1 KB script + ~0.8 KB CSS | ~16.4 KB core + 4.5 KB lightbox + 2.4 KB CSS (~23 KB) |
| New dependency | none | yes |
| In-photo zoom (pinch, double-tap) and zoom-from-thumbnail opening | ✗ (page-level pinch zoom still works) | ✅ |
| Without JavaScript | thumbnails link to the full image | the same (links), if set up the same way |

## Recommendation: native `<dialog>` (adopted)

Brief §6 asks for a full-screen lightbox with previous/next, swipe on mobile and full keyboard support. Both
candidates meet that. The native lightbox is ahead on the brief's accessibility target (true modal semantics with an
inert background, reduced motion honoured by default). It is also about a twentieth of the size and adds no
dependency, consistent with the architecture conditions.

PhotoSwipe's real advantage is in-photo zoom, which the brief does not ask for. If the owner later wants zoom, or the
gallery grows large enough to need image preloading, PhotoSwipe is the fallback. Its gaps (modal semantics, reduced
motion) would then need configuration and testing.

Native design notes (`gestures` and `animate` skills):
- The swipe tracks the finger 1:1, with pointer capture, a transform written directly, and no easing while the finger
  is down.
- It rubber-bands at the first and last photograph.
- On release it decides by distance (25% of the width) or velocity (over 0.5 px/ms).
- It then settles with `--ease-out`; there is no spring library in this project.
- Mice use the buttons and arrow keys.
- Under reduced motion the change is instant, but tracking stays.

## Status

The lightbox is wired into the Gallery page. It appears as soon as owner-approved photo ids are listed in
`src/site/gallery.ts`; until then the page shows its visible TBC. It is covered by `tests/qa.cjs` (8f: keyboard,
modal semantics, wrap-around, focus containment and return, touch swipe and rubber-band, snap-back, reduced
motion, no-JavaScript links).
