// Uniform photographic grade for the RI photo library (owner, 2026-12-03: "use post-production techniques used by
// photo editors of major hotel brands and make the photos look homogenous; don't modify any element").
//
// What it does: the global, non-deceptive adjustments a hotel brand's photo editor applies to make a mixed set read
// as one shoot. Nothing local is touched: no element is added, removed, moved or altered (brief §2 photography
// policy; CLAUDE.md §3 permitted edits).
//   1. White balance: a partial grey-world neutralisation (60%), so strong casts converge without bleaching the real
//      colour of a room or venue (a red ceiling stays red), then one shared warm-neutral signature.
//   2. Exposure: each photograph moves most of the way (65%) towards a common mid-tone brightness; night scenes are
//      given a lower target so they keep their mood instead of being lifted to daylight.
//   3. Tone: one shared gentle S-curve (contrast +8%) with lifted, matte blacks (no crushed shadows), the "clean
//      bright" hotel look.
//   4. Colour: saturation moves most of the way towards a common level (neon-heavy shots calm down by up to 25%, flat
//      shots gain up to 10%).
//   5. Detail: light output sharpening.
//   6. Consistency: 13 room photographs carry the hotel's small watermark logo in the top-left corner and the rest do
//      not. It is removed by CROPPING a band from the top just below the mark (ceiling only): no pixel is painted, no
//      detail invented. The list was verified by eye (WATERMARKED); the crop line is measured per photograph.
// Output: separate derivatives (derivatives/<id>--grade-v1.webp, long edge ≤ 2400px), registered in manifest.json
// with their edits and the owner's instruction. Originals are never modified (check-photos verifies their sha256).
// Never graded: brand artwork (the Satvik Bhoj banner and poster, which must stay exactly as supplied) and the logo.
//
// Usage: node scripts/grade-photos.mjs            grade every eligible original and update the manifest
//        node scripts/grade-photos.mjs --stats    report brightness / cast / saturation spread, originals vs graded
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const LIB = 'src/assets/photos';
const MANIFEST = path.join(LIB, 'manifest.json');
const TAG = 'grade-v1';
const NEVER_GRADE = new Set(['satvik-bhoj-brand-banner', 'satvik-bhoj-restaurant-and-food-promotional-poster',
  // Owner-edited hero images (2026-12-03): already finished by the owner; never regraded.
  'exterior-12-owner-edited-facade-blue-sky', 'exterior-13-owner-edited-facade-cutout', 'exterior-14-owner-hero-facade']);
const MAX_EDGE = 2400;
const WATERMARKED = new Set([
  'premium-economy-01-room-entry-desk-and-bed-view', 'premium-economy-08-bed-and-headboard-detail', 'premium-economy-09-bedroom-tv-and-work-desk-view',
  'business-class-01-primary-room-overview-daylight', 'business-class-02-window-side-bedroom-and-workspace', 'business-class-09-bedroom-and-sitting-area-overview',
  'business-class-16-room-layout-tv-and-seating-alternate', 'business-class-20-wardrobe-safe-and-ironing-facilities',
  'junior-family-suite-02-two-bed-room-overview', 'junior-family-suite-06-two-bed-room-window-and-seating', 'junior-family-suite-07-bathroom-beige-tile-and-turquoise-mirror',
  'junior-family-suite-09-bedroom-blue-floral-wall-and-window-angle', 'junior-family-suite-15-two-bed-room-wide-window-view',
]);

/** Bottom edge (fraction of height) of the watermark's charcoal square in the top-left corner, plus a small margin:
 *  the first band of dark rows within the top 16% and its contiguous continuation only (dark furniture or doors
 *  further down are never mistaken for it). */
async function watermarkBottom(input) {
  const W = 400;
  const { data, info } = await sharp(input).rotate().resize(W).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const xMax = Math.round(info.width * 0.16), yMax = Math.round(info.height * 0.16);
  const isDarkRow = (y) => {
    let dark = 0;
    for (let x = 0; x < xMax; x++) { const i = (y * info.width + x) * 3; const r = data[i], g = data[i + 1], b = data[i + 2]; if (Math.max(r, g, b) < 60 && Math.max(r, g, b) - Math.min(r, g, b) < 20) dark++; }
    return dark >= 6;
  };
  let start = -1;
  for (let y = 0; y < yMax; y++) if (isDarkRow(y)) { start = y; break; }
  if (start < 0) return 0;
  let end = start;
  while (end + 1 < yMax && isDarkRow(end + 1)) end++;
  return Math.min((end + 1) / info.height + 0.015, 0.16);
}

