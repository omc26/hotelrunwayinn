// Static audit of every built page in dist/ (no browser; runs in about a second). Rules apply to whatever
// pages exist, so they cover real pages as they are added, without edits here.
// Run: npm run build && npm run test:site
const fs = require('node:fs');
const path = require('node:path');
const FX = require('./fixtures.cjs');

const DIST = 'dist';
const BASE = '/hotelrunwayinn/';
const SITE = 'https://omc26.github.io';
const results = [];
const check = (area, name, ok, detail = '') => results.push({ area, name, ok: !!ok, detail });

const files = fs.readdirSync(DIST, { recursive: true }).map((f) => f.split(path.sep).join('/'));
const pages = files.filter((f) => f.endsWith('.html') && !f.startsWith('pagefind/'));
const read = (f) => fs.readFileSync(path.join(DIST, f), 'utf8');
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'g'))].map((m) => m[0]);
const urlOf = (f) => BASE + f.replace(/index\.html$/, '').replace(/^404\.html$/, '404/');
// Resolve a base-absolute URL to a file in dist/ (directory URLs → index.html).
const exists = (u) => {
  const rel = decodeURIComponent(u.split(/[?#]/)[0]).slice(BASE.length);
  return [rel, `${rel}index.html`, `${rel}/index.html`].some((p) => files.includes(p.replace(/^\//, '')) || (p === 'index.html' && files.includes('index.html')));
};

const stage = (html) => html.match(/<html\b[^>]*data-stage="([^"]+)"/)?.[1];
// Page kind (BaseLayout `kind`): 'page' (no meta), 'shell' (real URL, content TBC) or 'fixture' (test page).
const kindOf = (html) => html.match(/<meta name="ri-content" content="([a-z]+)"/)?.[1] ?? 'page';
const noindex = (html) => /<meta name="robots" content="[^"]*noindex/.test(html);

for (const f of pages) {
  const html = read(f);
  const is404 = f === '404.html';
  const tag = `/${f.replace(/index\.html$/, '')}`;
  const problems = [];

  // ---------- Document basics (brief §9, §10) ----------
  const lang = html.match(/<html\b[^>]*\slang="([^"]+)"/)?.[1];
  if (!['en', 'hi'].includes(lang)) problems.push(`html lang="${lang}"`);
  if (!stage(html)) problems.push('no data-stage on <html>');
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1]?.trim();
  if (!title) problems.push('empty <title>');
  if (!attr(tags(html, 'meta').find((t) => /name="description"/.test(t)) ?? '', 'content')?.trim()) problems.push('no meta description');
  if (!/<meta name="viewport" content="width=device-width, initial-scale=1"/.test(html) || /user-scalable=no|maximum-scale=1\b/.test(html)) problems.push('viewport missing or zoom locked');
  const h1s = (html.match(/<h1\b/g) ?? []).length;
  if (h1s !== 1) problems.push(`${h1s} <h1> elements (exactly one required)`);
  // Heading levels never skip (h2 → h4).
  const levels = [...html.matchAll(/<h([1-6])\b/g)].map((m) => +m[1]);
  levels.forEach((l, i) => { if (i && l > levels[i - 1] + 1) problems.push(`heading jumps h${levels[i - 1]} → h${l}`); });
  for (const lm of ['<main', '<header', '<footer']) if (!html.includes(lm)) problems.push(`no ${lm}> landmark`);
  check('1 Document', `${tag} lang, title, description, viewport, one h1, heading order, landmarks`, problems.length === 0, problems.join('; ') || `"${title}"`);

  // ---------- Indexing (brief §9: staging indexable; no noindex except fixtures and the 404) ----------
  const canonical = tags(html, 'link').find((t) => /rel="canonical"/.test(t));
  if (is404) {
    check('2 Indexing', `${tag} 404: noindex, no canonical`, noindex(html) && !canonical);
  } else if (kindOf(html) === 'fixture') {
    check('2 Indexing', `${tag} test fixture: noindex, never production`, noindex(html) && stage(html) !== 'production');
  } else {
    // Owner decision (Step 2): real pages stay indexable on staging, shells and visible Verify/TBC markers included.
    check('2 Indexing', `${tag} ${kindOf(html) === 'shell' ? 'shell page (content TBC)' : 'real page'}: indexable on every stage, self-canonical${kindOf(html) === 'shell' ? ', never production' : ''}`, !noindex(html) && attr(canonical ?? '', 'href') === SITE + urlOf(f) && !(kindOf(html) === 'shell' && stage(html) === 'production'), `${noindex(html) ? 'has noindex; ' : ''}canonical ${attr(canonical ?? '', 'href')}`);
  }

  // ---------- Links and assets stay on the site and resolve (brief §12) ----------
  const broken = [];
  for (const t of tags(html, 'a')) {
    const h = attr(t, 'href');
    if (!h || h.startsWith('#') || /^(tel:|mailto:|https:\/\/)/.test(h)) continue;
    if (!h.startsWith(BASE)) broken.push(`off-base link ${h}`);
    else if (!exists(h)) broken.push(`broken link ${h}`);
  }
  for (const t of [...tags(html, 'img'), ...tags(html, 'script'), ...tags(html, 'link'), ...tags(html, 'source')]) {
    for (const u of [attr(t, 'src'), /rel="(stylesheet|preload|icon|apple-touch-icon|modulepreload)"/.test(t) ? attr(t, 'href') : null].filter(Boolean)) {
      if (/^https?:/.test(u)) broken.push(`third-party asset ${u}`);
      else if (!u.startsWith(BASE)) broken.push(`off-base asset ${u}`);
      else if (!exists(u)) broken.push(`missing asset ${u}`);
    }
  }
  for (const t of tags(html, 'a').filter((x) => /href="tel:/.test(x))) if (!/href="tel:\+[1-9]\d{7,14}"/.test(t)) broken.push(`non-E.164 ${attr(t, 'href')}`);
  check('3 Links & assets', `${tag} internal links resolve; assets local and under the base; tel: links E.164`, broken.length === 0, broken.join('; ') || 'ok');

  // ---------- Images: alt always present (decorative = alt=""), dimensions set (no layout shift) ----------
  // A bare `alt` attribute is the same as alt="" (decorative).
  const imgIssues = tags(html, 'img').filter((t) => !/\salt(=|[\s>\/])/.test(t) || !attr(t, 'width') || !attr(t, 'height')).map((t) => attr(t, 'src'));
  check('4 Images', `${tag} every <img> has alt, width and height`, imgIssues.length === 0, imgIssues.join(', ') || `${tags(html, 'img').length} images`);

  // ---------- Fonts: self-hosted Montserrat, one preload (latin upright) ----------
  const preloads = tags(html, 'link').filter((t) => /rel="preload"/.test(t) && /as="font"/.test(t));
  const faces = [...html.matchAll(/@font-face\{([^}]*)\}/g)].map((m) => m[1]);
  const montserrat = faces.filter((s) => /font-family:Montserrat-/.test(s) && /src:url/.test(s));
  const faceUrls = montserrat.map((s) => s.match(/url\("([^"]+)"\)/)[1]);
  const preloadFile = preloads[0] && path.join(DIST, attr(preloads[0], 'href').slice(BASE.length));
  const fontOk = !/fonts\.(googleapis|gstatic)\.com/.test(html) && montserrat.length === 4 && faceUrls.every((u) => u.startsWith(`${BASE}_astro/fonts/`) && exists(u))
    && preloads.length === 1 && faceUrls.includes(attr(preloads[0], 'href')) && fs.statSync(preloadFile).size === 37956;
  check('5 Fonts', `${tag} Montserrat self-hosted (4 faces), only the latin upright file preloaded`, fontOk, `${montserrat.length} faces, ${preloads.length} preload(s)${preloadFile && fs.existsSync(preloadFile) ? `, preload ${fs.statSync(preloadFile).size} bytes` : ''}`);

  // ---------- Facts: status always visible on staging; never unresolved in production ----------
  const markers = [...html.matchAll(/<(span|div)\b[^>]*data-fact-status="(\w+)"[^>]*>/g)];
  const factIssues = [];
  for (const m of markers) {
    const status = m[2];
    const after = html.slice(m.index, m.index + 600);
    if (stage(html) === 'production' && status !== 'confirmed') factIssues.push(`${status} fact in production`);
    if (status === 'verify' && !/class="fact-flag"/.test(after)) factIssues.push('Verify fact without a visible flag');
    if (status === 'tbc' && (!/\[TBC: /.test(after) || !/data-pagefind-ignore/.test(m[0]))) factIssues.push('TBC fact without a visible [TBC: …] placeholder or not excluded from search');
  }
  // [TBC …] text may only come from <Fact> or <Tbc>, which mark it, make it visible and keep it out of search.
  if (/\[TBC/i.test(html.replace(/<span class="(?:fact )?fact-tbc"[^>]*data-fact-status="tbc"[^>]*data-pagefind-ignore[^>]*>\[TBC: [^<]*<\/span>/g, ''))) factIssues.push('[TBC text outside the <Fact> or <Tbc> components');
  check('6 Facts', `${tag} fact status markers consistent (${markers.length} facts)`, factIssues.length === 0, factIssues.join('; ') || 'ok');

  // ---------- Privacy: analytics stay disabled (brief §11) ----------
  check('7 Privacy', `${tag} no analytics or session recording loaded`, !/googletagmanager\.com|google-analytics\.com|clarity\.ms|gtag\(/.test(html));

  // ---------- Content rules (CLAUDE.md §3), checked on the visible text of every page ----------
  const visible = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
  const rIssues = [];
  // Unverified link facts are never clickable on any build (public preview included): no <a> inside a Verify fact,
  // and the unverified directions URL appears nowhere in the page.
  if (/data-fact-status="verify"[^>]*>(?:(?!<\/span>)[\s\S])*?<a\b/.test(html)) rIssues.push('clickable link inside an unverified (Verify) fact');
  if (/maps\.app\.goo\.gl\/ChyxZyH474ueMqEE8/.test(html)) rIssues.push('unverified directions URL published');
  // No accommodation tariffs, rates, starting prices or discounts (menu prices only once approved menus exist).
  // The one exception (brief §6 Dine): menu prices inside an owner-approved menu's price slots. They are removed
  // before the check; any other price anywhere fails, and price slots outside an approved menu fail too.
  const menuPriceSlots = (html.match(/data-menu-price/g) ?? []).length;
  const approvedMenus = (html.match(/data-menu-approved="(approved|fixture)"/g) ?? []).length;
  if (menuPriceSlots && !approvedMenus) rIssues.push('menu prices outside an approved menu');
  if (stage(html) === 'production' && /data-menu-approved="fixture"/.test(html)) rIssues.push('fixture menu in production');
  // Dine (owner, 2026-12-03): one published menu, Simply Benares, with the Satvik Bhoj dishes it lacked merged in; its own
  // printed notes and the approved disclaimer; no separate Satvik Bhoj menu (and so none of its printed ratings).
  if (f === 'dine/index.html') {
    const book = (r) => (html.match(new RegExp(`<section class="menu-book[^"]*"[^>]*data-menu-restaurant="${r}"[\\s\\S]*?</footer>`)) ?? [''])[0];
    const sb = book('simply-benares'), sv = book('satvik-bhoj'); const m = [];
    if (!sb || sv) m.push('one menu (Simply Benares), no separate Satvik Bhoj menu');
    if (!/\*WE LEVY 5% SERVICE CHARGE \(OPTIONAL\)/.test(sb) || !/\*\*TAX APPLICABLE ON ALL ITEMS/.test(sb)) m.push('Simply Benares keeps its printed notes');
    if (!/data-fact="dine\.menuDisclaimer"[^>]*>Menu items, prices and dish availability are subject to change\./.test(sb)) m.push('disclaimer with the menu');
    if (!/Saatvik Veg Special Thali/.test(sb)) m.push('Satvik Bhoj dishes merged into the menu');
    if (/data-menu-pending/.test(html)) m.push('no menu TBC once the menu is approved');
    // The Satvik Bhoj poster (owner, 2026-12-03): shown whole, as supplied; its printed numbers are never links or contacts.
    const poster = (html.match(/<figure class="media-frame is-contain satvik-poster"[\s\S]*?<\/figure>/) ?? [''])[0];
    if (!/satvik-bhoj-restaurant-and-food-promotional-poster/.test(poster) || !/--ratio: 1 \/ 1/.test(poster)) m.push('poster shown whole (1:1, contained)');
    if (/href="tel:[^"]*(8853754446|7518916666)/.test(html) || /wa\.me\/[^"]*(8853754446|7518916666)/.test(html)) m.push('poster numbers never linked');
    if (/88537|75189/.test(fs.readFileSync('src/facts/registry.ts', 'utf8'))) m.push('poster numbers never registered as contacts');
    check('9 Content rules', `${tag} menu: one merged menu with its own notes and the disclaimer; Satvik Bhoj poster whole, numbers never linked`, m.length === 0, m.join('; ') || `${menuPriceSlots} printed prices`);
  }
  const visibleNoMenuPrices = html.replace(/<span class="menu-price" data-menu-price>[^<]*<\/span>/g, ' ').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  if (/₹|\bINR\b|\bRs\.?\s?\d|per night|starting (?:at|from)|\bdiscount/i.test(visibleNoMenuPrices)) rIssues.push('price or rate wording');
  // The restaurant's public name is "Satvik Bhoj" (owner, 2026-12-03); "Satvik Bhojan" appears only inside the
  // approved banner and poster artwork, never in page text, alt text, metadata or structured data.
  if (/bhojan/i.test(html)) rIssues.push('"Bhojan" in the page (public name is Satvik Bhoj)');
  // No delivery disclaimer and no promise of delivery (Dine decision).
  if (/deliver|guarantee/i.test(visible)) rIssues.push('delivery or guarantee wording');
  // Room sizes as approximate ranges only, never length × width.
  if (/\d+\s*(?:ft|feet|m)?\s*[x×]\s*\d+/i.test(visible)) rIssues.push('length × width dimensions');
  // Travel Zone: only its owner-confirmed website (owner, 2026-12-04), never any other travel site.
  if ([...html.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)].some((m) => /^https?:\/\/(?!wa\.me)[^/]*travel/i.test(m[1]) && m[1] !== 'https://www.travelzonevaranasi.com/')) rIssues.push('link to an unconfirmed Travel Zone website');
  // Draft copy is always visibly labelled.
  const drafts = (html.match(/data-copy-status="draft"/g) ?? []).length;
  const draftFlags = (html.match(/class="draft-flag"/g) ?? []).length;
  if (drafts !== draftFlags) rIssues.push(`${drafts} draft blocks but ${draftFlags} visible "Draft copy" labels`);
  if (stage(html) === 'production' && drafts) rIssues.push('draft copy in a production build');
  const route0 = f.replace(/index\.html$/, '');
  const wantFacts = FX.pageFacts[route0] ?? [];
  const missingFacts = wantFacts.filter((id) => !html.includes(`data-fact="${id}"`));
  if (wantFacts.length) check('10 Page content', `${tag} renders its ${wantFacts.length} required facts from the registry`, missingFacts.length === 0, missingFacts.join(', ') || 'all present');
  check('9 Content rules', `${tag} no prices, delivery claims, room dimensions or unconfirmed Travel Zone link; drafts labelled (${drafts})`, rIssues.length === 0, rIssues.join('; ') || 'ok');

  // ---------- Shared structure (Step 2): header, Book a Stay, menu, footer ----------
  const section = (re) => html.match(re)?.[0] ?? '';
  const header = section(/<header class="site-header"[\s\S]*?<\/header>/);
  const menu = section(/<dialog id="site-nav"[\s\S]*?<\/dialog>/);
  const footer = section(/<footer class="site-footer"[\s\S]*?<\/footer>/);
  const hrefs = (h) => [...h.matchAll(/<a\b[^>]*\shref="([^"]*)"/g)].map((m) => m[1]);
  const pageUrl = (r) => BASE + r;
  const sIssues = [];
  // Header: transparent overlay only on pages with full-bleed opening imagery (owner decision).
  const route = is404 ? null : f.replace(/index\.html$/, '');
  const expectOverlay = route !== null && FX.overlayHeaderPages.includes(route.replace(/^hi\//, ''));
  if (attr(tags(header, 'header')[0] ?? '', 'data-header') !== (expectOverlay ? 'overlay' : 'solid')) sIssues.push(`header state ${attr(tags(header, 'header')[0] ?? '', 'data-header')}, expected ${expectOverlay ? 'overlay' : 'solid'}`);
  // Book a Stay: both booking facts, a new tab (owner, 2026-12-03: "make book now links open in a new tab"), with
  // rel="noopener noreferrer" and the new-tab announcement; accessible name "Book a Stay", fallback to #booking.
  const book = section(/<div id="book-menu"[\s\S]*?<\/div>/);
  for (const id of ['booking.makeMyTrip', 'booking.bookingCom']) if (!book.includes(`data-fact="${id}"`)) sIssues.push(`Book a Stay is missing ${id}`);
  const bookLinks = tags(book, 'a');
  if (bookLinks.length !== 2 || !bookLinks.every((a) => /target="_blank"/.test(a) && /rel="noopener noreferrer"/.test(a)) || (book.match(/\(opens in a new tab\)/g) ?? []).length !== 2) sIssues.push('booking links must open in a new tab, with noopener noreferrer and the new-tab announcement');
  if (!/<button class="book-button"[^>]*>Book<span class="book-label-rest"> now<\/span><\/button>/.test(header)) sIssues.push('Book a Stay button text/accessible name');
  if (!/<a class="book-fallback" href="#booking"/.test(header) || !/id="booking"/.test(footer)) sIssues.push('no-popover fallback link to #booking');
  // Menu: the seven pages in order, approved URLs.
  const menuLinks = [...section(/<ul class="nav-links"[\s\S]*?<\/ul>/).matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([^<]*)<\/a>/g)].map((m) => [m[1], m[2].replace(/&amp;/g, '&')]);
  const wantMenu = FX.mainPages.map((r, i) => [pageUrl(r), FX.mainLabels[i]]);
  if (lang === 'en' && JSON.stringify(menuLinks) !== JSON.stringify(wantMenu)) sIssues.push(`menu links ${JSON.stringify(menuLinks)}`);
  if (menuLinks.length !== 7) sIssues.push(`${menuLinks.length} menu links`);
  const previews = (menu.match(/class="nav-preview-item"/g) ?? []).length;
  if (previews !== 7) sIssues.push(`${previews} menu preview frames`);
  // Footer: approved contacts and booking links via the registry; Manager Operations not in the footer; legal
  // links; the copyright line names the owner-confirmed legal entity from the registry (owner, 2026-12-03).
  for (const id of ['contact.mobile', 'contact.whatsapp', 'contact.landline1', 'contact.landline2', 'contact.emailGeneral', 'contact.emailReservations', 'booking.makeMyTrip', 'booking.bookingCom', 'hotel.streetAddress', 'hotel.locality', 'location.mapsDirections']) {
    if (!footer.includes(`data-fact="${id}"`)) sIssues.push(`footer is missing ${id}`);
  }
  if (footer.includes('contact.managerOperations')) sIssues.push('Manager Operations belongs on Location & Contact, not the footer');
  const copyright = section(/<p class="footer-copyright[\s\S]*?<\/p>/);
  if (!/^<p[^>]*>© \d{4} <span(?=[^>]*data-fact="legal\.entityName")(?=[^>]*data-fact-status="confirmed")[^>]*>Hotel Runway Inn<\/span><\/p>$/.test(copyright)) sIssues.push(`copyright line ${JSON.stringify(copyright)}`);
  const footerHrefs = hrefs(footer);
  for (const r of [...FX.mainPages, ...FX.legalPages]) if (lang === 'en' && !footerHrefs.includes(pageUrl(r))) sIssues.push(`footer has no link to /${r}`);
  if (/<img class="footer-logo"/.test(footer)) sIssues.push('no hotel logo in the footer (owner, 2026-12-03)');
  check('8 Shared structure', `${tag} header state, Book a Stay, seven-page menu, footer contacts and legal links`, sIssues.length === 0, sIssues.join('; ') || 'ok');

  // More booking options (owner, 2026-12-02): footer only, in order, new tab with noopener noreferrer, no prices or
  // badges; the platforms appear nowhere else on the page (hero, rooms, Book a Stay, menu, content, structured data).
  const more = section(/<section class="container footer-more"[\s\S]*?<\/section>/);
  const mIssues = [];
  if (!more || !footer.includes(more)) mIssues.push('no "More booking options" subsection in the footer');
  if (!/<h2 class="footer-heading"[^>]*>More booking options<\/h2>/.test(more)) mIssues.push('subsection heading');
  const moreLinks = [...more.matchAll(/data-fact="([^"]+)"[^>]*><a href="([^"]+)"(?: class="[^"]*")? target="_blank" rel="noopener noreferrer">(?:<svg class="brand-icon"[\s\S]*?<\/svg>|<span class="brand-icon[^"]*"[^>]*><\/span>)?(?:<span class="visually-hidden">)?([^<]+)(?:<\/span>)?<span class="visually-hidden"> \(opens in a new tab\)<\/span><\/a>/g)].map((m) => [m[1], m[3]]);
  const wantMore = FX.moreBooking.flatMap(([, ls]) => ls.map(([id, name]) => [id, name]));
  if (JSON.stringify(moreLinks) !== JSON.stringify(wantMore)) mIssues.push(`links ${JSON.stringify(moreLinks)}`);
  for (const [label] of FX.moreBooking) if (!more.includes(`>${label}</h3>`)) mIssues.push(`group label "${label}"`);
  if (/₹|\bRs\.?\s?\d|\d+\s?%|\bdeal|\bbest price|\bbadge/i.test(more.replace(/<[^>]+>/g, ' '))) mIssues.push('price, discount or promotional wording');
  const outside = html.replace(more, '');
  for (const [, ls] of FX.moreBooking) for (const [id, , host] of ls) {
    if (outside.includes(`https://${host}`) || outside.includes(`data-fact="${id}"`)) mIssues.push(`${id} appears outside the footer subsection`);
  }
  if ((book.match(/data-fact="/g) ?? []).length !== 2) mIssues.push('Book a Stay must hold only MakeMyTrip and Booking.com');
  check('8 Shared structure', `${tag} More booking options: footer only, ${wantMore.length} links, new tab, no prices`, mIssues.length === 0, mIssues.join('; ') || 'ok');
}

// ---------- 10b. Withdrawn facts (owner, 2026-12-02: the Maharaja Luxury Family Suite does not exist) ----------
// Nothing withdrawn may reach any built text file: pages, metadata, JSON-LD, llms.txt, sitemap, robots.
{
  const textFiles = files.filter((f) => /\.(html|txt|xml|json|webmanifest)$/.test(f) && !f.startsWith('pagefind/'));
  const hits = [];
  for (const f of textFiles) {
    const t = read(f);
    for (const id of FX.withdrawnFacts) if (t.includes(`data-fact="${id}"`)) hits.push(`${f}: ${id}`);
    for (const re of FX.withdrawnText) if (re.test(t)) hits.push(`${f}: ${re}`);
    for (const id of FX.removedFactIds) if (t.includes(`data-fact="${id}"`)) hits.push(`${f}: removed ${id}`);
  }
  check('10 Page content', `withdrawn facts appear in none of ${textFiles.length} built text files (pages, metadata, structured data, llms.txt)`, hits.length === 0, hits.join('; ') || 'ok');
  const roomsHtml = files.includes('rooms/index.html') ? read('rooms/index.html') : '';
  const roomCount = (roomsHtml.match(/<details name="rooms"/g) ?? []).length;
  check('10 Page content', `Rooms & Suites lists exactly ${FX.rooms.length} room categories`, roomCount === FX.rooms.length, `${roomCount} rooms`);
}

// ---------- 11. Search and AI-crawler readiness (brief §9) ----------
{
  const indexable = pages.filter((f) => { const h = read(f); return f !== '404.html' && !noindex(h); }).map((f) => SITE + urlOf(f)).sort();
  const sitemap = fs.existsSync(path.join(DIST, 'sitemap.xml')) ? read('sitemap.xml') : '';
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
  check('11 Search & crawlers', 'sitemap.xml lists exactly the indexable pages at their canonical URLs (no fixtures, no 404)', JSON.stringify(locs) === JSON.stringify(indexable), `${locs.length} urls; missing: ${indexable.filter((u) => !locs.includes(u)).join(', ') || 'none'}; extra: ${locs.filter((u) => !indexable.includes(u)).join(', ') || 'none'}`);
  const robots = fs.existsSync(path.join(DIST, 'robots.txt')) ? read('robots.txt') : '';
  const block = (ua) => new RegExp(`User-agent: ${ua}\\nDisallow: /`).test(robots);
  const allow = (ua) => new RegExp(`User-agent: ${ua}\\nAllow: /`).test(robots);
  const rOk = ['Googlebot', 'OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User'].every(allow) && ['GPTBot', 'ClaudeBot', 'Google-Extended'].every(block)
    && /^Sitemap: https:\/\/\S+\/sitemap\.xml$/m.test(robots) && /voluntary signal/i.test(robots) && !/\benforce[sd]?\b(?! ?ment)/i.test(robots.replace(/not enforcement/i, ''));
  check('11 Search & crawlers', 'robots.txt allows the named search crawlers, blocks the named training crawlers, links the sitemap, claims no enforcement', rOk, robots.split('\n').filter(Boolean).length + ' lines');
  // Structured data: homepage only, Confirmed values only, none of the properties that depend on unresolved facts.
  const ld = [];
  for (const f of pages) for (const m of read(f).matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)) ld.push([f, m[1]]);
  const ldIssues = [];
  if (ld.length !== 1 || ld[0][0] !== 'index.html') ldIssues.push(`expected one block on the homepage, found ${ld.map((x) => x[0]).join(', ') || 'none'}`);
  for (const [f, raw] of ld) {
    let data; try { data = JSON.parse(raw); } catch { ldIssues.push(`${f}: invalid JSON`); continue; }
    const flat = JSON.stringify(data);
    // checkinTime, checkoutTime and amenityFeature are owner-confirmed since 2026-12-03 (checked against the registry below).
    for (const k of ['openingHours', 'openingHoursSpecification', 'priceRange', 'aggregateRating', 'review', 'starRating']) if (flat.includes(`"${k}"`)) ldIssues.push(`${f}: unverified property ${k}`);
    if (/\[TBC|Verify|Draft/i.test(flat)) ldIssues.push(`${f}: unresolved text`);
    if (data['@type'] !== 'Hotel' || data.name !== 'Hotel Runway Inn' || data.url !== SITE + BASE) ldIssues.push(`${f}: type/name/url`);
  }
  const registry = fs.readFileSync('src/facts/registry.ts', 'utf8');
  for (const [, raw] of ld) { try { const d = JSON.parse(raw); for (const v of [d.name, d.telephone, d.email, d.address, ...(d.containsPlace || []).flatMap((r) => [r.name, r.servesCuisine])].filter(Boolean)) if (!registry.includes(v)) ldIssues.push(`value not in registry: ${v}`); for (const a of d.amenityFeature || []) if (a.name !== 'Parking' && !registry.includes(`'${a.name}'`)) ldIssues.push(`amenity not in registry: ${a.name}`); const t12 = (t) => { if (!t) return null; const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; }; for (const t of [d.checkinTime, d.checkoutTime].filter(Boolean)) if (!registry.includes(`'${t12(t)}'`)) ldIssues.push(`time not in registry: ${t}`); for (const u of d.sameAs || []) if (!registry.includes(u)) ldIssues.push(`sameAs not in registry: ${u}`); if (d.geo && !registry.includes(`'${d.geo.latitude}, ${d.geo.longitude}'`)) ldIssues.push(`geo not in registry: ${d.geo.latitude}, ${d.geo.longitude}`); /* geo: owner Plus Code, 2026-12-09 */ } catch {} }
  check('11 Search & crawlers', 'structured data: one Hotel block on the homepage, Confirmed registry values only (address as confirmed), no hours/price/rating; check-in/out, amenities, profile and geo from the registry', ldIssues.length === 0, ldIssues.join('; ') || ld.map((x) => x[1]).join(''));
  const ogMissing = pages.filter((f) => { const h = read(f); return f !== '404.html' && !noindex(h) && !['og:title', 'og:description', 'og:url', 'og:site_name'].every((k) => h.includes(`property="${k}"`)); });
  // Share image (2026-12-03): every indexable page has an absolute og:image under the site, with size and alt text,
  // and a large Twitter card; the noindex fixture and 404 have none.
  const ogImg = pages.filter((f) => { const h = read(f); const want = f !== '404.html' && !noindex(h);
    const m = h.match(/<meta property="og:image" content="([^"]+)"/);
    return want ? !(m && m[1].startsWith(SITE + BASE) && /og:image:width" content="\d+"/.test(h) && /og:image:alt" content="[^"]{10,}"/.test(h) && /twitter:card" content="summary_large_image"/.test(h) && fs.existsSync(path.join(DIST, m[1].slice((SITE + BASE).length)))) : !!m; });
  check('11 Search & crawlers', 'Open Graph title, description, URL, site name and an approved share image (absolute, sized, with alt) on every indexable page; none on the fixture or 404', ogMissing.length === 0 && ogImg.length === 0, [...ogMissing, ...ogImg].join(', ') || 'ok');
  const llms = fs.existsSync(path.join(DIST, 'llms.txt')) ? read('llms.txt') : '';
  check('11 Search & crawlers', 'llms.txt present, Confirmed facts only (no TBC, Verify, draft or price content)', llms.startsWith('# Hotel Runway Inn') && !/\[TBC|verify|draft|₹|per night|sq ft/i.test(llms), `${llms.length} chars`);
}

let area = '';
for (const r of results) {
  if (r.area !== area) { area = r.area; console.log(`\n## ${area}`); }
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `\n      ${r.detail}` : ''}`);
}
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed (${pages.length} pages)`);
process.exit(failed ? 1 : 0);
