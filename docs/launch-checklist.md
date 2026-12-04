# Launch checklist: implementation, owner decisions and deployment

Prepared 2026-12-03 on `claude/ri-production-build`. It builds on `docs/owner-approval-pack.md` (removed 2026-12-04; in git history at 63253d5) (decisions and
evidence) and `docs/production-readiness.md` (launch register). Nothing here is deployed, merged or changed in DNS.

All results are from Chromium only.

## Verification run for this checklist (2026-12-03, build at `a71082a` plus documentation)

| Check | Result |
|---|---|
| Test suites | Unit 35/35; site audit 134/134 (Phase 2: 154/154); prototype 111/111 (125/125); QA 188/188 (202/202) |
| Responsive | 7 pages × 6 widths (320, 390, 768, 1280, 1440, 1920): no horizontal overflow, console errors or failed requests |
| Accessibility | axe-core 4.10.2: 0 violations on 10 pages × 2 widths, menu and lightbox open |
| Lighthouse 12.2.1, homepage | Mobile: Performance 99, Accessibility 100, Best Practices 100, SEO 100, LCP 2.0 s, CLS 0. Desktop: 100/100/100/100 |
| Booking links | Primary: MakeMyTrip and Booking.com in Book a Stay, the page buttons and the footer, same tab. Footer-only: Agoda, Goibibo, Trip.com, Hotels.com, ixigo, Bag2Bag, Trivago, Skyscanner, Google Hotels, footer only, new tab, `noopener noreferrer`. None appears anywhere else |
| Internal links and assets | Site audit: every internal link and asset resolves under `/hotelrunwayinn/` |
| Facts | 59 Confirmed. Every non-TBC fact matches the brief verbatim (unit test). No withdrawn content (Maharaja, room areas, ratings) in any page, the search index or the structured data |
| Production gate | Refuses, as it should. First stop: the unverified directions link |

---

## B. Implementation-ready website checklist

### B1. Approved and complete (no further work)

- [x] Seven pages built from the fact registry; legal pages exist as shells.
- [x] Three room categories, with photographs and lightbox; no areas, rates or withdrawn suite.
- [x] Both menus transcribed exactly, with category navigation; each outlet keeps its own notes; disclaimer and
      ratings qualifier.
- [x] Satvik Bhoj banner and poster as supplied; the poster is uncropped and not in the Gallery.
- [x] 94 owner-approved photographs; originals checksum-locked; no stock or AI imagery; no video.
- [x] Decision 8: a static "View us on Google" element; no rating, review count or live integration.
- [x] Booking link placement (re-audited above).
- [x] Accessibility, performance and SEO baseline (results above).
- [x] Search (Pagefind, local), sitemap, robots.txt (AI search allowed, training crawlers blocked), `llms.txt`,
      canonicals, Open Graph images, Hotel structured data (Confirmed values only).
- [x] No analytics, cookies or third-party scripts; the map loads Google only after a click.
- [x] The production gate blocks every remaining TBC, *Verify*, draft, shell page and provisional colour.

### B2. Owner-dependent (each needs one input; Claude implements within the same session)

| # | Item | Owner input | Then Claude does | Pack section |
|---|---|---|---|---|
| 1 | Draft copy (12 passages and the menu note) | Approve, edit or delete each | Remove the `<Draft>` wrappers or apply your wording | §1 |
| 2 | Menu symbols | Star placement; "BEST SELLER" placement; note option a/b/c | Update `src/menus/index.ts` and the note | §2 |
| 3 | Explore Varanasi | Option A (no photo) or B (licensed photo and record) | A: remove the frame. B: add the photo, licence record and credit | §3 |
| 4 | Colour system | "Implement Proposal 1" (or 2) | Replace the 17 provisional tokens; re-run the contrast tests | §4 |
| 5 | Hero | Keep exterior-01, or name an alternative | Nothing (keep) or a one-line change | §5 |
| 6 | Google Business Profile URL | Phone-verify the share link | Set `google.profile` to Confirmed; the element becomes a link | §6 |
| 7 | Directions link | Phone-verify | Set `location.mapsDirections` to Confirmed | §7 |
| 8 | Map embed | Send the embed `src`, or approve "no map" | Set `location.map`, or remove the frame | §7 |
| 9 | Legal pages | Lawyer-reviewed text | Publish the three pages (no longer shells) | §8 |
| 10 | Menu proof-read | Someone compares the Dine page with both PDFs | Correct any transcription error found | §2 |
| 11 | Booking links | Re-open all 11 shortly before launch; confirm there are no affiliate terms | Replace any URL that changed | §9 |

