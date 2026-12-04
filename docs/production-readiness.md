# Production-readiness register

What stands between the staging site and an approved production launch.

**Status 2026-12-04, final pass (latest):** `npm run build:production` **passes** (8 pages, 0 blockers). Suites:
unit 37, site 104, prototype 90, QA 164. Lighthouse mobile (local preview, after the phone-sharpness fix that loads
larger hero/cover files on portrait screens): Home 95, Dine 90, Rooms 95, Location 99, Gallery 98, Aqua Lounge 98 performance; 100 accessibility, best practices and SEO; CLS 0. At 360px and 1280px on all 7 pages: no
horizontal overflow, no tap target under 24px, no text under 12px; 40 keyboard stops on Home all show a 3px focus ring.
Live GitHub Pages routing **passed** (see §4). The golden-hour Explore Varanasi photograph is in place (licensed). Still
open: real-device and screen-reader testing, the legal pages after the lawyer's review, the hero's "Pool Lounge" sign
note, and the owner's launch approval.

**Earlier status 2026-12-04 (after the owner's refinement round):** `npm run build:production` **passes** (8 pages,
0 blockers). Suites: unit 36, site 104, prototype 90, QA 164; axe-core 0 violations (7 pages × 2 widths); Lighthouse
mobile (local preview) Home 99 / Dine 94 performance, 100 accessibility, best practices and SEO. Remaining before a
public launch: the owner's real-device testing (Firefox, Safari, iOS, Android, screen readers), the legal pages after
the lawyer's review, a golden-hour Explore Varanasi photograph (optional), and the owner's launch approval. Owner
notes still open: the hero photograph's "Pool Lounge" sign differs from the real "Food Lounge" sign. Older rows below
are kept as the audit trail. Implementation and deployment checklists (domain, DNS, email continuity): `docs/launch-checklist.md`. Updated 2026-12-03, after the
pre-production review. **Evidence** is something that was actually run or inspected. Documentation existing is never
counted as evidence on its own. Testing so far is **Chromium only** unless stated.

**Statuses:**
- **Complete:** built and tested.
- **Verified:** checked against a primary source.
- **Pending owner approval:** needs the owner's decision.
- **Pending external verification:** needs a check outside this cloud session.
- **Pending legal review:** needs the Indian lawyer's review.
- **Blocked:** cannot proceed until another item is done.
- **Not applicable.**

**Blocks launch** means the production build is not published until the item is resolved. The production gate
(`npm run build:production`, `scripts/check-release.mjs`) enforces every item marked *gate*. On a staging build it
currently lists 53 blockers.

## 1. Content and facts

