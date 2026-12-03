// Proof-of-concept checks, run against the production build served under /hotelrunwayinn/.
// Uses the pre-installed Playwright (no project dependency). Run: npm run build && npm run test:poc
const { chromium, devices } = require('playwright');
const { spawn } = require('node:child_process');
const FX = require('./fixtures.cjs'); // page-specific routes and search terms

// POC_HINDI=true tests a build made with PUBLIC_ENABLE_HINDI=true (Phase 2); otherwise Phase 1 (English only).
const HINDI = process.env.POC_HINDI === 'true';
const PORT = 4329;
const ORIGIN = `http://localhost:${PORT}`;
const BASE = `${ORIGIN}/hotelrunwayinn/`;
const HERO = BASE + FX.routes.hero; // page with the hero image (loader readiness is measured there)
const VIDEO = BASE + FX.routes.heroVideo; // test fixture whose hero keeps the placeholder clip (no real page has video)
const results = [];
const check = (area, name, ok, detail = '') => results.push({ area, name, ok: !!ok, detail });

async function waitForServer(url, ms = 20000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    try { if ((await fetch(url)).ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error('preview server did not start');
}

// Visible copies of the logo image on screen (opacity/visibility/size/viewport aware). The footer logo below
// the fold does not count; it is also hidden while the loader runs.
const visibleLogos = () => [...document.querySelectorAll('img[src*="/brand/"]')].filter((el) => {
  const r = el.getBoundingClientRect();
  let n = el, op = 1;
  while (n && n.nodeType === 1) { const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || cs.display === 'none') return false; op *= +cs.opacity; n = n.parentElement; }
  // On screen only: "never two visible logos at the same time" (brief §5) is about what the visitor sees.
  return r.width > 0 && r.height > 0 && op > 0.01 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
}).length;
const logoBox = () => { const r = document.querySelector('.site-logo').getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, h: r.height, top: r.top, left: r.left }; };

