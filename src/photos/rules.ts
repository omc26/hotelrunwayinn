// Photography policy as code (PROJECT_BRIEF.md §2 Photography policy, §6 Explore Varanasi imagery policy).
// Plain TypeScript with no imports: used by scripts/check-photos.mjs, the unit tests and the Astro helper.

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export interface Approval { status: ApprovalStatus; by?: string; date?: string; note?: string }
export interface AltText { en: string; hi?: string } // Hindi alt text from Phase 2 (brief §10)

/** An original, unedited RI photograph exactly as received (Google Business Profile or owner). Never modified. */
export interface OriginalPhoto {
  id: string;
  file: string;              // originals/<id>.<ext>
  sha256: string;            // of the file as received: any change to the bytes fails the build
  source: string;            // e.g. "Google Business Profile"
  sourceRef?: string;        // URL or note identifying the exact item
  originalFilename?: string; // the name it arrived with
  receivedOn: string;        // YYYY-MM-DD
  subject: string;           // what it shows, factually
  alt?: AltText;
  approval: Approval;
  /** The file was removed from the repository (owner, 2026-12-04: unused originals); the record stays for provenance.
   *  The file is recoverable from git history at the commit named in `note`. */
  archived?: { on: string; note: string };
}

/** An AI-assisted or manually edited version of an original. A separate file; the original stays untouched. */
export interface DerivativePhoto {
  id: string;                // <derivedFrom>--<edit-tag>, e.g. "gbp-pool-001--grade-v1"
  file: string;              // derivatives/<id>.<ext>
  sha256: string;
  derivedFrom: string;       // id of an original
  edits: string[];           // from PERMITTED_RI_EDITS only
  aiAssisted: boolean;
  editedBy: string;
  date: string;
  /** Editor's confirmation that nothing was invented or materially changed (brief §2 prohibited list). */
  preservesProperty: true;
  notes?: string;
  alt?: AltText;
  approval: Approval;
}

/** A licensed external photograph of a real place. Explore Varanasi only (brief §6). */
export interface ExternalPhoto {
  id: string;
  file: string;              // external/explore-varanasi/<id>.<ext>
  sha256: string;
  section: 'explore-varanasi';
  place: string;             // the real place shown; never RI or its events
  sourceUrl: string;
  creator: string;
  licence: string;           // licence type, e.g. "CC BY 4.0" or a commercial licence name
  attribution: string;       // the credit as required by the licence ("none required" if so)
  proofOfLicence: string;    // https URL or a file under licences/
  aiGenerated: false;        // AI-generated or AI-reconstructed photographs are prohibited, licensed or not
  edits: string[];           // from PERMITTED_EXTERNAL_EDITS only
  alt?: AltText;
  approval: Approval;
}

export interface PhotoManifest { originals: OriginalPhoto[]; derivatives: DerivativePhoto[]; external: ExternalPhoto[] }

/** Permitted post-production for RI photographs (brief §2), as controlled vocabulary. */
export const PERMITTED_RI_EDITS = [
  'exposure', 'white-balance', 'colour-grading', 'contrast', 'noise-reduction', 'sharpening',
  'perspective-correction', 'straightening', 'cropping', 'upscaling', 'retouching',
] as const;
/** Ordinary editing for external photographs that does not misrepresent the location (brief §6). */
export const PERMITTED_EXTERNAL_EDITS = [
  'exposure', 'white-balance', 'colour-grading', 'contrast', 'noise-reduction', 'sharpening',
  'perspective-correction', 'straightening', 'cropping', 'resizing',
] as const;
export const ORIGINAL_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'heic', 'tif', 'tiff'];
export const WEB_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'avif'];

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DERIVED_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*--[a-z0-9]+(?:-[a-z0-9]+)*$/; // <original id>--<edit tag>
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SHA = /^[0-9a-f]{64}$/;
const ext = (f: string) => f.split('.').pop()!.toLowerCase();
const stem = (f: string) => f.slice(f.lastIndexOf('/') + 1, f.lastIndexOf('.'));
const filled = (s: unknown) => typeof s === 'string' && s.trim().length > 0;

/**
 * Checks the manifest against the policy and against what is on disk.
 * @param files map of path (relative to src/assets/photos, e.g. "originals/x.jpg") → sha256 of its bytes.
 */
