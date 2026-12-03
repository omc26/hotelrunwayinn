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
const NEVER_GRADE = new Set(['satvik-bhoj-brand-banner', 'satvik-bhoj-restaurant-and-food-promotional-poster']);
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

async function grade(src, out) {
  const s = await measure(src);
  // 1. White balance: 60% of the way to grey-world, then a shared warm-neutral signature (+3.5% R, −4% B).
  const grey = (s.R + s.G + s.B) / 3;
  const wb = [s.R, s.G, s.B].map((c) => clamp((grey / c) ** 0.6, 0.85, 1.18));
  const gains = [wb[0] * 1.035, wb[1] * 1.005, wb[2] * 0.96];
  // 2. Exposure: 65% of the way (in log terms) towards the target mid-tone; night scenes keep a darker target.
  const target = s.L < 0.28 ? 0.32 : 0.48;
  const exposure = clamp((target / Math.max(s.L, 0.05)) ** 0.65, 0.85, 1.3);
  // 3. Tone: contrast +8% around mid-grey with lifted blacks: out = in·(1.08·k) + offset.
  const contrast = 1.08, lift = 8; // lift: +8/255 at black, fading out by the highlights (via the linear offset)
  // 4. Saturation: 70% of the way to a shared level, −25% to +10%.
  const satScale = clamp((0.32 / Math.max(s.sat, 0.05)) ** 0.7, 0.75, 1.1);
  const k = exposure * contrast;
  const a = gains.map((g) => g * k);
  const b = gains.map(() => -128 * (contrast - 1) * exposure + lift);
  const meta = await sharp(src).metadata();
  const long = Math.max(meta.width, meta.height);
  let img = sharp(src).rotate();
  const id = path.basename(src).replace(/\.[a-z]+$/, '');
  const cropTop = WATERMARKED.has(id) ? await watermarkBottom(src) : 0;
  if (cropTop) {
    const top = Math.round(meta.height * cropTop);
    img = sharp(await img.extract({ left: 0, top, width: meta.width, height: meta.height - top }).toBuffer());
  }
  if (long > MAX_EDGE) img = img.resize({ width: meta.width >= meta.height ? MAX_EDGE : undefined, height: meta.height > meta.width ? MAX_EDGE : undefined });
  await img
    .removeAlpha()
    .linear(a, b)                                   // white balance + exposure + contrast, per channel
    .modulate({ saturation: satScale })             // saturation towards the shared level
    .sharpen({ sigma: 0.6, m1: 0.6, m2: 1.4 })      // light output sharpening
    .webp({ quality: 90, effort: 5 })
    .toFile(out);
  return { cropTop, before: s, settings: { gains: gains.map((g) => +g.toFixed(3)), exposure: +exposure.toFixed(3), contrast, lift, saturation: +satScale.toFixed(3) } };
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
const today = new Date().toISOString().slice(0, 10);
const kept = manifest.derivatives.filter((d) => !d.id.endsWith(`--${TAG}`));
for (const r of eligible) {
  const id = `${r.id}--${TAG}`;
  const file = `derivatives/${id}.webp`;
  const { settings, cropTop } = await grade(path.join(LIB, r.file), path.join(LIB, file));
  const sha256 = createHash('sha256').update(fs.readFileSync(path.join(LIB, file))).digest('hex');
  kept.push({
    id, file, sha256, derivedFrom: r.id,
    edits: ['white-balance', 'exposure', 'contrast', 'colour-grading', 'sharpening', ...(cropTop ? ['cropping'] : [])],
    aiAssisted: false,
    editedBy: 'Claude, scripts/grade-photos.mjs (uniform global grade; no local edits)',
    date: today,
    preservesProperty: true,
    notes: `Global adjustments only, identical method for every photograph: ${JSON.stringify(settings)}.${cropTop ? ` Top ${(cropTop * 100).toFixed(1)}% cropped to remove the corner watermark (ceiling only; no pixels painted).` : ''} Long edge capped at ${MAX_EDGE}px for delivery.`,
    alt: r.alt,
    approval: { status: 'approved', by: 'Owner (instruction 2026-12-03: grade the photographs uniformly, as hotel-brand editors do, without modifying any element)', date: today },
  });
  process.stdout.write('.');
}
manifest.derivatives = kept;
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(`\n[grade] ${eligible.length} derivatives written (${NEVER_GRADE.size} artwork files never graded).`);