---

## C. Decisions still required from the owner (exact list)

1. **Draft copy:** approve, edit or delete the 12 passages and the menu-symbol note. Also confirm four statements:
   - "at the edge of Varanasi"
   - "under one roof", for the restaurants and Aqua Lounge
   - Satvik Bhoj being in the hotel building
   - the pool being on the rooftop
2. **Star (Satvik Bhoj, Appetizer):** Paneer Tikka, Hara Bhara Kebab, or neither.
3. **"BEST SELLER" (Satvik Bhoj, Sizzler):** Veg Chinese Sizzler, the Sizzler section, or not shown.
4. **Symbol note:** a) keep, b) remove, or c) give the meanings.
5. **Explore Varanasi:** A (no photograph) or B (licensed photograph).
6. **Colours:** confirm "implement Proposal 1" (you referred to it as approved), or choose Proposal 2.
7. **Hero:** keep exterior-01 (recommended) or choose an alternative.
8. **Verify on a phone:** the Google Business Profile share link and the directions link.
9. **Map:** send the embed URL, or approve launch without a map.
10. **Legal:** instruct the lawyer (Privacy, Cookie, Terms), using the data inventory in part E.
11. **Domain and hosting:** see E2. Domain, DNS manager, hosting plan, old-site redirects, deploy trigger.
12. **Launch approval:** authorise the merge to `main` and the deployment once 1–11 are done.

---

## D. What can be completed without waiting for the owner

**Done in this session** (verification only, no site change needed): the re-run audits in the table at the top.

**Ready to run the moment an input arrives** (each is under an hour of work, then the full test run):
- Every B2 item.

**Can proceed in parallel, needing no owner decision:**
1. **Real-browser and device testing:** Firefox, Safari/WebKit, iPhone, Android and screen readers (VoiceOver,
   TalkBack, NVDA).
   - Not possible in this cloud session, which has Chromium only (installing other browsers is not permitted here).
   - Needs a tester with devices, or a session on a machine that has them. Claude fixes anything found.
2. **Data inventory for the lawyer:** written below, in part E3.
3. **Domain migration code change** (`site` and `base`): ready but **not made** until the domain is chosen, because
   it changes every URL.

**Nothing else remains that does not depend on the owner.** Every other open item in the launch register needs an
input listed in part C.

---

## E. Deployment readiness report

### E1. Current state

| Area | State | Evidence |
|---|---|---|
| Code | Production candidate on `claude/ri-production-build` | Suites green; gate refuses only on owner-dependent items |
| Hosting | GitHub Pages **not enabled**; repository `omc26/hotelrunwayinn` is **private** (Pages needs a public repository on GitHub Free). Routes and owner clicks: `docs/github-pages-deployment.md` | GitHub API: `has_pages: false`, `visibility: private` |
| Workflow | `.github/workflows/deploy-pages.yml`: manual trigger only; never run | File |
| Site URL in build | `https://omc26.github.io/hotelrunwayinn/` (`astro.config.mjs` `site` and `base`) | File |
| Domain | Undecided. The hotel already uses `hotelrunwayinn.com`: old website, the poster's www address, email info@hotelrunwayinn.com | Owner package |
| Email | info@hotelrunwayinn.com is on that domain. bookings.runwayinn@gmail.com is on Gmail and unaffected by any DNS change | Facts |
| Gate | `npm run build:production` refuses | Verified 2026-12-03 |

**Verdict: not ready to deploy.** The code is ready. Owner decisions C1–C12 and real-device testing remain.

