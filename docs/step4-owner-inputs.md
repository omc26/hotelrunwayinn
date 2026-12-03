# Step 4 audit: what is still needed, and from whom

Audit date: 2026-12-02. Sources: `docs/owner-decision-register.md` §3, `PROJECT_BRIEF.md` §16 and the fact registry
(`src/facts/registry.ts`, every `verify` and `tbc` entry). Nothing already confirmed in the brief or registry is asked
for again.

**How to supply anything below:** send it in the Claude Code conversation for this branch (text, or uploaded files).
Claude enters it in the place named in the "Lands in" column, changes the fact's status, and the matching TBC or
Verify marker disappears. Photographs and PDFs can also be shared as a folder link if they are too large to upload.

## Status after the owner content package (2026-12-03)

The package resolved 1.1 (photographs, all approved), 1.2 (no video: owner), 1.5 (address), 1.6b (directions link,
still *Verify* until opened on a device), 1.7 (not published: owner), 1.8, 1.9 (both menus), 1.11, 1.12, 1.13, 1.14
(areas not published: owner), 1.15, 4.1 (legal name, for the copyright line) and B2/B5 of the Basin form (which
stays on hold). Still open: 1.3 (optional), 1.4, 1.6a (embed URL), 1.10 (optional), 1.16, and the launch-stage items
in §3–4. Current list: `docs/owner-decision-register.md` §3; reconciliation: `docs/owner-package-audit.md`.

## 1. Owner content and assets