export function validatePhotos(m: PhotoManifest, files: Map<string, string>): string[] {
  const p: string[] = [];
  const ids = new Set<string>();
  const registered = new Set<string>();
  const approval = (where: string, a: Approval | undefined) => {
    if (!a || !['pending', 'approved', 'rejected'].includes(a.status)) p.push(`${where}: approval.status must be pending, approved or rejected`);
    else if (a.status === 'approved' && (!filled(a.by) || !DATE.test(a.date ?? ''))) p.push(`${where}: an approval needs "by" and a YYYY-MM-DD "date"`);
  };
  const common = (where: string, r: { id: string; file: string; sha256: string; archived?: { on: string; note: string } }, dir: string, exts: string[], idPattern = ID) => {
    if (!idPattern.test(r.id ?? '')) p.push(`${where}: id must be lowercase kebab-case${idPattern === DERIVED_ID ? ' in the form <original id>--<edit-tag>' : ''}`);
    if (ids.has(r.id)) p.push(`${where}: duplicate id`);
    ids.add(r.id);
    if (!r.file?.startsWith(`${dir}/`) || r.file.slice(dir.length + 1).includes('/')) p.push(`${where}: file must sit directly in ${dir}/`);
    if (!exts.includes(ext(r.file ?? ''))) p.push(`${where}: file type .${ext(r.file ?? '')} not allowed here`);
    if (stem(r.file ?? '') !== r.id) p.push(`${where}: file name must be "<id>.<ext>"`);
    if (!SHA.test(r.sha256 ?? '')) p.push(`${where}: sha256 missing or malformed`);
    registered.add(r.file);
    const onDisk = files.get(r.file);
    if (r.archived) { if (!DATE.test(r.archived.on ?? '') || !filled(r.archived.note)) p.push(`${where}: archived needs an "on" date and a note`); if (onDisk !== undefined) p.push(`${where}: archived, but ${r.file} is still on disk`); return; }
    if (onDisk === undefined) p.push(`${where}: file ${r.file} is missing. Registered photos are never deleted or discarded.`);
    else if (onDisk !== r.sha256) p.push(`${where}: ${r.file} has changed (sha256 ${onDisk}). ${dir === 'originals' ? 'Originals are never modified or overwritten: restore it, and save any edit as a derivative.' : 'Save a changed edit as a new derivative version instead of overwriting.'}`);
  };

  const originals = new Map<string, OriginalPhoto>();
  for (const o of m.originals ?? []) {
    const where = `original "${o.id}"`;
    common(where, o, 'originals', ORIGINAL_EXTENSIONS);
    if (!filled(o.source)) p.push(`${where}: source required`);
    if (!filled(o.subject)) p.push(`${where}: subject required`);
    if (!DATE.test(o.receivedOn ?? '')) p.push(`${where}: receivedOn must be YYYY-MM-DD`);
    approval(where, o.approval);
    originals.set(o.id, o);
  }
  for (const d of m.derivatives ?? []) {
    const where = `derivative "${d.id}"`;
    common(where, d, 'derivatives', WEB_EXTENSIONS, DERIVED_ID);
    const parent = originals.get(d.derivedFrom);
    if (!parent) p.push(`${where}: derivedFrom "${d.derivedFrom}" is not a registered original`);
    if (!d.id?.startsWith(`${d.derivedFrom}--`) || !ID.test(d.id.slice(d.derivedFrom.length + 2))) p.push(`${where}: id must be "<original id>--<edit-tag>", e.g. "${d.derivedFrom}--grade-v1"`);
    if (parent && parent.sha256 === d.sha256) p.push(`${where}: identical to its original; use the original instead`);
    if (!Array.isArray(d.edits) || d.edits.length === 0) p.push(`${where}: list the edits made`);
    for (const e of d.edits ?? []) if (!(PERMITTED_RI_EDITS as readonly string[]).includes(e)) p.push(`${where}: edit "${e}" is not on the permitted list (brief §2)`);
    if (typeof d.aiAssisted !== 'boolean') p.push(`${where}: aiAssisted must be true or false`);
    if (d.preservesProperty !== true) p.push(`${where}: preservesProperty must be true (nothing invented, nothing materially changed)`);
    if (!filled(d.editedBy) || !DATE.test(d.date ?? '')) p.push(`${where}: editedBy and a YYYY-MM-DD date required`);
    approval(where, d.approval);
  }
  for (const x of m.external ?? []) {
    const where = `external "${x.id}"`;
    common(where, x, 'external/explore-varanasi', WEB_EXTENSIONS);
    if (x.section !== 'explore-varanasi') p.push(`${where}: external photographs are allowed only in Explore Varanasi`);
    for (const k of ['place', 'sourceUrl', 'creator', 'licence', 'attribution', 'proofOfLicence'] as const) if (!filled(x[k])) p.push(`${where}: ${k} is required (brief §6 licence record)`);
    if (filled(x.sourceUrl) && !/^https:\/\//.test(x.sourceUrl)) p.push(`${where}: sourceUrl must be an https URL`);
    if (filled(x.proofOfLicence) && !/^https:\/\//.test(x.proofOfLicence)) {
      if (!x.proofOfLicence.startsWith('licences/')) p.push(`${where}: proofOfLicence must be an https URL or a file under licences/`);
      else if (!files.has(x.proofOfLicence)) p.push(`${where}: proof of licence ${x.proofOfLicence} not found`);
      else registered.add(x.proofOfLicence);
    }
    if (x.aiGenerated !== false) p.push(`${where}: aiGenerated must be false (AI-generated or reconstructed photographs are prohibited)`);
    for (const e of x.edits ?? []) if (!(PERMITTED_EXTERNAL_EDITS as readonly string[]).includes(e)) p.push(`${where}: edit "${e}" is not ordinary editing (brief §6)`);
    approval(where, x.approval);
  }
  for (const f of files.keys()) {
    if (!registered.has(f)) p.push(`unregistered file ${f}: add it to manifest.json (its sha256 is ${files.get(f)})`);
  }
  return p;
}

/** Whether a photo may be used on a page in the given section. Approval is required in every stage,
 *  because staging is public (brief §2: the policy never grants permission without owner approval). */
export function usable(record: OriginalPhoto | DerivativePhoto | ExternalPhoto, section: string): string | null {
  if (record.approval.status !== 'approved') return `photo "${record.id}" is not owner-approved (${record.approval.status})`;
  if ('section' in record && record.section !== section) return `photo "${record.id}" is an external photograph: Explore Varanasi only`;
  // Alt text must be a deliberate choice: a description, or "" for a purely decorative image.
  if (typeof record.alt?.en !== 'string') return `photo "${record.id}" has no English alt text (use "" only if decorative)`;
  return null;
}
