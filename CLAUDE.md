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
- **No React, Base UI, GSAP or additional animation libraries** without a demonstrated need and
  the owner's approval.
- **Validation status** (brief §17):
  - Hindi search: partially tested in Chromium, using Pagefind's `exactDiacritics`. Final Hindi
    search quality stays unverified until Phase 2 testing with real content.
  - Native menu, dialog and dropdown keyboard interactions passed Chromium testing.
  - Outstanding: Safari, Firefox and real screen-reader accessibility testing. Never assume native
    APIs alone meet every interaction requirement.
  - Still to be tested before choosing: the gallery lightbox, PhotoSwipe compared against a custom
    native-dialog lightbox.
- **Production implementation has NOT started.** Only the owner-approved technical proof of concept
  exists, on branch `claude/ri-astro-poc`, with neutral placeholders. Do not add dependencies, build
  real pages or add real content until the owner explicitly says to begin.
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
  When sources disagree, flag the discrepancy rather than choosing.
- **Logo:** the original RI logo, completely unchanged.
- **Type:** Montserrat for Latin script. The Devanagari companion font is TBC.
- **Colour:** only colours sampled from the logo, plus white. Never invent hex values.
- **Imagery:** only genuine, owner-approved RI media from the Google Business Profile.
- **Prices:** no accommodation tariffs, room rates, starting prices or discounts. Approved Simply
  Benares and Satvik Bhoj menu prices may appear when sourced from the current approved menus.
- **Room sizes:** approximate area ranges only. These are source-derived and must be verified
  before the public launch.
- **Bookings:** enquiries are never presented as confirmed bookings.
- **Restrictions:** the pool and airport transfer restrictions are published as approved.
- **Travel Zone:** no numerical claims. Never link its current website. Offer direct phone,
  WhatsApp and email contact only.
- **Ordering:** no ordering system on RI's site. Only external Zomato/Swiggy links for Simply
  Benares (listed there as Hotel Runway Inn). Delivery coverage is limited and never guaranteed.
- **Loading overlay:** it never blocks interaction, focus or assistive technology once the page is
  usable. Video never blocks usability.
- **Analytics:** GA4 and Clarity stay **disabled** until management approves launch and consent
  controls exist. Enquiry forms, personal information and free-text searches are always masked or
  excluded from recordings and analytics.
- **Accessibility:** WCAG 2.2 AA, with reduced-motion support and hover on mouse/trackpad only.
- **Hindi:** Phase 2 only. Never publish incomplete Hindi content. Once published, Hindi keeps every
  fact from the English.
- **Hosting:** GitHub Pages project sub-path handling is mandatory. Staging stays indexable until
  the production migration.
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
