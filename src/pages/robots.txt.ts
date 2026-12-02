// robots.txt (brief §9). Built here so it is ready for the production domain's root; under the staging sub-path
// (omc26.github.io/hotelrunwayinn/) crawlers do not read it. A voluntary signal, never enforcement.
import type { APIRoute } from 'astro';
import { robotsTxt } from '../site/seo';

export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
  return new Response(robotsTxt(new URL(`${base}sitemap.xml`, site).href), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