| # | Needed | Preferred format | Lands in | Unblocks | Brief |
|---|---|---|---|---|---|
| 1.1 | **Approved media set** from the Google Business Profile: hero (footage and/or exterior photograph), each room category, both restaurants, Aqua Lounge, gallery selection, one photo per menu preview | Original files as downloaded (JPEG/PNG/MP4, largest size available, unedited). For each file: what it shows, and "approved for the website: yes". Say if AI-assisted retouching is allowed for a given photo | `src/assets/photos/originals/` + `manifest.json` (derivatives saved separately) | Every photo slot, the gallery and its lightbox, menu previews, Aqua Lounge transparent header | §16.10 |
| 1.2 | Whether the hero footage is good enough for a cinematic sequence | Yes / no, after seeing it in place | Brief §15 | Hero video | §16.10 |
| 1.3 | **Explore Varanasi photographs** (only if RI's own photos do not cover a place) | Image file + for each: source URL, creator, licence type, attribution wording, proof of licence (receipt or licence page screenshot) | `src/assets/photos/external/` + licence record | Explore Varanasi imagery | §6 |
| 1.4 | ~~Google rating and review count~~ **Superseded (owner, 2026-12-03):** the Google Business Profile URL instead, checked on a phone | The URL that opens the hotel's own profile | `google.profile` | Hero "View us on Google" link | §16.9 |
| 1.5 | **Street address**, checked against the old website and the Google Business Profile (flag if they differ) | One line, exactly as it should appear, plus PIN code | `hotel.streetAddress` | Footer, Location & Contact, structured data | §16.13 |
| 1.6 | **Google Maps links** | (a) the "Share → Embed a map" URL (`https://www.google.com/maps/embed?pb=…`); (b) the "Share → Copy link" directions URL | `location.map`, `location.mapsDirections` | Click-to-load map, "Open in Google Maps" | §16.13 |
| 1.7 | **Airport walking distance and route** | Distance (m or km), walking time, one-sentence route, how it was measured | `location.airportWalkDistance` | Location & Contact | §16.7 |
| 1.8 | **Airport transfer enquiry contact** | Which of the existing numbers/emails, or a new one | `location.airportTransferEnquiry` | Location & Contact | §6 |
| 1.9 | **Menus**: Simply Benares and Satvik Bhoj | The current printed menu (photo or PDF) or a spreadsheet: category → dish name → optional description → price in ₹ → veg marker if used. State that it is the current approved menu | `src/menus/index.ts` (category navigation and prices appear automatically) | Dine menus | §16.12 |
| 1.10 | Optional downloadable **menu PDF** | PDF, under ~2 MB | `dine.menuPdf` | Download link on Dine | §16.12 |
| 1.11 | **Simply Benares hours**: confirm or correct "Breakfast 7–11 AM · Lunch 12–2 PM · Dinner from 6:30 PM · Last order 10 PM" | "Correct" or the corrected text | `dine.simplyBenares.hours` (Verify → Confirmed) | Dine | §16.8 |
| 1.12 | **Satvik Bhoj hours** | Same style as above | `dine.satvikBhoj.hours` | Dine | §16.12 |
| 1.13 | **Room details** for each of the three categories: occupancy (adults/children), bed configuration, amenities and inclusions | A table, one row per category | `rooms.*` | Rooms & Suites | §16.15, §16.16 |
| 1.14 | **Room names and areas**: confirm "Junior Family Suite" and the three area ranges (~150–215, ~210–240, ~144–288 sq ft) | "Correct" or corrections | `room.*.area`, `room.juniorFamilySuite.name` | Rooms & Suites | §16.6 |
| 1.15 | **Check-in and check-out times** | e.g. "Check-in 12:00 PM, check-out 11:00 AM" | `hotel.checkInTime`, `hotel.checkOutTime` | Rooms & Suites, structured data | §16.17 |
| 1.16 | **Approval of drafted copy**: every passage marked "Draft copy" on staging (list: `grep -rn "<Draft" src/pages`) | "Approved", or edits, per page | The page files | Production copy gate | Step 3 |

## 2. Independent features (no owner input needed): status

| Feature | Status | Commit |
|---|---|---|
| Search and AI-crawler readiness: sitemap, robots.txt, llms.txt, canonicals, Open Graph, Hotel JSON-LD from Confirmed facts only | Done | `662e4b8` |
| Click-to-load location map (nothing loads from Google until the visitor asks; TBC until 1.6) | Done | `2e18eff` |
| Menu presentation: category navigation, sections, ₹ prices only inside approved menus (empty until 1.9) | Done | `2e18eff` |
| Gallery lightbox: PhotoSwipe compared, native `<dialog>` adopted (`docs/lightbox-evaluation.md`; empty until 1.1) | Done | `6b73bc2` |

## 3. Features needing information, external services or configuration

### 3.1 Aqua Lounge party enquiry form (Basin): **on hold (owner, 2026-12-02)**

The owner will return to this later. Nothing is purchased or created in Basin without the owner's approval. The full
setup requirements, the owner's Basin steps and the recommended minimal form are recorded in `docs/basin-form-setup.md`.

Confirmed requirements (brief §8, not re-asked): Basin backend; notifies both info@hotelrunwayinn.com and
bookings.runwayinn@gmail.com; states it is an enquiry, not a confirmed reservation; consent checkbox; privacy
disclosure linking to the Privacy Policy; spam protection; accessible inline validation, error and success states;
only the fields the enquiry needs; no response time until approved; values never sent to analytics or recordings.

Until it exists, the page shows the confirmed direct contacts (mobile, WhatsApp, email). Exact blockers:

| Blocker | What is needed | Who |
|---|---|---|
| **B1. Basin form** | Follow `docs/basin-form-setup.md` §2 (plan, form, both notification emails verified within 48 hours, Allowed Domains, spam version, retention). Create the form in the hotel's Basin account. Add both notification emails. Send Claude the form endpoint URL (`https://usebasin.com/f/…`). Say which plan it is on (submission limits). | Owner / hotel |
| **B2. Fields** | Approve or edit the minimal form in `docs/basin-form-setup.md` §3. The list of fields to collect (for example: name, phone, email, date, number of guests, type of occasion, message), with which are required. Only what the enquiry needs. | Owner |
| **B3. Spam protection** | Choose one: Basin's honeypot plus Basin's spam filter (no third party, recommended), or a CAPTCHA service (Cloudflare Turnstile, hCaptcha or reCAPTCHA). A CAPTCHA loads a third party and must then be named in the Privacy and Cookie policies. | Owner |
| **B4. Consent and privacy wording** | Consent checkbox text, and a Privacy Policy that says Basin (operated from Canada, some US sub-processors; `docs/basin-form-setup.md`) processes the enquiry and how long data is kept. Needs the legal entity (4.1) and the lawyer's review (4.2). | Owner + lawyer |
| **B5. Response time** | Either a promise to approve (e.g. "within 24 hours") or confirmation that none is stated. | Owner |
| **B6. Basin technical details** | **Resolved 2026-12-02:** Basin's documentation was read and summarised in `docs/basin-form-setup.md` (exact owner steps in its §2, recommended fields in its §3). Behaviour Basin does not document (JSON responses, Reply-To, honeypot on Free) is checked with test submissions once the endpoint exists. | — |

When B1–B5 are in place, the build is: a native HTML form that posts to Basin without JavaScript (with a thank-you
redirect back to the site) and is enhanced with JavaScript for inline validation and an in-page success state, both
saying "enquiry, not a booking"; excluded from analytics and recordings; covered by the QA suite with a test endpoint.

### 3.2 Other configuration

| Item | What is needed | Who |
|---|---|---|
| **Production domain** and redirect method | The domain name, who manages its DNS, and whether staging should redirect to it | Owner (§16.3) |
| **robots.txt training-crawler list** | Review the blocked list. Brief §9 names GPTBot, ClaudeBot and Google-Extended "and other training crawlers"; Claude added anthropic-ai, CCBot, Applebot-Extended, Bytespider and meta-externalagent. Allowed: Googlebot, OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User. robots.txt is a voluntary signal and only works at a domain root, so it takes effect at the production domain, not under `/hotelrunwayinn/`. | Owner: "approved" or edits |
| **Analytics (GA4, Clarity)** | Stay disabled until management approves launch and a consent banner exists (§11). Then: GA4 measurement ID, Clarity project ID, and the consent wording | Management, later |
| **Hindi (Phase 2)** | Timing, translator and approver; Devanagari font choice after visual testing | Owner (§16.4, §16.19) |

## 4. Legal, financial and launch decisions

| # | Needed | Format | Unblocks |
|---|---|---|---|
| 4.1 | **Registered legal entity** and data fiduciary (DPDP Act) name and address | Exactly as registered | Privacy, Cookie, Terms; copyright line (§16.2) |
| 4.2 | **Legal page content** and the **Indian lawyer's review** | Approved text for Privacy Policy, Cookie Policy, Terms | Legal pages (shells today), launch (§16.14) |
| 4.3 | **Remaining colour decisions**: 17 provisional tokens (background, text greys, lines, scrims) | Approve the current values, or supply logo-sampled values (ideally from a vector logo) | Production colour gate (§16.5) |
| 4.4 | **Which sections get cinematic transitions** | List, after reviewing staging | §16.11 |
| 4.5 | **Launch approval** | Management sign-off once 1–4 are complete and real-browser testing is done | Production build |

No accommodation tariffs, rates or discounts are planned (owner rule), so no pricing decision is pending beyond the
menu prices in 1.9.

## 5. Testing still outstanding (cannot be done in this cloud session)

- Firefox and Safari/WebKit. Every automated result so far is **Chromium only**.
- Real devices: iPhone, Android phone, iPad.
- Real screen readers: VoiceOver (macOS and iOS), TalkBack, NVDA. Covers the menu dialog, accordion, lightbox,
  menu category bar, click-to-load map, and (Phase 2) the language menu.
- Live GitHub Pages checks: custom 404 on the project path, slashless redirects, canonicals once deployed.
