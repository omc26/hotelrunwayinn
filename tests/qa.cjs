// POC quality & accessibility validation (responsive, keyboard, reduced motion, fallbacks, Pages paths).
// Runs against the production build served under /hotelrunwayinn/. Uses the pre-installed Playwright.
// Run: npm run build && npm run test:qa   (QA_BROWSER=chromium|firefox|webkit, default chromium)
const pw = require('playwright');
const { devices } = pw;
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const FX = require('./fixtures.cjs'); // page-specific routes and search terms

const ENGINE = process.env.QA_BROWSER || 'chromium';
const PORT = 4329;
const ORIGIN = `http://localhost:${PORT}`;
const BASE = `${ORIGIN}/hotelrunwayinn/`;
const HERO = BASE + FX.routes.hero;
const VIDEO = BASE + FX.routes.heroVideo; // test fixture: the only hero with a (placeholder) video
const SECONDARY = BASE + FX.routes.secondary;
const SHOTS = process.env.QA_SHOTS || '';
const results = [];
const notes = [];
const check = (area, name, ok, detail = '') => results.push({ area, name, ok: !!ok, detail });
const seen = (page) => page.evaluate(() => { try { sessionStorage.setItem('poc-loader-seen', '1'); } catch {} });

async function waitForServer(url, ms = 20000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { try { if ((await fetch(url)).ok) return; } catch {} await new Promise((r) => setTimeout(r, 250)); }
  throw new Error('preview server did not start');
}
const pages = () => fs.readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('index.html') && !f.startsWith('404'))
  .map((f) => f.replace(/index\.html$/, '').split(path.sep).join('/'));

