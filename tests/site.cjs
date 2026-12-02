// Static audit of every built page in dist/ (no browser; runs in about a second). Rules apply to whatever
// pages exist, so they cover real pages as they are added, without edits here.
// Run: npm run build && npm run test:site
const fs = require('node:fs');
const path = require('node:path');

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
const placeholder = (html) => /<meta name="ri-content" content="placeholder"/.test(html);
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
  } else if (placeholder(html)) {
    check('2 Indexing', `${tag} proof-of-concept placeholder: noindex (fixture, never production)`, noindex(html) && stage(html) !== 'production');
  } else {
    check('2 Indexing', `${tag} real page: indexable on every stage, self-canonical`, !noindex(html) && attr(canonical ?? '', 'href') === SITE + urlOf(f), `${noindex(html) ? 'has noindex; ' : ''}canonical ${attr(canonical ?? '', 'href')}`);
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
  if (/\[TBC/i.test(html.replace(/<span class="fact fact-tbc"[^>]*>\[TBC: [^<]*<\/span>/g, ''))) factIssues.push('[TBC text outside the <Fact> component');
  check('6 Facts', `${tag} fact status markers consistent (${markers.length} facts)`, factIssues.length === 0, factIssues.join('; ') || 'ok');

  // ---------- Privacy: analytics stay disabled (brief §11) ----------
  check('7 Privacy', `${tag} no analytics or session recording loaded`, !/googletagmanager\.com|google-analytics\.com|clarity\.ms|gtag\(/.test(html));
}

let area = '';
for (const r of results) {
  if (r.area !== area) { area = r.area; console.log(`\n## ${area}`); }
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `\n      ${r.detail}` : ''}`);
}
const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed (${pages.length} pages)`);
process.exit(failed ? 1 : 0);
