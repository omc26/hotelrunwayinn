// The site's page structure: one source for the menu, the footer and the shell routes.
// URLs are the owner-approved permanent conventions (PROJECT_BRIEF.md §15, Step 2 decisions).
// Never rename a route casually: it changes a public, indexed URL.

export interface PageEntry {
  /** Stable key, also used for the menu preview. */
  key: string;
  /** Path relative to the site base, with a trailing slash ('' = homepage). */
  route: string;
  /** Page name, as in brief §4 (menu label and page heading). */
  label: string;
  /** Owner-approved photo id for the menu's contextual preview (src/assets/photos/manifest.json), normally the
   *  page's own lead photograph. Null shows a neutral placeholder frame (used before photographs were approved).
   *  Never a photo whose visible signage advertises an unconfirmed facility (e.g. the "BANQUET" wayfinding sign). */
  preview: string | null;
}

/** The seven pages, in the brief's order (§4). */
export const mainPages: PageEntry[] = [
  { key: 'home', route: '', label: 'Home', preview: 'exterior-01-main-facade-daylight' },
  { key: 'rooms', route: 'rooms/', label: 'Rooms & Suites', preview: 'premium-economy-04-bedroom-window-and-bed-view' },
  { key: 'dine', route: 'dine/', label: 'Dine', preview: 'simply-benares-11-full-restaurant-interior-and-service-area' },
  { key: 'aqua-lounge', route: 'aqua-lounge/', label: 'Aqua Lounge', preview: 'aqua-lounge-04-swimming-pool-and-seating-area-day' },
  { key: 'gallery', route: 'gallery/', label: 'Gallery', preview: 'aqua-lounge-01-rooftop-dining-area-colourful-canopy-night' },
  { key: 'about', route: 'about/', label: 'About RI', preview: 'exterior-03-main-building-night' },
  { key: 'location', route: 'location/', label: 'Location & Contact', preview: 'exterior-02-front-facade-dusk-event-context' },
];

/** Required legal pages (brief §11). Content and the Indian lawyer's review are TBC (§16.14). */
export const legalPages: PageEntry[] = [
  { key: 'privacy', route: 'privacy/', label: 'Privacy Policy', preview: null },
  { key: 'cookies', route: 'cookies/', label: 'Cookie Policy', preview: null },
  { key: 'terms', route: 'terms/', label: 'Terms & Conditions', preview: null },
];

export const allPages = [...mainPages, ...legalPages];

/** Routes that have a Hindi version (Phase 2 test builds only). Links to other pages from Hindi pages
 *  go to the English page, and hreflang alternates are emitted only where both versions exist. */
export const hindiRoutes = new Set(['', 'sample/']);
