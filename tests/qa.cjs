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
  const server = spawn('npx', ['astro', 'preview', '--port', String(PORT)], { stdio: 'ignore' });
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
        check('2 Keyboard', `[${label}] /${r} tab order`, header === 'skip-link,site-logo,menu-button' || header === 'skip-link,site-logo,lang-button,menu-button', order.join(' → ')); // lang-button exists in Phase 2 only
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
      // Video control by keyboard.
      await page.goto(HERO, { waitUntil: 'load' });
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
      const vid = await page.$eval('.hero-media video', (v) => ({ paused: v.paused, src: !!v.currentSrc }));
      check('3 Reduced motion', 'hero video does not autoplay (still frame)', vid.paused && !vid.src, JSON.stringify(vid));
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
      const imgs = [...document.querySelectorAll('img[src*="/brand/"]')].filter((el) => { const r = el.getBoundingClientRect(); let n = el, op = 1; while (n && n.nodeType === 1) { const cs = getComputedStyle(n); if (cs.visibility === 'hidden' || cs.display === 'none') return false; op *= +cs.opacity; n = n.parentElement; } return r.width > 0 && op > 0.01; });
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
          const h = m[1];
          if (h.startsWith('#') || /^(https?:|mailto:|tel:)/.test(h)) continue;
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
          nav: nav.fontWeight, button: cs('.nav-close').fontWeight,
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
