// Checks src/assets/photos against manifest.json and the photography policy before every build:
// originals unchanged (sha256) and never deleted, derivatives separate and traceable to an original,
// permitted edits only, complete licence records for external photographs, nothing unregistered.
// `--hash <file>` prints the sha256 of a file to register.
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { validatePhotos } from '../src/photos/rules.ts';

const ROOT = 'src/assets/photos';
const sha = async (f) => createHash('sha256').update(await readFile(f)).digest('hex');

if (process.argv[2] === '--hash') {
  for (const f of process.argv.slice(3)) console.log(`${await sha(f)}  ${f}`);
  process.exit(0);
}

const files = new Map();
for (const rel of await readdir(ROOT, { recursive: true, withFileTypes: true })) {
  if (!rel.isFile()) continue;
  const abs = path.join(rel.parentPath, rel.name);
  const key = path.relative(ROOT, abs).split(path.sep).join('/');
  if (key === 'manifest.json' || key === 'README.md' || rel.name === '.gitkeep') continue;
  files.set(key, await sha(abs));
}
const manifest = JSON.parse(await readFile(path.join(ROOT, 'manifest.json'), 'utf8'));
const problems = validatePhotos(manifest, files);
const count = (k) => (manifest[k] ?? []).length;
const approved = ['originals', 'derivatives', 'external'].reduce((n, k) => n + (manifest[k] ?? []).filter((r) => r.approval?.status === 'approved').length, 0);
console.log(`[photos] ${count('originals')} originals, ${count('derivatives')} derivatives, ${count('external')} external; ${approved} owner-approved`);
if (problems.length) {
  console.error(`[photos] policy check failed:\n  - ${problems.join('\n  - ')}`);
  process.exit(1);
}