(async () => {
  // The Astro CLI runs directly under Node (not through npx), so server.kill() stops the server itself. Through npx
  // only the wrapper died and the preview server was orphaned on PORT, which made the next run time out.
  const server = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', 'preview', '--port', String(PORT)], { stdio: 'ignore' });
  server.on('exit', (code) => { if (code) console.error(`preview server exited early (code ${code}): is port ${PORT} already in use?`); });
  try {
    await waitForServer(BASE);
    const browser = await chromium.launch();

    // ---------- 1. Base path, routing, SEO tags ----------
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      const bad = [];
      page.on('response', (r) => { const u = new URL(r.url()); if (u.origin === ORIGIN && (!u.pathname.startsWith('/hotelrunwayinn/') || r.status() >= 400)) bad.push(`${r.status()} ${u.pathname}`); });
      const expect = FX.expectedPages;
      for (const [p, lang] of Object.entries(expect)) {
        const res = await page.goto(BASE + p, { waitUntil: 'load' });
        const info = await page.evaluate(() => ({
          lang: document.documentElement.lang,
          canonical: document.querySelector('link[rel=canonical]')?.href,
          alt: Object.fromEntries([...document.querySelectorAll('link[rel=alternate]')].map((l) => [l.hreflang, l.href])),
        }));
        const enPath = p.replace(/^hi\//, '');
        check('1 Base path & routing', `/hotelrunwayinn/${p} → 200, lang=${lang}`, res.status() === 200 && info.lang === lang, `status ${res.status()}, lang ${info.lang}`);
        if (!HINDI || !FX.hindiRoutes.includes(enPath)) {
          check('1 Base path & routing', `/hotelrunwayinn/${p} canonical, no hreflang (${HINDI ? 'no Hindi version yet' : 'English only'})`,
            info.canonical === `https://omc26.github.io/hotelrunwayinn/${p}` && Object.keys(info.alt).length === 0, JSON.stringify(info));
          continue;
        }
        check('1 Base path & routing', `/hotelrunwayinn/${p} canonical + hreflang`,
          info.canonical === `https://omc26.github.io/hotelrunwayinn/${p}` &&
          info.alt.en === `https://omc26.github.io/hotelrunwayinn/${enPath}` &&
          info.alt.hi === `https://omc26.github.io/hotelrunwayinn/hi/${enPath}` &&
          info.alt['x-default'] === info.alt.en, JSON.stringify(info));
      }
      const en404 = await page.goto(BASE + 'en/');
      check('1 Base path & routing', 'no /en/ prefix (prefixDefaultLocale: false)', en404.status() === 404, `status ${en404.status()}`);
      if (!HINDI) {
        const statuses = [];
        for (const h of FX.hindiPages) statuses.push((await page.goto(BASE + h)).status());
        check('1 Base path & routing', `[Phase 1] no Hindi pages published (${FX.hindiPages.map((h) => '/' + h).join(', ')} → 404)`, statuses.every((x) => x === 404), statuses.join(', '));
      }
      check('1 Base path & routing', 'every same-origin request stays under /hotelrunwayinn/ and succeeds', bad.filter((b) => !/\/(en|hi)\//.test(b)).length === 0, bad.join(', ') || 'none outside base');

      // Language switch keeps the same page.
      if (HINDI) {
      const sec = FX.routes.secondary;
      await page.goto(BASE + sec, { waitUntil: 'load' });
      await page.evaluate(() => sessionStorage.setItem('poc-loader-seen', '1'));
      await page.click('.lang-button');
      await page.click('#lang-menu a[hreflang="hi"]');
      await page.waitForURL(BASE + 'hi/' + sec);
      check('1 Base path & routing', `language popover switches /${sec} → /hi/${sec}`, page.url() === BASE + 'hi/' + sec, page.url());
      const labels = { hi: (await page.textContent('.lang-button')).trim() };
      await page.goto(BASE + sec, { waitUntil: 'load' });
      labels.en = (await page.textContent('.lang-button')).trim();
      check('1 Base path & routing', '[Phase 2] dropdown button shows the current language (ENG / हिन्दी)', labels.en === 'ENG' && labels.hi === 'हिन्दी', JSON.stringify(labels));
      } else {
        await page.goto(HERO, { waitUntil: 'load' });
        const lang = await page.evaluate(() => ({
          visible: document.querySelector('.lang-indicator [aria-hidden="true"]')?.innerText.trim(),
          hiddenLabel: getComputedStyle(document.querySelector('.lang-indicator .visually-hidden')).clipPath,
          isControl: !!document.querySelector('.header-actions .lang-button, #lang-menu, [popovertarget="lang-menu"]'),
          hindiLinks: document.querySelectorAll('a[hreflang="hi"], a[href*="/hi/"]').length,
          style: (() => { const cs = getComputedStyle(document.querySelector('.lang-indicator')); return { bg: cs.backgroundColor, border: cs.borderStyle, radius: cs.borderRadius, size: cs.fontSize, transform: cs.textTransform, pointer: cs.cursor }; })(),
        }));
        const snap = await page.locator('.lang-indicator').ariaSnapshot();
        check('1 Base path & routing', '[Phase 1] header shows "ENG" only, as a plain indicator', lang.visible === 'ENG' && !lang.isControl, JSON.stringify(lang));
        check('1 Base path & routing', '[Phase 1] ENG is small uppercase text: no pill, background or border', lang.style.bg === 'rgba(0, 0, 0, 0)' && lang.style.border === 'none' && parseFloat(lang.style.size) <= 13 && lang.style.transform === 'uppercase', JSON.stringify(lang.style));
        check('1 Base path & routing', '[Phase 1] no Hindi selector or Hindi links exposed', lang.hindiLinks === 0, `Hindi links: ${lang.hindiLinks}`);
        check('1 Base path & routing', '[Phase 1] indicator has an accessible name', /Language: English/.test(snap), snap.replace(/\n/g, ' ⏎ '));
      }
      await ctx.close();
    }

    // ---------- 2. Pagefind multilingual search ----------
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      const search = async (q) => {
        await page.fill('#nav-search-input', '');
        await page.fill('#nav-search-input', q);
        await page.waitForFunction(() => { const s = document.querySelector('#nav-search-status').textContent; return s && !s.includes('…'); }, null, { timeout: 8000 });
        await page.waitForTimeout(150);
        return page.$$eval('.nav-search-results a', (as) => as.map((a) => new URL(a.href).pathname));
      };
      const allCases = FX.search.cases;
      const cases = HINDI ? allCases : allCases.filter(([l]) => l === 'en');
      const entry = await (await fetch(BASE + 'pagefind/pagefind-entry.json')).json();
      const langs = Object.keys(entry.languages).sort();
      check('2 Search', `index languages = ${HINDI ? 'en, hi' : 'en only'}`, JSON.stringify(langs) === JSON.stringify(HINDI ? ['en', 'hi'] : ['en']), langs.join(', '));
      let current = null;
      for (const [lang, q, want] of cases) {
        if (current !== lang) {
          await page.goto(BASE + (lang === 'hi' ? 'hi/' : ''), { waitUntil: 'load' });
          await page.evaluate(() => sessionStorage.setItem('poc-loader-seen', '1'));
          await page.reload({ waitUntil: 'load' });
          await page.click('.menu-button');
          current = lang;
        }
        const got = await search(q);
        if (want === null) check('2 Search', `[${lang}] "${q}" (stemming probe)`, true, `results: ${JSON.stringify(got)}`);
        else if (want.noText) {
          // The text itself must not be in the index (no excerpt contains it); Pagefind may still return loose matches.
          const excerpts = await page.$$eval('.nav-search-results li', (li) => li.map((x) => x.textContent));
          check('2 Search', `[${lang}] "${q}": never in the search index`, excerpts.every((t) => !t.includes(want.noText)), `results: ${JSON.stringify(got)}`);
        }
        else if (want.first) check('2 Search', `[${lang}] "${q}" → ${want.first} ranked first`, got[0] === want.first, `got ${JSON.stringify(got)}`);
        else check('2 Search', `[${lang}] "${q}" → ${JSON.stringify(want)}`, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}`);
      }
      const status = await page.textContent('#nav-search-status');
      check('2 Search', `live status region announces results (${HINDI ? 'hi' : 'en'})`, HINDI ? /परिणाम/.test(status || '') : /result|No results/.test(status || ''), status);
      // Clicking a result stays inside the base path.
      const [clickQuery, clickRoute] = FX.search.clickThrough[HINDI ? 'hi' : 'en'];
      await search(clickQuery);
      await page.click('.nav-search-results a');
      await page.waitForLoadState('load');
      const target = BASE + clickRoute;
      check('2 Search', 'result link navigates inside /hotelrunwayinn/', page.url() === target, page.url());
      await ctx.close();
    }

    // ---------- 3. Loader, logo geometry, fallbacks ----------
    const slowImages = async (ctx, ms) => ctx.route(FX.heroImage, async (r) => { await new Promise((x) => setTimeout(x, ms)); r.continue(); });
    {
      // 3a. Preferred behaviour (desktop)
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await slowImages(ctx, 1200);
      const page = await ctx.newPage();
      const samples = [];
      await page.goto(HERO, { waitUntil: 'commit' });
      await page.waitForSelector('.site-logo');
      const t0 = Date.now();
      while (Date.now() - t0 < 4000) {
        samples.push(await page.evaluate(`({n:(${visibleLogos})(), b:(${logoBox})(), loading:document.documentElement.classList.contains('js-loading'), ring:getComputedStyle(document.querySelector('.loader-progress')).strokeDashoffset})`));
        await page.waitForTimeout(60);
      }
      const first = samples.find((s) => s.loading && s.n === 1);
      const last = samples[samples.length - 1];
      const maxLogos = Math.max(...samples.map((s) => s.n));
      const rings = [...new Set(samples.filter((s) => s.loading).map((s) => Math.round(parseFloat(s.ring))))];
      const events = await page.evaluate(() => window.__pocLoaderEvents);
      check('3 Loader & logo', 'logo starts at viewport centre while loading', first && Math.abs(first.b.cx - 720) < 2 && Math.abs(first.b.cy - 450) < 2, first && JSON.stringify(first.b));
      check('3 Loader & logo', 'logo is larger at centre, scaled proportionally into the header', first && first.b.h > last.b.h * 1.3, first && `centre h ${first.b.h.toFixed(0)}px → header h ${last.b.h.toFixed(0)}px`);
      check('3 Loader & logo', 'logo ends in top-left header slot, untransformed', !last.loading && last.b.top < 20 && last.b.left < 40 && (await page.$eval('.site-logo', (e) => getComputedStyle(e).transform)) === 'none', JSON.stringify(last.b));
      check('3 Loader & logo', 'never more than one visible logo', maxLogos <= 1, `max visible logos ${maxLogos} over ${samples.length} samples`);
      check('3 Loader & logo', 'radial indicator advanced with real image readiness', rings.length >= 2, `dashoffset values seen: ${rings.join(' → ')}`);
      const positions = samples.filter((s) => s.n === 1).map((s) => Math.round(s.b.cx));
      const jumps = positions.slice(1).map((x, i) => Math.abs(x - positions[i]));
      check('3 Loader & logo', 'movement is continuous (no single-frame jump > 25% of path)', Math.max(...jumps) < 0.25 * Math.abs(positions[0] - positions[positions.length - 1]), `largest step ${Math.max(...jumps)}px`);
      check('3 Loader & logo', 'loader events', true, (events || []).join(', '));
      await ctx.close();
    }
    {
      // 3a-2. Real logo: complete, uncropped, faithful copy, header size, loader colours, seamless blend.
      const sharp = require('sharp');
      for (const [vpName, opts, range] of [
        ['desktop', { viewport: { width: 1440, height: 900 } }, [110, 120]],
        ['tablet', { viewport: { width: 800, height: 1000 } }, [100, 110]],
        ['mobile', { ...devices['iPhone 13'] }, [84, 92]],
      ]) {
        const ctx = await browser.newContext(opts);
        await slowImages(ctx, 2500);
        const page = await ctx.newPage();
        await page.goto(HERO, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(() => { const i = document.querySelector('.site-logo img'); return i.complete && i.naturalWidth > 0; });
        await page.waitForTimeout(150);
        const shot = await page.screenshot();
        const st = await page.evaluate(() => {
          const img = document.querySelector('.site-logo img'); const r = img.getBoundingClientRect();
          return { r: { x: r.left, y: r.top, w: r.width, h: r.height }, natural: [img.naturalWidth, img.naturalHeight], src: img.currentSrc.split('/').pop(), fit: getComputedStyle(img).objectFit,
            bg: getComputedStyle(document.querySelector('.loader')).backgroundColor, ring: getComputedStyle(document.querySelector('.loader-progress')).stroke, loading: document.documentElement.classList.contains('js-loading'), dpr: devicePixelRatio };
        });
        // Sample just outside and just inside the logo edge (inside = its own charcoal margin, before the gold frame).
        const { data, info } = await sharp(shot).raw().toBuffer({ resolveWithObject: true });
        const px = (x, y) => { const X = Math.round(x * st.dpr), Y = Math.round(y * st.dpr); const i = (Y * info.width + X) * info.channels; return [data[i], data[i + 1], data[i + 2]]; };
        let maxDiff = 0; const { x, y, w, h } = st.r; const m = Math.max(2, w * 0.015);
        for (const t of [0.25, 0.5, 0.75]) for (const [o, n] of [[[x - 3, y + h * t], [x + m, y + h * t]], [[x + w + 3, y + h * t], [x + w - m, y + h * t]], [[x + w * t, y - 3], [x + w * t, y + m]], [[x + w * t, y + h + 3], [x + w * t, y + h - m]]]) {
          const a = px(...o), b = px(...n); maxDiff = Math.max(maxDiff, ...a.map((v, k) => Math.abs(v - b[k])));
        }
        check('3 Loader & logo', `[${vpName}] loader background #2B2A28, indicator #D7B56D`, st.loading && st.bg === 'rgb(43, 42, 40)' && st.ring === 'rgb(215, 181, 109)', `${st.bg}, ${st.ring}`);
        check('3 Loader & logo', `[${vpName}] logo background blends into loader (edge difference ≤ 4/255)`, maxDiff <= 4, `max channel difference across logo edge: ${maxDiff}`);
        check('3 Loader & logo', `[${vpName}] faithful copy in use, proportions exact, not cropped`, /^ri-logo-\d+w\.jpg$/.test(st.src) && st.fit === 'fill' && Math.abs(st.r.w / st.r.h - 1789 / 2000) < 0.01 && Math.abs(st.natural[0] / st.natural[1] - 1789 / 2000) < 0.005, JSON.stringify({ src: st.src, natural: st.natural, rendered: `${st.r.w.toFixed(1)}x${st.r.h.toFixed(1)}` }));
        await page.waitForFunction(() => document.documentElement.classList.contains('loader-done'), null, { timeout: 8000 });
        const fin = await page.evaluate(() => { const hd = document.querySelector('.site-header').getBoundingClientRect(); const r = document.querySelector('.site-logo img').getBoundingClientRect(); return { header: hd.height, logo: { top: r.top, left: r.left, w: r.width, h: r.height, bottom: r.bottom }, vw: innerWidth }; });
        check('3 Loader & logo', `[${vpName}] header ${range[0]}–${range[1]}px, whole logo inside it`, fin.header >= range[0] && fin.header <= range[1] && fin.logo.top >= 0 && fin.logo.left >= 0 && fin.logo.bottom <= fin.header, JSON.stringify(fin));
        await ctx.close();
      }
    }
    {
      // 3b. Interaction is never held back: click the menu while the loader is still up.
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await slowImages(ctx, 2500);
      const page = await ctx.newPage();
      await page.goto(HERO, { waitUntil: 'domcontentloaded' });
      const wasLoading = await page.evaluate(() => document.documentElement.classList.contains('js-loading'));
      const overlayPE = await page.$eval('.loader', (e) => getComputedStyle(e).pointerEvents);
      const t = Date.now();
      await page.click('.menu-button', { timeout: 2000 });
      const open = await page.$eval('#site-nav', (d) => d.open);
      check('3 Loader & logo', 'menu opens on first click while loader is showing', wasLoading && open, `loading=${wasLoading}, dialog open=${open}, ${Date.now() - t}ms`);
      check('3 Loader & logo', 'overlay never intercepts input (pointer-events: none)', overlayPE === 'none', overlayPE);
      const mainHidden = await page.$eval('main', (m) => m.closest('[aria-hidden="true"]') !== null || m.inert);
      check('3 Loader & logo', 'page is not hidden from assistive tech during loading', !mainHidden);
      await ctx.close();
    }
    {
      // 3c. Reduced motion: no slide/scale, logo static in header, overlay fades.
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      await slowImages(ctx, 800);
      const page = await ctx.newPage();
      const mp4 = [];
      page.on('request', (r) => { if (r.url().endsWith('.mp4')) mp4.push(r.url()); });
      await page.goto(HERO, { waitUntil: 'commit' });
      await page.waitForSelector('.site-logo');
      const tf = [];
      for (let i = 0; i < 25; i++) { tf.push(await page.evaluate(`({t:getComputedStyle(document.querySelector('.site-logo')).transform, b:(${logoBox})(), n:(${visibleLogos})()})`)); await page.waitForTimeout(80); }
      check('3 Loader & logo', '[reduced motion] logo never transformed', tf.every((x) => x.t === 'none'), [...new Set(tf.map((x) => x.t))].join(' | '));
      check('3 Loader & logo', '[reduced motion] logo stays in header position', tf.every((x) => x.b.top < 20 && x.b.left < 40));
      check('3 Loader & logo', '[reduced motion] one visible logo throughout', tf.every((x) => x.n === 1));
      await page.waitForLoadState('load');
      await page.goto(VIDEO, { waitUntil: 'load' });
      await page.waitForTimeout(2500);
      const btn = await page.$eval('.video-toggle', (b) => ({ hidden: b.hidden, label: b.getAttribute('aria-label'), title: b.title, state: b.dataset.state }));
      check('4 Image & video', '[reduced motion] video not requested, still frame kept', mp4.length === 0, `mp4 requests: ${mp4.length}`);
      check('4 Image & video', '[reduced motion] control offers "Play" (play icon)', !btn.hidden && /Play/.test(btn.label) && btn.title === '' && btn.state === 'paused', JSON.stringify(btn));
      await ctx.close();
    }
    {
      // 3d. JavaScript unavailable: no overlay, static logo, menu still opens (Invoker Commands).
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
      const page = await ctx.newPage();
      await page.goto(HERO, { waitUntil: 'load' });
      const overlay = await page.$eval('.loader', (e) => getComputedStyle(e).display);
      const b = await page.evaluate(logoBox);
      const n = await page.evaluate(visibleLogos);
      check('3 Loader & logo', '[no JS] no loading overlay', overlay === 'none', `display ${overlay}`);
      check('3 Loader & logo', '[no JS] static logo in header, single copy', b.top < 20 && b.left < 40 && n === 1, JSON.stringify(b));
      // No JS: the button is swapped for a link to #site-nav, shown by the CSS :target fallback.
      await page.click('.menu-link');
      const open = await page.$eval('#site-nav', (d) => getComputedStyle(d).display !== 'none' && location.hash === '#site-nav');
      const searchHidden = await page.$eval('.nav-search', (f) => getComputedStyle(f).display === 'none');
      check('5 Navigation & a11y', '[no JS] menu opens through the link fallback (#site-nav)', open);
      check('5 Navigation & a11y', '[no JS] dead search control hidden', searchHidden);
      await page.click('.nav-close-link');
      if (HINDI) {
        await page.click('.lang-button');
        const pop = await page.$eval('#lang-menu', (p) => p.matches(':popover-open'));
        check('5 Navigation & a11y', '[no JS] language popover works', pop);
      }
      await ctx.close();
    }
    {
      // 3e. Loader script never arrives: failsafe clears the overlay; content usable meanwhile.
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await ctx.route(HERO, async (route) => {
        const res = await route.fetch();
        let html = await res.text();
        // Remove the bundled module script(s), inline or external: the loader then never arrives.
        html = html.replace(/<script type="module"[^>]*>[\s\S]*?<\/script>/g, '<!-- loader module removed for test -->');
        route.fulfill({ response: res, body: html });
      });
      const page = await ctx.newPage();
      await page.goto(HERO, { waitUntil: 'load' });
      const removed = await page.evaluate(() => document.documentElement.innerHTML.includes('loader module removed'));
      const during = await page.evaluate(() => document.documentElement.classList.contains('js-loading'));
      await page.waitForFunction(() => !document.documentElement.classList.contains('js-loading'), null, { timeout: 5000 });
      const b = await page.evaluate(logoBox);
      check('3 Loader & logo', '[loader script missing] failsafe removes overlay, static logo', removed && during && b.top < 20 && b.left < 40, `module removed=${removed}, overlay present before failsafe=${during}`);
      await ctx.close();
    }
    {
      // 3f. Unreliable geometry: resize mid-transition snaps to static header.
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(HERO, { waitUntil: 'commit' });
      await page.waitForFunction(() => (window.__pocLoaderEvents || []).some((e) => e.endsWith('exit')), null, { timeout: 5000 });
      await page.setViewportSize({ width: 800, height: 900 });
      await page.waitForTimeout(300);
      const ev = await page.evaluate(() => window.__pocLoaderEvents.join(', '));
      const tfm = await page.$eval('.site-logo', (e) => getComputedStyle(e).transform);
      check('3 Loader & logo', '[resize mid-transition] animation cancelled, static fallback', /resize-snap/.test(ev) && tfm === 'none', ev);
      await ctx.close();
    }
    {
      // 3g. Second page in the session: no loader, logo already static.
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.goto(HERO, { waitUntil: 'load' });
      await page.waitForFunction(() => document.documentElement.classList.contains('loader-done'), null, { timeout: 6000 });
      await page.goto(BASE + FX.routes.secondary, { waitUntil: 'domcontentloaded' });
      const loading = await page.evaluate(() => document.documentElement.classList.contains('js-loading'));
      check('3 Loader & logo', 'later navigation: no loader, header logo already in place', !loading);
      await ctx.close();
    }

    // ---------- 3h. Favicons and active-navigation gold ----------
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      await page.goto(HERO, { waitUntil: 'load' });
      const links = await page.$$eval('link[rel~="icon"], link[rel="apple-touch-icon"]', (ls) => ls.map((l) => l.href));
      const res = await Promise.all(links.map(async (h) => { const r = await fetch(h); return `${r.status} ${new URL(h).pathname.split('/').pop()}`; }));
      check('3 Loader & logo', 'favicons generated from the logo master are declared and served', links.length === 4 && res.every((r) => r.startsWith('200')) && links.every((h) => h.includes('/hotelrunwayinn/brand/derived/')), res.join(', '));
      await page.evaluate(() => sessionStorage.setItem('poc-loader-seen', '1'));
      await page.reload({ waitUntil: 'load' });
      await page.click('.menu-button');
      const ul = await page.$eval('.nav-links a[aria-current="page"]', (a) => getComputedStyle(a).textDecorationColor);
      check('5 Navigation & a11y', 'active navigation underline is champagne gold #D7B56D', ul === 'rgb(215, 181, 109)', ul);
      await ctx.close();
    }

    // ---------- 4. Priority image, then deferred video ----------
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      const homeMp4 = [];
      page.on('request', (r) => { if (r.url().endsWith('.mp4')) homeMp4.push(r.url()); });
      await page.goto(HERO, { waitUntil: 'load' });
      await page.waitForTimeout(1500);
      const prio = await page.$eval('.hero-media img', (i) => ({ fp: i.getAttribute('fetchpriority'), loading: i.loading, chosen: i.currentSrc.split('/').pop(), alt: i.alt, natural: i.naturalWidth }));
      check('4 Image & video', 'homepage hero: the approved exterior photograph, fetchpriority=high, eager, modern format, with alt text', FX.heroImageName.test(prio.chosen) && prio.fp === 'high' && prio.loading === 'eager' && /\.avif$/.test(prio.chosen) && prio.alt.length > 10 && prio.natural > 0, JSON.stringify(prio));
      const homeVideo = await page.evaluate(() => ({ video: document.querySelectorAll('.hero video').length, control: document.querySelectorAll('.video-toggle').length }));
      check('4 Image & video', 'homepage hero has no video and no video control (owner: no footage supplied), and requests no video', homeVideo.video === 0 && homeVideo.control === 0 && homeMp4.length === 0, JSON.stringify({ ...homeVideo, mp4: homeMp4.length }));
      // Deferred-video mechanism, on the test fixture (placeholder graphic and clip, noindex).
      const log = [];
      page.on('request', (r) => { if (FX.videoHeroImageName.test(r.url())) log.push({ t: Date.now(), kind: r.url().endsWith('.mp4') ? 'video-req' : 'img-req', u: r.url().split('/').pop() }); });
      page.on('requestfinished', (r) => { if (FX.videoHeroImageOptimised.test(r.url())) log.push({ t: Date.now(), kind: 'img-done' }); });
      let loadAt = 0;
      page.on('load', () => { loadAt = Date.now(); });
      await page.goto(VIDEO, { waitUntil: 'load' });
      await page.waitForTimeout(3000);
      const imgDone = log.find((x) => x.kind === 'img-done')?.t;
      const vid = log.find((x) => x.kind === 'video-req');
      const imgReq = log.find((x) => x.kind === 'img-req');
      check('4 Image & video', 'video requested only after image finished and after load event', vid && imgDone && vid.t >= imgDone && vid.t >= loadAt, vid ? `image req→done ${imgDone - imgReq.t}ms; video req ${vid.t - imgDone}ms after image, ${vid.t - loadAt}ms after load` : 'no video request');
      const v = await page.$eval('.hero-media video', (v) => ({ muted: v.muted, paused: v.paused, err: v.error && v.error.code, rs: v.readyState, canMp4: v.canPlayType('video/mp4; codecs="avc1.42E01E"') }));
      check('4 Image & video', 'video is muted', v.muted, JSON.stringify(v));
      check('4 Image & video', 'video autoplays (no reduced motion)', !v.paused, JSON.stringify(v));
      const btn = page.locator('.video-toggle');
      const ctl = () => btn.evaluate((b) => {
        const r = b.getBoundingClientRect(); const hero = b.closest('.hero').getBoundingClientRect();
        const shown = [...b.querySelectorAll('svg')].filter((s) => getComputedStyle(s).display !== 'none').map((s) => s.getAttribute('class'));
        const copy = document.querySelector('.hero-copy').getBoundingClientRect();
        const overlaps = !(r.right <= copy.left || r.left >= copy.right || r.bottom <= copy.top || r.top >= copy.bottom);
        return { label: b.getAttribute('aria-label'), title: b.title, text: b.innerText.trim(), icons: shown, w: r.width, h: r.height, right: hero.right - r.right, bottom: hero.bottom - r.bottom, overlaps };
      });
      const before = await ctl();
      check('4 Image & video', 'control: bottom-right (owner, 2026-12-02), ≥44×44, no visible text, clear of the hero copy', before.right <= 20 && before.right >= 14 && before.bottom <= 20 && before.w >= 44 && before.h >= 44 && before.text === '' && !before.overlaps, JSON.stringify(before));
      check('4 Image & video', 'playing: pause icon only, aria-label "Pause…", no title tooltip', JSON.stringify(before.icons) === '["icon-pause"]' && /^Pause/.test(before.label) && before.title === '', JSON.stringify(before));
      await btn.click();
      await page.waitForTimeout(200);
      const after = await ctl();
      const paused = await page.$eval('.hero-media video', (v) => v.paused);
      check('4 Image & video', 'paused: play icon only, aria-label "Play…", no title tooltip', paused && JSON.stringify(after.icons) === '["icon-play"]' && /^Play/.test(after.label) && after.title === '', JSON.stringify(after));
      const name = await btn.ariaSnapshot();
      check('4 Image & video', 'control exposes its name to assistive technology', /button "Play background video"/.test(name), name);
      await ctx.close();
    }

    // ---------- 5. Navigation & native interactions (keyboard) ----------
    for (const vp of [{ name: 'desktop', opts: { viewport: { width: 1440, height: 900 } } }, { name: 'mobile', opts: { ...devices['iPhone 13'] } }]) {
      const ctx = await browser.newContext(vp.opts);
      const page = await ctx.newPage();
      await page.goto(HERO, { waitUntil: 'load' });
      await page.evaluate(() => sessionStorage.setItem('poc-loader-seen', '1'));
      await page.reload({ waitUntil: 'load' });
      const tag = `[${vp.name}]`;

      await page.keyboard.press('Tab');
      const mb = await page.$eval('.menu-button', (b) => { const r = b.getBoundingClientRect(); return { text: b.innerText.trim(), title: b.title, label: b.getAttribute('aria-label'), icon: !!b.querySelector('svg'), w: r.width, h: r.height }; });
      check('5 Navigation & a11y', `${tag} menu trigger: icon only, "${HINDI ? '' : 'Open menu'}" label, ≥44×44`, mb.text === '' && mb.title === '' && mb.icon && (HINDI || mb.label === 'Open menu') && mb.w >= 44 && mb.h >= 44, JSON.stringify(mb));
      const firstFocus = await page.evaluate(() => document.activeElement.className);
      check('5 Navigation & a11y', `${tag} first Tab reaches skip link`, firstFocus === 'skip-link', firstFocus);

      await page.focus('.menu-button');
      const ring = await page.$eval('.menu-button', (b) => { const cs = getComputedStyle(b); return { style: cs.outlineStyle, width: cs.outlineWidth }; });
      check('5 Navigation & a11y', `${tag} menu trigger shows a visible focus ring (keyboard)`, ring.style === 'solid' && parseFloat(ring.width) >= 2, JSON.stringify(ring));
      await page.keyboard.press('Enter');
      const st = await page.evaluate(() => ({ open: document.querySelector('#site-nav').open, exp: document.querySelector('.menu-button').getAttribute('aria-expanded'), label: document.querySelector('.menu-button').getAttribute('aria-label'), focus: document.activeElement.className }));
      check('5 Navigation & a11y', `${tag} trigger label becomes "Close menu" while open`, st.label === 'Close menu', st.label);
      check('5 Navigation & a11y', `${tag} Enter opens dialog, focus on close button, aria-expanded=true`, st.open && st.exp === 'true' && st.focus === 'nav-close', JSON.stringify(st));

      const trapped = [];
      for (let i = 0; i < 8; i++) { await page.keyboard.press('Tab'); trapped.push(await page.evaluate(() => document.activeElement === document.body ? 'chrome' : document.activeElement.closest('#site-nav') ? 'in' : 'OUT')); }
      // Native modal dialogs let Tab reach the browser UI (activeElement = body), never page content behind the dialog.
      check('5 Navigation & a11y', `${tag} Tab never reaches page content behind the modal`, !trapped.includes('OUT'), trapped.join(' → '));

      const layout = await page.evaluate(() => { const p = document.querySelector('.nav-preview').getBoundingClientRect(); const l = document.querySelector('.nav-links').getBoundingClientRect(); return { previewRight: p.left > l.left + 50, previewAbove: p.bottom <= l.top + 1 }; });
      check('5 Navigation & a11y', `${tag} preview placement (${vp.name === 'desktop' ? 'right of links' : 'above links'})`, vp.name === 'desktop' ? layout.previewRight : layout.previewAbove, JSON.stringify(layout));

      await page.keyboard.press('Escape');
      const after = await page.evaluate(() => ({ open: document.querySelector('#site-nav').open, exp: document.querySelector('.menu-button').getAttribute('aria-expanded'), label: document.querySelector('.menu-button').getAttribute('aria-label'), focus: document.activeElement.className }));
      check('5 Navigation & a11y', `${tag} trigger label returns to "Open menu" after closing`, after.label === 'Open menu', after.label);
      check('5 Navigation & a11y', `${tag} Escape closes, focus returns to menu button, aria-expanded=false`, !after.open && after.exp === 'false' && after.focus === 'menu-button', JSON.stringify(after));

      if (HINDI) {
      await page.focus('.lang-button');
      await page.keyboard.press('Enter');
      const popOpen = await page.$eval('#lang-menu', (p) => p.matches(':popover-open'));
      // The popover 'toggle' event is async; give it a moment before reading the state.
      await page.waitForFunction(() => document.querySelector('.lang-button').getAttribute('aria-expanded') === 'true', null, { timeout: 1000 }).catch(() => {});
      const btnExpanded = await page.locator('.lang-button').ariaSnapshot();
      await page.keyboard.press('Tab');
      const inPop = await page.evaluate(() => !!document.activeElement.closest('#lang-menu'));
      await page.keyboard.press('Escape');
      const popFocus = await page.evaluate(() => ({ open: document.querySelector('#lang-menu').matches(':popover-open'), focus: document.activeElement.className }));
      check('5 Navigation & a11y', `${tag} language popover: opens, Tab enters it, Escape closes and returns focus`, popOpen && inPop && !popFocus.open && popFocus.focus === 'lang-button', `open=${popOpen}, tabbed in=${inPop}, after Esc ${JSON.stringify(popFocus)}`);
      check('5 Navigation & a11y', `${tag} language button exposes expanded state when open`, /\[expanded\]/.test(btnExpanded), btnExpanded);

      if (vp.name === 'mobile') {
        await page.click('.lang-button');
        await page.mouse.click(10, 600);
        const lightDismiss = await page.$eval('#lang-menu', (p) => !p.matches(':popover-open'));
        check('5 Navigation & a11y', `${tag} tap outside light-dismisses popover`, lightDismiss);
      }
      }

      await page.goto(BASE + FX.routes.accordion, { waitUntil: 'load' });
      const s = page.locator('.accordion summary');
      await s.nth(0).click();
      await s.nth(1).click();
      const openStates = await page.$$eval('.accordion details', (d) => d.map((x) => x.open));
      check('5 Navigation & a11y', `${tag} exclusive accordion (<details name>) keeps one open`, JSON.stringify(openStates) === '[false,true,false]', JSON.stringify(openStates));
      await s.nth(2).focus();
      await page.keyboard.press('Enter');
      const kb = await page.$$eval('.accordion details', (d) => d.map((x) => x.open));
      check('5 Navigation & a11y', `${tag} accordion operable by keyboard`, JSON.stringify(kb) === '[false,false,true]', JSON.stringify(kb));

      const snap = await page.locator('header').ariaSnapshot();
      check('5 Navigation & a11y', `${tag} header accessibility tree`, /link "Hotel Runway Inn, home"/.test(snap) && /button "Open menu"/.test(snap) && (HINDI || !/button "Language/.test(snap)), snap.replace(/\n/g, ' ⏎ '));
      await ctx.close();
    }

    await browser.close();
  } finally {
    server.kill();
    // Astro 7 preview runs as a background singleton; stop it explicitly.
    await new Promise((r) => spawn('npx', ['astro', 'preview', 'stop'], { stdio: 'ignore' }).on('exit', r));
  }

  let area = '';
  for (const r of results) {
    if (r.area !== area) { area = r.area; console.log(`\n## ${area}`); }
    console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `\n      ${r.detail}` : ''}`);
  }
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
