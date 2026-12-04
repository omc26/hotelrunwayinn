// Photography policy checks (src/photos/rules.ts). Run: npm run test:unit
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validatePhotos, usable } from '../../src/photos/rules.ts';

const H = (c) => c.repeat(64);
const approved = { status: 'approved', by: 'Owner', date: '2026-12-02' };
const original = { id: 'gbp-pool-001', file: 'originals/gbp-pool-001.jpg', sha256: H('a'), source: 'Google Business Profile', receivedOn: '2026-12-02', subject: 'Rooftop pool', alt: { en: 'Rooftop pool' }, approval: approved };
const derivative = { id: 'gbp-pool-001--grade-v1', file: 'derivatives/gbp-pool-001--grade-v1.webp', sha256: H('b'), derivedFrom: 'gbp-pool-001', edits: ['exposure', 'white-balance'], aiAssisted: true, editedBy: 'Editor', date: '2026-12-03', preservesProperty: true, alt: { en: 'Rooftop pool' }, approval: approved };
const external = { id: 'ev-assi-ghat-001', file: 'external/explore-varanasi/ev-assi-ghat-001.jpg', sha256: H('c'), section: 'explore-varanasi', place: 'Assi Ghat', sourceUrl: 'https://example.org/photo', creator: 'A. Photographer', licence: 'CC BY 4.0', attribution: 'Photo: A. Photographer (CC BY 4.0)', proofOfLicence: 'https://example.org/licence', aiGenerated: false, edits: ['cropping'], alt: { en: 'Assi Ghat at dawn' }, approval: approved };
const disk = () => new Map([[original.file, H('a')], [derivative.file, H('b')], [external.file, H('c')]]);
const manifest = (o = {}) => ({ originals: [original], derivatives: [derivative], external: [external], ...o });
const run = (m, files = disk()) => validatePhotos(m, files).join('\n');

test('a complete, policy-compliant library passes', () => {
  assert.equal(run(manifest()), '');
});

test('originals: modified, overwritten or deleted originals fail', () => {
  const changed = disk(); changed.set(original.file, H('f'));
  assert.match(run(manifest(), changed), /originals\/gbp-pool-001\.jpg has changed.*never modified or overwritten/);
  const deleted = disk(); deleted.delete(original.file);
  assert.match(run(manifest(), deleted), /missing.*never deleted/);
});

test('unregistered files fail', () => {
  const extra = disk(); extra.set('originals/stray.jpg', H('d'));
  assert.match(run(manifest(), extra), /unregistered file originals\/stray\.jpg/);
});

test('derivatives: must trace to an original, follow naming, use permitted edits, differ from the original', () => {
  assert.match(run(manifest({ derivatives: [{ ...derivative, derivedFrom: 'nope' }] })), /not a registered original/);
  assert.match(run(manifest({ derivatives: [{ ...derivative, id: 'pool-graded', file: 'derivatives/pool-graded.webp' }] }), new Map([[original.file, H('a')], ['derivatives/pool-graded.webp', H('b')], [external.file, H('c')]])), /id must be "<original id>--<edit-tag>"/);
  assert.match(run(manifest({ derivatives: [{ ...derivative, edits: ['sky-replacement'] }] })), /not on the permitted list/);
  assert.match(run(manifest({ derivatives: [{ ...derivative, preservesProperty: false }] })), /preservesProperty must be true/);
  const same = disk(); same.set(derivative.file, H('a'));
  assert.match(run(manifest({ derivatives: [{ ...derivative, sha256: H('a') }] }), same), /identical to its original/);
  assert.match(run(manifest({ derivatives: [{ ...derivative, file: 'originals/gbp-pool-001--grade-v1.webp' }] })), /must sit directly in derivatives\//);
});

test('external: licence record complete, never AI, Explore Varanasi only', () => {
  for (const k of ['sourceUrl', 'creator', 'licence', 'attribution', 'proofOfLicence']) {
    assert.match(run(manifest({ external: [{ ...external, [k]: '' }] })), new RegExp(`${k} is required`));
  }
  assert.match(run(manifest({ external: [{ ...external, aiGenerated: true }] })), /aiGenerated must be false/);
  assert.match(run(manifest({ external: [{ ...external, section: 'home' }] })), /only in Explore Varanasi/);
  assert.match(run(manifest({ external: [{ ...external, edits: ['retouching'] }] })), /not ordinary editing/);
  assert.match(run(manifest({ external: [{ ...external, proofOfLicence: 'licences/missing.pdf' }] })), /proof of licence licences\/missing\.pdf not found/);
});

test('approval: needs who and when', () => {
  assert.match(run(manifest({ originals: [{ ...original, approval: { status: 'approved' } }] })), /needs "by" and a YYYY-MM-DD "date"/);
});

test('usage: approval required in every stage; external only in Explore Varanasi; alt text deliberate', () => {
  assert.equal(usable(derivative, 'aqua-lounge'), null);
  assert.match(usable({ ...derivative, approval: { status: 'pending' } }, 'aqua-lounge'), /not owner-approved/);
  assert.match(usable(external, 'home'), /Explore Varanasi only/);
  assert.equal(usable(external, 'explore-varanasi'), null);
  assert.equal(usable(original, 'explore-varanasi'), null); // RI's own photography is preferred there
  assert.match(usable({ ...original, alt: undefined }, 'home'), /no English alt text/);
  assert.equal(usable({ ...original, alt: { en: '' } }, 'home'), null); // explicitly decorative
});

test('archived originals: record kept, file absent, needs date and note', () => {
  const arch = { ...original, archived: { on: '2026-12-04', note: 'removed; in git history' } };
  const noOrig = new Map([[derivative.file, H('b')], [external.file, H('c')]]);
  assert.doesNotMatch(run(manifest({ originals: [arch] }), noOrig), /original "/);
  assert.match(run(manifest({ originals: [{ ...arch, archived: { on: 'x', note: '' } }] }), noOrig), /archived needs/);
  assert.match(run(manifest({ originals: [arch] })), /archived, but .* still on disk/);
});
