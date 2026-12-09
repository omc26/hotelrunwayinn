// Search and AI-crawler outputs (PROJECT_BRIEF.md §9), built only from Confirmed facts and the page structure.
// Never add a property the registry cannot back with a Confirmed value. The owner-confirmed street address is
// included as recorded (2026-12-03); no opening hours, price range or rating. Geo coordinates come from the owner's
// Plus Code (2026-12-09). Check-in/out times, the pet policy,
// parking and the room amenities are owner-confirmed (2026-12-03) and included (final pass, 2026-12-04).
import { confirmedFact, factText, type FactId, type FactLink } from '../facts';
import { allPages } from './navigation';

/** Pages that belong in the sitemap: every indexable site page (shells included, brief §9; test fixtures excluded). */
export const sitemapRoutes = allPages.map((p) => p.route);

const text = (id: FactId) => { const v = confirmedFact(id); return v === undefined ? undefined : factText(v); };
const linkHref = (id: FactId) => { const v = confirmedFact(id) as FactLink | undefined; return v?.href; };

/** schema.org Hotel for the homepage. Every value is Confirmed; anything unconfirmed is simply omitted. */
export function hotelStructuredData(homeUrl: string, logoUrl: string) {
  const tel = linkHref('contact.mobile')?.replace(/^tel:/, '');
  const email = linkHref('contact.emailGeneral')?.replace(/^mailto:/, '');
  const address = text('hotel.streetAddress'); // one line exactly as confirmed; never split into guessed parts
  const restaurants = [
    { name: text('dine.simplyBenares.name'), servesCuisine: text('dine.simplyBenares.cuisine') },
    { name: text('dine.satvikBhoj.name') },
  ].filter((r) => r.name).map((r) => ({ '@type': 'Restaurant', ...r }));
  // "2:00 PM" → "14:00" (schema.org Time), from the Confirmed value only.
  const to24 = (v?: string) => { const m = v?.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i); if (!m) return undefined; let h = Number(m[1]) % 12; if (/pm/i.test(m[3])) h += 12; return `${String(h).padStart(2, '0')}:${m[2]}`; };
  const checkin = to24(text('hotel.checkInTime'));
  const checkout = to24(text('hotel.checkOutTime'));
  const amenities = (confirmedFact('rooms.amenities') as readonly string[] | undefined) ?? [];
  const feature = (name: string) => ({ '@type': 'LocationFeatureSpecification', name, value: true });
  const profile = linkHref('google.profile');
  const geo = text('location.geo')?.split(',').map((n) => Number(n.trim()));
  return {
    '@context': 'https://schema.org',
    '@type': 'Hotel',
    name: text('hotel.name'),
    url: homeUrl,
    logo: logoUrl,
    ...(tel ? { telephone: tel } : {}),
    ...(email ? { email } : {}),
    ...(address ? { address } : {}),
    ...(geo && geo.length === 2 && geo.every(Number.isFinite) ? { geo: { '@type': 'GeoCoordinates', latitude: geo[0], longitude: geo[1] } } : {}),
    ...(restaurants.length ? { containsPlace: restaurants } : {}),
    ...(checkin ? { checkinTime: checkin } : {}),
    ...(checkout ? { checkoutTime: checkout } : {}),
    ...(text('hotel.pets') ? { petsAllowed: false } : {}),
    ...(amenities.length || text('hotel.parking') ? { amenityFeature: [...amenities.map(feature), ...(text('hotel.parking') ? [feature('Parking')] : [])] } : {}),
    ...(profile ? { sameAs: [profile] } : {}),
  };
}

/** robots.txt. A voluntary signal only: compliant crawlers follow it, others may not (brief §9). Crawlers read it
 *  only at a domain's root, so it takes effect at the production domain, not under the staging sub-path. */
export function robotsTxt(sitemapUrl: string) {
  const allowSearch = ['Googlebot', 'OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'Claude-User'];
  // Brief §9 names GPTBot, ClaudeBot and Google-Extended, "and other training crawlers". The others listed here
  // are documented AI-training crawlers; the list is recorded for owner review in docs/step4-owner-inputs.md (removed 2026-12-04; in git history at 63253d5).
  const blockTraining = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'anthropic-ai', 'CCBot', 'Applebot-Extended', 'Bytespider', 'meta-externalagent'];
  return [
    '# Hotel Runway Inn. robots.txt is a voluntary signal: compliant crawlers follow it; it is not enforcement.',
    '',
    ...allowSearch.flatMap((ua) => [`User-agent: ${ua}`, 'Allow: /', '']),
    '# AI training crawlers',
    ...blockTraining.flatMap((ua) => [`User-agent: ${ua}`, 'Disallow: /', '']),
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${sitemapUrl}`,
    '',
  ].join('\n');
}

/** llms.txt (optional, brief §9): a plain summary for AI assistants, from Confirmed facts and page names only. */
export function llmsTxt(pageUrl: (route: string) => string) {
  const lines = (ids: FactId[]) => ids.map((id) => text(id)).filter(Boolean);
  const link = (id: FactId) => { const v = confirmedFact(id) as FactLink | undefined; return v ? `[${v.text}](${v.href})` : undefined; };
  const name = text('hotel.name');
  return [
    `# ${name}`,
    '',
    `> ${name} is a hotel in ${text('hotel.locality')}. ${text('location.airportWalkable')}`,
    '',
    '## Pages',
    '',
    ...allPages.slice(0, 7).map((p) => `- [${p.label}](${pageUrl(p.route)})`),
    '',
    '## Restaurants',
    '',
    `- ${lines(['dine.simplyBenares.name'])[0]}: ${lines(['dine.simplyBenares.cuisine'])[0]?.toLowerCase()}`,
    `- ${lines(['dine.satvikBhoj.name'])[0]}: ${lines(['dine.satvikBhoj.diet'])[0]?.toLowerCase()}`,
    '',
    '## Contact',
    '',
    `- Phone: ${link('contact.mobile')}`,
    `- WhatsApp: ${link('contact.whatsapp')}`,
    `- Email: ${link('contact.emailGeneral')}`,
    `- Reservations email: ${link('contact.emailReservations')}`,
    '',
    '## Book a stay',
    '',
    `- ${link('booking.makeMyTrip')}`,
    `- ${link('booking.bookingCom')}`,
    '',
    'Room rates are not published on this site. Bookings are made through the channels above.',
    '',
  ].join('\n');
}
