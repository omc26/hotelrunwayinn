// Design-token rules (src/styles/tokens.css, docs/design-system.md). Run: npm run test:unit
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

const TOKENS = 'src/styles/tokens.css';
const css = readFileSync(TOKENS, 'utf8');
const root = css.slice(css.indexOf(':root {'), css.indexOf('\n}', css.indexOf(':root {')));
const defs = Object.fromEntries([...root.matchAll(/(--[a-z0-9-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
const resolve = (name, seen = []) => {
  const v = defs[name];
  assert.ok(v !== undefined, `token ${name} is not defined (via ${seen.join(' → ')})`);
  const ref = v.match(/^var\((--[a-z0-9-]+)\)$/);
  return ref ? resolve(ref[1], [...seen, name]) : v;
};
const hexes = (s) => [...s.matchAll(/#([0-9a-f]{3}|[0-9a-f]{6})\b/gi)].map((m) => m[1].toUpperCase());

test('approved block holds exactly the owner-approved colours: charcoal, champagne gold, white, menu-overlay black', () => {
  const block = css.slice(css.indexOf('APPROVED primitives'), css.indexOf('APPROVED derived values'));
  assert.deepEqual([...new Set(hexes(block))].sort(), ['000000', '008000', '2B2A28', 'D7B56D', 'E31E25', 'FFFFFF']);
  assert.equal(resolve('--ri-charcoal'), '#2B2A28');
  assert.equal(resolve('--ri-gold'), '#D7B56D');
  assert.equal(resolve('--ri-black'), '#000000');
});

test('veg green and logo red are used for the menu veg/non-veg marks only (owner, 2026-12-04)', () => {
  const users = (t) => Object.entries(defs).filter(([, v]) => v.includes(`var(${t})`)).map(([k]) => k);
  assert.deepEqual(users('--ri-veg-green'), ['--color-veg']);
  assert.deepEqual(users('--ri-red'), ['--color-nonveg']);
  const comp = readFileSync('src/styles/editorial.css', 'utf8');
  for (const t of ['--color-veg', '--color-nonveg']) for (const line of comp.split('\n').filter((l) => l.includes(`var(${t})`))) assert.match(line, /diet-mark/, `${t} outside the diet marks: ${line.trim()}`);
});

test('approved black is used for the menu overlay only', () => {
  const users = Object.entries(defs).filter(([, v]) => v.includes('var(--ri-black)')).map(([k]) => k);
  assert.deepEqual(users, ['--color-overlay']);
  assert.equal(resolve('--color-overlay'), '#000000');
});

test('every other colour is an approved colour (charcoal, champagne, white) at a fixed opacity: no new hue (owner, Proposal 1)', () => {
  const approvedRgb = ['43 42 40', '215 181 109', '255 255 255'];
  const bad = [];
  for (const [name, value] of Object.entries(defs)) {
    if (!/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i.test(value)) continue;
    if (name.startsWith('--ri-')) continue;
    const m = value.match(/^rgb\((\d+ \d+ \d+) \/ \.?\d+(?:\.\d+)?\)$/);
    if (!name.startsWith('--brand-') || !m || !approvedRgb.includes(m[1])) bad.push(`${name}: ${value}`);
  }
  assert.deepEqual(bad, []);
  assert.ok(!Object.keys(defs).some((k) => k.startsWith('--provisional-')), 'no provisional colour tokens remain');
});

const srcFiles = readdirSync('src', { recursive: true }).map((f) => path.join('src', f)).filter((f) => /\.(css|astro)$/.test(f) && f !== path.normalize(TOKENS));
// CSS text of a file: whole file for .css; <style> blocks and style="" attributes for .astro.
const cssOf = (f) => {
  const s = readFileSync(f, 'utf8');
  if (f.endsWith('.css')) return s.replace(/\/\*[\s\S]*?\*\//g, '');
  return [...s.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g), ...s.matchAll(/\sstyle="([^"]*)"/g)].map((m) => m[1]).join('\n');
};

test('no colour literals anywhere in src/ except tokens.css', () => {
  const found = [];
  for (const f of srcFiles) {
    const text = cssOf(f);
    for (const m of text.matchAll(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|lab|lch|color-mix)\(|:\s*(?:black|white|red|gold|gr[ae]y|silver)\b/gi)) found.push(`${f}: ${m[0]}`);
  }
  assert.deepEqual(found, []);
});

test('components use semantic tokens only (never --ri-* or --brand-* directly)', () => {
  const found = [];
  for (const f of srcFiles) for (const m of cssOf(f).matchAll(/var\((--(?:ri|brand)-[a-z0-9-]+)/g)) found.push(`${f}: ${m[1]}`);
  assert.deepEqual(found, []);
});

test('every token referenced in src/ is defined', () => {
  const generated = new Set(['--font-montserrat', '--ring', '--flow-space', '--cluster-space', '--grid-gap', '--grid-min', '--ratio', '--hero-focus', '--focus']); // set by Astro, inline script or per-use (--hero-focus: Hero's per-photo focal point)
  const missing = [];
  for (const f of [...srcFiles, TOKENS]) for (const m of cssOf(f).matchAll(/var\((--[a-z0-9-]+)/g)) if (!(m[1] in defs) && !generated.has(m[1])) missing.push(`${f}: ${m[1]}`);
  assert.deepEqual([...new Set(missing)], []);
});

// WCAG 2.2 relative luminance and contrast.
const lum = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// Colours may be translucent (an approved colour at a fixed opacity, e.g. rgb(255 255 255 / .72)): composite the
// foreground over its solid background before measuring, as the browser does.
const rgba = (v) => {
  const m = v.match(/^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*(?:[\/,]\s*([\d.]+))?\s*\)$/);
  if (m) return { rgb: [+m[1], +m[2], +m[3]], a: m[4] === undefined ? 1 : +m[4] };
  const h = v.replace('#', ''); const f = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  return { rgb: [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)), a: 1 };
};
const hex = (rgb) => '#' + rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('');
/** Solid colour of `value` drawn over the solid `under` (both CSS colour strings). */
const over = (value, under) => { const f = rgba(value), u = rgba(under); return hex(f.rgb.map((c, i) => c * f.a + u.rgb[i] * (1 - f.a))); };

test('every text/background pairing in use meets WCAG 2.2 AA', () => {
  // [foreground, background, minimum]: 4.5 for text, 3 for non-text (focus ring, indicator, underline).
  const pairs = [
    ['--color-text', '--color-canvas', 4.5], ['--color-text-muted', '--color-canvas', 4.5],
    ['--color-text', '--color-raised', 4.5], ['--color-text-muted', '--color-raised', 4.5],
    ['--color-overlay-text', '--color-overlay', 4.5], ['--color-text-muted', '--color-overlay', 4.5],
    ['--color-overlay-text', '--color-field', 4.5], ['--color-canvas', '--color-text', 4.5], // skip link
    ['--color-on-accent', '--color-accent', 4.5], ['--color-on-brand', '--color-brand', 4.5],
    ['--color-accent', '--color-canvas', 4.5], ['--color-accent', '--color-overlay', 3], ['--color-accent', '--color-brand', 3],
    ['--color-focus', '--color-canvas', 3], ['--color-focus', '--color-overlay', 3], ['--color-focus', '--color-brand', 3],
    // Redesign surfaces: the secondary band, the light editorial surface, and control boundaries (1.4.11).
    ['--color-text', '--color-band', 4.5], ['--color-text-muted', '--color-band', 4.5], ['--color-accent', '--color-band', 4.5],
    ['--color-on-paper', '--color-paper', 4.5], ['--color-line-control', '--color-canvas', 3], ['--color-line-strong', '--color-canvas', 3],
    ['--color-text-muted', '--color-field', 4.5],
  ];
  // Translucent backgrounds sit on the page canvas; translucent text sits on its (solidified) background.
  const canvas = resolve('--color-canvas');
  const solid = (name) => over(resolve(name), canvas);
  const report = pairs.map(([fg, bg, min]) => { const b = solid(bg); return { fg, bg, min, ratio: contrast(over(resolve(fg), b), b) }; });
  const failing = report.filter((r) => r.ratio < r.min).map((r) => `${r.fg} on ${r.bg}: ${r.ratio.toFixed(2)} < ${r.min}`);
  assert.deepEqual(failing, []);
});

test('approved palette: gold on white is never used (1.96:1 fails AA)', () => {
  assert.ok(contrast('#D7B56D', '#FFFFFF') < 3);
  assert.ok(Math.abs(contrast('#D7B56D', '#2B2A28') - 7.32) < 0.05);
  assert.ok(Math.abs(contrast('#FFFFFF', '#2B2A28') - 14.33) < 0.05);
});
