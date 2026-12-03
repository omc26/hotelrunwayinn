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
    /** A page with the full-screen hero image (an owner-approved photograph; no video: owner, 2026-12-03). */
    hero: '',
    /** The noindex test fixture whose hero keeps the placeholder graphic and clip, so the deferred-video mechanism stays tested. */
    heroVideo: 'sample/',
    /** A second, nested page (routing, skip link, session behaviour, fallbacks). */
    secondary: 'sample/',
    /** A page with an exclusive <details name> accordion (Rooms & Suites in production). */
    accordion: 'sample/',
  },
  /** The seven site pages (brief §4) and the three legal pages (§11), with their approved URLs, in order. */
  mainPages: ['', 'rooms/', 'dine/', 'aqua-lounge/', 'gallery/', 'about/', 'location/'],
  mainLabels: ['Home', 'Rooms & Suites', 'Dine', 'Aqua Lounge', 'Gallery', 'About RI', 'Location & Contact'],
  legalPages: [], // removed for now (owner, 2026-12-03); they return after the lawyer's review
  /** Facts each finished page must render through <Fact> (checked by tests/site.cjs). Extend as pages grow. */
  pageFacts: {
    'rooms/': ['room.premiumEconomy.name', 'room.businessClass.name', 'room.juniorFamilySuite.name',
      'rooms.occupancy', 'rooms.bedConfigurations', 'rooms.amenities', 'rooms.breakfast', 'aqua.poolIncluded', 'aqua.poolLifeguard',
      'hotel.checkInTime', 'hotel.earlyCheckIn', 'hotel.checkOutTime', 'hotel.earlyCheckOut', 'booking.makeMyTrip', 'booking.bookingCom'],
    'dine/': ['dine.simplyBenares.name', 'dine.simplyBenares.cuisine', 'dine.simplyBenares.hours', 'dine.satvikBhoj.name',
      'dine.satvikBhoj.diet', 'dine.satvikBhoj.hours', 'dine.openDays', 'dine.zomato', 'dine.swiggy', 'contact.mobile', 'contact.whatsapp', 'dine.menuDisclaimer'],
    // Aqua Lounge (2026-12-03 review): no airport-transfer notice (kept separate from party enquiries, brief §6) and no
    // form-only "Submitting it…" wording while the form is on hold.
    'aqua-lounge/': ['aqua.spaces', 'aqua.poolAccess', 'aqua.poolIncluded', 'aqua.poolHours', 'aqua.poolLifeguard', 'aqua.poolChildren',
      'aqua.enquiryResponseTime', 'contact.mobile', 'contact.whatsapp', 'contact.emailGeneral'],
    '': ['hotel.locality', 'google.profile', 'location.airportWalkable', 'room.businessClass.name', 'room.premiumEconomy.name', 'room.juniorFamilySuite.name',
      'aqua.spaces', 'dine.simplyBenares.name', 'dine.satvikBhoj.name', 'travelZone.relationship'],
    'about/': ['hotel.name', 'location.airportWalkable', 'travelZone.relationship', 'travelZone.services', 'travelZone.phone', 'travelZone.whatsapp', 'travelZone.email'],
    'location/': ['location.airportWalkable', 'hotel.streetAddress', 'location.mapsDirections', 'contact.mobile', 'contact.whatsapp',
      'contact.managerOperations', 'contact.landline1', 'contact.landline2', 'contact.emailGeneral', 'contact.emailReservations', 'aqua.airportTransfer'],
  },
  /** Current room categories in brief order (owner, 2026-12-02: three; the Maharaja Luxury Family Suite was removed). */
  rooms: ['Premium Economy', 'Business Class', 'Junior Family Suite'],
  /** Homepage featured room (owner decision, content package 2026-12-03); the other two are linked beneath it. */
  featuredRooms: ['Business Class'],
  otherRooms: ['Premium Economy', 'Junior Family Suite'],
  /** Facts withdrawn by the owner: never rendered, never in metadata, structured data, llms.txt or the search index. */
  withdrawnFacts: ['room.maharajaSuite.name', 'room.maharajaSuite.area', 'room.premiumEconomy.area', 'room.businessClass.area', 'room.juniorFamilySuite.area'],
  withdrawnText: [/maharaja/i, /431\s*[–-]\s*518/, /150\s*[–-]\s*215/, /210\s*[–-]\s*240/, /144\s*[–-]\s*288/, /sq\.?\s*ft|square f(ee|oo)t/i],
  /** Removed by the owner (2026-12-03): never published (no airport walking distance or time). */
  removedFactIds: ['location.airportWalkDistance', 'location.airportTransferEnquiry', 'google.reviewCount'],
  /** Pages whose header starts transparent over full-bleed opening imagery (owner decision, Step 2). */
  overlayHeaderPages: ['', 'rooms/', 'dine/', 'aqua-lounge/', 'gallery/', 'about/', 'location/'], // Aqua Lounge and About RI (redesign): full-bleed opening photographs
  /** Every page the build must publish, with its language. Phase 2 adds the Hindi versions. */
  expectedPages: {
    '': 'en', 'rooms/': 'en', 'dine/': 'en', 'aqua-lounge/': 'en', 'gallery/': 'en', 'about/': 'en', 'location/': 'en',
    'sample/': 'en',
    ...(HINDI ? { 'hi/': 'hi', 'hi/sample/': 'hi' } : {}),
  },
  /** Routes that have a Hindi version in Phase 2 test builds (src/site/navigation.ts hindiRoutes). Only these
   *  carry hreflang alternates; English-only pages must not point at a Hindi URL that does not exist. */
  hindiRoutes: ['', 'sample/'],
  /** Hindi pages that must NOT exist in Phase 1. */
  hindiPages: ['hi/', 'hi/sample/'],
  /** The hero's priority image, as requested (any optimised format) and as a finished optimised file. */
  heroImage: /exterior-12-owner-edited-facade-blue-sky.*\.(avif|webp|jpg)$/,
  heroImageOptimised: /exterior-12-owner-edited-facade-blue-sky(?:--grade-v\d+)?\.[^.]+_.*\.(avif|webp|jpg)$/,
  heroImageName: /exterior-12-owner-edited-facade-blue-sky/,
  /** Hero image and clip on the video fixture page (heroVideo). */
  videoHeroImageName: /placeholder-hero/,
  videoHeroImageOptimised: /placeholder-hero\.[^.]+_.*\.(avif|webp|jpg)$/,
  /** Name of the first link in the navigation menu, and where it goes. */
  firstNavLink: { route: '' },
  search: {
    // [language, query, expected result paths (null = record behaviour only)]
    cases: [
      ['en', 'garden', ['/hotelrunwayinn/sample/']],
      ['en', 'river', ['/hotelrunwayinn/sample/']],
      ['en', 'lant', ['/hotelrunwayinn/sample/']], // prefix match
      ['en', 'aqua', { first: '/hotelrunwayinn/aqua-lounge/' }], // real content: the Aqua Lounge page ranks first
      ['en', 'Satvik', { first: '/hotelrunwayinn/dine/' }],
      ['en', 'darshans', ['/hotelrunwayinn/about/']], // Travel Zone services: About only
      ['en', 'Manager', ['/hotelrunwayinn/location/']], // Manager Operations: Location & Contact only
      ['en', 'Maharaja', []], // withdrawn room category (owner, 2026-12-02): in no page and not in the index
      ['en', 'TBC', { noText: 'TBC' }], // [TBC: …] markers never reach the search index (none remain on the site)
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
  /** Footer-only "More booking options" (owner, 2026-12-02): [group label, [[fact id, platform name, host], …]]. */
  moreBooking: [
    ['Booking platforms', [
      ['booking.more.agoda', 'Agoda', 'www.agoda.com'], ['booking.more.goibibo', 'Goibibo', 'www.goibibo.com'],
      ['booking.more.tripCom', 'Trip.com', 'www.trip.com'], ['booking.more.hotelsCom', 'Hotels.com', 'www.hotels.com'],
      ['booking.more.ixigo', 'ixigo', 'www.ixigo.com'], ['booking.more.bag2bag', 'Bag2Bag', 'bag2bag.in'],
    ]],
    ['Price comparison', [
      ['booking.more.trivago', 'Trivago', 'www.trivago.in'], ['booking.more.skyscanner', 'Skyscanner', 'www.skyscanner.co.in'],
      ['booking.more.googleHotels', 'Google Hotels', 'www.google.com/travel/hotels'],
    ]],
  ],
};
