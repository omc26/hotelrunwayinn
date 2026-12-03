// Production release gate. Runs after `astro build` in `npm run build:production` (and on its own with
// `npm run check:release`). It audits the built site in dist/, so it also catches anything that bypassed the
// render-time checks (for example a TBC typed straight into a page). Every failure is listed, then the
// script exits 1. Staging builds never run this gate: staging may show Verify and TBC content, clearly marked.
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

const DIST = 'dist';
const failures = [];
const warnings = [];
const fail = (rule, detail) => failures.push(`${rule}: ${detail}`);

const all = (await readdir(DIST, { recursive: true, withFileTypes: true })).filter((e) => e.isFile()).map((e) => path.join(e.parentPath, e.name));
const html = all.filter((f) => f.endsWith('.html'));
const css = all.filter((f) => f.endsWith('.css'));
if (!html.length) { console.error('[release] dist/ has no HTML: build first'); process.exit(1); }

for (const f of html) {
  const doc = await readFile(f, 'utf8');
  const page = path.relative(DIST, f);
  // 1. Built in production mode.
  if (!/<html\b[^>]*\bdata-stage="production"/.test(doc)) fail('stage', `${page} was not built with PUBLIC_SITE_STAGE=production`);
  // 2. No unresolved facts presented as information (Verify flags, TBC placeholders, raw [TBC …] text).
  for (const [re, what] of [
    [/data-fact-status="(verify|tbc)"/g, 'unresolved fact marker'],
    [/class="[^"]*\bfact-flag\b/g, '"Verify" flag'],
    [/\[\s*TBC\b/gi, '[TBC …] placeholder text'],
    [/data-copy-status="draft"/g, 'draft copy awaiting owner approval'],
  ]) {
    const n = doc.match(re)?.length ?? 0;
    if (n) fail('facts', `${page} contains ${n} × ${what}`);
  }
  // 3. No unfinished pages: shells (real URLs whose content is TBC) and test fixtures.
  const kind = doc.match(/<meta name="ri-content" content="([a-z]+)"/)?.[1];
  if (kind === 'shell') fail('shell', `${page} is a shell page: its content is still TBC`);
  if (kind === 'fixture') fail('fixture', `${page} is a test fixture, not a site page`);
  // 4. Analytics stay disabled until management approves launch and consent controls exist (brief §11).
  if (/googletagmanager\.com|google-analytics\.com|clarity\.ms/i.test(doc)) fail('analytics', `${page} loads GA4 or Clarity`);
}

// 5. Only owner-approved colours: no provisional (prototype) colour token may be referenced by the built CSS.
const provisional = new Set();
for (const f of css) for (const m of (await readFile(f, 'utf8')).matchAll(/var\((--provisional-[a-z0-9-]+)/g)) provisional.add(m[1]);
if (provisional.size) fail('colour', `${provisional.size} provisional (unapproved) colour tokens still in use: ${[...provisional].sort().join(', ')}`);

// Advisory: the production domain is TBC (brief §16.3); canonicals still point at the staging host.
const astroConfig = await readFile('astro.config.mjs', 'utf8');
if (/STAGING_SITE = 'https:\/\/omc26\.github\.io'/.test(astroConfig) && !process.env.SITE_URL) warnings.push('site is still the staging host (omc26.github.io); production domain and redirects are TBC (brief §12, §16.3)');

for (const w of warnings) console.warn(`[release] WARNING ${w}`);
if (failures.length) {
  console.error(`[release] ${failures.length} blocker(s): this build must not be published as production.\n  - ${failures.join('\n  - ')}`);
  process.exit(1);
}
console.log(`[release] ${html.length} pages passed the production release gate`);
