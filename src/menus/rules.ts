// Restaurant menus (PROJECT_BRIEF.md §6 Dine, §16.12). Items, prices and dietary markers are copied exactly from the
// current approved menus: nothing here may be invented, reworded or estimated. Plain TypeScript (no imports), used
// by the menu data, the unit tests and the Dine page.

/** Symbols printed beside some dishes. The printed menus give no legend, so none is invented: they are shown as printed. */
export type MenuSymbol = 'star' | 'chef-hat' | 'best-seller';
export const SYMBOLS: readonly MenuSymbol[] = ['star', 'chef-hat', 'best-seller'];
/** The two dietary markers the menus print (green and red squares), shown as text, never as colour alone. */
export const MARKERS = ['Veg', 'Non-veg'] as const;

export interface MenuItem {
  name: string;                 // exactly as on the approved menu
  description?: string;         // exactly as on the approved menu
  price?: number;               // in rupees, exactly as on the approved menu (no rounding, no "from" prices)
  /** Exactly as printed when one number cannot express it, e.g. "₹40/45" (plain/butter) or "₹475/₹650" (half/full). */
  priceText?: string;
  markers?: string[];           // dietary markers exactly as printed (the menu's own veg/non-veg symbols)
  symbols?: MenuSymbol[];       // other printed symbols, see MenuSymbol
  /** Where a symbol's placement on the printed page is ambiguous: what was decided and why (shown nowhere). */
  sourceNote?: string;
}
/** A printed sub-heading inside a category (e.g. the VEG and NON-VEG columns), with its own marker. */
export interface MenuGroup { title?: string; markers?: string[]; items: MenuItem[] }
export interface MenuCategory {
  id: string;
  title: string;
  /** Marker printed beside the category heading, applying to every item in it. */
  markers?: string[];
  items?: MenuItem[];
  groups?: MenuGroup[];
  /** Notes printed with this category, exactly. */
  notes?: string[];
}
export interface MenuRating { source: string; rating: string; detail: string }
export interface Menu {
  restaurant: 'simply-benares' | 'satvik-bhoj';
  /** The approved source: file name or reference of the menu the owner supplied. */
  source: string;
  approval: { status: 'pending' | 'approved'; by?: string; date?: string };
  categories: MenuCategory[];
  /** Marker printed for the whole menu (e.g. the Satvik Bhoj menu's VEG mark). */
  markers?: string[];
  /** The menu's own tax/service-charge notes, exactly as printed. Never copied between restaurants. */
  notes?: string[];
  /** Other statements printed on the menu, exactly (e.g. "SAATVIK & JAIN MEALS ALSO AVAILABLE"). */
  statements?: string[];
  /** Restaurant ratings printed on this menu (owner-approved), always shown with RATINGS_QUALIFIER. */
  ratings?: MenuRating[];
  /** Name the menu's heading uses on the page (set in capitals when the printed menu is). */
  capitals?: boolean;
  /** Optional downloadable PDF of the same approved menu (brief §6). */
  pdf?: string;
}

/** Owner rule (2026-12-03): printed restaurant ratings are shown only with this qualification. */
export const RATINGS_QUALIFIER = 'Ratings are subject to change.';

/** Groups of a category: its printed sub-headings, or one untitled group. */
export const groupsOf = (c: MenuCategory): MenuGroup[] => c.groups ?? [{ items: c.items ?? [] }];
export const itemsOf = (c: MenuCategory): MenuItem[] => groupsOf(c).flatMap((g) => g.items);
const PRICE_TEXT = /^₹\d+(?:\/₹?\d+)*$/;

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Problems with a menu record (empty when valid). */
export function validateMenu(m: Menu): string[] {
  const p: string[] = [];
  const where = `menu "${m.restaurant}"`;
  if (!['simply-benares', 'satvik-bhoj'].includes(m.restaurant)) p.push(`${where}: unknown restaurant`);
  if (!m.source?.trim()) p.push(`${where}: source of the approved menu is required`);
  if (m.approval?.status === 'approved' && (!m.approval.by?.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(m.approval.date ?? ''))) p.push(`${where}: an approval needs "by" and a YYYY-MM-DD "date"`);
  if (!Array.isArray(m.categories) || m.categories.length === 0) p.push(`${where}: at least one category`);
  const ids = new Set<string>();
  for (const c of m.categories ?? []) {
    if (!ID.test(c.id ?? '') || ids.has(c.id)) p.push(`${where}: category id "${c.id}" must be unique kebab-case`);
    ids.add(c.id);
    if (!c.title?.trim()) p.push(`${where}: category "${c.id}" needs a title`);
    if (c.items && c.groups) p.push(`${where}: category "${c.id}" has both items and groups`);
    if (!itemsOf(c).length) p.push(`${where}: category "${c.id}" has no items`);
    for (const i of itemsOf(c)) {
      if (!i.name?.trim()) p.push(`${where}: an item in "${c.id}" has no name`);
      if (i.price !== undefined && !(Number.isFinite(i.price) && i.price > 0 && Math.round(i.price * 100) === i.price * 100)) p.push(`${where}: "${i.name}" has an invalid price`);
      if (i.priceText !== undefined && (i.price !== undefined || !PRICE_TEXT.test(i.priceText))) p.push(`${where}: "${i.name}" priceText must be a printed rupee price like "₹40/45", and not alongside price`);
      for (const s of i.symbols ?? []) if (!SYMBOLS.includes(s)) p.push(`${where}: "${i.name}" has an unknown symbol "${s}"`);
    }
    for (const mk of [...(c.markers ?? []), ...groupsOf(c).flatMap((g) => g.markers ?? []), ...itemsOf(c).flatMap((i) => i.markers ?? [])]) {
      if (!(MARKERS as readonly string[]).includes(mk)) p.push(`${where}: unknown marker "${mk}" in "${c.id}"`);
    }
  }
  if (m.ratings?.length && m.restaurant !== 'satvik-bhoj') p.push(`${where}: only the Satvik Bhoj menu prints ratings`);
  return p;
}

/** Only owner-approved, valid menus are ever shown, on staging and in production alike. */
export function publishable(m: Menu): boolean {
  return m.approval?.status === 'approved' && validateMenu(m).length === 0;
}

export const formatPrice = (rupees: number) => `₹${rupees.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
