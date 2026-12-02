// Page-specific knowledge the browser suites (poc.cjs, qa.cjs) need: which route has the hero, which has an
// accordion, which search terms find which page. Everything else in the suites is generic, and qa.cjs and
// site.cjs discover pages from dist/ by themselves.
//
// While the proof-of-concept fixture pages exist, these point at them. When Step 2 replaces them with real
// pages, update this file (and only this file) with real routes and search terms taken from real content.
const HINDI = process.env.POC_HINDI === 'true';

module.exports = {
  // Routes relative to /hotelrunwayinn/, with a trailing slash ('' = homepage).
  routes: {
    home: '',
    /** A page with the full-screen hero image and deferred video. */
    hero: '',
    /** A second, nested page (routing, skip link, session behaviour, fallbacks). */
    secondary: 'sample/',
    /** A page with an exclusive <details name> accordion (Rooms & Suites in production). */
    accordion: 'sample/',
  },
  /** Every page the build must publish, with its language. Phase 2 adds the Hindi versions. */
  expectedPages: HINDI
    ? { '': 'en', 'sample/': 'en', 'hi/': 'hi', 'hi/sample/': 'hi' }
    : { '': 'en', 'sample/': 'en' },
  /** Hindi pages that must NOT exist in Phase 1. */
  hindiPages: ['hi/', 'hi/sample/'],
  /** The hero's priority image, as requested (any optimised format) and as a finished optimised file. */
  heroImage: /placeholder-hero.*\.(avif|webp|jpg)$/,
  heroImageOptimised: /placeholder-hero\.[^.]+_.*\.(avif|webp|jpg)$/,
  heroImageName: /placeholder-hero/,
  /** Name of the first link in the navigation menu, and where it goes. */
  firstNavLink: { route: '' },
  search: {
    // [language, query, expected result paths (null = record behaviour only)]
    cases: [
      ['en', 'garden', ['/hotelrunwayinn/']],
      ['en', 'river', ['/hotelrunwayinn/sample/']],
      ['en', 'lant', ['/hotelrunwayinn/']], // prefix match
      ['en', 'बगीचा', []], // Hindi term must not leak into the English index
      ['hi', 'बगीचा', ['/hotelrunwayinn/hi/']],
      ['hi', 'नदी', ['/hotelrunwayinn/hi/sample/']],
      ['hi', 'पुस्तक', ['/hotelrunwayinn/hi/']], // prefix of पुस्तकों / पुस्तकालय
      ['hi', 'पुस्तकें', null], // inflected form not on the page: records stemming behaviour
      ['hi', 'सैर', ['/hotelrunwayinn/hi/sample/']], // must not also match सारी
      ['hi', 'सर', []], // vowel signs must not be folded away
      ['hi', 'garden', []], // English term must not leak into the Hindi index
    ],
    /** A query whose first result is clicked, and the page it must land on. */
    clickThrough: { en: ['river', 'sample/'], hi: ['नदी', 'hi/sample/'] },
    /** Any query with at least one result (used for keyboard tests). */
    anyHit: 'garden',
  },
};