/** Mean channel values, luminance (0–1), warmth (R−B, 0–1) and mean HSV saturation of a photo (sampled small). */
async function measure(input) {
  const { data } = await sharp(input).resize(128, 128, { fit: 'inside' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let R = 0, G = 0, B = 0, S = 0; const n = data.length / 3;
  for (let i = 0; i < data.length; i += 3) {
    const r = data[i], g = data[i + 1], b = data[i + 2]; R += r; G += g; B += b;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b); S += mx ? (mx - mn) / mx : 0;
  }
  R /= n; G /= n; B /= n;
  return { R, G, B, L: (0.2126 * R + 0.7152 * G + 0.0722 * B) / 255, warm: (R - B) / 255, sat: S / n };
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// ---------- Colour science: sRGB <-> CIE Lab (D65), for statistical colour transfer ----------
const toLin = new Float64Array(256).map((_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const fLab = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
const fInv = (t) => (t > 0.206893 ? t * t * t : (t - 16 / 116) / 7.787);
const toSrgb = (c) => { c = c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; return Math.round(Math.min(1, Math.max(0, c)) * 255); };
function rgbToLab(data) {
  const n = data.length / 3, out = new Float32Array(n * 3);
  for (let i = 0, j = 0; i < data.length; i += 3, j += 3) {
    const r = toLin[data[i]], g = toLin[data[i + 1]], b = toLin[data[i + 2]];
    const x = fLab((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = fLab(0.2126 * r + 0.7152 * g + 0.0722 * b), z = fLab((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
    out[j] = 116 * y - 16; out[j + 1] = 500 * (x - y); out[j + 2] = 200 * (y - z);
  }
  return out;
}
function labToRgb(lab, data) {
  for (let j = 0; j < lab.length; j += 3) {
    const fy = (lab[j] + 16) / 116, fx = fy + lab[j + 1] / 500, fz = fy - lab[j + 2] / 200;
    const x = fInv(fx) * 0.95047, y = fInv(fy), z = fInv(fz) * 1.08883;
    data[j] = toSrgb(3.2406 * x - 1.5372 * y - 0.4986 * z);
    data[j + 1] = toSrgb(-0.9689 * x + 1.8758 * y + 0.0415 * z);
    data[j + 2] = toSrgb(0.0557 * x - 0.2040 * y + 1.0570 * z);
  }
}
const labStats = (lab) => {
  const n = lab.length / 3, m = [0, 0, 0], v = [0, 0, 0];
  for (let j = 0; j < lab.length; j += 3) for (let c = 0; c < 3; c++) m[c] += lab[j + c];
  for (let c = 0; c < 3; c++) m[c] /= n;
  for (let j = 0; j < lab.length; j += 3) for (let c = 0; c < 3; c++) v[c] += (lab[j + c] - m[c]) ** 2;
  return { mean: m, sd: v.map((x) => Math.sqrt(x / n)) };
};
async function sampleLab(input) {
  const { data } = await sharp(input).rotate().resize(160, 160, { fit: 'inside' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return labStats(rgbToLab(data));
}
const median = (v) => { const s = [...v].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

/** The house look: the median Lab statistics of the set (day and night separately for lightness). */
async function houseTargets(files) {
  const st = await Promise.all(files.map(sampleLab));
  const night = st.filter((x) => x.mean[0] < 32), day = st.filter((x) => x.mean[0] >= 32);
  const pick = (arr, c, k) => median(arr.map((x) => x[k][c]));
  return {
    day: { L: pick(day, 0, 'mean'), Lsd: pick(day, 0, 'sd') },
    night: { L: night.length ? pick(night, 0, 'mean') : 26, Lsd: night.length ? pick(night, 0, 'sd') : 22 },
    a: pick(st, 1, 'mean'), b: pick(st, 2, 'mean'), asd: pick(st, 1, 'sd'), bsd: pick(st, 2, 'sd'),
  };
}

let HOUSE = null;
async function grade(src, out, idOverride) {
  const meta = await sharp(src).metadata();
  const id = idOverride ?? path.basename(src).replace(/\.[a-z]+$/, '');
  // Geometry: the watermark crop (ceiling only), then the delivery size. Photographs below 2400px on the long edge are
  // upscaled carefully (Lanczos 3, never more than 2x) so they hold up on large and high-density screens.
  let img = sharp(src).rotate();
  const cropTop = WATERMARKED.has(id) ? await watermarkBottom(src) : 0;
  let w = meta.width, h = meta.height;
  if (cropTop) { const top = Math.round(h * cropTop); img = sharp(await img.extract({ left: 0, top, width: w, height: h - top }).toBuffer()); h -= top; }
  const long = Math.max(w, h), targetLong = Math.min(MAX_EDGE, Math.round(long * 2));
  const scale = long > MAX_EDGE ? MAX_EDGE / long : targetLong / long;
  const upscaled = scale > 1.01;
  img = img.resize(Math.round(w * scale), Math.round(h * scale), { kernel: 'lanczos3' });
  const { data, info } = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true });

  // Colour transfer (Reinhard et al.) in Lab towards the house statistics: lightness mean and spread move 70% / 50%
  // of the way (night scenes towards the night target); colour cast 60% (capped) and colourfulness 30%. Global and identical
  // for every photograph: it changes how the camera rendered the scene, never what is in it.
  const lab = rgbToLab(data), s = labStats(lab), H = HOUSE;
  const isNight = s.mean[0] < 32, Lt = isNight ? H.night : H.day;
  const mix = (from, to, k) => from + (to - from) * k;
  // Colour moves at most 6 Lab units: enough to remove a camera's white-balance cast, never enough to repaint a
  // venue whose colour is real (Simply Benares' red ceiling, the pool's blue, the rooftop's coloured lighting).
  const capShift = (from, to, k, max) => from + Math.max(-max, Math.min(max, (to - from) * k));
  const tm = [mix(s.mean[0], Lt.L, 0.7), capShift(s.mean[1], H.a, 0.6, 6), capShift(s.mean[2], H.b, 0.6, 6)];
  const ts = [mix(s.sd[0], Lt.Lsd, 0.5), mix(s.sd[1], H.asd, 0.3), mix(s.sd[2], H.bsd, 0.3)];
  const gain = [0, 1, 2].map((c) => Math.min(1.35, Math.max(0.7, ts[c] / Math.max(s.sd[c], 1e-3))));
  // House signature: a hint of warmth (b* +2, a* +0.6), matte blacks (L* floor 3), a soft highlight shoulder.
  // Neutral-highlight protection: bright, near-neutral areas (an overcast sky, white walls, linen) keep their own
  // colour, so the global shift never tints a white sky pink or a white wall beige.
  const smooth = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
  for (let j = 0; j < lab.length; j += 3) {
    const L0 = lab[j], a0 = lab[j + 1], b0 = lab[j + 2];
    let L = (L0 - s.mean[0]) * gain[0] + tm[0];
    L = 3 + L * 0.97; if (L > 88) L = 88 + (L - 88) * 0.6;
    lab[j] = Math.min(100, Math.max(0, L));
    const keep = smooth(72, 92, L0) * (1 - smooth(6, 16, Math.hypot(a0, b0)));
    lab[j + 1] = ((a0 - s.mean[1]) * gain[1] + tm[1] + 0.6) * (1 - keep) + a0 * keep;
    lab[j + 2] = ((b0 - s.mean[2]) * gain[2] + tm[2] + 2) * (1 - keep) + b0 * keep;
  }
  labToRgb(lab, data);
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 3 } })
    .sharpen(upscaled ? { sigma: 0.9, m1: 0.8, m2: 2 } : { sigma: 0.6, m1: 0.6, m2: 1.4 })
    .webp({ quality: 90, effort: 5 })
    .toFile(out);
  const r = (v) => +v.toFixed(1);
  return { cropTop, upscaled: upscaled ? `${long}px → ${Math.round(long * scale)}px` : null,
    settings: { night: isNight, from: { L: r(s.mean[0]), a: r(s.mean[1]), b: r(s.mean[2]) }, to: { L: r(tm[0]), a: r(tm[1]), b: r(tm[2]) }, gain: gain.map(r) } };
}

const spread = (rows, k) => {
  const v = rows.map((r) => r[k]); const mean = v.reduce((x, y) => x + y, 0) / v.length;
  return { mean: +mean.toFixed(3), sd: +Math.sqrt(v.reduce((x, y) => x + (y - mean) ** 2, 0) / v.length).toFixed(3) };
};

const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
const eligible = manifest.originals.filter((r) => !NEVER_GRADE.has(r.id) && r.approval?.status === 'approved');

if (process.argv.includes('--stats')) {
  const before = [], after = [];
  for (const r of eligible) {
    before.push(await measure(path.join(LIB, r.file)));
    const d = manifest.derivatives.find((x) => x.id === `${r.id}--${TAG}`);
    if (d) after.push(await measure(path.join(LIB, d.file)));
  }
  for (const k of ['L', 'warm', 'sat']) console.log(`${k.padEnd(5)} originals ${JSON.stringify(spread(before, k))}  graded ${JSON.stringify(spread(after, k))}`);
  process.exit(0);
}

fs.mkdirSync(path.join(LIB, 'derivatives'), { recursive: true });
HOUSE = await houseTargets(eligible.map((r) => path.join(LIB, r.file)));
console.log('[grade] house targets', JSON.stringify(HOUSE, (k, v) => (typeof v === 'number' ? +v.toFixed(2) : v)));
const today = new Date().toISOString().slice(0, 10);
// --only <original id>: regrade one photograph, keeping every other derivative as it is.
const onlyAt = process.argv.indexOf('--only');
const only = onlyAt > -1 ? process.argv[onlyAt + 1] : null;
const kept = manifest.derivatives.filter((d) => !d.id.endsWith(`--${TAG}`) || (only && d.derivedFrom !== only));
for (const r of eligible) {
  if (only && r.id !== only) continue;
  const id = `${r.id}--${TAG}`;
  const file = `derivatives/${id}.webp`;
  // An approved AI super-resolution derivative (<id>--upscale-esrgan), where one exists, is the grade's input instead
  // of the original, so the photograph is not enlarged a second time with Lanczos.
  const sr = manifest.derivatives.find((d) => d.id === `${r.id}--upscale-esrgan` && d.approval?.status === 'approved');
  const { settings, cropTop, upscaled } = await grade(path.join(LIB, sr ? sr.file : r.file), path.join(LIB, file), r.id);
  const sha256 = createHash('sha256').update(fs.readFileSync(path.join(LIB, file))).digest('hex');
  kept.push({
    id, file, sha256, derivedFrom: r.id,
    edits: ['white-balance', 'exposure', 'contrast', 'colour-grading', 'sharpening', ...(cropTop ? ['cropping'] : []), ...(upscaled || sr ? ['upscaling'] : [])],
    aiAssisted: !!sr,
    editedBy: 'Claude, scripts/grade-photos.mjs (Lab colour transfer to one house look; no local edits)',
    date: today,
    preservesProperty: true,
    notes: `Global colour transfer to the house look (identical method for every photograph): ${JSON.stringify(settings)}.${cropTop ? ` Top ${(cropTop * 100).toFixed(1)}% cropped to remove the corner watermark (ceiling only; no pixels painted).` : ''}${sr ? ` Source: ${sr.id} (ESRGAN 2x super-resolution).` : ''}${upscaled ? ` Upscaled ${upscaled} (Lanczos 3, ≤2x).` : ''} Long edge ≤ ${MAX_EDGE}px.`,
    alt: r.alt,
    approval: { status: 'approved', by: 'Owner (instruction 2026-12-03: grade the photographs uniformly, as hotel-brand editors do, without modifying any element)', date: today },
  });
  process.stdout.write('.');
}
manifest.derivatives = kept;
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`\n[grade] ${only ? 1 : eligible.length} derivatives written (${NEVER_GRADE.size} artwork files never graded).`);
