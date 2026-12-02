// Fact registry and publishing gate. Run: npm run test:unit
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { facts } from '../../src/facts/registry.ts';
import { present, confirmedValue, validateRegistry, FactGateError, WithdrawnFactError } from '../../src/facts/types.ts';

test('registry is valid', () => {
  assert.deepEqual(validateRegistry(facts), []);
});

test('no invented facts: every resolved value appears verbatim in PROJECT_BRIEF.md', () => {
  // Normalise Markdown emphasis, line wrapping and case so only the wording itself is compared.
  const norm = (s) => s.replace(/\*+/g, '').replace(/`/g, '').replace(/\s+/g, ' ').toLowerCase();
  const brief = norm(readFileSync('PROJECT_BRIEF.md', 'utf8'));
  const missing = [];
  for (const [id, f] of Object.entries(facts)) {
    if (f.status === 'tbc') continue;
    const v = f.value;
    const parts = typeof v === 'string' ? [v] : Array.isArray(v) ? v
      : [v.text, v.href.replace(/^mailto:/, '')];
    for (const p of parts) if (!brief.includes(norm(p))) missing.push(`${id}: "${p}"`);
  }
  // Simply Benares hours are stored one item per meal; the brief lists them in one sentence.
  assert.deepEqual(missing.filter((m) => !m.startsWith('dine.simplyBenares.hours')), []);
  const hours = facts['dine.simplyBenares.hours'].value.map((h) => norm(h));
  assert.ok(hours.every((h) => brief.includes(h)), `hours not in brief: ${hours.filter((h) => !brief.includes(h))}`);
});

test('TBC facts never carry a value', () => {
  for (const [id, f] of Object.entries(facts)) if (f.status === 'tbc') assert.equal(f.value, undefined, id);
});

test('gate: staging shows every status, clearly marked', () => {
  assert.deepEqual(present('a.b', { status: 'confirmed', label: 'L', source: 'S', value: 'x' }, 'staging'), { kind: 'value', value: 'x' });
  assert.deepEqual(present('a.b', { status: 'verify', label: 'L', source: 'S', value: 'x' }, 'staging'), { kind: 'flagged', value: 'x' });
  assert.deepEqual(present('a.b', { status: 'tbc', label: 'Street address', source: 'S' }, 'staging'), { kind: 'placeholder', text: '[TBC: Street address]' });
});

test('gate: production publishes Confirmed facts only', () => {
  assert.deepEqual(present('a.b', { status: 'confirmed', label: 'L', source: 'S', value: 'x' }, 'production'), { kind: 'value', value: 'x' });
  assert.throws(() => present('a.b', { status: 'verify', label: 'L', source: 'S', value: 'x' }, 'production'), FactGateError);
  assert.throws(() => present('a.b', { status: 'tbc', label: 'L', source: 'S' }, 'production'), FactGateError);
});

test('structured data gets Confirmed values only, in every stage', () => {
  assert.equal(confirmedValue({ status: 'confirmed', label: 'L', source: 'S', value: 'x' }), 'x');
  assert.equal(confirmedValue({ status: 'verify', label: 'L', source: 'S', value: 'x' }), undefined);
  assert.equal(confirmedValue({ status: 'tbc', label: 'L', source: 'S' }), undefined);
});

test('validator rejects guesses, bad links and missing provenance', () => {
  const bad = {
    'a.guess': { status: 'tbc', label: 'L', source: 'S', value: 'a guess' },
    'a.tel': { status: 'confirmed', label: 'L', source: 'S', value: { text: '93058 04900', href: 'tel:9305804900' } },
    'a.http': { status: 'confirmed', label: 'L', source: 'S', value: { text: 'x', href: 'http://example.com' } },
    'a.nosource': { status: 'confirmed', label: 'L', source: '', value: 'x' },
    'a.empty': { status: 'verify', label: 'L', source: 'S', value: '' },
    'BadId': { status: 'confirmed', label: 'L', source: 'S', value: 'x' },
  };
  const problems = validateRegistry(bad).join('\n');
  for (const id of ['a.guess', 'a.tel', 'a.http', 'a.nosource', 'a.empty', 'BadId']) assert.match(problems, new RegExp(`"${id.replace('.', '\\.')}"`));
});

test('withdrawn facts: kept for history, never presented or published, in any stage', () => {
  const w = { status: 'withdrawn', label: 'L', source: 'S', value: 'x', withdrawn: 'Owner decision 2026-12-02' };
  assert.throws(() => present('a.b', w, 'staging'), WithdrawnFactError);
  assert.throws(() => present('a.b', w, 'production'), WithdrawnFactError);
  assert.equal(confirmedValue(w), undefined);
  assert.match(validateRegistry({ 'a.b': { ...w, withdrawn: '' } }).join(), /owner decision and date/);
  assert.equal(facts['room.maharajaSuite.name'].status, 'withdrawn');
  assert.equal(facts['room.maharajaSuite.area'].status, 'withdrawn');
});
