// Internal link targets for shared navigation (menu, footer). Hindi pages exist only in Phase 2 test builds:
// they link to the Hindi version of a page where one exists, otherwise to the English page (marked lang="en").
import { getRelativeLocaleUrl } from 'astro:i18n';
import type { Lang } from '../i18n';
import { hindiRoutes } from './navigation';

export function pageHref(lang: Lang, route: string): { href: string; lang?: 'en' } {
  if (lang === 'en') return { href: getRelativeLocaleUrl('en', route) };
  if (hindiRoutes.has(route)) return { href: getRelativeLocaleUrl(lang, route) };
  return { href: getRelativeLocaleUrl('en', route), lang: 'en' };
}