| Item | Status | Evidence | Required action | Responsible | Blocks launch |
|---|---|---|---|---|---|
| Hotel facts (59 Confirmed) | Complete | `check-facts`: 71 facts (59 Confirmed, 1 Verify, 6 TBC, 5 withdrawn); unit test requires every Confirmed value verbatim in the brief | None | — | No |
| Withdrawn content: the Maharaja suite and the room areas | Complete | `tests/site.cjs` and the review grep: no "Maharaja", no area ranges, no "sq ft" in any built page, the search index, `llms.txt` or the structured data | None | — | No |
| Restaurant names | Complete | No "Bhojan" in any built page (site audit). Simply Benares and Satvik Bhoj come from the registry | None | — | No |
| Both menus transcribed exactly | Complete (transcription); **Pending owner approval** (on-screen check) | Simply Benares: 163/163 printed prices match. Satvik Bhoj: 97 items match. Unit tests: each menu keeps its own notes, no price transferred, source spelling kept | Owner (or staff) compares the Dine page with both PDFs page by page, as the handoff checklist asks | Owner | Yes |
| Menu symbols (☆, chef's hat, "BEST SELLER") | Pending owner approval | Shown as printed, with a draft note that the menu does not explain them. Two placements are ambiguous (audit §4 #4) | Confirm the two placements. Optionally give the symbols' meanings | Owner | Yes (the draft note blocks the gate) |
| Draft editorial copy: 12 passages on 7 pages, plus the symbol note under each menu | Pending owner approval | Each is labelled "Draft copy" on staging. The gate refuses any `<Draft>` (list: `grep -rn "<Draft" src/pages src/components`) | Approve or edit each passage | Owner | Yes (gate) |
| Google Business Profile link (hero "View us on Google") | Pending external verification | Static link built and tested (no rating, count, API or paid service; owner revision 2026-12-03). Fact `google.profile` is TBC, so the element shows a placeholder and no link | Open the candidate share link on a phone; confirm it opens the hotel's own profile; send the URL | Owner | Yes (gate) |
| Directions link `maps.app.goo.gl/ChyxZyH474ueMqEE8` | Pending external verification | Fact is *Verify*. It is the first error the production gate reports | Open it on a phone and confirm it lands on the hotel | Owner | Yes (gate) |
| Map embed (Location) | Pending external verification | `location.map` is TBC; the click-to-load map works with a test page (QA) | Supply the "Share → Embed a map" URL | Owner | Yes (gate). Alternatively the owner approves launching without a map |
| Explore Varanasi photograph | Pending owner approval | TBC frame on the homepage. Brief §6: licensed external photographs only, each with a licence record | Supply a licensed photograph with its record, or approve the section without one | Owner | Yes (gate) |
| Optional menu PDF download | Not applicable | Not offered: the Satvik Bhoj PDF carries Simply Benares artwork (audit §5) | None unless the owner wants it | — | No |

## 2. Photography and artwork

| Item | Status | Evidence | Required action | Responsible | Blocks launch |
|---|---|---|---|---|---|
| Originals preserved | Verified | `check-photos`: 94 originals, sha256 unchanged. The package copy in `docs/owner-package/` is byte-identical | None | — | No |
| Approved photographs only | Complete | `getPhoto()` refuses unapproved ids in every stage. No stock or AI imagery | None | — | No |
| Satvik Bhoj banner and poster unchanged | Complete | Poster: 1:1 contained frame, square corners, not in the gallery. Its numbers are never linked or registered (site audit) | None | — | No |
| Watermark crops | Complete | The homepage featured room is cropped so the photograph's corner watermark is removed whole (review fix). Rooms photographs are shown uncropped at 3:2 | None | — | No |
| Hero source resolution | Pending owner approval (optional) | `exterior-01` is 1275 px wide. It is upscaled about 1.5× on 1440 px screens and more on high-density screens (measured). No larger exterior exists in the package | Supply a higher-resolution original of the façade if one exists. Otherwise accept it | Owner | No |
| Hero shows G20 décor | Pending owner approval (optional) | Visible sign and flags (audit §2) | Keep, or supply a newer exterior | Owner | No |
| Videos | Not applicable | Owner: none. The homepage has no video. The placeholder clip exists only on the `/sample/` test fixture | None | — | No |

## 3. Design, accessibility and performance

| Item | Status | Evidence | Required action | Responsible | Blocks launch |
|---|---|---|---|---|---|
| Responsive layout | Complete (Chromium) | No horizontal overflow on any page at 320, 390, 768, 1280, 1440 or 1920 px. Full-page screenshots reviewed | Real-device check | Owner / tester | Yes (part of real-browser testing) |
| Automated accessibility | Complete (Chromium) | axe-core 4.10.2 (WCAG 2.0/2.1/2.2 A/AA and best practice): 0 violations on 10 pages × 2 viewports, with the menu and lightbox open. Lighthouse Accessibility 100 on all 7 pages | None | — | No |
| Keyboard, focus, Escape, focus return | Complete (Chromium) | QA suite (188 checks) covers the menu, accordion, lightbox (Gallery and Rooms) and the menu bar. WCAG 2.4.11 focus is not obscured | None | — | No |
| Text spacing (1.4.12), 200% text zoom (1.4.4), reflow at 320 px (1.4.10), targets ≥ 24 px (2.5.8) | Complete (Chromium) | Scripted checks: no clipped text and no overflow (the 200% overflow on the homepage was fixed), no undersized targets | None | — | No |
| Screen readers (VoiceOver, TalkBack, NVDA) | Pending external verification | Not possible in this cloud session | Test the menu, accordion, lightbox, menu bar and map | Tester | Yes |
| Firefox, Safari/WebKit, real iOS and Android devices | Pending external verification | Not possible here. Every result is Chromium-only | Test on current versions and on the minimum versions in brief §17 | Tester | Yes |
| Performance (lab) | Complete (Chromium) | Lighthouse 12.2.1, local preview. Mobile: Performance 94–100, LCP 1.5–3.1 s (simulated throttling; the gallery varied between runs). Desktop: Performance 100 on all 7 pages. CLS ≤ 0.001 on every page (was 0.37 on Dine/Location before the loader fix). TBT 0 ms | Re-measure on the live host (real network, CDN) | Developer, after deployment | No |
| Colour tokens: 17 provisional (page background, text greys, lines, scrims) | Pending owner approval | The gate refuses them (`colour` rule) | Approve the current values or supply logo-sampled values | Owner | Yes (gate) |

## 4. SEO, crawlers and hosting

| Item | Status | Evidence | Required action | Responsible | Blocks launch |
|---|---|---|---|---|---|
| Titles, descriptions, canonicals, Open Graph | Complete | Unique on every page. Approved share image per page (1200 px, with alt text); `summary_large_image`. Site audit | None | — | No |
| Structured data | Complete | One Hotel block on the homepage: name, URL, logo, phone, email, the confirmed address, both restaurants. No rating, hours or prices | Add the rating only once it is verified | Developer | No |
| Sitemap, `llms.txt` | Complete | Generated from navigation and Confirmed facts. Site audit | None | — | No |
| robots.txt crawler policy | Complete (content); **Pending owner approval** (list) | Allows Googlebot, OAI-SearchBot, ChatGPT-User, Claude-SearchBot and Claude-User. Blocks GPTBot, ClaudeBot, Google-Extended and five further training crawlers. Claims no enforcement | Review the five added crawler names. It only takes effect at a domain root | Owner | No |
| Production domain, DNS, redirects, canonical switch | Pending owner approval | The release audit warns the host is still `omc26.github.io` | Choose the domain and redirect method (brief §16.3) | Owner | Yes |
| Live GitHub Pages routing (404, trailing slashes) | **Passed (staging, 2026-12-04)** | Chromium against https://omc26.github.io/hotelrunwayinn/: the 7 pages answer 200; an unknown path serves the custom 404 (status 404); `/rooms` redirects to `/rooms/`; 100 internal links, none broken | Re-check on the production domain after migration | Developer | No |

## 5. Booking and external links

| Item | Status | Evidence | Required action | Responsible | Blocks launch |
|---|---|---|---|---|---|
| Primary booking: MakeMyTrip and Booking.com | Complete | Same tab, `rel="noopener"`. In Book a Stay, the CTAs and the footer | None | — | No |
| Footer-only platforms (6 booking, 3 comparison) | Complete | Footer only (11 pages × 9 links), new tab, `noopener noreferrer`. Each URL verified 2026-12-02 (Step 4) | Re-check each link shortly before launch; confirm there are no affiliate or partner terms | Owner | Yes (handoff checklist) |
| Zomato, Swiggy, WhatsApp | Complete | Labelled "Hotel Runway Inn". No delivery claims (site audit) | None | — | No |

## 6. Privacy, legal and forms

| Item | Status | Evidence | Required action | Responsible | Blocks launch |
|---|---|---|---|---|---|
| Analytics and session recording (GA4, Clarity) | Complete (disabled) | No analytics script on any page (site audit and release gate). No third-party requests at all (review) | Approve launch, then consent controls before enabling | Management | No (stays off) |
| Tracking inventory for the policies | Verified (staging) | The site sets no cookies and loads no third-party scripts. The map loads Google only after a click; the search index is local | Re-inspect the production build before the policies are finalised | Developer | Yes (feeds the legal pages) |
| Privacy, Cookie and Terms pages | Pending legal review | Shell pages; the gate refuses them | Draft the content and have the Indian lawyer review it | Owner + lawyer | Yes (gate) |
| Aqua Lounge enquiry form (Basin) | Blocked (on hold, owner) | Not built. The page offers direct phone, WhatsApp and email | Owner approval of the Basin plan and form; endpoint; consent wording (B1–B4, `docs/basin-form-setup.md`) | Owner + lawyer | No, unless the owner wants the form at launch |
| Consent controls | Not applicable until analytics or a form exist | Nothing to consent to today | Build with the form or analytics | Developer | No |

## 7. Engineering

| Item | Status | Evidence | Required action | Responsible | Blocks launch |
|---|---|---|---|---|---|
| Test suites | Complete | Unit 35, site 134 (154 in Phase 2), prototype 111 (125), QA 188 (202) | Keep green | Developer | No |
| Production gate | Complete | `build:production` refuses while §1–§6 blockers remain | None | — | No |
| Test harness reliability | Complete | The preview server is now spawned directly, so no orphaned server is left on the test port. That orphan caused the intermittent "preview server did not start" failures | None | — | No |
| Shipped code | Complete | 6.4 KB external JS plus about 8 KB inline; one 44 KB stylesheet; no framework, no hydration; fonts self-hosted with `swap` | None | — | No |
| Hindi (Phase 2) | Not applicable (Phase 1) | Gated off; Phase 2 suites pass | Language decision (handoff §6) | Owner | No |
| Merge to main and deployment | Pending owner approval | Not done (not authorised) | Owner authorises once the items above are resolved | Owner | Yes |
