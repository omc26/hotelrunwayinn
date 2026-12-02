// The approved menus, one record per restaurant (schema: ./rules.ts). Empty until the owner supplies the current
// approved menus (PROJECT_BRIEF.md §16.12); the Dine page shows a visible TBC until then.
import { publishable, type Menu } from './rules.ts';

export const menus: Menu[] = [];

export const approvedMenu = (restaurant: Menu['restaurant']) => menus.find((m) => m.restaurant === restaurant && publishable(m));
