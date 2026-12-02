// Menu records (src/menus/rules.ts, src/menus/index.ts): only owner-approved, complete menus are ever published, each
// transcribed exactly from its own printed menu (owner content package 2026-12-03). Run: npm run test:unit
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateMenu, publishable, formatPrice, itemsOf, RATINGS_QUALIFIER } from '../../src/menus/rules.ts';
import { menus, approvedMenu } from '../../src/menus/index.ts';

const base = () => ({ restaurant: 'satvik-bhoj', source: 'menu.pdf (owner, 2026-12-01)', approval: { status: 'approved', by: 'Owner', date: '2026-12-02' },
  categories: [{ id: 'mains', title: 'Mains', items: [{ name: 'Item', price: 250, markers: ['Veg'] }] }] });
const cat = (items) => ({ ...base(), categories: [{ id: 'a', title: 'A', items }] });

test('a complete, approved menu is publishable', () => {
  assert.deepEqual(validateMenu(base()), []);
  assert.equal(publishable(base()), true);
});
test('pending menus are never published, on any stage', () => {
  assert.equal(publishable({ ...base(), approval: { status: 'pending' } }), false);
});
test('incomplete records are rejected', () => {
  assert.match(validateMenu({ ...base(), source: '' }).join(), /source/);
  assert.match(validateMenu({ ...base(), approval: { status: 'approved' } }).join(), /"by" and a YYYY-MM-DD/);
  assert.match(validateMenu({ ...base(), categories: [] }).join(), /at least one category/);
  assert.match(validateMenu({ ...base(), categories: [{ id: 'Bad Id', title: 'x', items: [{ name: 'a' }] }] }).join(), /kebab-case/);
  assert.match(validateMenu(cat([{ name: 'x', price: -5 }])).join(), /invalid price/);
  assert.match(validateMenu(cat([{ name: 'x', price: 10.005 }])).join(), /invalid price/);
  assert.match(validateMenu(cat([{ name: 'x', priceText: 'from ₹40' }])).join(), /priceText/);
  assert.match(validateMenu(cat([{ name: 'x', price: 40, priceText: '₹40/45' }])).join(), /priceText/);
  assert.match(validateMenu(cat([{ name: 'x', price: 40, symbols: ['heart'] }])).join(), /unknown symbol/);
  assert.match(validateMenu(cat([{ name: 'x', price: 40, markers: ['Vegan'] }])).join(), /unknown marker/);
  assert.match(validateMenu({ ...base(), categories: [{ id: 'a', title: 'A', items: [{ name: 'x' }], groups: [{ items: [{ name: 'y' }] }] }] }).join(), /both items and groups/);
  assert.match(validateMenu({ ...base(), restaurant: 'simply-benares', ratings: [{ source: 'Google', rating: '4.7', detail: 'x' }] }).join(), /only the Satvik Bhoj/);
});
test('prices are shown in rupees exactly as given', () => {
  assert.equal(formatPrice(250), '₹250');
  assert.equal(formatPrice(1250), '₹1,250');
  assert.equal(formatPrice(99.5), '₹99.5');
});

// The two approved menus.
const sb = menus.find((m) => m.restaurant === 'simply-benares');
const sv = menus.find((m) => m.restaurant === 'satvik-bhoj');
const all = (m) => m.categories.flatMap(itemsOf);
const find = (m, name) => all(m).find((i) => i.name === name);

test('both approved menus are valid and published, one record per restaurant', () => {
  assert.equal(menus.length, 2);
  for (const m of menus) assert.deepEqual(validateMenu(m), [], m.restaurant);
  assert.ok(approvedMenu('simply-benares') && approvedMenu('satvik-bhoj'));
  assert.match(sb.source, /SIMPLY-BENARES-MENU-FINAL\.pdf/);
  assert.match(sv.source, /VEG-MENU-FINAL-2\.pdf/);
});
test('each menu keeps its own tax and service notes (never copied between them)', () => {
  assert.deepEqual(sb.notes, ['**TAX APPLICABLE ON ALL ITEMS', '*WE LEVY 5% SERVICE CHARGE (OPTIONAL)']);
  assert.deepEqual(sv.notes, ['**GOVT TAX APPLICABLE ON ALL ITEMS']);
  assert.ok(!JSON.stringify(sv).includes('SERVICE CHARGE'));
});
test('ratings appear only on Satvik Bhoj, as printed, with the qualifier defined', () => {
  assert.equal(sb.ratings, undefined);
  assert.deepEqual(sv.ratings, [
    { source: 'Tripadvisor', rating: '4.8', detail: '#1 of 40 Restaurants in Babatpur' },
    { source: 'Google', rating: '4.7', detail: '1,233 reviews' },
  ]);
  assert.equal(RATINGS_QUALIFIER, 'Ratings are subject to change.');
});
test('prices are each outlet\'s own: dishes on both menus keep their different printed prices', () => {
  // Spot checks against the printed pages; the same dish is priced differently by each outlet.
  assert.equal(find(sb, 'CHILLI PANEER').price, 425); assert.equal(find(sv, 'Chilli Paneer').price, 480);
  assert.equal(find(sb, 'DAL MAKHANI').price, 315);   assert.equal(find(sv, 'Dal Makhani').price, 345);
  assert.equal(find(sb, 'VEG SIZZLER').price, 450);   assert.equal(find(sv, 'Veg Sizzler').price, 540);
  assert.equal(find(sb, 'POORI WITH BHAJI').price, 140); assert.equal(find(sv, 'Poori with Bhaji').price, 180);
  assert.equal(find(sb, 'TANDOORI CHICKEN (Half/Full)').priceText, '₹475/₹650');
});
test('Satvik Bhoj is fully vegetarian: no non-veg marker or group anywhere', () => {
  assert.deepEqual(sv.markers, ['Veg']);
  assert.ok(!JSON.stringify(sv).includes('Non-veg'));
  assert.deepEqual(sv.statements, ['SAATVIK & JAIN MEALS ALSO AVAILABLE']);
});
test('printed symbols are kept per outlet; ambiguous placements carry a source note', () => {
  assert.ok(all(sb).every((i) => !(i.symbols ?? []).some((s) => s !== 'chef-hat')), 'Simply Benares prints only chef hats');
  assert.ok(all(sv).every((i) => !(i.symbols ?? []).includes('chef-hat')), 'Satvik Bhoj prints no chef hats');
  assert.equal(all(sb).filter((i) => i.symbols?.includes('chef-hat')).length, 26);
  assert.equal(all(sv).filter((i) => i.symbols?.includes('star')).length, 21);
  assert.ok(find(sv, 'Paneer Tikka').sourceNote && find(sv, 'Veg Chinese Sizzler').sourceNote);
  assert.deepEqual(find(sv, 'Veg Chinese Sizzler').symbols, ['star', 'best-seller']);
});
test('source spellings are preserved, never corrected', () => {
  assert.ok(find(sb, 'Paneer najakat').description.includes('Sepcial'));
  assert.ok(find(sb, 'MANGO AND PASION FRUIT FUSION') && find(sb, 'BHUNA GHOSTH') && find(sb, 'DAL TAKDA/FRIED'));
  assert.ok(find(sv, 'Mango & Passion Fruit Fusion'), 'Satvik Bhoj prints "Passion" correctly');
});
test('the withdrawn suite and room rates never appear in menu data', () => {
  const text = JSON.stringify(menus);
  assert.ok(!/maharaja/i.test(text));
  assert.ok(!/tariff|room rate/i.test(text));
});
