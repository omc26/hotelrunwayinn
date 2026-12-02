// Menu records (src/menus/rules.ts): only owner-approved, complete menus are ever published. Run: npm run test:unit
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateMenu, publishable, formatPrice } from '../../src/menus/rules.ts';
import { menus } from '../../src/menus/index.ts';

const base = () => ({ restaurant: 'satvik-bhoj', source: 'menu.pdf (owner, 2026-12-01)', approval: { status: 'approved', by: 'Owner', date: '2026-12-02' },
  categories: [{ id: 'mains', title: 'Mains', items: [{ name: 'Item', price: 250, markers: ['Veg'] }] }] });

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
  assert.match(validateMenu({ ...base(), categories: [{ id: 'a', title: 'A', items: [{ name: 'x', price: -5 }] }] }).join(), /invalid price/);
  assert.match(validateMenu({ ...base(), categories: [{ id: 'a', title: 'A', items: [{ name: 'x', price: 10.005 }] }] }).join(), /invalid price/);
});
test('prices are shown in rupees exactly as given', () => {
  assert.equal(formatPrice(250), '₹250');
  assert.equal(formatPrice(1250), '₹1,250');
  assert.equal(formatPrice(99.5), '₹99.5');
});
test('no menu content is in the site until the owner supplies approved menus', () => {
  assert.equal(menus.length, 0);
});
