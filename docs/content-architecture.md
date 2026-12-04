# Content architecture: facts, photographs and the release gate

How the site keeps hotel facts and imagery truthful (CLAUDE.md §3: never invent or infer facts).

## Release stages

| | Staging (default) | Production |
|---|---|---|
| Build | `npm run build` | `npm run build:production` (`PUBLIC_SITE_STAGE=production`) |
| Confirmed facts | Shown | Shown |
| *Verify* facts | Shown, with a visible **Verify** flag | **Build fails** |
| TBC facts | Visible `[TBC: …]` placeholder, excluded from search | **Build fails** |
| Shell pages (real URL, content TBC) | Built, **indexable**, visible `[TBC: Page content]` | **Build and release gate fail** |
| Test fixture pages (`/sample/`) | Built, `noindex` | **Release gate fails** |
| Provisional (unapproved) colours | Used | **Release gate fails** |
| Search-engine indexing | **Indexable** (brief §9) | Indexable |
| Photographs | Owner-approved only | Owner-approved only |

Staging stays indexable, including while content is incomplete. **Content status and indexing are separate
decisions** (owner, Step 2): an unfinished page blocks a production build, but it never becomes `noindex`
on staging. The only `noindex` pages are the 404 page and the temporary test fixture `/sample/`, which
holds no RI content.

## Page kinds

`BaseLayout` takes `kind`, which `scripts/check-release.mjs` and `tests/site.cjs` read from a
`<meta name="ri-content">` tag:

| `kind` | Meaning | Staging | Production |
|---|---|---|---|
| `page` (default) | A finished site page | Indexable | Allowed |
| `shell` | A real, permanent URL whose content is TBC (`src/layouts/ShellPage.astro`): the page name as its heading plus a visible `[TBC: Page content]`, and nothing invented | Indexable | Refused |
| `fixture` | A temporary test page with no RI content | `noindex` | Refused |

The permanent URLs (owner decision, Step 2) are listed in `src/site/navigation.ts`: `/`, `/rooms/`, `/dine/`,
`/aqua-lounge/`, `/gallery/`, `/about/`, `/location/`, `/privacy/`, `/cookies/` and `/terms/`. Never rename one
casually: each is a public, indexed URL.

