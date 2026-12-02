// llms.txt (optional, brief §9): Confirmed facts and page names only; no draft copy, nothing Verify or TBC.
import type { APIRoute } from 'astro';
import { llmsTxt } from '../site/seo';

export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
  return new Response(llmsTxt((route) => new URL(base + route, site).href), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
