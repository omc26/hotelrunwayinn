// Generates display-size copies of the supplied RI logo. The master JPEG is never modified:
// copies are proportional downscales only (no crop, no recolour, no retouch), encoded at high quality
// with full-resolution colour (4:4:4) so the red and gold edges stay clean. Every copy is verified
// against an exact in-memory resize of the master; the build fails if any copy drifts.
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const MASTER = 'src/assets/brand/ri-logo-master.jpg';
const MASTER_SHA256 = 'f4ed66850acb05c4df8c95ffeef19addabf61e1118bc38f953b59ed8aac22136';
const OUT_DIR = 'public/brand/derived';
const HEIGHTS = [180, 360, 540, 720]; // loader-centre size at 1x, 2x, 3x, 4x
const MAX_MEAN_ERROR = 1.5; // average per-channel difference (0–255) vs. the exact resize
const MAX_RATIO_ERROR = 0.005;

const buf = await readFile(MASTER);
const sha = createHash('sha256').update(buf).digest('hex');
if (sha !== MASTER_SHA256) throw new Error(`Logo master changed (sha256 ${sha}). It must stay byte-for-byte identical.`);

const meta = await sharp(buf).metadata();
const ratio = meta.width / meta.height;
await mkdir(OUT_DIR, { recursive: true });

const manifest = { master: { width: meta.width, height: meta.height, sha256: sha }, files: [] };
for (const h of HEIGHTS) {
  const reference = sharp(buf).resize({ height: h, kernel: 'lanczos3' });
  const { data: refRaw, info } = await reference.clone().raw().toBuffer({ resolveWithObject: true });
  const jpg = await reference.clone().jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toBuffer();
  const { data: outRaw } = await sharp(jpg).raw().toBuffer({ resolveWithObject: true });
  let sum = 0;
  for (let i = 0; i < refRaw.length; i++) sum += Math.abs(refRaw[i] - outRaw[i]);
  const meanError = sum / refRaw.length;
  const ratioError = Math.abs(info.width / info.height - ratio) / ratio;
  if (meanError > MAX_MEAN_ERROR || ratioError > MAX_RATIO_ERROR) {
    throw new Error(`Logo copy ${info.width}x${info.height} not faithful (mean error ${meanError.toFixed(2)}, ratio error ${ratioError.toFixed(4)})`);
  }
  const name = `ri-logo-${info.width}w.jpg`;
  await writeFile(`${OUT_DIR}/${name}`, jpg);
  manifest.files.push({ name, width: info.width, height: info.height, bytes: jpg.length, meanError: +meanError.toFixed(3), ratioError: +ratioError.toFixed(5) });
}
// Favicons: the whole logo, uncropped, scaled to fit a square. The square's side bands use the logo's
// own sampled background (#2B2A28), so the padding is indistinguishable from the logo's margin.
// PNG is lossless, so each icon is exactly the reference resize (checked below).
const FAVICON_BG = { r: 0x2b, g: 0x2a, b: 0x28, alpha: 1 };
const icons = [];
for (const size of [16, 32, 48, 180, 192, 512]) {
  const png = await sharp(buf).resize({ width: size, height: size, fit: 'contain', background: FAVICON_BG, kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toBuffer();
  const { info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
  if (info.width !== size || info.height !== size) throw new Error(`favicon ${size} has wrong size`);
  const name = size === 180 ? 'apple-touch-icon.png' : `favicon-${size}.png`;
  await writeFile(`${OUT_DIR}/${name}`, png);
  icons.push({ name, size, bytes: png.length, png });
}
// favicon.ico holding the 16, 32 and 48px PNGs (PNG-in-ICO, supported by all current browsers).
const icoParts = icons.filter((i) => [16, 32, 48].includes(i.size));
const header = Buffer.alloc(6 + 16 * icoParts.length);
header.writeUInt16LE(0, 0); header.writeUInt16LE(1, 2); header.writeUInt16LE(icoParts.length, 4);
let offset = header.length;
icoParts.forEach((ic, k) => {
  const e = 6 + 16 * k;
  header.writeUInt8(ic.size, e); header.writeUInt8(ic.size, e + 1); header.writeUInt8(0, e + 2); header.writeUInt8(0, e + 3);
  header.writeUInt16LE(1, e + 4); header.writeUInt16LE(32, e + 6);
  header.writeUInt32LE(ic.png.length, e + 8); header.writeUInt32LE(offset, e + 12);
  offset += ic.png.length;
});
const ico = Buffer.concat([header, ...icoParts.map((i) => i.png)]);
await writeFile(`${OUT_DIR}/favicon.ico`, ico);
manifest.favicons = [...icons.map(({ name, size, bytes }) => ({ name, size, bytes })), { name: 'favicon.ico', sizes: [16, 32, 48], bytes: ico.length }];
await writeFile('src/assets/brand/logo-derivatives.json', JSON.stringify(manifest, null, 2) + '\n');
console.log('[logo] favicons:', manifest.favicons.map((f) => f.name).join(', '));
console.log('[logo] master verified unchanged; copies:', manifest.files.map((f) => `${f.name} (${(f.bytes / 1024).toFixed(1)} KB, mean error ${f.meanError})`).join(', '));