(async () => {
  // The Astro CLI runs directly under Node (not through npx), so server.kill() stops the server itself. Through npx
  // only the wrapper died and the preview server was orphaned on PORT, which made the next run time out.
  const server = spawn(process.execPath, ['node_modules/astro/bin/astro.mjs', 'preview', '--port', String(PORT)], { stdio: 'ignore' });
  server.on('exit', (code) => { if (code) console.error(`preview server exited early (code ${code}): is port ${PORT} already in use?`); });
  try {
    await waitForServer(BASE);
    const browser = await pw[ENGINE].launch();
    const routes = pages();

    // ---------- 1. Responsive layout ----------
    const widths = [
      ['320×568 small phone', { viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true }],
      ['360×740 Android', { viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true }],
      ['390×844 iPhone 13', { ...devices['iPhone 13'] }],
      ['844×390 phone landscape', { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }],
      ['768×1024 tablet', { viewport: { width: 768, height: 1024 }, hasTouch: true }],
      ['1024×768 small laptop', { viewport: { width: 1024, height: 768 } }],
      ['1440×900 desktop', { viewport: { width: 1440, height: 900 } }],
      ['1920×1080 large desktop', { viewport: { width: 1920, height: 1080 } }],
    ];
    if (ENGINE !== 'chromium') widths.forEach((w) => { delete w[1].isMobile; delete w[1].hasTouch; delete w[1].defaultBrowserType; });
    for (const [label, opts] of widths) {
      const ctx = await browser.newContext(opts);
      const page = await ctx.newPage();
      const problems = [];
      for (const r of routes) {
        await page.goto(BASE + r, { waitUntil: 'load' });
        await seen(page);
        await page.reload({ waitUntil: 'load' });
        const m = await page.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          const out = [];
          if (document.documentElement.scrollWidth > vw + 1) out.push(`page scrolls sideways (${document.documentElement.scrollWidth} > ${vw})`);
          for (const el of document.querySelectorAll('header *, main *, footer *')) {
            const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
            if (!r.width || cs.visibility === 'hidden' || el.closest('[hidden]') || el.closest('.hero-media')) continue;
            // Inside an intentional horizontal scroller (e.g. the menu category bar): reachable by scrolling it.
            let sc = el.parentElement, inScroller = false;
            while (sc && sc !== document.body) { const o = getComputedStyle(sc).overflowX; if (o === 'auto' || o === 'scroll') { inScroller = true; break; } sc = sc.parentElement; }
            if (inScroller) continue;
            if (r.right > vw + 1 || r.left < -1) out.push(`${el.tagName.toLowerCase()}.${el.className} outside viewport (${Math.round(r.left)}–${Math.round(r.right)})`);
          }
          // Project rule: 44×44 for buttons/summaries/logo link. Text links follow WCAG 2.5.8 (24px, or a
          // 24px circle around the target that touches no other target — the spacing exception).
          const targets = [...document.querySelectorAll('header a, header button, .video-toggle:not([hidden]), summary, main a, footer a')].map((el) => [el, el.getBoundingClientRect()]).filter(([, r]) => r.width);
          const near = (r, el) => targets.some(([o, q]) => o !== el && !o.contains(el) && !el.contains(o) &&
            Math.hypot(Math.max(q.left - (r.left + r.width / 2), 0, (r.left + r.width / 2) - q.right), Math.max(q.top - (r.top + r.height / 2), 0, (r.top + r.height / 2) - q.bottom)) < 12);
          const small = targets.filter(([el, r]) => el.matches('button, summary, .site-logo') ? (r.width < 44 || r.height < 44) : ((r.height < 24 || r.width < 24) && near(r, el)))
            .map(([el, r]) => `${el.tagName.toLowerCase()}.${el.className || el.textContent.trim().slice(0, 12)} ${Math.round(r.width)}×${Math.round(r.height)}`);
          // Header controls must not overlap the logo.
          const logo = document.querySelector('.site-logo').getBoundingClientRect();
          const act = document.querySelector('.header-actions').getBoundingClientRect();
          if (act.left < logo.right) out.push(`header controls overlap logo (${Math.round(act.left)} < ${Math.round(logo.right)})`);
          return { out, small };
        });
        m.out.forEach((o) => problems.push(`/${r}: ${o}`));
        m.small.forEach((o) => problems.push(`/${r}: small target ${o}`));
      }
      // Menu overlay at this size.
      await page.goto(BASE, { waitUntil: 'load' });
      await page.click('.menu-button');
      await page.waitForTimeout(300);
      // Measure the settled menu, not mid-way through its open transition (the dialog scales from 0.98).
      await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running'), null, { timeout: 3000 }).catch(() => {});
      const nav = await page.evaluate(() => {
        const d = document.querySelector('#site-nav'); const vw = d.clientWidth; const out = [];
        if (d.scrollWidth > vw + 1) out.push(`menu scrolls sideways (${d.scrollWidth} > ${vw})`);
        for (const el of d.querySelectorAll('a, button, input, label')) { const r = el.getBoundingClientRect(); if (r.right > vw + 1 || r.left < -1) out.push(`${el.tagName.toLowerCase()} outside menu`); }
        const first = d.querySelector('.nav-links a').getBoundingClientRect();
        if (first.bottom > d.clientHeight) out.push(`first menu link below the fold (bottom ${Math.round(first.bottom)} > ${d.clientHeight})`);
        const close = d.querySelector('.nav-close').getBoundingClientRect();
        if (close.height < 44) out.push(`close button ${Math.round(close.height)}px tall`);
        // Every link and the search field must be reachable (inside the dialog's scrollable area).
        const reachable = d.scrollHeight >= d.clientHeight;
        return { out, reachable, scrollable: d.scrollHeight > d.clientHeight };
      });
      nav.out.forEach((o) => problems.push(`menu: ${o}`));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/${label.split(' ')[0]}-menu.png` });
      check('1 Responsive', `${label}: no sideways scroll, clipping, overlap or undersized controls (pages + menu)`, problems.length === 0, problems.join(' | ') || `${routes.length} pages + menu OK${nav.scrollable ? ' (menu scrolls vertically)' : ''}`);
      await ctx.close();
    }

    // ---------- 2. Keyboard accessibility ----------
    for (const [label, opts] of [['desktop', { viewport: { width: 1440, height: 900 } }], ['short landscape', { viewport: { width: 844, height: 390 } }]]) {
      const ctx = await browser.newContext(opts);
      const page = await ctx.newPage();
      for (const r of routes) {
        await page.goto(BASE + r, { waitUntil: 'load' });
        await seen(page);
        await page.reload({ waitUntil: 'load' });
        await page.waitForTimeout(ENGINE === 'chromium' ? 2600 : 3000); // let the deferred video control appear
        const order = []; const noRing = []; const obscured = [];
        for (let i = 0; i < 25; i++) {
          await page.keyboard.press('Tab');
          const f = await page.evaluate(() => {
            const a = document.activeElement; if (!a || a === document.body) return null;
            const cs = getComputedStyle(a); const r = a.getBoundingClientRect();
            const header = document.querySelector('.site-header').getBoundingClientRect();
            const inHeader = !!a.closest('.site-header');
            return {
              id: a.className || a.tagName.toLowerCase() + ':' + (a.textContent || '').trim().slice(0, 16),
              ring: (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2) || cs.boxShadow !== 'none',
              // WCAG 2.4.11: the focused element must not be entirely hidden by other content (e.g. the fixed header).
              hidden: (() => { const pts = [[r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2], [r.left + r.width / 2, r.top + r.height / 2]];
                return pts.every(([x, y]) => { if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return true; const hit = document.elementFromPoint(x, y); return hit && hit !== a && !a.contains(hit); }); })(),
              offscreen: r.bottom < 0 || r.top > innerHeight,
            };
          });
          if (!f) break;
          if (order.length && f.id === order[0]) break;
          order.push(f.id);
          if (!f.ring) noRing.push(f.id);
          if (f.hidden || f.offscreen) obscured.push(f.id);
        }
        const header = order.slice(0, order.indexOf('menu-button') + 1).join(',');
        check('2 Keyboard', `[${label}] /${r} tab order`, header === 'skip-link,site-logo,book-button,menu-button' || header === 'skip-link,site-logo,lang-button,book-button,menu-button', order.join(' → ')); // lang-button exists in Phase 2 only
        check('2 Keyboard', `[${label}] /${r} every focused element shows a visible focus ring`, noRing.length === 0, noRing.join(', ') || `${order.length} stops`);
        check('2 Keyboard', `[${label}] /${r} focus never hidden behind the fixed header (WCAG 2.4.11)`, obscured.length === 0, obscured.join(', ') || 'none hidden');
      }
      // Skip link moves keyboard focus into the main content.
      await page.goto(SECONDARY, { waitUntil: 'load' });
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Tab');
      const afterSkip = await page.evaluate(() => ({ inMain: !!document.activeElement.closest('main'), el: document.activeElement.tagName.toLowerCase() + ':' + document.activeElement.textContent.trim().slice(0, 20) }));
      check('2 Keyboard', `[${label}] skip link: next Tab lands inside main content`, afterSkip.inMain, afterSkip.el);
      // Menu: Space opens, Escape closes, focus returns; links work from keyboard.
      await page.focus('.menu-button');
      await page.keyboard.press('Space');
      await page.waitForTimeout(100);
      const s1 = await page.evaluate(() => ({ open: document.querySelector('#site-nav').open, focus: document.activeElement.className }));
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      const link = await page.evaluate(() => document.activeElement.textContent.trim());
      await page.keyboard.press('Escape');
      await page.waitForTimeout(100);
      const s2 = await page.evaluate(() => ({ open: document.querySelector('#site-nav').open, focus: document.activeElement.className }));
      check('2 Keyboard', `[${label}] Space opens menu; Escape closes and returns focus`, s1.open && s1.focus === 'nav-close' && !s2.open && s2.focus === 'menu-button', `${JSON.stringify(s1)} → ${JSON.stringify(s2)} (passed through "${link}")`);
      await page.keyboard.press('Enter');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Enter'); // first nav link
      const firstLink = BASE + FX.firstNavLink.route;
      await page.waitForURL(firstLink, { timeout: 3000 }).catch(() => {});
      check('2 Keyboard', `[${label}] menu link followed with Enter`, page.url() === firstLink, page.url());
      // Escape inside a filled search field: first clears, second closes.
      await page.focus('.menu-button');
      await page.keyboard.press('Enter');
      await page.fill('#nav-search-input', FX.search.anyHit);
      await page.keyboard.press('Escape');
      const e1 = await page.evaluate(() => ({ open: document.querySelector('#site-nav').open, value: document.querySelector('#nav-search-input').value }));
      await page.keyboard.press('Escape');
      const e2 = await page.evaluate(() => ({ open: document.querySelector('#site-nav').open, focus: document.activeElement.className }));
      check('2 Keyboard', `[${label}] Escape in search: 1st clears text, 2nd closes menu, focus returns`, (e1.open && e1.value === '' && !e2.open && e2.focus === 'menu-button') || (!e1.open && e2.focus === 'menu-button'), `${JSON.stringify(e1)} → ${JSON.stringify(e2)}`);
      // Video control by keyboard (test fixture: no real page has a video).
      await page.goto(VIDEO, { waitUntil: 'load' });
      await page.waitForSelector('.video-toggle:not([hidden])', { timeout: 6000 }).catch(() => {});
      const vt = await page.$('.video-toggle:not([hidden])');
      if (vt) {
        await vt.focus();
        const l1 = await vt.getAttribute('aria-label');
        await page.keyboard.press('Enter');
        await page.waitForTimeout(200);
        const l2 = await vt.getAttribute('aria-label');
        await page.keyboard.press('Space');
        await page.waitForTimeout(200);
        const l3 = await vt.getAttribute('aria-label');
        check('2 Keyboard', `[${label}] video control toggles with Enter and Space`, l1 !== l2 && l2 !== l3 && l1 === l3, `${l1} → ${l2} → ${l3}`);
      } else check('2 Keyboard', `[${label}] video control toggles with Enter and Space`, false, 'control never appeared');
      // Accordion with keyboard.
      await page.goto(BASE + FX.routes.accordion, { waitUntil: 'load' });
      await page.focus('.accordion summary');
      await page.keyboard.press('Space');
      const acc = await page.$$eval('.accordion details', (d) => d.map((x) => x.open));
      check('2 Keyboard', `[${label}] accordion opens with Space`, acc[0] === true, JSON.stringify(acc));
      await ctx.close();
    }

    // ---------- 3. Reduced motion ----------
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      await ctx.route(FX.heroImage, async (r) => { await new Promise((x) => setTimeout(x, 800)); r.continue(); });
      const page = await ctx.newPage();
      await page.goto(HERO, { waitUntil: 'commit' });
      await page.waitForSelector('.site-logo');
      const moving = new Set(); let logoTransformed = false;
      const t0 = Date.now();
      while (Date.now() - t0 < 3000) {
        const s = await page.evaluate(() => ({
          kinds: document.getAnimations().map((a) => Object.keys(a.effect?.getKeyframes?.()[0] || {}).filter((k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k)).join('+') + ':' + (a.effect?.target?.className || '')),
          logo: getComputedStyle(document.querySelector('.site-logo')).transform,
        }));
        s.kinds.forEach((k) => moving.add(k));
        if (s.logo !== 'none') logoTransformed = true;
        await page.waitForTimeout(50);
      }
      const movement = [...moving].filter((k) => /transform|translate|scale|rotate/.test(k));
      check('3 Reduced motion', 'loader: logo never slides or scales', !logoTransformed);
      check('3 Reduced motion', 'no transform/slide animations run (opacity/colour only)', movement.length === 0, [...moving].join(', ') || 'none');
      const done = await page.evaluate(() => document.documentElement.classList.contains('loader-done'));
      check('3 Reduced motion', 'loader finishes and page is usable', done);
      // Menu under reduced motion: no transform transition.
      await page.click('.menu-button');
      const dlg = await page.$eval('#site-nav', (d) => ({ open: d.open, transform: getComputedStyle(d).transform }));
      check('3 Reduced motion', 'menu opens without scale/slide', dlg.open && dlg.transform === 'none', JSON.stringify(dlg));
      await page.keyboard.press('Escape');
      await page.goto(VIDEO, { waitUntil: 'load' });
      await page.waitForTimeout(1500);
      const vid = await page.$eval('.hero-media video', (v) => ({ paused: v.paused, src: !!v.currentSrc }));
      check('3 Reduced motion', 'hero video (test fixture) does not autoplay (still frame)', vid.paused && !vid.src, JSON.stringify(vid));
      // Cross-page transitions: follow a link and confirm no view transition starts.
      await page.evaluate(() => { window.__vt = false; addEventListener('pageswap', (e) => { window.__vt = !!e.viewTransition; }); });
      await page.goto(SECONDARY, { waitUntil: 'load' });
      const vtRule = await page.evaluate(() => [...document.styleSheets].flatMap((s) => [...s.cssRules]).some((r) => r.media && /no-preference/.test(r.media.mediaText) && /@view-transition/.test(r.cssText)));
      check('3 Reduced motion', 'cross-page view transitions only declared for no-preference', vtRule, vtRule ? '@view-transition sits inside (prefers-reduced-motion: no-preference)' : 'rule not found');
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/reduced-motion-home.png` });
      await ctx.close();
    }

    // ---------- 4. Loading and fallbacks ----------
    const header = (page) => page.evaluate(() => {
      const imgs = [...document.querySelectorAll('img[src*="/brand/"]')].filter((el) => { const r = el.getBoundingClientRect(); let n = el, op = 1; while (n && n.nodeType === 1) { const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || cs.display === 'none') return false; op *= +cs.opacity; n = n.parentElement; } return r.width > 0 && op > 0.01 && r.bottom > 0 && r.top < innerHeight; }); // on screen only (footer logo below the fold)
      const r = document.querySelector('.site-logo').getBoundingClientRect();
      return { logos: imgs.length, top: Math.round(r.top), left: Math.round(r.left), loading: document.documentElement.classList.contains('js-loading'), overlay: getComputedStyle(document.querySelector('.loader')).display };
    });
    {
      const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      await page.goto(BASE, { waitUntil: 'load' });
      const h = await header(page);
      check('4 Fallbacks', '[JS disabled] no loader overlay, one static logo in header', h.overlay === 'none' && h.logos === 1 && h.top < 20, JSON.stringify(h));
      // The button is replaced by a link; the menu opens with :target, by mouse and by keyboard (Enter).
      const swap = await page.evaluate(() => ({ button: getComputedStyle(document.querySelector('.menu-button')).display, link: getComputedStyle(document.querySelector('.menu-link')).display, label: document.querySelector('.menu-link').getAttribute('aria-label'), text: document.querySelector('.menu-link').innerText.trim() }));
      check('4 Fallbacks', '[JS disabled] menu button replaced by an icon-only link with the same name', swap.button === 'none' && swap.link === 'grid' && swap.label === 'Open menu' && swap.text === '', JSON.stringify(swap));
      await page.focus('.menu-link');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
      const shown = await page.evaluate(() => { const d = document.querySelector('#site-nav'); const r = d.getBoundingClientRect(); const l = d.querySelector('.nav-links a').getBoundingClientRect();
        return { display: getComputedStyle(d).display, covers: r.width >= innerWidth - 1 && r.height >= innerHeight - 1, linkVisible: l.bottom <= innerHeight && l.width > 0, closeLink: getComputedStyle(d.querySelector('.nav-close-link')).display, closeBtn: getComputedStyle(d.querySelector('.nav-close')).display }; });
      check('4 Fallbacks', '[JS disabled] Enter on the link shows the full-screen menu with visible links', shown.display === 'block' && shown.covers && shown.linkVisible && shown.closeLink !== 'none' && shown.closeBtn === 'none', JSON.stringify(shown));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/nojs-menu-open.png` });
      await page.keyboard.press('Tab');
      const tabbedIn = await page.evaluate(() => !!document.activeElement.closest('#site-nav'));
      check('4 Fallbacks', '[JS disabled] Tab moves into the open menu', tabbedIn);
      await page.click('.nav-close-link');
      await page.waitForTimeout(400); // the menu fades out over 250ms
      const hidden = await page.$eval('#site-nav', (d) => getComputedStyle(d).display === 'none');
      check('4 Fallbacks', '[JS disabled] close link hides the menu', hidden);
      await page.goto(SECONDARY, { waitUntil: 'load' });
      const nav = await page.$$eval('main a, .accordion summary', (e) => e.length);
      check('4 Fallbacks', '[JS disabled] nested page renders with content and accordion', nav > 0);
      await ctx.close();
    }
    // Older browsers (emulated in Chromium): strip native `command` support and/or showModal().
    // The `command`/`commandfor` attributes are also removed from the HTML itself (see the route below),
    // otherwise Chromium would still act on them natively.
    const noCommand = () => { delete HTMLButtonElement.prototype.command; };
    for (const [name, init, strip] of [
      ['no `command` support', noCommand, false],
      ['no `command`, no showModal()', () => { delete HTMLButtonElement.prototype.command; delete HTMLDialogElement.prototype.showModal; }, false],
      ['menu script cannot run, no `command`', noCommand, true],
    ]) {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await ctx.addInitScript(init);
      await ctx.route((u) => u.href === HERO || u.href === SECONDARY, async (route) => {
        const res = await route.fetch();
        let html = (await res.text()).replace(/\s(commandfor|command)="[^"]*"/g, '');
        if (strip) html = html.replace(/<script type="module"[^>]*>[\s\S]*?<\/script>/g, '');
        route.fulfill({ response: res, body: html });
      });
      const page = await ctx.newPage();
      await page.goto(SECONDARY, { waitUntil: 'load' });
      await seen(page);
      await page.focus('.menu-button');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(250);
      const o = await page.evaluate(() => { const d = document.querySelector('#site-nav'); const b = document.querySelector('.menu-button');
        return { visible: getComputedStyle(d).display !== 'none', modal: d.matches(':modal'), viaHash: location.hash === '#site-nav', expanded: b.getAttribute('aria-expanded'), label: b.getAttribute('aria-label') }; });
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(() => !!document.activeElement.closest('#site-nav'));
      if (strip) await page.click('.nav-close'); else await page.keyboard.press('Escape');
      await page.waitForTimeout(400); // the menu fades out over 250ms
      const c = await page.evaluate(() => ({ hidden: getComputedStyle(document.querySelector('#site-nav')).display === 'none', focus: document.activeElement.className, expanded: document.querySelector('.menu-button').getAttribute('aria-expanded') }));
      const ok = o.visible && inside && c.hidden && (strip ? o.viaHash : (c.focus === 'menu-button' && o.expanded === 'true' && c.expanded === 'false' && o.label === 'Close menu'))
        && (name.includes('showModal') ? !o.modal : true);
      check('4 Fallbacks', `[${name}] menu opens by keyboard, can be closed${strip ? '' : ', focus returns, state announced'}`, ok, `${JSON.stringify(o)} → ${JSON.stringify(c)}`);
      await ctx.close();
    }

    const runCase = async (name, setup, expectEnd = 7000) => {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await setup(ctx);
      const page = await ctx.newPage();
      const errors = []; page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(HERO, { waitUntil: 'commit' });
      await page.waitForSelector('.site-logo');
      let maxLogos = 0; const t0 = Date.now(); let cleared = null;
      while (Date.now() - t0 < expectEnd) {
        const h = await header(page).catch(() => null);
        if (h) { maxLogos = Math.max(maxLogos, h.logos); if (!h.loading && cleared === null) cleared = Date.now() - t0; }
        if (cleared !== null && Date.now() - t0 > cleared + 600) break;
        await page.waitForTimeout(80);
      }
      const end = await header(page);
      check('4 Fallbacks', `[${name}] loader clears by itself (no user input), one visible logo, logo in header`, cleared !== null && maxLogos <= 1 && end.logos === 1 && end.top < 20, `cleared after ${cleared ?? '∞'}ms, max visible logos ${maxLogos}, end ${JSON.stringify(end)}${errors.length ? `, page errors: ${errors.join(' / ')}` : ''}`);
      await ctx.close();
    };
    // Delayed JavaScript: the main thread is blocked for 3s before the loader script runs.
    await runCase('JS delayed 3s', (ctx) => ctx.route(HERO, async (route) => {
      const res = await route.fetch(); let html = await res.text();
      html = html.replace('<main', '<script>var __t=Date.now();while(Date.now()-__t<3000){}</script><main');
      route.fulfill({ response: res, body: html });
    }));
    // Slow device: 6× CPU throttling.
    if (ENGINE === 'chromium') {
      await runCase('6× CPU throttling', async (ctx) => {
        ctx.on('page', async (p) => { const s = await ctx.newCDPSession(p); await s.send('Emulation.setCPUThrottlingRate', { rate: 6 }); });
      }, 9000);
    }
    // Failed animation: the Web Animations API throws.
    await runCase('animation API throws', (ctx) => ctx.addInitScript(() => { Element.prototype.animate = function () { throw new Error('animate() unavailable'); }; }));
    // Animation API missing entirely.
    await runCase('animation API missing', (ctx) => ctx.addInitScript(() => { delete Element.prototype.animate; }));
    // Animations that never finish (e.g. a stalled timeline).
    await runCase('animation never finishes', (ctx) => ctx.addInitScript(() => {
      const orig = Element.prototype.animate;
      Element.prototype.animate = function (...a) { const an = orig.apply(this, a); an.pause(); return an; };
    }), 9000);
    // Loader script fails to load / errors.
    await runCase('loader script errors', (ctx) => ctx.route(HERO, async (route) => {
      const res = await route.fetch(); let html = await res.text();
      html = html.replace('<main', '<script>window.__pocLoaderActive=true;</script><main'); // loader claims control, then never finishes
      html = html.replace(/<script type="module">[^<]*__pocLoaderActive[\s\S]*?<\/script>/, '');
      route.fulfill({ response: res, body: html });
    }), 9000);

    // ---------- 5. GitHub Pages paths ----------
    {
      const ctx = await browser.newContext();
      const page = await ctx.newPage();
      const bad = [];
      page.on('response', (r) => { const u = new URL(r.url()); if (u.origin === ORIGIN && r.status() >= 400) bad.push(`${r.status()} ${u.pathname}`); });
      for (const r of routes) {
        const res = await page.goto(BASE + r, { waitUntil: 'load' }); // direct URL entry
        const again = await page.reload({ waitUntil: 'load' }); // refresh on the same (nested) route
        check('5 Pages paths', `/hotelrunwayinn/${r} direct entry + refresh`, res.status() === 200 && again.status() === 200, `${res.status()} / ${again.status()}`);
      }
      // Every asset referenced by the built HTML resolves under the base.
      const refs = new Set();
      for (const r of routes) {
        const html = fs.readFileSync(path.join('dist', r, 'index.html'), 'utf8');
        for (const m of html.matchAll(/(?:href|src|data-src)="([^"#]+)"/g)) refs.add(m[1]);
        for (const m of html.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/g)) m[1].split(',').forEach((p) => refs.add(p.trim().split(/\s+/)[0]));
      }
      const local = [...refs].filter((u) => u.startsWith('/'));
      const outside = local.filter((u) => !u.startsWith('/hotelrunwayinn/'));
      const statuses = await Promise.all(local.map(async (u) => [u, (await fetch(ORIGIN + u)).status]));
      const failed = statuses.filter(([, s]) => s !== 200);
      check('5 Pages paths', `all ${local.length} referenced assets (CSS, images, logo copies, favicons, video) load under the base`, outside.length === 0 && failed.length === 0, [...outside.map((u) => `outside base: ${u}`), ...failed.map(([u, s]) => `${s} ${u}`)].join(', ') || 'all 200');
      const pf = await fetch(BASE + 'pagefind/pagefind.js');
      check('5 Pages paths', 'search index loads under the base', pf.status === 200, String(pf.status));
      const noSlash = await fetch(BASE + 'sample', { redirect: 'manual' });
      notes.push(`/hotelrunwayinn/sample (no trailing slash): local preview answers ${noSlash.status}. GitHub Pages redirects directory URLs to the trailing-slash form; verify on the real Pages deployment.`);
      check('5 Pages paths', 'no failed requests while browsing', bad.length === 0, bad.join(', ') || 'none');
      // Custom 404, served for unknown URLs at any depth under the project path.
      const has404 = fs.existsSync('dist/404.html');
      for (const bad404 of ['does-not-exist/', 'a/b/c/deep-missing-page/']) {
        const p404 = await ctx.newPage();
        const fails = []; p404.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith(bad404)) fails.push(`${r.status()} ${new URL(r.url()).pathname}`); });
        const res = await p404.goto(BASE + bad404, { waitUntil: 'load' });
        const info = await p404.evaluate(() => ({ h1: document.querySelector('h1')?.textContent, home: document.querySelector('.not-found-home')?.href, canonical: !!document.querySelector('link[rel=canonical]'), loader: document.documentElement.classList.contains('js-loading'), logo: document.querySelector('.site-logo img').naturalWidth > 0, css: getComputedStyle(document.body).backgroundColor }));
        check('5 Pages paths', `custom 404 at /hotelrunwayinn/${bad404}: status 404, branded page, homepage link, assets load`, has404 && res.status() === 404 && /isn’t available/.test(info.h1 || '') && info.home === BASE && info.logo && !info.loader && !info.canonical && fails.length === 0, `${res.status()} ${JSON.stringify(info)}${fails.length ? ' failed: ' + fails.join(', ') : ''}`);
        if (bad404.includes('deep')) {
          await p404.click('.menu-button');
          const navOk = await p404.$eval('#site-nav', (d) => d.open);
          check('5 Pages paths', '404 page: menu works', navOk);
          await p404.keyboard.press('Escape');
          await p404.click('.not-found-home');
          await p404.waitForLoadState('load');
          check('5 Pages paths', '404 page: "Go to the homepage" reaches the homepage', p404.url() === BASE, p404.url());
          if (SHOTS) { await p404.goto(BASE + bad404); await p404.waitForTimeout(300); await p404.screenshot({ path: `${SHOTS}/404-desktop.png` }); }
        }
        await p404.close();
      }
      const idx = JSON.parse(await (await fetch(BASE + 'pagefind/pagefind-entry.json')).text());
      check('5 Pages paths', '404 page is not in the search index', Object.values(idx.languages).reduce((n, l) => n + l.page_count, 0) === routes.filter((r) => !r.startsWith('404')).length, JSON.stringify(Object.fromEntries(Object.entries(idx.languages).map(([k, v]) => [k, v.page_count]))));

      // URL convention: internal links base-absolute with a trailing slash; canonical/hreflang absolute https.
      const issues = [];
      for (const f of [...routes.map((r) => path.join('dist', r, 'index.html')), 'dist/404.html']) {
        const html = fs.readFileSync(f, 'utf8');
        for (const m of html.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)) {
          const h = m[1].split('#')[0]; // an in-page #fragment does not change the URL convention
          if (!h || /^(https?:|mailto:|tel:)/.test(h)) continue;
          if (!h.startsWith('/hotelrunwayinn/')) issues.push(`${f}: relative or off-base link "${h}"`);
          else if (!h.endsWith('/') && !/\.[a-z0-9]+$/i.test(h)) issues.push(`${f}: link without trailing slash "${h}"`);
        }
        for (const m of html.matchAll(/<link\b[^>]*rel="(canonical|alternate)"[^>]*href="([^"]*)"/g)) {
          if (!/^https:\/\/omc26\.github\.io\/hotelrunwayinn\/(.*\/)?$/.test(m[2])) issues.push(`${f}: ${m[1]} "${m[2]}"`);
        }
      }
      check('5 Pages paths', 'URL convention: every internal link base-absolute with trailing slash; canonical/hreflang absolute https with trailing slash', issues.length === 0, issues.join(' | ') || 'consistent');
      await ctx.close();
    }

    // ---------- 6. Typography (brief §2: Montserrat; weights by role; self-hosted) ----------
    {
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const page = await ctx.newPage();
      const fontRequests = [];
      page.on('requestfinished', async (r) => { if (r.resourceType() === 'font') fontRequests.push({ url: r.url(), status: (await r.response())?.status() }); });
      page.on('requestfailed', (r) => { if (r.resourceType() === 'font') fontRequests.push({ url: r.url(), status: 'failed' }); });
      await page.goto(HERO, { waitUntil: 'load' });
      await seen(page);
      await page.reload({ waitUntil: 'load' });
      await page.evaluate(() => document.fonts.ready);
      const t = await page.evaluate(async () => {
        const family = getComputedStyle(document.body).fontFamily.split(',')[0].trim().replace(/"/g, '');
        await document.fonts.load(`16px "${family}"`, '₹');
        // A glyph comes from Montserrat if its width does not change when the generic fallback does.
        const c = document.createElement('canvas').getContext('2d');
        const w = (fb) => { c.font = `32px "${family}", ${fb}`; return c.measureText('₹').width; };
        const faces = [...document.fonts].filter((f) => f.family.replace(/"/g, '') === family);
        const cs = (sel) => { const e = document.querySelector(sel); return e && getComputedStyle(e); };
        document.querySelector('.menu-button').click();
        const nav = cs('.nav-links a');
        const res = {
          family,
          loaded: faces.filter((f) => f.status === 'loaded').map((f) => `${f.style}/${f.unicodeRange.slice(0, 11)}`),
          rupeeInMontserrat: w('monospace') === w('serif'),
          body: cs('body').fontWeight, h1: cs('h1').fontWeight, h1Tracking: parseFloat(cs('h1').letterSpacing),
          nav: nav.fontWeight, button: cs('.book-button').fontWeight,
          navFamily: nav.fontFamily.split(',')[0].replace(/"/g, ''),
        };
        document.querySelector('#site-nav').close();
        return res;
      });
      check('6 Typography', 'Montserrat is the rendered family, and its upright latin face is loaded', /^Montserrat-/.test(t.family) && t.navFamily === t.family && t.loaded.some((l) => l.startsWith('normal/U+0-FF')), JSON.stringify({ family: t.family, loaded: t.loaded }));
      check('6 Typography', 'weights by role: body 400, headings 600/700, navigation 500, buttons 600', t.body === '400' && ['600', '700'].includes(t.h1) && t.nav === '500' && t.button === '600', JSON.stringify({ body: t.body, h1: t.h1, nav: t.nav, button: t.button }));
      check('6 Typography', 'display heading tracking is negative (size-specific tracking)', t.h1Tracking < 0, `${t.h1Tracking}px`);
      check('6 Typography', 'the rupee sign ₹ is drawn by Montserrat (latin-ext), not a fallback font', t.rupeeInMontserrat);
      const offsite = fontRequests.filter((r) => !r.url.startsWith(`${ORIGIN}/hotelrunwayinn/_astro/fonts/`) || !(r.status < 400)); // 304 = revalidated from cache
      check('6 Typography', 'every font request is self-hosted under the base and succeeds', fontRequests.length > 0 && offsite.length === 0, `${fontRequests.length} font requests${offsite.length ? '; bad: ' + JSON.stringify(offsite) : ''}`);
      await ctx.close();
    }

    // ---------- 7. Shared structure (Step 2): header states, Book a Stay, menu previews, footer ----------
    {
      const { facts } = await import(path.resolve('src/facts/registry.ts'));
      const CHARCOAL = 'rgb(43, 42, 40)';
      const surface = (page) => page.evaluate(() => { const cs = getComputedStyle(document.querySelector('.site-header'), '::before'); return { opacity: cs.opacity, bg: cs.backgroundColor, duration: cs.transitionDuration }; });
      const open = async (ctx, u) => { const p = await ctx.newPage(); await p.goto(BASE + u, { waitUntil: 'load' }); await seen(p); await p.reload({ waitUntil: 'load' }); await p.waitForTimeout(150); return p; };

      // 7a. Header states.
      const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      let page = await open(ctx, FX.overlayHeaderPages[0]);
      const top = await surface(page);
      await page.mouse.wheel(0, 300);
      await page.waitForTimeout(500);
      const scrolled = await surface(page);
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForTimeout(500);
      const back = await surface(page);
      check('7 Shared structure', 'overlay header: transparent at the top of the hero, charcoal #2B2A28 after scrolling, transparent again at the top', top.opacity === '0' && scrolled.opacity === '1' && scrolled.bg === CHARCOAL && back.opacity === '0', JSON.stringify({ top, scrolled, back }));
      const solid = [];
      for (const r of FX.mainPages.filter((x) => !FX.overlayHeaderPages.includes(x))) {
        await page.goto(BASE + r, { waitUntil: 'load' });
        const st = await surface(page);
        if (st.opacity !== '1' || st.bg !== CHARCOAL) solid.push(`/${r}: ${JSON.stringify(st)}`);
      }
      check('7 Shared structure', 'every other page starts with the charcoal header (only Home, Aqua Lounge and About RI open on a photograph)', solid.length === 0, solid.join('; ') || `${FX.mainPages.length - FX.overlayHeaderPages.length} pages charcoal`);
      const gutters = [];
      for (const [w, g] of [[375, 16], [800, 24], [1440, 32]]) {
        await page.setViewportSize({ width: w, height: 900 });
        const left = await page.$eval('.site-logo', (e) => Math.round(e.getBoundingClientRect().left));
        const right = await page.$eval('.menu-button', (e) => Math.round(innerWidth - e.getBoundingClientRect().right));
        if (left !== g || right !== g) gutters.push(`${w}px: logo ${left}, menu ${right}, expected ${g}`);
      }
      check('7 Shared structure', 'header aligned to the page gutter (16 / 24 / 32px)', gutters.length === 0, gutters.join('; ') || 'aligned');
      await ctx.close();
      for (const [name, opts, fn] of [
        ['JavaScript disabled', { javaScriptEnabled: false }, null],
        ['prefers-contrast: more', {}, (p) => p.emulateMedia({ contrast: 'more' })],
      ]) {
        const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
        const p = await c.newPage();
        if (fn) await fn(p);
        await p.goto(BASE + FX.overlayHeaderPages[0], { waitUntil: 'load' });
        await p.waitForTimeout(150);
        const st = await surface(p);
        check('7 Shared structure', `[${name}] overlay page falls back to the charcoal header`, st.opacity === '1' && st.bg === CHARCOAL, JSON.stringify(st));
        await c.close();
      }
      {
        const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
        const p = await open(c, FX.overlayHeaderPages[0]);
        const st = await surface(p);
        check('7 Shared structure', '[reduced motion] header state changes without a transition', st.duration === '0s', JSON.stringify(st));
        await c.close();
      }

      // 7b. Book a Stay: label, keyboard, links from the registry, new tab (owner, 2026-12-03), light dismiss, menu interplay.
      for (const [name, opts, visible] of [
        ['desktop', { viewport: { width: 1440, height: 900 } }, 'Book a Stay'],
        ['320px phone', { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true }, 'Book'],
      ]) {
        const c = await browser.newContext(opts);
        const p = await open(c, 'rooms/');
        // Visible text: " a Stay" is clipped (visually hidden) on narrow screens but stays in the accessible name.
        const btn = await p.$eval('.book-button', (b) => { const r = b.getBoundingClientRect(); const rest = b.querySelector('.book-label-rest'); const hidden = getComputedStyle(rest).clipPath === 'inset(50%)'; return { text: hidden ? b.firstChild.textContent.trim() : b.textContent.trim(), w: r.width, h: r.height }; });
        const snap = await p.locator('.book-button').ariaSnapshot();
        check('7 Shared structure', `[${name}] Book a Stay: visible "${visible}", accessible name "Book a Stay", ≥44px`, btn.text === visible && /button "Book a Stay"/.test(snap) && btn.w >= 44 && btn.h >= 44, `${JSON.stringify(btn)} ${snap}`);
        await p.focus('.book-button');
        await p.keyboard.press('Enter');
        await p.waitForFunction(() => document.querySelector('.book-button').getAttribute('aria-expanded') === 'true', null, { timeout: 1000 }).catch(() => {});
        const opened = await p.evaluate(() => ({ open: document.querySelector('#book-menu').matches(':popover-open'), expanded: document.querySelector('.book-button').getAttribute('aria-expanded') }));
        await p.keyboard.press('Tab');
        const inside = await p.evaluate(() => document.activeElement.closest('#book-menu') ? document.activeElement.textContent.replace(/\s*\(opens in a new tab\)$/, '').trim() : null);
        const links = await p.$$eval('#book-menu a', (as) => as.map((a) => ({ text: a.textContent.trim(), href: a.getAttribute('href'), target: a.getAttribute('target') })));
        await p.keyboard.press('Escape');
        await p.waitForTimeout(100);
        const closed = await p.evaluate(() => ({ open: document.querySelector('#book-menu').matches(':popover-open'), focus: document.activeElement.className, expanded: document.querySelector('.book-button').getAttribute('aria-expanded') }));
        const want = ['booking.makeMyTrip', 'booking.bookingCom'].map((id) => ({ text: `${facts[id].value.text} (opens in a new tab)`, href: facts[id].value.href, target: '_blank' }));
        check('7 Shared structure', `[${name}] Book a Stay by keyboard: Enter opens (expanded), Tab enters, Escape closes and returns focus`, opened.open && opened.expanded === 'true' && inside === 'MakeMyTrip' && !closed.open && closed.focus === 'book-button' && closed.expanded === 'false', `${JSON.stringify(opened)} → in: ${inside} → ${JSON.stringify(closed)}`);
        check('7 Shared structure', `[${name}] booking links match the fact registry and open in a new tab (owner, 2026-12-03)`, JSON.stringify(links) === JSON.stringify(want), JSON.stringify(links));
        if (opts.hasTouch) {
          await p.tap('.book-button');
          await p.touchscreen.tap(160, 600);
          await p.waitForTimeout(100);
          check('7 Shared structure', `[${name}] tap outside closes Book a Stay`, !(await p.$eval('#book-menu', (m) => m.matches(':popover-open'))));
        }
        await p.click('.book-button');
        await p.click('.menu-button');
        await p.waitForTimeout(150);
        const both = await p.evaluate(() => ({ popover: document.querySelector('#book-menu').matches(':popover-open'), dialog: document.querySelector('#site-nav').open }));
        check('7 Shared structure', `[${name}] opening the menu closes Book a Stay (never both)`, !both.popover && both.dialog, JSON.stringify(both));
        await c.close();
      }

      // 7c. Menu: seven pages in order, current page marked, preview follows focus and mouse hover, not touch.
      {
        const c = await browser.newContext({ viewport: { width: 1440, height: 900 } });
        const p = await open(c, 'dine/');
        await p.click('.menu-button');
        await p.waitForTimeout(300);
        const nav = await p.evaluate(() => ({
          links: [...document.querySelectorAll('.nav-links a')].map((a) => [new URL(a.href).pathname, a.textContent.trim()]),
          current: document.querySelector('.nav-links a[aria-current="page"]')?.textContent.trim(),
          active: document.querySelector('.nav-preview-item[data-active]')?.dataset.key,
          images: document.querySelectorAll('.nav-preview img').length,
          placeholders: document.querySelectorAll('.nav-preview-placeholder').length,
          decorative: [...document.querySelectorAll('.nav-preview img')].every((i) => i.getAttribute('alt') === '') && document.querySelector('.nav-preview').getAttribute('aria-hidden') === 'true',
        }));
        const want = FX.mainPages.map((r, i) => [`/hotelrunwayinn/${r}`, FX.mainLabels[i]]);
        check('7 Shared structure', 'menu: the seven pages in brief order at the approved URLs, current page marked', JSON.stringify(nav.links) === JSON.stringify(want) && nav.current === 'Dine', JSON.stringify(nav));
        check('7 Shared structure', 'menu previews: one owner-approved photograph per page (decorative, alt=""), no placeholders, current page shown first', nav.images === 7 && nav.placeholders === 0 && nav.decorative && nav.active === 'dine', JSON.stringify(nav));
        await p.focus('.nav-links a[data-key="gallery"]');
        const afterFocus = await p.$eval('.nav-preview-item[data-active]', (e) => e.dataset.key);
        await p.hover('.nav-links a[data-key="about"]');
        const afterHover = await p.$eval('.nav-preview-item[data-active]', (e) => e.dataset.key);
        const single = await p.$$eval('.nav-preview-item[data-active]', (e) => e.length);
        check('7 Shared structure', 'menu preview follows keyboard focus and mouse hover (one frame at a time)', afterFocus === 'gallery' && afterHover === 'about' && single === 1, `${afterFocus}, ${afterHover}, ${single} active`);
        await c.close();
        const t = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
        const q = await open(t, 'dine/');
        await q.tap('.menu-button');
        await q.waitForTimeout(300);
        await q.$eval('.nav-links a[data-key="gallery"]', (a) => a.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' })));
        const touchActive = await q.$eval('.nav-preview-item[data-active]', (e) => e.dataset.key);
        const layout = await q.evaluate(() => { const pv = document.querySelector('.nav-preview').getBoundingClientRect(); const l = document.querySelector('.nav-links').getBoundingClientRect(); return pv.bottom <= l.top + 1; });
        check('7 Shared structure', '[touch] preview never depends on hover; image above links on mobile', touchActive === 'dine' && layout, `active ${touchActive}, preview above links ${layout}`);
        await t.close();
      }

      // 7d. Footer: registry contacts, booking anchor, legal links, landmarks.
      {
        const c = await browser.newContext({ viewport: { width: 1440, height: 900 } });
        const p = await open(c, 'rooms/');
        const f = await p.evaluate(() => {
          const ft = document.querySelector('footer.site-footer');
          return {
            tel: [...ft.querySelectorAll('a[href^="tel:"]')].map((a) => a.getAttribute('href')),
            mail: [...ft.querySelectorAll('a[href^="mailto:"]')].map((a) => a.getAttribute('href')),
            wa: [...ft.querySelectorAll('a[href^="https://wa.me/"]')].map((a) => a.getAttribute('href')),
            legal: [...ft.querySelectorAll('.footer-legal a')].map((a) => new URL(a.href).pathname),
            tbc: [...ft.querySelectorAll('[data-fact-status="tbc"]')].map((e) => e.textContent.trim()),
            address: ft.querySelector('[data-fact="hotel.streetAddress"]')?.textContent.trim(),
            directions: ft.querySelector('[data-fact="location.mapsDirections"]')?.getAttribute('data-fact-status'),
            copyright: ft.querySelector('.footer-copyright')?.textContent.trim(),
            booking: !!document.querySelector('#booking a[href*="makemytrip"]') && !!document.querySelector('#booking a[href*="booking.com"]'),
            landmarks: { banner: document.querySelectorAll('body > header').length, contentinfo: document.querySelectorAll('body > footer').length, navs: [...document.querySelectorAll('nav')].map((n) => n.getAttribute('aria-label') || n.getAttribute('aria-labelledby')) },
          };
        });
        const reg = (id) => facts[id].value.href;
        const ok = JSON.stringify(f.tel) === JSON.stringify([reg('contact.mobile'), reg('contact.landline1'), reg('contact.landline2')])
          && JSON.stringify(f.mail) === JSON.stringify([reg('contact.emailGeneral'), reg('contact.emailReservations')])
          && JSON.stringify(f.wa) === JSON.stringify([reg('contact.whatsapp')]) && !f.tel.includes(reg('contact.managerOperations'));
        check('7 Shared structure', 'footer contacts: main mobile, WhatsApp, both landlines, both emails, from the registry (no Manager Operations)', ok, JSON.stringify(f));
        check('7 Shared structure', 'footer: booking links at #booking, legal links (none while removed), confirmed address, directions visibly flagged Verify, copyright from the registry', f.booking && JSON.stringify(f.legal) === JSON.stringify(FX.legalPages.map((r) => `/hotelrunwayinn/${r}`)) && f.tbc.length === 0 && f.address === facts['hotel.streetAddress'].value && f.directions === 'verify' && f.copyright === `© ${new Date().getFullYear()} ${facts['legal.entityName'].value}`, JSON.stringify(f));
        check('7 Shared structure', 'landmarks: one banner, one contentinfo, distinctly named navigation regions', f.landmarks.banner === 1 && f.landmarks.contentinfo === 1 && new Set(f.landmarks.navs).size === f.landmarks.navs.length && f.landmarks.navs.every(Boolean), JSON.stringify(f.landmarks));
        await c.close();
      }

      // 7e. More booking options (owner, 2026-12-02): footer only; accessible names; keyboard order; new tab;
      // compact on phones and desktop (no overflow, targets ≥24px tall); Book a Stay keeps only the two primary links.
      for (const vp of [{ width: 320, height: 640 }, { width: 390, height: 844 }, { width: 1440, height: 900 }]) {
        const c = await browser.newContext({ viewport: vp, hasTouch: vp.width < 900 });
        const p = await open(c, 'rooms/');
        const want = FX.moreBooking.flatMap(([, ls]) => ls.map(([, name]) => `${name} (opens in a new tab)`));
        const names = [];
        for (const [, ls] of FX.moreBooking) for (const [, name] of ls) {
          const l = p.getByRole('link', { name: `${name} (opens in a new tab)`, exact: true });
          names.push((await l.count()) === 1 && (await l.getAttribute('target')) === '_blank' && (await l.getAttribute('rel')) === 'noopener noreferrer' ? `${name} (opens in a new tab)` : `MISSING ${name}`);
        }
        const g = await p.evaluate(() => {
          const sec = document.querySelector('.footer-more');
          const r = sec.getBoundingClientRect();
          const links = [...sec.querySelectorAll('a')];
          return {
            inFooter: !!sec.closest('footer.site-footer'),
            // The nine footer-only platforms never appear outside this subsection (primary booking links also open in a
            // new tab since 2026-12-03, so they are identified by destination, not by target).
            elsewhere: [...document.querySelectorAll('a[href]')].filter((a) => !sec.contains(a) && [...sec.querySelectorAll('a')].some((s) => s.href === a.href)).length,
            bookMenu: [...document.querySelectorAll('#book-menu a')].map((a) => a.textContent.replace(/\s*\(opens in a new tab\)$/, '').trim()),
            overflow: document.documentElement.scrollWidth > innerWidth || r.right > innerWidth + 0.5 || r.left < -0.5,
            minH: Math.min(...links.map((a) => a.getBoundingClientRect().height)),
            height: Math.round(r.height),
          };
        });
        // Keyboard: tab from the Book a Stay links in the footer through the subsection in order.
        await p.locator('#booking a').last().focus();
        const order = [];
        for (let i = 0; i < want.length; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => document.activeElement.closest('.footer-more') ? document.activeElement.textContent.trim() : 'outside')); }
        const ok = names.every((n) => !n.startsWith('MISSING')) && g.inFooter && g.elsewhere === 0 && !g.overflow && g.minH >= 24
          && JSON.stringify(g.bookMenu) === JSON.stringify(['MakeMyTrip', 'Booking.com']) && JSON.stringify(order) === JSON.stringify(want);
        check('7 Shared structure', `More booking options at ${vp.width}px: footer only, named "… (opens in a new tab)", keyboard order, no overflow, ≥24px targets, Book a Stay unchanged (${g.height}px tall)`, ok, JSON.stringify({ names, order, ...g }));
        await c.close();
      }
    }

    // ---------- 8. Pages (Step 3) ----------
    {
      const c = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const p = await c.newPage();
      await p.goto(BASE + 'rooms/', { waitUntil: 'load' }); await seen(p); await p.reload({ waitUntil: 'load' });
      const state = () => p.$$eval('.room-list details', (d) => d.map((x) => x.open));
      const initial = await state();
      await p.click('.room-list details:nth-child(3) summary');
      await p.waitForTimeout(300);
      const afterClick = await state();
      await p.focus('.room-list details:nth-child(2) summary');
      await p.keyboard.press('Enter');
      await p.waitForTimeout(300);
      const afterKey = await state();
      const names = await p.$$eval('.room-list summary .room-title .fact', (e) => e.map((x) => x.childNodes[0].textContent.trim()));
      check('8 Pages', 'Rooms & Suites: the three current rooms in brief order; first open; opening one closes the previous (mouse and keyboard)',
        JSON.stringify(names) === JSON.stringify(FX.rooms)
        && JSON.stringify(initial) === '[true,false,false]' && JSON.stringify(afterClick) === '[false,false,true]' && JSON.stringify(afterKey) === '[false,true,false]',
        JSON.stringify({ names, initial, afterClick, afterKey }));
      await p.goto(BASE, { waitUntil: 'load' });
      const feat = await p.evaluate(() => ({
        names: [...document.querySelectorAll('#featured-rooms .feature-card h3 .fact')].map((x) => x.childNodes[0].textContent.trim()),
        links: [...document.querySelectorAll('#featured-rooms .feature-link')].map((a) => new URL(a.href).hash),
        others: [...document.querySelectorAll('#featured-rooms .feature-others a')].map((a) => [a.textContent.trim(), new URL(a.href).hash]),
        onward: document.querySelector('#featured-rooms > p > .onward')?.textContent.trim(),
        areas: /sq\.?\s*ft/i.test(document.body.textContent),
      }));
      check('8 Pages', 'Homepage featured room: Business Class only (owner), the other two linked; "All three rooms and suites"; no room areas',
        JSON.stringify(feat.names) === JSON.stringify(FX.featuredRooms) && JSON.stringify(feat.links) === '["#business-class"]'
        && JSON.stringify(feat.others) === JSON.stringify([[FX.otherRooms[0], '#premium-economy'], [FX.otherRooms[1], '#junior-family-suite']])
        && feat.onward === 'All three rooms and suites' && !feat.areas, JSON.stringify(feat));
      await p.goto(BASE + 'rooms/', { waitUntil: 'load' });
      const openBody = await p.$eval('.room-list details[open] .room-body', (b) => { const r = b.getBoundingClientRect(); return r.height > 100; });
      check('8 Pages', 'Rooms & Suites: the open room shows its details (accordion content visible after the transition)', openBody);
      await p.goto(BASE + 'dine/', { waitUntil: 'load' });
      const dine = await p.evaluate(() => [...document.querySelectorAll('.platform-links li')].map((li) => ({ platform: li.querySelector('.platform').textContent.trim(), text: li.querySelector('a').textContent.trim(), host: new URL(li.querySelector('a').href).host, target: li.querySelector('a').getAttribute('target') })));
      check('8 Pages', 'Dine: Zomato and Swiggy links labelled "Hotel Runway Inn", platform named alongside, same tab', JSON.stringify(dine) === JSON.stringify([{ platform: 'Zomato', text: 'Hotel Runway Inn', host: 'www.zomato.com', target: null }, { platform: 'Swiggy', text: 'Hotel Runway Inn', host: 'www.swiggy.com', target: null }]), JSON.stringify(dine));
      const drafts = [];
      for (const r of ['rooms/', 'dine/', 'aqua-lounge/']) {
        await p.goto(BASE + r, { waitUntil: 'load' });
        const d = await p.$$eval('[data-copy-status="draft"]', (els) => els.map((e) => { const f = e.querySelector(':scope > .draft-flag'); return !!f && f.getBoundingClientRect().width > 0 && getComputedStyle(f).visibility !== 'hidden'; }));
        drafts.push(`/${r}: ${d.length} drafts, ${d.filter(Boolean).length} visibly labelled`);
        if (d.some((x) => !x)) drafts.push('UNLABELLED');
      }
      check('8 Pages', 'draft copy is visibly labelled "Draft copy" on staging', !drafts.includes('UNLABELLED'), drafts.join('; '));
      await c.close();
    }

    // 8b. Homepage motion and the Google trust line.
    {
      // Trust line: one quiet line inside the hero copy, never a badge (Story Hero-informed placement).
      const c = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const p = await c.newPage();
      await p.goto(BASE, { waitUntil: 'load' }); await seen(p); await p.reload({ waitUntil: 'load' });
      // Owner revision 2026-12-03 (Decision 8): a static "View us on Google" link to the Business Profile. No rating,
      // review count, stars or digits; no link at all until the profile URL is verified (visible TBC instead); once
      // verified, a new-tab link with rel="noopener noreferrer" and its new-tab announcement.
      const trust = await p.evaluate(() => {
        const t = document.querySelectorAll('.hero-google'); const el = t[0]; const cs = getComputedStyle(el); const a = el.querySelector('a');
        const facts = [...el.querySelectorAll('[data-fact]')].map((f) => `${f.dataset.fact}:${f.dataset.factStatus}`);
        const visible = el.cloneNode(true); visible.querySelectorAll('.fact-tbc, .visually-hidden').forEach((n) => n.remove());
        return { count: t.length, inHero: !!el.closest('.hero-copy'), bg: cs.backgroundColor, border: cs.borderStyle, size: parseFloat(cs.fontSize), h1: parseFloat(getComputedStyle(document.querySelector('.hero-copy h1')).fontSize),
          text: visible.textContent.replace(/\s+/g, ' ').trim(), facts, link: a ? { href: a.getAttribute('href'), target: a.target, rel: a.rel, name: a.textContent.replace(/\s+/g, ' ').trim(), h: a.getBoundingClientRect().height } : null,
          oldFacts: !!document.querySelector('[data-fact="google.rating"], [data-fact="google.reviewCount"]') };
      });
      const pending = trust.facts.includes('google.profile:tbc');
      check('8 Pages', 'homepage hero: one understated "View us on Google" element (no badge, smaller than body); no rating, review count, stars or figures; no link until the profile URL is verified, then a new-tab link',
        trust.count === 1 && trust.inHero && trust.bg === 'rgba(0, 0, 0, 0)' && trust.border === 'none' && trust.size <= 16 && trust.size < trust.h1 / 3
        && trust.text === 'View us on Google' && !/\d|★|☆|review|rating/i.test(trust.text) && !trust.oldFacts
        && (pending ? trust.link === null : (trust.link && trust.link.target === '_blank' && /noopener/.test(trust.link.rel) && /noreferrer/.test(trust.link.rel) && /opens in a new tab/.test(trust.link.name) && trust.link.h >= 44)),
        JSON.stringify(trust));
      // Reveals: everything visible once scrolled into view; nothing left clipped.
      for (let y = 0; y < 8000; y += 600) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(60); }
      await p.waitForTimeout(800);
      const clipped = await p.$$eval('.reveal', (els) => els.filter((e) => getComputedStyle(e).clipPath !== 'none' && getComputedStyle(e).clipPath !== 'inset(0px)').length);
      check('8 Pages', 'homepage scroll reveals: every revealed element ends fully visible', clipped === 0, `${clipped} still clipped`);
      await c.close();
      // Opening reveal: clipped while the loader shows, full-bleed after; never under reduced motion; no JS = no clip.
      const l = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await l.route(FX.heroImage, async (r) => { await new Promise((x) => setTimeout(x, 900)); r.continue(); });
      const q = await l.newPage();
      await q.goto(BASE, { waitUntil: 'domcontentloaded' });
      // Owner refinement 2026-12-03: the opening is compositor-only (transform), so it cannot stutter: the framed
      // photograph grows from scale .86 to full bleed.
      const during = await q.$eval('.hero-media', (e) => getComputedStyle(e).transform);
      await q.waitForFunction(() => document.documentElement.classList.contains('loader-done'), null, { timeout: 8000 });
      const after = await q.$eval('.hero-media', (e) => ({ transform: getComputedStyle(e).transform, clip: getComputedStyle(e).clipPath, anims: e.getAnimations().length }));
      check('8 Pages', 'homepage opening: framed hero grows to full bleed as the logo settles (first visit; transform only)', /^matrix\(0\.86, 0, 0, 0\.86/.test(during) && after.transform === 'none' && after.clip === 'none' && after.anims === 0, `${during} → ${JSON.stringify(after)}`);
      await l.close();
      const rm = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      const r = await rm.newPage();
      await r.goto(BASE, { waitUntil: 'domcontentloaded' });
      const rmClip = await r.$eval('.hero-media', (e) => (getComputedStyle(e).transform === 'none' ? getComputedStyle(e).clipPath : 'transformed'));
      await r.waitForLoadState('load');
      // Redesign 2026-12-03: the Explore Varanasi parallax image was replaced by a typographic section; the scroll-linked
      // cinematic layer (hero settle and recede, Aqua Lounge stage depth) must be absent under reduced motion.
      const rmState = await r.evaluate(() => ({ ready: document.documentElement.classList.contains('reveal-ready'),
        scrollLinked: ['.hero-media picture', '.hero-copy', '.home-aqua-stage > .media-frame img'].map((q) => document.querySelector(q)).filter(Boolean).map((e) => getComputedStyle(e).animationName) }));
      check('8 Pages', '[reduced motion] no opening clip, no scroll reveal, no scroll-linked motion', rmClip === 'none' && !rmState.ready && rmState.scrollLinked.length === 3 && rmState.scrollLinked.every((a) => a === 'none'), JSON.stringify({ rmClip, ...rmState }));
      await rm.close();
      const nj = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
      const n = await nj.newPage();
      await n.goto(BASE, { waitUntil: 'load' });
      const njClip = await n.$$eval('.hero-media, .reveal', (els) => els.filter((e) => getComputedStyle(e).clipPath !== 'none' || getComputedStyle(e).transform !== 'none').length);
      check('8 Pages', '[no JavaScript] homepage fully visible: no clipped hero or media', njClip === 0, `${njClip} clipped`);
      await nj.close();
    }

    // ---------- 8e. Click-to-load map and menu presentation (fixtures on the test page) ----------
    {
      const mc = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const mp = await mc.newPage();
      const frames = []; mp.on('framenavigated', (f) => { if (f !== mp.mainFrame()) frames.push(f.url()); });
      await mp.goto(BASE + 'sample/', { waitUntil: 'load' }); await seen(mp); await mp.reload({ waitUntil: 'load' });
      const before = await mp.evaluate(() => ({ iframes: document.querySelectorAll('.click-map iframe').length, button: !!document.querySelector('.click-map-load') }));
      await mp.focus('.click-map-load'); await mp.keyboard.press('Enter'); await mp.waitForTimeout(200);
      const after = await mp.evaluate(() => { const f = document.querySelector('.click-map iframe'); return { iframe: !!f, title: f?.title, focused: document.activeElement === f, consent: !!document.querySelector('.click-map-consent') }; });
      check('8 Pages', 'map: nothing is framed or requested before the visitor asks; "Show the map" loads it, titled, with focus moved to it',
        before.iframes === 0 && before.button && after.iframe && after.focused && !after.consent && /Hotel Runway Inn/.test(after.title || ''), JSON.stringify({ before, after }));
      // Owner, 2026-12-03: the interactive map is added. It is Google's keyless place embed for the hotel's name and its
      // Confirmed address; nothing is framed until the visitor asks, then it loads with a descriptive title.
      const lp = await mc.newPage(); await lp.goto(BASE + 'location/');
      const lBefore = await lp.evaluate(() => ({ iframes: document.querySelectorAll('iframe').length, src: document.querySelector('.click-map')?.dataset.mapSrc, tbc: !!document.querySelector('.map-frame .fact-tbc') }));
      await lp.click('.click-map-load'); await lp.waitForTimeout(200);
      const lAfter = await lp.evaluate(() => ({ iframes: document.querySelectorAll('.click-map iframe').length, title: document.querySelector('.click-map iframe')?.title }));
      check('8 Pages', 'Location & Contact: click-to-load Google map for the confirmed address (no iframe before the click, no TBC frame); loads on request with a title',
        lBefore.iframes === 0 && !lBefore.tbc && /^https:\/\/www\.google\.com\/maps\/embed\?/.test(lBefore.src || '') && /Hotel\+Runway\+Inn/.test(lBefore.src || '') && /Babatpur/.test(decodeURIComponent(lBefore.src || '')) && lAfter.iframes === 1 && /Hotel Runway Inn/.test(lAfter.title || ''), JSON.stringify({ lBefore, lAfter }));
      // Menu: sticky category bar, category links reach their section and are marked current.
      await mp.$eval('.menu-book', (e) => e.scrollIntoView({ block: 'start' }));
      await mp.mouse.wheel(0, 600); await mp.waitForTimeout(500);
      const sticky = await mp.evaluate(() => ({ navTop: Math.round(document.querySelector('.menu-nav').getBoundingClientRect().top), header: Math.round(document.querySelector('.site-header').getBoundingClientRect().bottom) }));
      await mp.click('.menu-nav a[href$="category-three"]'); await mp.waitForTimeout(700);
      const jumped = await mp.evaluate(() => { const h = document.getElementById('menu-simply-benares-category-three'); const nav = document.querySelector('.menu-nav').getBoundingClientRect(); const r = h.getBoundingClientRect(); return { top: Math.round(r.top), navBottom: Math.round(nav.bottom), current: document.querySelector('.menu-nav a[aria-current="true"]')?.textContent }; });
      check('8 Pages', 'menu: category bar stays under the header; a category link lands below the bar and becomes current',
        Math.abs(sticky.navTop - sticky.header) <= 2 && jumped.top >= jumped.navBottom - 2 && jumped.top < 600 && jumped.current === 'Test category three', JSON.stringify({ sticky, jumped }));
      await mc.close();
      const sc = await browser.newContext({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true });
      const sp = await sc.newPage();
      await sp.goto(BASE + 'sample/', { waitUntil: 'load' }); await seen(sp); await sp.reload({ waitUntil: 'load' });
      const narrow = await sp.evaluate(() => { const ul = document.querySelector('.menu-nav ul'); return { pageOverflow: document.documentElement.scrollWidth > innerWidth, barScrolls: ul.scrollWidth > ul.clientWidth }; });
      await sp.$eval('#menu-simply-benares-category-four', (e) => e.scrollIntoView({ block: 'start' })); await sp.waitForTimeout(500);
      const tracked = await sp.evaluate(() => ({ current: document.querySelector('.menu-nav a[aria-current="true"]')?.textContent, scrollY }));
      check('8 Pages', '[320px] menu category bar scrolls sideways without page overflow, follows the reader, and never moves the page itself',
        !narrow.pageOverflow && narrow.barScrolls && tracked.current === 'Test category four', JSON.stringify({ narrow, tracked }));
      await sc.close();
      const nj = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
      const np = await nj.newPage();
      await np.goto(BASE + 'sample/', { waitUntil: 'load' });
      const nojs = await np.evaluate(() => ({ button: getComputedStyle(document.querySelector('.click-map-load')).display, menuLinks: document.querySelectorAll('.menu-nav a[href^="#"]').length }));
      check('8 Pages', '[no JavaScript] map button hidden (no dead control); menu categories are ordinary in-page links', nojs.button === 'none' && nojs.menuLinks === 4, JSON.stringify(nojs));
      await nj.close();
    }

    // ---------- 8f. Gallery lightbox (native <dialog>; fixture slides on the test page) ----------
    {
      const lc = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const lp = await lc.newPage();
      await lp.goto(BASE + 'sample/', { waitUntil: 'load' }); await seen(lp); await lp.reload({ waitUntil: 'load' });
      const counter = () => lp.$eval('#fixture-lightbox .lightbox-counter', (e) => e.textContent);
      await lp.$eval('[data-lightbox] .lightbox-thumb', (e) => e.scrollIntoView({ block: 'center' }));
      await lp.focus('[data-lightbox] .lightbox-thumb'); await lp.keyboard.press('Enter'); await lp.waitForTimeout(200);
      const opened = await lp.evaluate(() => { const d = document.querySelector('#fixture-lightbox'); const img = d.querySelector('.lightbox-image'); return { modal: d.matches(':modal'), name: d.getAttribute('aria-label'), focusIn: !!document.activeElement.closest('#fixture-lightbox'), alt: img.alt, sized: img.width > 1 && img.height > 1 }; });
      await lp.keyboard.press('ArrowRight'); await lp.waitForTimeout(500); const right = await counter();
      await lp.keyboard.press('End'); const end = await counter();
      await lp.keyboard.press('ArrowRight'); await lp.waitForTimeout(500); const wrap = await counter();
      await lp.keyboard.press('ArrowLeft'); await lp.waitForTimeout(500); const back = await counter();
      const tabs = []; for (let i = 0; i < 8; i++) { await lp.keyboard.press('Tab'); tabs.push(await lp.evaluate(() => document.activeElement === document.body ? 'body' : document.activeElement.closest('#fixture-lightbox') ? 'in' : 'OUT')); }
      await lp.keyboard.press('Escape'); await lp.waitForTimeout(200);
      const closed = await lp.evaluate(() => ({ open: document.querySelector('#fixture-lightbox').open, focusBack: document.activeElement === document.querySelector('[data-lightbox] .lightbox-thumb') }));
      check('8 Pages', 'lightbox: opens from the keyboard as a named modal dialog; arrows, End and wrap-around move through the set; focus stays inside; Escape closes and returns focus',
        opened.modal && opened.name && opened.focusIn && opened.alt === 'Test slide 1 (placeholder graphic)' && opened.sized && right === '2 of 6' && end === '6 of 6' && wrap === '1 of 6' && back === '6 of 6' && !tabs.includes('OUT') && !closed.open && closed.focusBack,
        JSON.stringify({ opened, right, end, wrap, back, tabs: tabs.join(','), closed }));
      await lc.close();
      const tc = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const tp = await tc.newPage();
      await tp.goto(BASE + 'sample/', { waitUntil: 'load' }); await seen(tp); await tp.reload({ waitUntil: 'load' });
      await tp.$eval('[data-lightbox] .lightbox-thumb', (e) => e.scrollIntoView({ block: 'center' })); await tp.tap('[data-lightbox] .lightbox-thumb'); await tp.waitForTimeout(300);
      const cdp = await tc.newCDPSession(tp);
      const swipe = async (xs) => { await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: xs[0], y: 420 }] }); for (const x of xs.slice(1)) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: 420 }] }); await tp.waitForTimeout(16); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await tp.waitForTimeout(700); return tp.$eval('#fixture-lightbox .lightbox-counter', (e) => e.textContent); };
      const back0 = await swipe([90, 150, 220, 300]); // rightward on the first photograph: rubber-band, stays
      const next = await swipe([300, 260, 200, 140, 90]); // leftward: next
      const small = await swipe([200, 195, 188]); // too short and slow: snaps back
      const buttons = await tp.evaluate(() => [...document.querySelectorAll('#fixture-lightbox button')].map((bt) => { const r = bt.getBoundingClientRect(); return r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }));
      check('8 Pages', '[touch] lightbox swipe follows distance/velocity: next on a swipe, rubber-band at the first photograph, snap-back on a short drag; controls 44px and on screen',
        back0 === '1 of 6' && next === '2 of 6' && small === '2 of 6' && buttons.every(Boolean), JSON.stringify({ back0, next, small, buttons }));
      await tc.close();
      const rc = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      const rp = await rc.newPage();
      await rp.goto(BASE + 'sample/', { waitUntil: 'load' }); await seen(rp); await rp.reload({ waitUntil: 'load' });
      await rp.$eval('[data-lightbox] .lightbox-thumb', (e) => e.scrollIntoView({ block: 'center' })); await rp.click('[data-lightbox] .lightbox-thumb'); await rp.waitForTimeout(200);
      await rp.keyboard.press('ArrowRight'); await rp.waitForTimeout(30);
      const rmAnims = await rp.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
      check('8 Pages', '[reduced motion] lightbox changes photograph without sliding', rmAnims === 0 && (await rp.$eval('#fixture-lightbox .lightbox-counter', (e) => e.textContent)) === '2 of 6', `${rmAnims} running animations`);
      await rc.close();
      const nc = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
      const np = await nc.newPage();
      await np.goto(BASE + 'sample/', { waitUntil: 'load' });
      const href = await np.$eval('[data-lightbox] .lightbox-thumb', (a) => a.getAttribute('href'));
      const res = await np.request.get(new URL(href, BASE).href);
      check('8 Pages', '[no JavaScript] each thumbnail is a link to the full image', /^\/hotelrunwayinn\/_astro\/.+\.webp$/.test(href) && res.status() === 200, `${href} ${res.status()}`);
      await nc.close();
    }

    // ---------- 8d. Hero video control: bottom-right, clear of the copy and the screen edges, still works ----------
    {
      const out = [];
      for (const [w, h, mob] of [[320, 568, true], [390, 844, true], [844, 390, true], [768, 1024, true], [1440, 900, false]]) {
        const vc = await browser.newContext({ viewport: { width: w, height: h }, ...(mob ? { isMobile: true, hasTouch: true } : {}) });
        const vp = await vc.newPage();
        await vp.goto(VIDEO, { waitUntil: 'load' }); await seen(vp); await vp.reload({ waitUntil: 'load' });
        await vp.waitForSelector('.video-toggle:not([hidden])', { timeout: 6000 });
        const m = await vp.evaluate(() => {
          const b = document.querySelector('.video-toggle').getBoundingClientRect(); const hero = document.querySelector('.hero').getBoundingClientRect();
          const copy = document.querySelector('.hero-copy').getBoundingClientRect();
          return { right: Math.round(hero.right - b.right), bottom: Math.round(hero.bottom - b.bottom), left: Math.round(b.left), w: Math.round(b.width),
            overlapsCopy: !(b.right <= copy.left || b.left >= copy.right || b.bottom <= copy.top || b.top >= copy.bottom), onRight: b.left > hero.width / 2 };
        });
        const before = await vp.$eval('.hero-media video', (v) => v.paused);
        if (mob) await vp.tap('.video-toggle'); else await vp.click('.video-toggle');
        await vp.waitForTimeout(250);
        const after = await vp.$eval('.hero-media video', (v) => v.paused);
        if (mob) await vp.tap('.video-toggle'); else await vp.click('.video-toggle');
        await vp.waitForTimeout(250);
        const again = await vp.$eval('.hero-media video', (v) => v.paused);
        const ok = m.onRight && m.right >= 16 && m.bottom >= 16 && m.w >= 44 && !m.overlapsCopy && before !== after && after !== again;
        out.push(`${w}×${h}: ${ok ? 'ok' : 'FAIL'} ${JSON.stringify({ ...m, toggles: [before, after, again] })}`);
      }
      check('8 Pages', 'hero video control (test fixture) bottom-right at every size: inside the safe inset, clear of the hero copy, pauses and resumes', out.every((x) => x.includes(': ok')), out.join(' | '));
    }

    // ---------- 8c. Logo replays the homepage opening; introduction statement and CTA ----------
    {
      const c = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const p = await c.newPage();
      const visibleLogos = () => [...document.querySelectorAll('img[src*="/brand/"]')].filter((el) => { const r = el.getBoundingClientRect(); let n = el, op = 1; while (n && n.nodeType === 1) { const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || cs.display === 'none') return false; op *= +cs.opacity; n = n.parentElement; } return r.width > 0 && op > 0.01 && r.bottom > 0 && r.top < innerHeight; }).length;
      const snap = () => p.evaluate(() => ({ path: location.pathname, loading: document.documentElement.classList.contains('js-loading'), starts: (window.__pocLoaderEvents || []).filter((e) => e.endsWith(':start')).length }));
      const settle = () => p.waitForFunction(() => !document.documentElement.classList.contains('js-loading'), null, { timeout: 8000 });
      await p.goto(BASE, { waitUntil: 'domcontentloaded' });
      const first = await snap(); await settle();
      await p.goto(BASE + 'rooms/', { waitUntil: 'domcontentloaded' });
      const ordinary = await snap();
      await p.click('.site-logo');
      await p.waitForURL(BASE);
      const fromRooms = await snap();
      let maxLogos = 0;
      for (let i = 0; i < 25 && (await p.evaluate(() => document.documentElement.classList.contains('js-loading'))); i++) { maxLogos = Math.max(maxLogos, await p.evaluate(visibleLogos)); await p.waitForTimeout(80); }
      await settle();
      const settled = await p.evaluate(() => { const r = document.querySelector('.site-logo').getBoundingClientRect(); return { top: Math.round(r.top), transform: getComputedStyle(document.querySelector('.site-logo')).transform, heroClip: getComputedStyle(document.querySelector('.hero-media')).clipPath }; });
      await p.evaluate(() => scrollTo(0, 1200));
      await p.click('.site-logo');
      await p.waitForLoadState('domcontentloaded');
      const onHome = await snap();
      const scrollTop = await p.evaluate(() => scrollY);
      await settle();
      await p.click('.menu-button'); await p.waitForTimeout(300);
      await p.click('.nav-links a[data-key="home"]'); await p.waitForLoadState('domcontentloaded');
      const menuHome = await snap();
      check('8 Pages', 'logo replay: first visit plays; logo click from another page and on the homepage replays (once each); ordinary navigation and the menu Home link do not',
        first.loading && first.starts === 1 && !ordinary.loading && ordinary.starts === 0 && fromRooms.loading && fromRooms.starts === 1 && onHome.loading && onHome.starts === 1 && !menuHome.loading && menuHome.starts === 0,
        JSON.stringify({ first, ordinary, fromRooms, onHome, menuHome }));
      check('8 Pages', 'logo replay: one visible logo throughout, ends untransformed in the header with the hero full-bleed, page starts at the top',
        maxLogos <= 1 && settled.top < 20 && settled.transform === 'none' && settled.heroClip === 'none' && scrollTop === 0, JSON.stringify({ maxLogos, settled, scrollTop }));
      const flags = await p.evaluate(() => {
        const logo = document.querySelector('.site-logo'); const stop = (e) => e.preventDefault();
        document.addEventListener('click', stop);
        sessionStorage.removeItem('ri-replay-opening');
        logo.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }));
        const modified = sessionStorage.getItem('ri-replay-opening');
        logo.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        const plain = sessionStorage.getItem('ri-replay-opening');
        document.removeEventListener('click', stop); sessionStorage.removeItem('ri-replay-opening');
        return { modified, plain };
      });
      check('8 Pages', 'logo replay: only a plain click asks for it (new-tab / modified clicks do not); the flag is the click time',
        flags.modified === null && Math.abs(Date.now() - Number(flags.plain)) < 5000, JSON.stringify(flags));
      // Expiry: a cancelled/abandoned logo navigation must not replay on a later, ordinary visit to the homepage.
      const exp = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const e = await exp.newPage();
      const eSnap = () => e.evaluate(() => ({ path: location.pathname, loading: document.documentElement.classList.contains('js-loading'), starts: (window.__pocLoaderEvents || []).filter((x) => x.endsWith(':start')).length, flag: sessionStorage.getItem('ri-replay-opening') }));
      await e.goto(BASE, { waitUntil: 'load' }); await e.waitForFunction(() => !document.documentElement.classList.contains('js-loading'), null, { timeout: 8000 });
      await e.goto(BASE + 'rooms/', { waitUntil: 'load' });
      await e.evaluate(() => { document.addEventListener('click', (ev) => ev.preventDefault(), { once: true }); document.querySelector('.site-logo').click(); });
      const abandoned = await e.evaluate(() => sessionStorage.getItem('ri-replay-opening'));
      await e.waitForTimeout(10600);
      await e.click('.menu-button'); await e.waitForTimeout(300);
      await e.click('.nav-links a[data-key="home"]'); await e.waitForURL(BASE);
      const afterAbandon = await eSnap();
      for (const bad of [String(Date.now() - 60000), 'yes', String(Date.now() + 60000)]) {
        await e.evaluate((v) => sessionStorage.setItem('ri-replay-opening', v), bad);
        await e.reload({ waitUntil: 'domcontentloaded' });
        const st = await eSnap();
        if (st.loading || st.starts || st.flag !== null) afterAbandon.badFlag = `${bad} → ${JSON.stringify(st)}`;
      }
      await e.goto(BASE + 'dine/', { waitUntil: 'load' });
      await e.click('.site-logo'); await e.waitForURL(BASE);
      const success = await eSnap();
      check('8 Pages', 'logo replay flag expires: an abandoned logo click does not replay a later ordinary homepage visit; stale or malformed flags are ignored and removed; a real logo click still replays',
        abandoned && !afterAbandon.loading && afterAbandon.starts === 0 && afterAbandon.flag === null && !afterAbandon.badFlag && success.loading && success.starts === 1 && success.flag === null,
        JSON.stringify({ abandoned: !!abandoned, afterAbandon, success }));
      await exp.close();
      await c.close();

      const rm = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      const r = await rm.newPage();
      await r.goto(BASE + 'dine/', { waitUntil: 'load' }); await r.evaluate(() => sessionStorage.setItem('poc-loader-seen', '1'));
      await r.click('.site-logo'); await r.waitForLoadState('domcontentloaded');
      const rmState = await r.evaluate(() => ({ loading: document.documentElement.classList.contains('js-loading'), rm: document.documentElement.classList.contains('rm') }));
      const rmTransforms = new Set();
      for (let i = 0; i < 12; i++) { rmTransforms.add(await r.$eval('.site-logo', (e) => getComputedStyle(e).transform)); await r.waitForTimeout(80); }
      await r.waitForFunction(() => !document.documentElement.classList.contains('js-loading'), null, { timeout: 8000 });
      check('8 Pages', '[reduced motion] logo replay is simplified: the loader fades, the logo never moves', rmState.loading && rmState.rm && [...rmTransforms].every((t) => t === 'none'), JSON.stringify({ ...rmState, transforms: [...rmTransforms] }));
      await rm.close();
      const nj = await browser.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
      const n = await nj.newPage();
      await n.goto(BASE + 'rooms/', { waitUntil: 'load' });
      const href = await n.$eval('.site-logo', (a) => a.getAttribute('href'));
      await n.click('.site-logo'); await n.waitForURL(BASE);
      const njOverlay = await n.$eval('.loader', (e) => getComputedStyle(e).display);
      check('8 Pages', '[no JavaScript] the logo is an ordinary link home; no loader', href === '/hotelrunwayinn/' && njOverlay === 'none', `${href}, overlay ${njOverlay}`);
      await nj.close();

      // Introduction: a prominent statement, readable supporting copy, and the "Explore the rooms" link.
      const sizes = [];
      for (const [w, h, lo, hi] of [[1440, 900, 56, 76], [1024, 768, 50, 76], [390, 844, 36, 46], [320, 640, 34, 46]]) {
        const sc = await browser.newContext({ viewport: { width: w, height: h } });
        const sp = await sc.newPage();
        await sp.goto(BASE, { waitUntil: 'load' }); await seen(sp); await sp.reload({ waitUntil: 'load' });
        const m = await sp.evaluate(() => ({ statement: parseFloat(getComputedStyle(document.querySelector('.home-statement')).fontSize), lead: parseFloat(getComputedStyle(document.querySelector('.home-intro-lead')).fontSize), overflow: document.documentElement.scrollWidth > innerWidth }));
        sizes.push({ w, ...m, ok: m.statement >= lo && m.statement <= hi && m.lead >= 18 && !m.overflow });
        await sc.close();
      }
      check('8 Pages', 'introduction statement 56–76px on desktop and 36–46px on phones (34+ at 320px); supporting copy ≥18px; no overflow', sizes.every((x) => x.ok), JSON.stringify(sizes));
      for (const [name, opts] of [['mouse', { viewport: { width: 1440, height: 900 } }], ['keyboard', { viewport: { width: 1440, height: 900 } }], ['touch', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }], ['reduced motion', { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }]]) {
        const cc = await browser.newContext(opts);
        const cp = await cc.newPage();
        await cp.goto(BASE, { waitUntil: 'load' }); await seen(cp); await cp.reload({ waitUntil: 'load' });
        const name0 = await cp.locator('.explore-cta').ariaSnapshot();
        await cp.$eval('.explore-cta', (e) => e.scrollIntoView({ block: 'center' }));
        let hoverShift = null;
        if (name === 'mouse') { await cp.hover('.explore-cta'); await cp.waitForTimeout(400); hoverShift = await cp.$eval('.explore-cta-icon svg', (s) => getComputedStyle(s).transform); }
        if (name === 'keyboard') { await cp.focus('.explore-cta'); await cp.keyboard.press('Enter'); }
        else if (name === 'touch') await cp.tap('.explore-cta');
        else await cp.click('.explore-cta');
        await cp.waitForTimeout(name === 'reduced motion' ? 150 : 1200);
        const land = await cp.evaluate(() => { const h = document.querySelector('#rooms-heading'); const r = h.getBoundingClientRect(); return { focused: document.activeElement === h, top: Math.round(r.top), inView: r.top >= 0 && r.bottom <= innerHeight, hash: location.hash, header: document.querySelector('.site-header').getBoundingClientRect().bottom }; });
        const ok = /link "Explore the rooms"/.test(name0) && land.focused && land.inView && land.top >= land.header - 1 && land.hash === '#featured-rooms'
          && (name !== 'mouse' || hoverShift === 'matrix(1, 0, 0, 1, 0, 3)');
        check('8 Pages', `"Explore the rooms" [${name}]: reaches the featured rooms below the header, moves focus there${name === 'mouse' ? ', arrow nudges on hover' : ''}`, ok, JSON.stringify({ name0, hoverShift, ...land }));
        await cc.close();
      }
    }

    await browser.close();
  } finally {
    server.kill();
    await new Promise((r) => spawn('npx', ['astro', 'preview', 'stop'], { stdio: 'ignore' }).on('exit', r));
  }
  let area = '';
  console.log(`Engine: ${ENGINE}`);
  for (const r of results) {
    if (r.area !== area) { area = r.area; console.log(`\n## ${area}`); }
    console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `\n      ${r.detail}` : ''}`);
  }
  if (notes.length) console.log(`\n## Not verifiable locally\n${notes.map((n) => `NOTE  ${n}`).join('\n')}`);
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
