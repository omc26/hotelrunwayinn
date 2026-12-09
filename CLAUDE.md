# Hotel Runway Inn (RI): Claude Instructions

Website for **Hotel Runway Inn** ("RI"), Babatpur, Varanasi, India. Repository: `omc26/hotelrunwayinn`.

**`PROJECT_BRIEF.md`** holds the full approved requirements, the owner decision log (§15) and the
unresolved items (§16). For each task, consult the brief sections relevant to it. Read the full
brief only when whole-project context is needed.

## 1. Development status

- **Architecture: APPROVED, with conditions** (`PROJECT_BRIEF.md` §15, architecture decision).
  - Astro with static generation.
  - **Language rollout: English first, Hindi second.** Phase 1 is English-only at `/`. Phase 2 adds
    complete Hindi at `/hi/` (`defaultLocale: en`, `prefixDefaultLocale: false`). Incomplete Hindi
    content, pages or a Hindi selector are never published in Phase 1 (brief §4).
  - Deployed to GitHub Pages through GitHub Actions, with correct `/hotelrunwayinn` base-path
    handling.
  - No UI framework by default: semantic native HTML and lightweight JavaScript.
  - Animation: CSS and WAAPI first. Motion (plain JavaScript) only when genuinely needed.
  - Search: Pagefind.
  - Images: Astro's optimised image pipeline for approved local photographs. Video is handled
    separately and never blocks usability.
- **No React, Base UI or other UI/animation libraries** without a demonstrated need and the owner's approval.
  **Approved (owner, 2026-12-04):** GSAP 3.15.0 + ScrollTrigger (3D chef's-specials carousel,
  `src/scripts/specials-3d.ts`), desktop-only and lazy-loaded; never
  on phones, under reduced motion or on the homepage hero. Audit and rationale: `docs/motion-3d-audit.md`.
