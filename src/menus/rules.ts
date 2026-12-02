// Restaurant menus (PROJECT_BRIEF.md §6 Dine, §16.12). Items, prices and dietary markers are copied exactly from the
// current approved menus: nothing here may be invented, reworded or estimated. Plain TypeScript (no imports), used
// by the menu data, the unit tests and the Dine page.

export interface MenuItem {
  name: string;                 // exactly as on the approved menu
  description?: string;         // exactly as on the approved menu
  price?: number;               // in rupees, exactly as on the approved menu (no rounding, no "from" prices)
  markers?: string[];           // dietary markers exactly as printed (e.g. the menu's own veg/non-veg labels)
}
export interface MenuCategory { id: string; title: string; items: MenuItem[] }
export interface Menu {
  restaurant: 'simply-benares' | 'satvik-bhoj';
  /** The approved source: file name or reference of the menu the owner supplied. */
  source: string;
  approval: { status: 'pending' | 'approved'; by?: string; date?: string };
  categories: MenuCategory[];
  /** Optional downloadable PDF of the same approved menu (brief §6). */
  pdf?: string;
}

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
    if (!c.items?.length) p.push(`${where}: category "${c.id}" has no items`);
    for (const i of c.items ?? []) {
      if (!i.name?.trim()) p.push(`${where}: an item in "${c.id}" has no name`);
      if (i.price !== undefined && !(Number.isFinite(i.price) && i.price > 0 && Math.round(i.price * 100) === i.price * 100)) p.push(`${where}: "${i.name}" has an invalid price`);
    }
  }
  return p;
}

/** Only owner-approved, valid menus are ever shown, on staging and in production alike. */
export function publishable(m: Menu): boolean {
  return m.approval?.status === 'approved' && validateMenu(m).length === 0;
}

export const formatPrice = (rupees: number) => `₹${rupees.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