Unresolved content that is not a single registry fact (such as a shell page's body) uses `<Tbc label="…" />`.
It has the same contract as a TBC `<Fact>`: visible, excluded from site search, and a build error in production.

## Facts

**Registry:** `src/facts/registry.ts`. Every fact the site may display has an id, a status, a plain-language
label and a source:

```ts
'room.businessClass.area': { status: 'verify', label: 'Business Class approximate area',
  value: '~210–240 sq ft', source: 'PROJECT_BRIEF.md §6 Rooms & Suites' },
'hotel.streetAddress': { status: 'tbc', label: 'Street address', source: 'PROJECT_BRIEF.md §7, §16.13' },
```

- **Confirmed:** owner-approved; publish as written.
- **Verify:** from a source; may be shown on staging, and must be checked before launch.
- **TBC:** unresolved. **It has no value field at all**, so a guess cannot be stored.
- **Withdrawn:** removed from the website by an owner decision; the old value stays as an audit record with the
  decision and date (`withdrawn` field). `present()` throws in every stage and `confirmedFact()` returns nothing, so it
  can never reach a page, metadata, structured data or the search index. Current example: the Maharaja Luxury Family
  Suite (owner, 2026-12-02: RI has three room categories). `tests/site.cjs` checks that no built text file mentions it.

The registry currently holds the facts recorded in `PROJECT_BRIEF.md`, with the brief's statuses. Run
`npm run check:facts -- --list` for the current Verify and TBC lists.

**Rendering:** `<Fact id="contact.mobile" />`. Links become `<a>` (phone numbers as E.164 `tel:` links) and
lists become `<ul>`. The component applies the gate (`present()` in `src/facts/types.ts`):

- On staging it adds a visible flag (Verify) or a placeholder (TBC).
- In production it throws `FactGateError` for anything that is not Confirmed, which stops the build and
  names the fact and its source.

**Machine-readable output** (JSON-LD structured data, meta tags): use `confirmedFact(id)`. It returns
Confirmed values only, in every stage (brief §9: structured data only from verified facts).

**Changing a fact's status:** Verify → Confirmed once checked against current official information;
TBC → Verify or Confirmed when the owner supplies or approves the value. Record it in the brief's decision
log (§15) and unresolved list (§16) in the same change. If sources disagree, keep the fact TBC and note
the discrepancy: never choose between them.

**Safeguards:**

1. `scripts/check-facts.mjs` (every build) rejects a malformed registry: a TBC with a value, a non-E.164
   `tel:` link, a non-https link, a missing source or label.
2. `tests/unit/facts.test.mjs` checks that every Confirmed or Verify value appears verbatim in
   `PROJECT_BRIEF.md`, so an invented or mistyped fact fails the tests. When the owner approves a fact
   from another source, record it in the brief first.
3. `scripts/check-release.mjs` (production) scans the built HTML for any Verify or TBC marker or `[TBC`
   text, including text typed outside `<Fact>`.
4. `tests/site.cjs` checks on every build that each Verify fact shows its flag and each TBC fact shows its
   placeholder.

## Photographs

Library: `src/assets/photos/` (folders, record schemas and workflow in its `README.md`).

- **Originals** are stored exactly as received and checksummed: the build fails if one is modified or
  deleted.
- **Derivatives** (AI-assisted or manual edits) are separate files named `<original id>--<edit tag>`,
  traceable to their original, with the edits listed from the permitted vocabulary.
- **External** photographs are Explore Varanasi only, with the full licence record and `aiGenerated: false`.
- Pages call `getPhoto(id, section)` (`src/photos/index.ts`). It refuses any photo that is not
  owner-approved, in every stage, and any external photo outside Explore Varanasi.

## Draft copy

Editorial copy that Claude writes from confirmed facts is wrapped in `<Draft>` (`src/components/Draft.astro`).
It is labelled "Draft copy" on staging and fails a production build, until the owner approves the wording and
the wrapper is removed. Facts inside a draft still come from `<Fact>`, never retyped.

## Release gate

`npm run build:production` runs, in order: logo-master checksum, fact registry check, photo policy check,
`astro build` with the production fact gate, then `scripts/check-release.mjs` over `dist/`, which fails on:

1. pages not built in production mode,
2. unresolved facts (Verify flags, TBC placeholders, `[TBC` text) and unapproved draft copy,
3. shell pages (content TBC) and test fixtures,
4. GA4 or Clarity scripts (disabled until management approval and consent controls; brief §11),
5. provisional (unapproved) colour tokens in the CSS.

It also warns while `site` is still the staging host: the production domain is TBC (§16.3).

As of Step 1, a production build is expected to fail on items 3 and 5. That is the gate working: the real
pages and the colour decisions do not exist yet.

## Menus (Step 4)

Menus live in `src/menus/index.ts` as typed data (`src/menus/rules.ts`: restaurant → categories → items, prices
in rupees). `publishable()` accepts a menu only when it is marked approved (with who approved it and the date) and
passes `validateMenu()`: a recorded source, no empty categories, unique category ids, named items, positive prices
with at most two decimals. Prices are the one price exception the brief allows (§3 Prices:
approved Simply Benares and Satvik Bhoj menu prices). They render only inside `.menu-price` within an approved menu;
`tests/site.cjs` fails on any other `₹`. Until a menu is supplied, Dine shows its TBC.

Owner inputs still needed for every TBC and Verify fact, with formats: `docs/step4-owner-inputs.md` (removed 2026-12-04; in git history at 63253d5).