- **Validation status** (brief §17):
  - Hindi search: partially tested in Chromium, using Pagefind's `exactDiacritics`. Final Hindi
    search quality stays unverified until Phase 2 testing with real content.
  - Native menu, dialog and dropdown keyboard interactions passed Chromium testing. Screen-reader
    behaviour is still unverified.
  - **Redesign (2026-12-03):** editorial visual system in `src/styles/editorial.css` (documented in `docs/design-system.md`),
    house photo grade via `scripts/grade-photos.mjs` (derivatives; originals untouched), before/after screenshots were in `docs/redesign/` (removed 2026-12-04; in git history at 63253d5).
  - Latest results (pre-production review, 2026-12-03): see the commit message and `docs/production-readiness.md`
    (the launch register: every remaining blocker with evidence and owner). axe-core: 0 violations on 10 pages at
    two widths. Lighthouse (local preview): Accessibility, Best Practices and SEO 100; CLS ≤ 0.001.
    `npm run build:production` passes (since the owner confirmed the directions link). Chromium only.
  - Type checking (owner, 2026-12-09): `npm run check` (`astro check`, strict `tsconfig.json`) runs first in `npm test`;
    `@astrojs/check` and `typescript` are approved dev dependencies. Keep it at 0 errors and 0 warnings.
  - **Owner content package (2026-12-03)** is the latest source of truth: unchanged copy in `docs/owner-package/`,
    reconciliation and open conflicts in `docs/owner-package-audit.md`. Its photographs are owner-approved (94 distinct,
    registered in `manifest.json`; unused originals archived 2026-12-04: record kept, file in git history). **Video:** the hotel's vertical
    reel plays in the homepage hero on phones only (owner, 2026-12-04; `public/media/SOURCES.md`); desktop keeps the photograph.
    Both menus are transcribed exactly in `src/menus/index.ts`; never transfer prices or notes between them, never
    correct their spelling.
  - **Rooms:** three categories only (Premium Economy, Business Class, Junior Family Suite). The Maharaja Luxury Family
    Suite was removed by the owner (2026-12-02): its facts are `withdrawn` (audit record, never rendered). Never list it,
    count it, or describe it as sold out, unavailable or coming soon. Room areas, rates and the airport walking
    distance/time are not published (owner, 2026-12-03). Homepage featured room: Business Class only.
  - **Google trust element:** the owner-stated rating (static fact `google.rating`, 4.1), five gold stars and the word
    Google, linking to the owner-confirmed Business Profile (new tab). No review count, live data, API, widget, scraping
    or paid service (owner, 2026-12-03, superseding the earlier no-rating rule).
  - **Launch state (owner, 2026-12-03):** no draft copy remains; legal pages removed until the lawyer's review; the domain
    stays on GitHub Pages; Proposal 1 colours approved; map = automatic embed of the confirmed address; directions link
    Confirmed (owner-supplied Google Maps URL). `npm run build:production` passes.
  - **Later owner changes (2026-12-03), current state:**
    - Hindi/translation cancelled (no language indicator).
    - Hero: one owner-supplied photograph (`exterior-16-owner-hero-dusk-wide`, the owner's dusk edit, 2026-12-05;
      ESRGAN-upscaled derivative, never regraded); on phones the owner's reel (`hero-reel-mobile.mp4`, muted loop, pause control, soft foot shadow for the
      rating) plays over it after load (owner, 2026-12-04) and restarts by itself whenever the browser stops it; only the visitor's pause button keeps it paused (owner, 2026-12-09). The photograph is shown with its background throughout: no fade, bloom, cutout or zoom. No overlaid name, no scrim; the
      static Google rating mark (4.1 ★ Google; no review count, no live data). Its "Pool Lounge" sign differs from the
      real "Food Lounge" sign (flagged to the owner).
    - Motion: the curtain (first-visit opening, page changes as a top-layer popover, menu) and scroll-linked effects,
      plus (2026-12-04) the 3D specials carousel on desktop (the WebGL photo hover was removed the same day). No one-time animations, no paragraph fades. Inertial wheel scroll; eased floating header (`--hp`) that
      shrinks into a sharp liquid-glass bar.
    - **Inner parallax (owner, 2026-12-08):** every content photograph (page covers, `MediaFrame` photos) slides
      inside its unchanged frame on scroll (`src/scripts/parallax.ts`, plain JS; presets in `tokens.css` `--parallax-*`,
      doubled the same day: covers 0.16 and no zoom, others 0.22 with zoom 0.03; per-frame `data-parallax-strength`/`-zoom`).
      **Never on the homepage hero** (owner: "revert any changes made to the hero"; `Hero.astro` as at 258947f). Opt-out
      `data-parallax="off"` (gallery, lightbox strips/bands, menu). Never contained artwork, placeholders, video or photos
      under 200px tall; none under reduced motion. It replaced the CSS frame-grow/frame-parallax/cover-drift effects.
      Phones (2026-12-09): cached viewport height (re-measured on width change only) and eased motion (0.18 per frame);
      never size a parallax frame in dvh.
    - **Page entrance (owner, 2026-12-09):** on every page the h1 rises word by word from a mask, the intro fades up and
      the opening photograph opens bottom-up (`src/scripts/enter.ts`; markers `data-enter="words|fade|clip"` in `Hero.astro`,
      `PageIntro.astro`, `404.astro`; timing tokens `--enter-*` in `tokens.css`). Starts 200ms after the curtain or loader
      veil begins to lift (`ri:uncover`). **Nothing on the homepage hero** (owner, 2026-12-09: "remove it from the
      homepage hero"): no photograph reveal, and its h1 stays visually hidden; the hero photograph is shown as it is. Hidden start state only under `html.enter-wait` (pre-paint, motion allowed; 4s failsafe).
    - Every inner page opens on a photograph cover at about 75% of the screen (`PageIntro` with `photo`; owner, 2026-12-04).
    - Phones: a fixed bottom action bar (`PhoneActionBar.astro`: Call, WhatsApp, Book); the header's Book is hidden below
      640px (owner, 2026-12-04), desktop keeps "Book now" in the header. Homepage hero: a static scroll cue
      and a closing "Plan your stay" band. Page curtain 550ms down / 800ms up.
    - Visual system: no rounded or circular elements (all radius tokens 0); secondary controls are sharp liquid glass;
      display type Montserrat Light, section titles Regular; one line-icon set (`Icon.astro`); third-party marks in
      gold (`BrandIcon.astro`: Simple Icons CC0, and the booking sites' own logos as masks, `public/marks/SOURCES.md`);
      logos only for the primary booking partners in the footer; current page = gold text.
    - Dine: one published menu (Simply Benares) with Satvik Bhoj's distinct dishes merged in once at its prices; the
      Satvik Bhoj record is archived (`archivedMenus`). Chef's specials (the menu's own chef's-hat dishes), kitchen band. Veg/non-veg marks on every dish (`DietMark.astro`), category icons
      (`MenuIcon.astro`, Tabler Icons MIT) and a "Veg only" filter (`src/scripts/menu-filter.ts`).
    - FAQ on Location & Contact (`Faq.astro`), answers from Confirmed facts only; parking available and no pets
      (owner-confirmed). Gallery filters. Explore Varanasi: one licensed golden-hour view of the ghats (`ev-ganges-ghats-sunset-001`, Rickard Törnblad, CC BY-SA 4.0,
      colour graded at the owner's request; unmodified copy `-source`); the Dashashwamedh photograph stays declined. Dine: every
      chef's-hat dish is a chef's special (owner, 2026-12-04).
  - **Booking links:** MakeMyTrip and Booking.com are the only primary options (Book a Stay, CTAs). Every booking link
    opens in a **new tab** with `noopener noreferrer` (owner, 2026-12-03; the earlier same-tab rule is superseded). Other
    platforms are **footer only** ("More booking options", `src/site/booking.ts`); never add them anywhere else.
  - Launch register: `docs/production-readiness.md`. Step 4 input formats: `docs/step4-owner-inputs.md` (removed 2026-12-04; in git history at 63253d5). Aqua Lounge form (Basin) requirements and
    owner steps: `docs/basin-form-setup.md`. **On hold (owner):** not built; no Basin plan or live form without approval.
  - In place: progressive-enhancement fallbacks (menu, accordion, viewport units), minimum browser
    versions, one URL convention and a custom 404 under `/hotelrunwayinn/` (brief §17).
  - Outstanding: Firefox, Safari/WebKit, real devices and real screen-reader accessibility testing. Live GitHub Pages
    routing on staging passed (2026-12-04; `docs/production-readiness.md`). Never assume native APIs alone meet every interaction requirement.
  - Gallery lightbox: PhotoSwipe compared against a native `<dialog>` lightbox in Chromium (Step 4); the native
    lightbox was adopted (`docs/lightbox-evaluation.md` (removed 2026-12-04; in git history at 63253d5)). Firefox, Safari and real devices are untested.
- **Production implementation: Step 1 (foundations) authorised and completed** (owner, 2026-12-02), on branch
  `claude/ri-production-build` (from the POC at `66a38c1`). In place: design tokens and layered CSS
  (`docs/design-system.md`), self-hosted Montserrat, the fact registry with its staging/production gate and
  the photo library (`docs/content-architecture.md`), and test suites ready for real pages. **Step 2 (shared
  website structure) and page implementation each require separate, explicit owner authorisation.** Do not
  add dependencies, build real pages or add real content until the owner explicitly says to begin the next step.
- **Step 2 (shared website structure): authorised** (owner, 2026-12-02; decisions in brief §15). Implemented:
  header states, Book a Stay, the seven-page menu with preview mechanism, the footer, and indexable shell pages
  at the permanent URLs (`src/site/navigation.ts`).
- **Step 3 (the seven pages): authorised** (owner, 2026-12-02), with implementation autonomy for routine design
  and technical decisions and checkpoint commits and pushes to this branch. No merge, deployment, force-push or
  hosting change. All seven pages are built from the fact registry. All editorial copy is owner-approved (the `<Draft>` component was removed 2026-12-04, as no draft copy remains). Legal pages stay shells pending
  content and legal review. Register of owner rules, defaults and pending inputs: `docs/owner-decision-register.md`.
- Installed references: `apple-design`, `animate` (+ `RECIPES.md`), `gestures`, `pick-ui-library` and others in §4.
  **Not installed:** `learn-taste`, `animate-expo` and the UI Cheatsheet. Never invent their contents.
- Content status and indexing are separate: shell pages and pages with visible *Verify*/TBC markers stay
  indexable on staging; only the `/sample/` test fixture and the 404 page are `noindex`.
- Hotel facts are rendered only through `<Fact id="…" />` from `src/facts/registry.ts`, and photographs only
  through `getPhoto()`. Never type a fact into markup.
- Using `/pick-ui-library` or `/oil-ui` produces advice only. It is never a stack decision.
- WebMCP/OpenAPI agent actions are **Phase 2 only**, and only after a real booking backend exists
  (brief §14).

## 2. Authority hierarchy

When sources conflict, the higher one wins. State the conflict and which rule you applied.

1. **Explicit RI owner decisions.** Instructions in the current conversation, plus the decision log.
2. **Approved RI requirements and brand assets.** `PROJECT_BRIEF.md` and the owner-approved assets.
3. **`apple-design`.** The primary design reference: restraint, hierarchy, motion feel, materials,
   type discipline, reduced motion.
4. **Other approved skills.** Secondary implementation guidance (§4 below).

No skill may independently change the approved identity, content or decisions. The design
references in brief §3 are inspiration only. Never copy their designs or assets.
Known override: `apple-design` prefers the system font. **Montserrat is mandated.** Apply Apple's
tracking, leading and hierarchy rules to Montserrat instead.

## 3. Critical restrictions

- **Facts:** never invent or infer them: names, numbers, prices, distances, dimensions, ratings,
  review counts, hours, menus, amenities, policies, awards, testimonials or imagery. Label each fact
  Confirmed, *Verify* or TBC, and use a visible `[TBC: …]` placeholder for anything unresolved.
  When sources disagree, flag the discrepancy rather than choosing. Visible *Verify* and TBC indicators
  are acceptable on indexable staging pages: keep them visible, never present them as verified facts, and
  never let them reach a production build.
- **Location wording:** keep "Babatpur, Varanasi, India" and "the airport is within walking distance" as
  recorded. The airport walking distance, travel time and route are not published (owner, 2026-12-03).
- **Logo:** the original RI logo, completely unchanged. The master JPEG is never modified; responsive
  copies and favicons are scaled from it without cropping, recolouring or distortion. Favicons keep
  the complete logo, even at 16px.
- **Type:** Montserrat for Latin script. The Devanagari companion font is TBC.
- **Colour:** only colours sampled from the logo, plus white. Approved: charcoal `#2B2A28`, champagne
  gold `#D7B56D`; black `#000000` for the full-screen menu overlay only (owner, Step 2); others TBC. Never
  invent hex values. Red is not approved as a UI colour: never
  introduce a red interface token (the logo itself is unchanged). **One exception (owner, 2026-12-04):** the Dine menu's
  veg/non-veg marks (`DietMark.astro`) use veg green `#008000` and the logo's sampled red `#E31E25`, through
  `--color-veg`/`--color-nonveg` only, never elsewhere (tokens test enforces it).
- **Imagery:** only genuine, owner-approved RI media from the Google Business Profile. Full rules:
  brief §2 Photography policy and §6 Explore Varanasi imagery policy.
  - **RI photographs:** AI-assisted post-production is allowed (exposure, white balance, colour
    grading, contrast, noise reduction, sharpening, perspective correction, straightening,
    cropping, careful upscaling, non-deceptive retouching). Never invent facilities, furniture,
    views, architectural features, backgrounds or amenities, materially change rooms or venues,
    or mislead about the guest experience.
  - **Originals and derivatives:** preserve every original, unedited RI photograph; never
    overwrite, replace or discard it. Save every AI-assisted or manually edited photograph as a
    separate derivative, distinguishable by clear filenames or documented references. These rules
    **Owner decision 2026-12-04:** originals not shown on the site were removed from the repository; their manifest
    records stay (marked `archived`, with checksum) and the files are recoverable from git history at `63253d5`.
    apply to RI-owned photographs and never replace owner approval.
  - **Explore Varanasi only:** properly licensed, genuine external photographs of real places,
    with a per-image record (source URL, creator, licence type, attribution requirements, proof of
    licence). RI's own photography first; never unlicensed; never AI-generated or AI-reconstructed
    (including licensed AI stock); ordinary editing only if it does not misrepresent the location;
    never implying the image depicts RI or its events.
  - **Other hotels' photographs:** study for composition, lighting, colour and presentation only.
    Never copy them or imply their facilities belong to RI.
- **Prices:** no accommodation tariffs, room rates, starting prices or discounts. Approved Simply
  Benares and Satvik Bhoj menu prices may appear when sourced from the current approved menus.
- **Room sizes:** not published (owner, 2026-12-03): no owner-confirmed areas exist. The former
  source-derived ranges are `withdrawn` audit records only.
- **Bookings:** enquiries are never presented as confirmed bookings.
- **Restrictions:** the pool and airport transfer restrictions are published as approved.
- **Travel Zone (sister brand):** no numerical claims. Link only its owner-confirmed website
  (`travelZone.website`, https://www.travelzonevaranasi.com/, new tab; owner, 2026-12-04, superseding "never link"), with
  direct phone, WhatsApp and email. Its logo appears in gold only (`BrandIcon` mask `public/marks/travelzone.png`).
- **Ordering:** no ordering system on RI's site. Only external Zomato/Swiggy links for Simply
  Benares, labelled "Hotel Runway Inn" as listed there. No delivery disclaimer, and never advertise
  or imply guaranteed delivery.
- **Loading overlay:** it never blocks interaction, focus or assistive technology once the page is
  usable. Video never blocks usability.
- **Analytics:** GA4 and Clarity stay **disabled** until management approves launch and consent
  controls exist. Enquiry forms, personal information and free-text searches are always masked or
  excluded from recordings and analytics.
- **Accessibility:** WCAG 2.2 AA, with reduced-motion support and hover on mouse/trackpad only.
- **Hindi:** Phase 2 only. Never publish incomplete Hindi content. Once published, Hindi keeps every
  fact from the English.
- **Hosting:** GitHub Pages project sub-path handling is mandatory. Staging stays indexable until
  the production migration, including while content is incomplete; never add `noindex` just to keep
  staging out of search engines.
- **Crawlers:** AI search crawlers are allowed and AI training crawlers are blocked. Never claim
  that `robots.txt` enforces anything.
- **Launch:** an Indian lawyer reviews the legal pages before the public launch.

## 4. Skills (secondary; see `.claude/THIRD_PARTY_SKILLS.md`)

| Need | Skill |
|---|---|
| Overall design and motion feel (primary) | `apple-design` |
| Motion build and review | `animate`, `choreograph`, `animation-performance`, `improve-animations`, `remove-animations`, `/review-animations` |
| Mobile and touch (menu, lightbox, accordion) | `mobile-native`, `gestures` |
| UX and accessibility | `accessibility-audit`, `design-critique`, `interaction-design`, `design-systems`, `ux-writing` |
| User-invoked only | `/oil-ui`, `/pick-ui-library`, `/review-animations` |

- Use RI tokens wherever a skill shows example fonts or colours.
- `ux-writing` never changes Confirmed facts.
- Follow oil-ui's policy note: no update check, no paid image generation, and no `oil-cli` without
  explicit approval.
- Mentions of `animate-expo`, `find-animation-opportunities` or `prototype` refer to skills that
  aren't installed. Ignore them.
- Don't modify skill files. To update them, follow THIRD_PARTY_SKILLS.md and rerun
  `.claude/scripts/apply-skill-overrides.sh`.
