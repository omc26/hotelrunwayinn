// The fact registry: every hotel fact the site may display, with its status. Values are copied exactly from
// PROJECT_BRIEF.md (the approved source). Never add a fact, value or status that the brief or an explicit
// owner decision does not support. If sources disagree, record the discrepancy in `note` and mark the fact
// TBC: do not choose between them.
//
// Changing a status: Verify → Confirmed only after the value is checked against current official
// information; TBC → Verify/Confirmed only when the owner supplies or approves the value. Update the brief's
// decision log (§15) and unresolved list (§16) in the same change.
import type { Fact } from './types.ts';

export const facts = {
  // ---------- Identity (brief §1) ----------
  'hotel.name': { status: 'confirmed', label: 'Hotel name', value: 'Hotel Runway Inn', source: 'PROJECT_BRIEF.md §1' },
  'hotel.locality': { status: 'confirmed', label: 'Locality', value: 'Babatpur, Varanasi, India', source: 'PROJECT_BRIEF.md §1' },
  'hotel.streetAddress': {
    status: 'tbc', label: 'Street address', source: 'PROJECT_BRIEF.md §7, §16.13',
    note: 'Check against the existing official website and the Google Business Profile; if they conflict, flag it and do not guess. One address for footer, contact page and structured data.',
  },
  'hotel.checkInTime': { status: 'tbc', label: 'Check-in time', source: 'PROJECT_BRIEF.md §16.17' },
  'hotel.checkOutTime': { status: 'tbc', label: 'Check-out time', source: 'PROJECT_BRIEF.md §16.17' },
  'legal.entityName': { status: 'tbc', label: 'Registered legal entity and data fiduciary', source: 'PROJECT_BRIEF.md §16.2' },

  // ---------- Google trust element in the hero (brief §6) ----------
  'google.rating': { status: 'tbc', label: 'Google rating', source: 'PROJECT_BRIEF.md §6, §16.9', note: 'Take from the live Google Business Profile; then Verify.' },
  'google.reviewCount': { status: 'tbc', label: 'Google review count', source: 'PROJECT_BRIEF.md §6, §16.9', note: 'Take from the live Google Business Profile; then Verify.' },

  // ---------- Contact (brief §7; every number uses an E.164 tel: link) ----------
  'contact.mobile': { status: 'confirmed', label: 'RI mobile (main, restaurant calls)', value: { text: '+91 93058 04900', href: 'tel:+919305804900' }, source: 'PROJECT_BRIEF.md §7' },
  'contact.whatsapp': { status: 'confirmed', label: 'WhatsApp (new chat)', value: { text: '+91 93058 04900', href: 'https://wa.me/919305804900' }, source: 'PROJECT_BRIEF.md §7' },
  'contact.managerOperations': { status: 'confirmed', label: 'Manager Operations', value: { text: '+91 94152 26003', href: 'tel:+919415226003' }, source: 'PROJECT_BRIEF.md §7' },
  'contact.landline1': { status: 'confirmed', label: 'Landline', value: { text: '+91 542 2622384', href: 'tel:+915422622384' }, source: 'PROJECT_BRIEF.md §7' },
  'contact.landline2': { status: 'confirmed', label: 'Landline', value: { text: '+91 542 2623100', href: 'tel:+915422623100' }, source: 'PROJECT_BRIEF.md §7' },
  'contact.emailGeneral': { status: 'confirmed', label: 'General email', value: { text: 'info@hotelrunwayinn.com', href: 'mailto:info@hotelrunwayinn.com' }, source: 'PROJECT_BRIEF.md §7' },
  'contact.emailReservations': { status: 'confirmed', label: 'Reservations email', value: { text: 'bookings.runwayinn@gmail.com', href: 'mailto:bookings.runwayinn@gmail.com' }, source: 'PROJECT_BRIEF.md §7' },
  'booking.makeMyTrip': { status: 'confirmed', label: 'MakeMyTrip listing', value: { text: 'MakeMyTrip', href: 'https://www.makemytrip.com/hotels/hotel_runway_inn-details-varanasi.html' }, source: 'PROJECT_BRIEF.md §7' },
  'booking.bookingCom': { status: 'confirmed', label: 'Booking.com listing', value: { text: 'Booking.com', href: 'https://www.booking.com/hotel/in/runwayinn.html' }, source: 'PROJECT_BRIEF.md §7' },
  // More booking options: footer only (owner, 2026-12-02). Fallback options, never a promise of availability.
  'booking.more.agoda': { status: 'confirmed', label: 'Agoda listing', value: { text: 'Agoda', href: 'https://www.agoda.com/hotel-runway-inn-h34475485/hotel/varanasi-in.html' }, source: 'PROJECT_BRIEF.md §7, §15 (2026-12-02, footer only)', note: 'Listing identity confirmed by the owner on 2026-12-02 in a normal browser (property-specific Hotel Runway Inn listing, Babatpur, Varanasi); automated checks that day were blocked by bot protection. Confirms the listing, not availability in every country.' },
  'booking.more.goibibo': { status: 'confirmed', label: 'Goibibo listing', value: { text: 'Goibibo', href: 'https://www.goibibo.com/hotels/runway-inn-hotel-in-varanasi-4510618858153716564/' }, source: 'PROJECT_BRIEF.md §7, §15 (2026-12-02, footer only)', note: 'Listing identity confirmed by the owner on 2026-12-02 in a normal browser (property-specific Hotel Runway Inn listing, Babatpur, Varanasi); automated checks that day were blocked by bot protection. Confirms the listing, not availability in every country.' },
  'booking.more.tripCom': { status: 'confirmed', label: 'Trip.com listing', value: { text: 'Trip.com', href: 'https://www.trip.com/hotels/bahutara-hotel-detail-42252071/hotel-runway-inn/' }, source: 'PROJECT_BRIEF.md §7, §15 (2026-12-02, footer only)', note: 'Checked 2026-12-02 in Chromium: resolves to the Hotel Runway Inn listing (title "Hotel Runway Inn (Babatpur)").' },
  'booking.more.hotelsCom': { status: 'confirmed', label: 'Hotels.com listing', value: { text: 'Hotels.com', href: 'https://www.hotels.com/ho1353276032/hotel-runway-inn-varanasi-india/' }, source: 'PROJECT_BRIEF.md §7, §15 (2026-12-02, footer only)', note: 'Listing identity confirmed by the owner on 2026-12-02 in a normal browser (property-specific Hotel Runway Inn listing, Babatpur, Varanasi); automated checks that day were blocked by bot protection. Confirms the listing, not availability in every country.' },
  'booking.more.ixigo': { status: 'confirmed', label: 'ixigo listing', value: { text: 'ixigo', href: 'https://www.ixigo.com/hotels/hotel-runway-inn-in-varanasi-4850160-d' }, source: 'PROJECT_BRIEF.md §7, §15 (2026-12-02, footer only)', note: 'Checked 2026-12-02 in Chromium: resolves to the Hotel Runway Inn listing (heading "Hotel Runway Inn", address Babatpur, Varanasi 221006).' },
  'booking.more.bag2bag': { status: 'confirmed', label: 'Bag2Bag listing', value: { text: 'Bag2Bag', href: 'https://bag2bag.in/hotels-stay/varanasi/babatpur/hotel-runway-inn' }, source: 'PROJECT_BRIEF.md §7, §15 (2026-12-02, footer only)', note: 'Checked 2026-12-02 in Chromium: resolves to the Hotel Runway Inn listing (title "Hotel Runway Inn in Babatpur").' },
  'booking.more.trivago': { status: 'confirmed', label: 'Trivago listing', value: { text: 'Trivago', href: 'https://www.trivago.in/en-IN/oar/hotel-runway-inn-varanasi?search=100-15463148' }, source: 'PROJECT_BRIEF.md §7, §15 (2026-12-02, footer only)', note: 'Checked 2026-12-02 in Chromium: resolves to the Hotel Runway Inn listing (title "Hotel Runway Inn, Varanasi, India"; address Babatpur, 221006).' },
  'booking.more.skyscanner': { status: 'confirmed', label: 'Skyscanner listing', value: { text: 'Skyscanner', href: 'https://www.skyscanner.co.in/hotels/india/varanasi-hotels/hotel-runway-inn/ht-200633787' }, source: 'PROJECT_BRIEF.md §7, §15 (2026-12-02, footer only)', note: 'Listing identity confirmed by the owner on 2026-12-02 in a normal browser (property-specific Hotel Runway Inn listing, Babatpur, Varanasi); automated checks that day were blocked by bot protection. Confirms the listing, not availability in every country.' },
  'booking.more.googleHotels': { status: 'confirmed', label: 'Google Hotels listing', value: { text: 'Google Hotels', href: 'https://www.google.com/travel/hotels/entity/ChoIiNDuwsiN55DQARoNL2cvMTFoNm03dmZqZhAB' }, source: 'PROJECT_BRIEF.md §7, §15 (2026-12-02, footer only)', note: 'Checked 2026-12-02 in Chromium: resolves to the Hotel Runway Inn listing (title "Hotel Runway Inn Varanasi - Google hotels"; Babatpur).' },

  // ---------- Location (brief §6 Location & Contact) ----------
  'location.airportWalkable': { status: 'confirmed', label: 'Airport proximity', value: 'The airport is within walking distance.', source: 'PROJECT_BRIEF.md §6 Location & Contact' },
  'location.airportWalkDistance': { status: 'tbc', label: 'Walking distance and route to the airport', source: 'PROJECT_BRIEF.md §6, §16.7' },
  'location.map': {
    status: 'tbc', label: 'Interactive map location', source: 'PROJECT_BRIEF.md §6 Location & Contact, §11, §16.13',
    note: 'One large map, loaded only after the visitor asks for it (no data sent before). Needs the verified address or Google Business Profile place.',
  },
  'location.airportTransferEnquiry': {
    status: 'tbc', label: 'Airport transfer enquiry contact', source: 'PROJECT_BRIEF.md §6 Aqua Lounge, Location & Contact',
    note: 'Transfer enquiries are kept separate from other enquiries; which channel handles them is not recorded.',
  },
  'location.mapsDirections': {
    status: 'tbc', label: 'Google Maps directions', source: 'PROJECT_BRIEF.md §4 Footer, §7, §16.13',
    note: 'Needs the verified address or the official Google Business Profile place link. A plain link only: no map embed in the footer (§11).',
  },

  // ---------- Rooms & Suites (brief §6; areas are approximate ranges only, never length × width) ----------
  'room.premiumEconomy.name': { status: 'confirmed', label: 'Room category', value: 'Premium Economy', source: 'PROJECT_BRIEF.md §6 Rooms & Suites' },
  'room.premiumEconomy.area': { status: 'verify', label: 'Premium Economy approximate area', value: '~150–215 sq ft', source: 'PROJECT_BRIEF.md §6 Rooms & Suites', note: 'Derived from several platforms.' },
  'room.businessClass.name': { status: 'confirmed', label: 'Room category', value: 'Business Class', source: 'PROJECT_BRIEF.md §6 Rooms & Suites' },
  'room.businessClass.area': { status: 'verify', label: 'Business Class approximate area', value: '~210–240 sq ft', source: 'PROJECT_BRIEF.md §6 Rooms & Suites', note: 'Derived from several platforms.' },
  'room.juniorFamilySuite.name': { status: 'verify', label: 'Junior Family Suite category name', value: 'Junior Family Suite', source: 'PROJECT_BRIEF.md §6 Rooms & Suites, §16.6' },
  'room.juniorFamilySuite.area': { status: 'verify', label: 'Junior Family Suite approximate area', value: '~144–288 sq ft', source: 'PROJECT_BRIEF.md §6 Rooms & Suites', note: 'Derived from several platforms.' },
  // Withdrawn (owner, 2026-12-02). Kept as an audit record; it can never be rendered (types.ts `withdrawn`).
  'room.maharajaSuite.name': { status: 'withdrawn', withdrawn: 'Owner decision 2026-12-02: there is currently no Maharaja Luxury Family Suite at Hotel Runway Inn; removed from the website (PROJECT_BRIEF.md §15). Historical record only.', label: 'Room category', value: 'Maharaja Luxury Family Suite', source: 'PROJECT_BRIEF.md §15 (2026-12-02, historical record)' },
  'room.maharajaSuite.area': { status: 'withdrawn', withdrawn: 'Owner decision 2026-12-02: there is currently no Maharaja Luxury Family Suite at Hotel Runway Inn; removed from the website (PROJECT_BRIEF.md §15). Historical record only.', label: 'Maharaja Luxury Family Suite approximate area', value: '~431–518 sq ft', source: 'PROJECT_BRIEF.md §15 (2026-12-02, historical record)', note: 'Derived from several platforms.' },
  'rooms.occupancy': { status: 'tbc', label: 'Room occupancy', source: 'PROJECT_BRIEF.md §6, §16.15' },
  'rooms.bedConfigurations': { status: 'tbc', label: 'Bed configurations', source: 'PROJECT_BRIEF.md §6, §16.15' },
  'rooms.amenities': { status: 'tbc', label: 'Room amenities and inclusions', source: 'PROJECT_BRIEF.md §6, §16.16' },

  // ---------- Dine (brief §6 Dine) ----------
  'dine.simplyBenares.name': { status: 'confirmed', label: 'Main restaurant', value: 'Simply Benares', source: 'PROJECT_BRIEF.md §6 Dine' },
  'dine.simplyBenares.cuisine': { status: 'confirmed', label: 'Simply Benares cuisine', value: 'Multicuisine', source: 'PROJECT_BRIEF.md §6 Dine' },
  'dine.simplyBenares.hours': {
    status: 'verify', label: 'Simply Benares hours',
    value: ['Breakfast 7–11 AM', 'Lunch 12–2 PM', 'Dinner from 6:30 PM', 'Last order 10 PM'],
    source: 'PROJECT_BRIEF.md §6 Dine, §16.8', note: 'Check against current official information.',
  },
  'dine.satvikBhoj.name': { status: 'confirmed', label: 'Vegetarian restaurant', value: 'Satvik Bhoj', source: 'PROJECT_BRIEF.md §6 Dine' },
  'dine.satvikBhoj.hours': { status: 'tbc', label: 'Satvik Bhoj hours', source: 'PROJECT_BRIEF.md §6 Dine' },
  'dine.satvikBhoj.diet': { status: 'confirmed', label: 'Satvik Bhoj diet', value: 'Fully vegetarian', source: 'PROJECT_BRIEF.md §6 Dine' },
  // Simply Benares is listed on the platforms as "Hotel Runway Inn"; the links carry that label (no delivery claims).
  'dine.zomato': { status: 'confirmed', label: 'Zomato listing (Simply Benares)', value: { text: 'Hotel Runway Inn', href: 'https://www.zomato.com/varanasi/hotel-runway-inn-babatpur/order' }, source: 'PROJECT_BRIEF.md §6 Dine' },
  'dine.swiggy': { status: 'confirmed', label: 'Swiggy listing (Simply Benares)', value: { text: 'Hotel Runway Inn', href: 'https://www.swiggy.com/city/varanasi/hotel-runway-inn-sagunha-babatpur-rest1111969' }, source: 'PROJECT_BRIEF.md §6 Dine' },
  'dine.menuPdf': { status: 'tbc', label: 'Downloadable menu (PDF, optional)', source: 'PROJECT_BRIEF.md §6 Dine, §16.12' },
  'dine.menus': { status: 'tbc', label: 'Simply Benares and Satvik Bhoj menus', source: 'PROJECT_BRIEF.md §6 Dine, §16.12', note: 'Copy items, prices and dietary markers exactly from the current approved menus.' },

  // ---------- Aqua Lounge (brief §6; restrictions published exactly as approved) ----------
  'aqua.poolAccess': {
    status: 'confirmed', label: 'Pool access restriction',
    value: 'The pool is not open to non-residents without restriction. Prior arrangement and hotel confirmation are required.',
    source: 'PROJECT_BRIEF.md §6 Aqua Lounge',
  },
  'aqua.airportTransfer': {
    status: 'confirmed', label: 'Airport transfer restriction',
    value: 'Airport pickup/drop is available only after prior enquiry and confirmation.',
    source: 'PROJECT_BRIEF.md §6 Aqua Lounge',
  },
  'aqua.spaces': {
    status: 'confirmed', label: 'Aqua Lounge spaces',
    value: ['Rooftop', 'Swimming pool', 'Dining', 'Parties and celebrations'],
    source: 'PROJECT_BRIEF.md §6 Aqua Lounge',
  },
  'aqua.enquiryNotBooking': { status: 'confirmed', label: 'Enquiry status', value: 'Submitting it is an enquiry, not a booking.', source: 'PROJECT_BRIEF.md §6 Aqua Lounge, §8' },
  'aqua.enquiryEndpoint': { status: 'tbc', label: 'Party enquiry form (Basin form endpoint)', source: 'PROJECT_BRIEF.md §8', note: 'Notifies info@ and bookings.runwayinn@ (§8). Needs the Basin form set up by the owner.' },
  'aqua.enquiryFields': { status: 'tbc', label: 'Aqua Lounge enquiry form fields', source: 'PROJECT_BRIEF.md §8, §16.18' },
  'aqua.enquiryResponseTime': { status: 'tbc', label: 'Enquiry response time', source: 'PROJECT_BRIEF.md §8, §16.18', note: 'Never state a response time until one is approved.' },

  // ---------- Travel Zone (brief §6 About RI; direct contact only, never its website, no numerical claims) ----------
  'travelZone.relationship': {
    status: 'confirmed', label: 'Travel Zone and Hotel Runway Inn',
    value: 'The same owners run both businesses, and Travel Zone was their first venture.',
    source: 'PROJECT_BRIEF.md §6 About RI',
  },
  'travelZone.services': {
    status: 'confirmed', label: 'Travel Zone services',
    value: [
      'Spiritual experiences and darshans across Purvanchal',
      'Flight bookings',
      'Visa assistance',
      'Group travel',
      'Tours and sightseeing',
      'Transportation',
      'Travel planning',
    ],
    source: 'PROJECT_BRIEF.md §6 About RI',
  },
  'travelZone.phone': { status: 'confirmed', label: 'Travel Zone phone', value: { text: '+91 94153 02919', href: 'tel:+919415302919' }, source: 'PROJECT_BRIEF.md §6 About RI, §7' },
  'travelZone.whatsapp': { status: 'confirmed', label: 'Travel Zone WhatsApp', value: { text: '+91 94153 02919', href: 'https://wa.me/919415302919' }, source: 'PROJECT_BRIEF.md §6 About RI, §7' },
  'travelZone.email': { status: 'confirmed', label: 'Travel Zone email', value: { text: 'travelzonetours@gmail.com', href: 'mailto:travelzonetours@gmail.com' }, source: 'PROJECT_BRIEF.md §6 About RI' },
} as const satisfies Record<string, Fact>;

export type FactId = keyof typeof facts;
