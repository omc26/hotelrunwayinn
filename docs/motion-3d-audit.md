# 3D and animation audit (owner, 2026-12-04)

> **Update, same day:** the owner removed the WebGL photo hover ("remove the photo hover ripple"). OGL is no longer a
> dependency; item 1 below is kept as history only.
>
> **Update, 2026-12-08:** the owner added an inner parallax to every content photograph (`src/scripts/parallax.ts`, plain
> JavaScript, no library; brief §15). GSAP was not used for it: it remains approved only for the Dine carousel on desktop.

Owner instruction: "do a full website audit for applying 3D libraries and animation; change the brief if you want to apply
it to the existing website now; keep the hero same as before". This records what was considered for each part of the site,
what was applied, and why the rest was not.

## Libraries added

| Library | Version | Licence | Used for | Loaded |
|---|---|---|---|---|
| OGL | 1.0.11 | Unlicense (public domain) | WebGL photo hover | Desktop with mouse/trackpad, motion allowed; its own ~53 KB chunk after the page has loaded |
| GSAP + ScrollTrigger | 3.15.0 | GSAP standard no-charge licence (https://gsap.com/standard-license) | 3D chef's-specials carousel | Dine page, desktop (≥1024px), motion allowed; its own chunk |

Phones and tablets, reduced-motion visitors and browsers without WebGL never download either library. Without them the
site is exactly as before.

## Applied

1. **WebGL photo hover** (`src/scripts/gl-hover.ts`): one shared canvas follows the photo under the pointer on photo links:
   the homepage room feature, the Aqua Lounge tiles, the gallery, the room photo strips and the Dine kitchen band. It adds
   a soft liquid ripple, a hint of colour separation and a slow lean-in around the cursor. At rest the real image is shown.
   A single context is used (browsers cap WebGL contexts), and the canvas ignores the pointer.
2. **3D chef's-specials carousel** (`src/scripts/specials-3d.ts`): on desktop the section pins while the 26 cards travel
   sideways, each turning in perspective as it crosses the screen. It is scroll-linked: it moves only while the page scrolls,
   forwards down and backwards up. Phones keep the swipe row, and reduced motion keeps the plain grid. Cards stay in reading
   order with no opacity change, so contrast is unaffected.

## Considered and not applied

| Area | Idea | Decision |
|---|---|---|
| Homepage hero | WebGL transitions, collage, reveal | **Excluded by the owner** ("keep the hero same as before"). |
| Full-screen photo effects (covers, hero) | Distortion or 3D depth | The source photographs are phone-quality; showing them larger or warped exposes softness. Effects stay on smaller photo links. |
| 3D logo or objects | Three.js scene | The logo must stay unchanged (brief §2); there is no 3D brand asset, and a decorative 3D object would be invented imagery. |
| Text | Split-letter reveals (GSAP SplitText) | Earlier owner rule: no paragraph fades or one-time animations; headings already move with the scroll. |
| Smooth scroll | Replace with Lenis | The in-house inertial scroll already works with ScrollTrigger; another library would add weight for no visible gain. |
| Page changes | WebGL transitions | The owner-approved curtain stays; WebGL here would delay every page change. |
| Menu, FAQ, forms, booking | Any motion | Functional content: kept still so it is fast to read and use. |
| Phones | Any 3D | Battery, heat and the 4G budget; phones keep the native swipe rows and the bottom action bar. |

## Checks (2026-12-04)

- Tests: unit 38, site 104, prototype 90, QA 164. The laptop layout check skips the carousel's off-screen cards (by design).
  The page itself never scrolls sideways.
- Lighthouse desktop: Home and Dine performance 99; accessibility and best practices 100; CLS 0. Mobile: unchanged (the
  libraries are not loaded there).
- Chromium with software WebGL: the hover canvas appears over the photo, clears when the pointer leaves, and logs no errors.
