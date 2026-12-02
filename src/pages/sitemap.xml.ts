// sitemap.xml (brief §9): every indexable site page at its canonical URL. Test fixtures and the 404 are excluded.
// Phase 2 adds the Hindi versions once complete Hindi pages exist (none are site pages yet).
import type { APIRoute } from 'astro';
import { sitemapRoutes } from '../site/seo';

export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
  const urls = sitemapRoutes.map((r) => new URL(base + r, site).href);
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
