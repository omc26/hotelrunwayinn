# Getting the site online on GitHub Pages

## Current route (owner, 2026-12-03): Route 2, GitHub Pro, private repository, default github.io URL

- Workflow `.github/workflows/deploy-pages.yml` runs on every push to `claude/ri-production-build` (or manually):
  unit tests, then the staging build, then output safety checks, then the Pages deployment.
- Preview URL: `https://omc26.github.io/hotelrunwayinn/`.
- **Owner, one time:**
  1. Settings → Pages → Build and deployment → Source: **GitHub Actions**.
  2. Settings → Environments → `github-pages` → Deployment branches and tags: add **`claude/ri-production-build`**.
     The environment appears after step 1.
  3. Then Claude re-runs the workflow.
- This session cannot change those settings (GitHub proxy: HTTP 403 on the Pages and environment endpoints).
- **Safeguards:**
  - The preview is the staging build. `npm run build:production` (the launch gate) is never used here and still
    refuses.
  - An unverified link (*Verify*) is never clickable on any build, so the unchecked directions URL is not published;
    the workflow fails if it appears in the output.
  - No analytics; no secrets.

The original assessment follows.

Status 2026-12-03: **not deployed.** Each limitation below was confirmed in this session. Nothing was made public,
merged or paid for.

## Why it could not be deployed from this session

| Limitation | Evidence |
|---|---|
| The repository `omc26/hotelrunwayinn` is **private**, on a personal (User) account | GitHub API: `private: true`, `owner.type: User` |
| GitHub Pages for a private repository needs a **paid plan** (GitHub Pro for personal accounts). GitHub Free serves Pages only from **public** repositories | GitHub's plan rules. This session cannot see the account plan (`plan: null` from the API) |
| Pages is **not enabled**, and this session cannot enable it | `has_pages: false`. The Pages API is refused by this session's GitHub proxy (HTTP 403) |
| The deploy workflow is not registered | `main` has no `.github/workflows/` (0 workflows). A manually triggered workflow must exist on the default branch before it can run, and merging to `main` is not authorised |

## What is ready

- **Build command for Pages:** `npm run build`.
  - It produces the staging site: draft and TBC markers stay visible by design.
  - `npm run build:production` is the launch gate. It deliberately refuses while owner items are open, so it is not
    the command for a review deployment.
- **Output:** `dist/`.
  - `index.html` and the custom `404.html` at the root.
  - All CSS, JS, images and fonts in `_astro/`; brand files in `brand/`.
  - `.nojekyll`, so Pages never hides `_astro/`.
- **Workflow:** `.github/workflows/deploy-pages.yml`. It runs `npm ci`, then `npm run build`, then uploads `dist/`
  and deploys it through GitHub Actions.
- **Base path:** set in `astro.config.mjs` (`/hotelrunwayinn`). It can be overridden for another repository name
  with `SITE_BASE` (and `SITE_URL`). Nothing else in the code contains the path.
- **Tested under the project path** (Chromium):
  - Test suites:
    - site audit 134/134 (internal links and assets resolve under the base)
    - prototype 111/111
    - QA 188/188 (navigation, menu, lightbox, refresh, 404)
  - The same build under `/hotelrunwayinn-site/` on a plain GitHub-Pages-like file server:
    - 102 URLs and 211 assets crawled with no 404s, failed requests, console errors or broken images
    - Montserrat loads; no mobile overflow
    - refresh on deep pages works; `/rooms` redirects to `/rooms/`; search works

## Quickest safe routes (choose one; each needs one or two clicks from the owner)

### Route 1: a separate public repository holding only the built website (free; source stays private), recommended

Only the finished HTML, CSS, JS, images and fonts are published, which are public on the website anyway. The
source, owner documents, menus' PDFs and project notes stay private.

1. **Owner:** create an empty **public** repository, e.g. `omc26/hotelrunwayinn-site`.
   - This session may only create private repositories, so the owner does this step.
   - Tell Claude its name.
2. **Claude:**
   - Build with `SITE_BASE=/hotelrunwayinn-site npm run build`.
   - Push `dist/` to that repository's `gh-pages` branch.
   - Re-run the crawl above against the build.
3. **Owner:** in that repository, Settings → Pages → Source: "Deploy from a branch" → `gh-pages` / root → Save.
4. **Result:** `https://omc26.github.io/hotelrunwayinn-site/`. Claude then verifies the live site:
   - homepage, navigation, mobile layout
   - images, fonts, icons
   - booking links, 404

Trade-offs:
- The URL contains `-site`.
- Updating the site means Claude pushes a new build; no automation is needed.
- Staging remains indexable by search engines, as the brief requires.

### Route 2: keep this repository, if the account already has GitHub Pro (no new cost)

1. **Owner:** confirm the plan (github.com → Settings → Billing and plans).
2. **Owner:** in this repository, Settings → Pages → Source: "GitHub Actions".
3. **Owner:** Settings → Environments → `github-pages` → Deployment branches: add `claude/ri-production-build`.
   Pages normally allows only the default branch.
4. **Owner:** authorise one of the following:
   - (a) Claude adds a `push` trigger for `claude/ri-production-build` to the workflow, so every push to the branch
     deploys; or
   - (b) merging the workflow file to `main`, so the manual "Run workflow" button appears.
5. **Result:** `https://omc26.github.io/hotelrunwayinn/`.
   - The site's own pages are public; the source stays private.

If the account is on GitHub Free, this route needs an upgrade (a paid service): not recommended under the current
instruction.

### Route 3: make this repository public (not recommended)

The quickest technically, but it exposes all source, the owner content package (contact details, menu PDFs, poster
numbers), internal decision notes and design-skill files. It needs your explicit permission, and Claude will not do
it.

## After deployment (any route)

Claude verifies on the live URL:
- HTTPS
- every page
- refresh on deep pages
- the 404 page
- desktop and mobile layout
- images, fonts and icons
- booking and Maps links
- no failed requests

Known content state on the deployed site, all by design:
- visible "Draft copy" and TBC markers
- the placeholder "View us on Google" element
- no map yet