### E2. Deployment checklist (in order; every step needs your authorisation; nothing is done yet)

**Before any DNS change**
1. Decide the domain. Recommended: `hotelrunwayinn.com` with `www.hotelrunwayinn.com` redirecting to it, or the
   reverse; choose one.
2. Identify who manages the domain's DNS: registrar and login holder.
3. **Export the full current DNS zone** and keep a copy. Every record that is not part of the website move must be
   recreated unchanged. That includes:
   - **MX** (email delivery for info@hotelrunwayinn.com)
   - **SPF/DKIM/DMARC** TXT records
   - any verification TXT records (Google, Microsoft and others)
   - any other subdomains
4. Lower the TTL of the A/CNAME records that will change (e.g. to 300 s) at least a day ahead.
5. List the old website's URLs and decide their redirects to the new pages. GitHub Pages has no server redirects,
   so Claude adds static redirect pages if needed.
6. Hosting plan:
   - GitHub Pages on a **private** repository needs a paid GitHub plan. Check the account.
   - Or make the repository public.
   - Or choose other static hosting. The site is plain static files; nothing requires a server.

**Code change for the domain** (Claude, after step 1; tested before deployment)
7. Set `site` to the chosen domain and `base` to `/`. Every canonical, sitemap, Open Graph and structured-data URL
   then follows, and robots.txt takes effect at the domain root.
8. Add the `CNAME` file if GitHub Pages is used.
9. Run the full suites and `npm run build:production`; it must pass with every owner item resolved.

**Deployment** (owner authorises; Claude runs)
10. Merge to `main`, after your approval.
11. Enable Pages (Settings → Pages → Source: GitHub Actions), set the custom domain, and keep "Enforce HTTPS" on once
    the certificate is issued.
12. Run the workflow.
13. DNS, website records only:
    - Apex: the GitHub Pages A/AAAA records from GitHub's current documentation.
    - `www`: a CNAME to `omc26.github.io`.
    - **Do not touch MX or TXT email records.**
14. Post-deploy checks (Claude):
    - HTTPS
    - every page and the custom 404
    - trailing-slash redirects
    - canonicals on the new domain
    - sitemap and robots.txt at the root
    - booking and Maps links
    - Lighthouse on the live host
15. **Email continuity test:** send to and from info@hotelrunwayinn.com right after the DNS change and again 24 hours
    later.
16. Submit the sitemap in Google Search Console (owner's Google account).
17. Keep the old host available until DNS has fully propagated and the redirects are confirmed.

**Rollback:** restore the exported DNS zone records for the website (A/CNAME). Email records were never changed.

### E3. Data inventory for the lawyer (current build; re-inspect before launch)

| Data flow | Present? | Detail |
|---|---|---|
| Cookies | None set by the site | The site sets no cookies itself. Google may set cookies through the map embed on Location & Contact |
| Local/session storage | Yes, functional only | `sessionStorage` remembers that the opening animation was seen, and a short-lived logo-replay flag. No personal data |
| Analytics or session recording | None | GA4 and Clarity disabled; the release gate refuses them |
| Third-party scripts | None | Fonts are self-hosted; site search was removed (owner, 2026-12-03) |
| Forms and personal data | None | Aqua Lounge form on hold (Basin; see `docs/basin-form-setup.md` if approved later) |
| Embedded map | Yes, on Location & Contact only (owner, 2026-12-03: shown automatically) | A Google Maps embed loads, lazily, when the visitor scrolls near it on Location & Contact. Google receives the visit and may set its own cookies under its own terms. The Privacy and Cookie policies must say so |
| External links | Yes | Booking platforms, Zomato, Swiggy, WhatsApp, Google Maps, Google Business Profile: the visitor leaves the site |
| Hosting logs | Host-dependent | GitHub Pages (or the chosen host) may log IP addresses; the lawyer should note the host |
| Data controller | Hotel Runway Inn | Legal name Confirmed; privacy contact info@hotelrunwayinn.com |

### E4. Launch blockers (summary)

These are the items in part C plus real-device testing. Each is detailed in `docs/production-readiness.md` and the
approval pack §11.
