// Page-facing photo API. Pages never import files from src/assets/photos directly: they ask for a registered
// photo by id, for a named section, and get the image plus its alt text and any required credit. Images
// load lazily, so only photos a page actually renders enter the build.
import type { ImageMetadata } from 'astro';
import manifest from '../assets/photos/manifest.json';
import { usable, type DerivativePhoto, type ExternalPhoto, type OriginalPhoto, type PhotoManifest } from './rules.ts';

/** Page sections. External photographs are accepted only for 'explore-varanasi'. */
export type Section = 'home' | 'rooms' | 'dine' | 'aqua-lounge' | 'gallery' | 'about' | 'location' | 'explore-varanasi' | 'navigation';

const loaders = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/**/*.{jpg,jpeg,png,webp,avif}');
const m = manifest as unknown as PhotoManifest;
const records = new Map<string, OriginalPhoto | DerivativePhoto | ExternalPhoto>(
  [...m.originals, ...m.derivatives, ...m.external].map((r) => [r.id, r]),
);

export interface Photo {
  image: ImageMetadata;
  alt: string;
  /** Required attribution for licensed external photographs; show it with the image. */
  credit?: string;
  /** For licensed external photographs: the source page and the licence deed, linked from the credit. */
  sourceUrl?: string;
  licenceUrl?: string;
}

/** Creative Commons deeds for the licence names used in the register. */
const LICENCE_URLS: Record<string, string> = {
  'CC BY 2.0': 'https://creativecommons.org/licenses/by/2.0/', 'CC BY 3.0': 'https://creativecommons.org/licenses/by/3.0/', 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/', 'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/', 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
  'CC0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/',
};

/** The house grade (scripts/grade-photos.mjs; owner, 2026-12-03): when an approved graded derivative of an original
 *  exists, pages receive it in place of the original. Pages keep using original ids. Brand artwork has no derivative
 *  (never graded), so it is always served exactly as supplied. */
export const GRADE_TAG = 'grade-v1';
const graded = (id: string) => {
  const d = records.get(`${id}--${GRADE_TAG}`);
  return d && 'derivedFrom' in d && d.derivedFrom === id && d.approval?.status === 'approved' ? d : null;
};

/** An approved AI super-resolution derivative, served where an image has no house-graded version (owner-finished
 *  images are never regraded, e.g. the owner-edited hero). */
const upscaled = (id: string) => {
  const d = records.get(`${id}--upscale-esrgan`);
  return d && 'derivedFrom' in d && d.derivedFrom === id && d.approval?.status === 'approved' ? d : null;
};

export async function getPhoto(id: string, section: Section): Promise<Photo> {
  const record = graded(id) ?? upscaled(id) ?? records.get(id);
  if (!record) throw new Error(`Unknown photo "${id}": register it in src/assets/photos/manifest.json`);
  const refusal = usable(record, section);
  if (refusal) throw new Error(`Cannot use ${refusal}`);
  const load = loaders[`../assets/photos/${record.file}`];
  if (!load) throw new Error(`Photo "${id}": ${record.file} is not a web image format; use an approved derivative`);
  const image = (await load()).default;
  const credit = 'attribution' in record && !/^none required$/i.test(record.attribution) ? record.attribution : undefined;
  const external = 'sourceUrl' in record ? record : null;
  return { image, alt: record.alt!.en, credit, sourceUrl: external?.sourceUrl, licenceUrl: external ? LICENCE_URLS[external.licence] : undefined };
}
