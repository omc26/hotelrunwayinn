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
  'hotel.streetAddress': { status: 'confirmed', label: 'Street address', value: '16 GHA, Lal Bahadur Shastri International Airport, Babatpur, Varanasi, Uttar Pradesh 221006, India', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)', note: 'Owner-confirmed 16 GHA (the old official website shows "16 GH", a typo).' },
  'hotel.checkInTime': { status: 'confirmed', label: 'Check-in time', value: '2:00 PM', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)' },
  'hotel.earlyCheckIn': { status: 'confirmed', label: 'Early check-in', value: 'Early check-in is subject to availability.', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)' },
  'hotel.checkOutTime': { status: 'confirmed', label: 'Check-out time', value: '12:00 PM', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)', note: 'Google Travel showed 11:00 AM on 2026-12-03; the owner-confirmed 12:00 PM is the website value.' },
  'hotel.earlyCheckOut': { status: 'confirmed', label: 'Early check-out', value: 'Early check-out is subject to availability.', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)' },
  'hotel.parking': { status: 'confirmed', label: 'Parking', value: 'Parking is available at the hotel.', source: 'PROJECT_BRIEF.md §15 (owner, 2026-12-03: "parking present")' },
  'hotel.pets': { status: 'confirmed', label: 'Pets', value: 'Pets are not allowed.', source: 'PROJECT_BRIEF.md §15 (owner, 2026-12-03: "pets no")' },
  'legal.entityName': { status: 'confirmed', label: 'Registered legal name', value: 'Hotel Runway Inn', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)', note: 'Owner: the exact name on the business registration documents; no company suffix or legal form.' },

  // ---------- Google trust element in the hero (brief §6; owner revision 2026-12-03, approval pack Decision 8) ----------
  // A static link to the hotel's Google Business Profile showing the owner-stated rating (owner, 2026-12-03: "replace
  // view on google with a 4.1 star icon and a g icon"). No review count and no live or fetched data: the rating is a
  // fixed, owner-confirmed value that changes only when the owner updates it.
  'google.rating': {
    status: 'confirmed', label: 'Google rating (owner-stated)', value: '4.1',
    source: 'PROJECT_BRIEF.md §15 (owner instruction 2026-12-03)',
    note: 'Static value supplied by the owner; not fetched. Update it here when the owner reports a new rating. Not used in structured data (no review count).',
  },
  'google.profile': {
    status: 'confirmed', label: 'Google Business Profile link', value: { text: 'View us on Google', href: 'https://maps.app.goo.gl/t9U5QwQU57xqKirn8' },
    source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package; owner confirmation 2026-12-03)',
    note: 'Owner-provided Business Profile share link; the owner confirmed it is the link to use (2026-12-03: "business profile link is already given").',
  },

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
  'location.plusCode': { status: 'confirmed', label: 'Google Plus Code', value: 'CVV4+R6X', source: 'Owner, conversation 2026-12-09 ("CVV4+R6X Lal Bahadur Shastri International Airport, Varanasi, 16 GHA, Babatpur, Uttar Pradesh 221006")' },
  'location.geo': { status: 'confirmed', label: 'Coordinates (latitude, longitude)', value: '25.444612, 82.855609', source: 'Owner Plus Code CVV4+R6X (2026-12-09), decoded with the Open Location Code algorithm (full code 7MQ4CVV4+R6X, centre of the 3 m cell)', note: 'Used in the Hotel structured data only.' },
  'location.airportWalkable': { status: 'confirmed', label: 'Airport proximity', value: 'The airport is within walking distance.', source: 'PROJECT_BRIEF.md §6 Location & Contact' },
  'location.map': {
    status: 'tbc', label: 'Interactive map location', source: 'PROJECT_BRIEF.md §6 Location & Contact, §11, §16.13',
    note: 'One large map, loaded only after the visitor asks for it (no data sent before). Needs the verified address or Google Business Profile place.',
  },
  'location.mapsDirections': {
    status: 'confirmed', label: 'Google Maps directions', value: { text: 'Get directions', href: 'https://www.google.com/maps/dir//CVV4%2BR6X+Hotel+Runway+Inn+Varanasi,+Lal+Bahadur+Shastri+International+Airport,+Varanasi,+16+GHA,+Babatpur,+Uttar+Pradesh+221006/@25.4445593,82.8552801,21z/data=!4m19!1m10!3m9!1s0x398fd5d72fd2041f:0xd0219c6c885ba808!2sHotel+Runway+Inn+Varanasi!5m2!4m1!1i2!8m2!3d25.4446549!4d82.8555197!16s%2Fg%2F11h6m7vfjf!4m7!1m0!1m5!1m1!1s0x398fd5d72fd2041f:0xd0219c6c885ba808!2m2!1d82.8555197!2d25.4446549?entry=ttu&g_ep=EgoyMDI2MTEzMC4wIKXMDSoASAFQAw%3D%3D' },
    source: 'PROJECT_BRIEF.md §15 (owner, 2026-12-03: directions link supplied in the conversation)',
    note: 'Owner-supplied Google Maps directions link to "Hotel Runway Inn Varanasi", 16 GHA, Babatpur, 221006 (25.4446549, 82.8555197). Replaces the earlier unverified short link maps.app.goo.gl/ChyxZy…, which is never published.',
  },

  // ---------- Rooms & Suites (brief §6; areas are approximate ranges only, never length × width) ----------
  'room.premiumEconomy.name': { status: 'confirmed', label: 'Room category', value: 'Premium Economy', source: 'PROJECT_BRIEF.md §6 Rooms & Suites' },
  'room.premiumEconomy.area': { status: 'withdrawn', withdrawn: 'Owner decision 2026-12-03: do not publish room areas; no owner-confirmed area figures exist (PROJECT_BRIEF.md §15). Historical record only.', label: 'Premium Economy approximate area', value: '~150–215 sq ft', source: 'PROJECT_BRIEF.md §6 Rooms & Suites', note: 'Derived from several platforms.' },
  'room.businessClass.name': { status: 'confirmed', label: 'Room category', value: 'Business Class', source: 'PROJECT_BRIEF.md §6 Rooms & Suites' },
  'room.businessClass.area': { status: 'withdrawn', withdrawn: 'Owner decision 2026-12-03: do not publish room areas; no owner-confirmed area figures exist (PROJECT_BRIEF.md §15). Historical record only.', label: 'Business Class approximate area', value: '~210–240 sq ft', source: 'PROJECT_BRIEF.md §6 Rooms & Suites', note: 'Derived from several platforms.' },
  'room.juniorFamilySuite.name': { status: 'confirmed', label: 'Room category', value: 'Junior Family Suite', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)' },
  'room.juniorFamilySuite.area': { status: 'withdrawn', withdrawn: 'Owner decision 2026-12-03: do not publish room areas; no owner-confirmed area figures exist (PROJECT_BRIEF.md §15). Historical record only.', label: 'Junior Family Suite approximate area', value: '~144–288 sq ft', source: 'PROJECT_BRIEF.md §6 Rooms & Suites', note: 'Derived from several platforms.' },
  // Withdrawn (owner, 2026-12-02). Kept as an audit record; it can never be rendered (types.ts `withdrawn`).
  'room.maharajaSuite.name': { status: 'withdrawn', withdrawn: 'Owner decision 2026-12-02: there is currently no Maharaja Luxury Family Suite at Hotel Runway Inn; removed from the website (PROJECT_BRIEF.md §15). Historical record only.', label: 'Room category', value: 'Maharaja Luxury Family Suite', source: 'PROJECT_BRIEF.md §15 (2026-12-02, historical record)' },
  'room.maharajaSuite.area': { status: 'withdrawn', withdrawn: 'Owner decision 2026-12-02: there is currently no Maharaja Luxury Family Suite at Hotel Runway Inn; removed from the website (PROJECT_BRIEF.md §15). Historical record only.', label: 'Maharaja Luxury Family Suite approximate area', value: '~431–518 sq ft', source: 'PROJECT_BRIEF.md §15 (2026-12-02, historical record)', note: 'Derived from several platforms.' },
  // Identical for all three categories (owner: no category-specific differences).
  'rooms.occupancy': { status: 'confirmed', label: 'Maximum occupancy', value: '2–3 guests', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)' },
  'rooms.bedConfigurations': { status: 'confirmed', label: 'Beds', value: 'King-size and queen-size beds are available. Configurations vary by room and are subject to availability.', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)', note: 'No bed dimensions are published; never guarantee a configuration.' },
  'rooms.amenities': {
    status: 'confirmed', label: 'Room amenities',
    value: ['Air conditioning', 'Free Wi-Fi', 'Television', 'Wardrobe', 'Attached bathroom', 'Hot and cold water', 'Room service', 'Electric kettle', 'Daily housekeeping', 'Swimming pool access'],
    source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)',
  },
  'rooms.breakfast': { status: 'confirmed', label: 'Breakfast', value: 'Complimentary breakfast is not included with every room booking. Guests can purchase breakfast separately; the price varies.', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)' },

  // ---------- Dine (brief §6 Dine) ----------
  'dine.simplyBenares.name': { status: 'confirmed', label: 'Main restaurant', value: 'Simply Benares', source: 'PROJECT_BRIEF.md §6 Dine' },
  'dine.simplyBenares.cuisine': { status: 'confirmed', label: 'Simply Benares cuisine', value: 'Multicuisine', source: 'PROJECT_BRIEF.md §6 Dine' },
  'dine.simplyBenares.hours': { status: 'confirmed', label: 'Simply Benares hours', value: ['Breakfast 7:00 AM–11:00 AM', 'Lunch 12:00 PM–2:00 PM', 'Dinner from 6:30 PM', 'Last order 10:00 PM'], source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)' },
  'dine.satvikBhoj.name': { status: 'confirmed', label: 'Vegetarian restaurant', value: 'Satvik Bhoj', source: 'PROJECT_BRIEF.md §6 Dine' },
  'dine.satvikBhoj.hours': { status: 'confirmed', label: 'Satvik Bhoj hours', value: ['Breakfast 7:00 AM–11:00 AM', 'Lunch 12:00 PM–2:00 PM', 'Dinner from 6:30 PM', 'Last order 10:00 PM'], source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)' },
  'dine.openDays': { status: 'confirmed', label: 'Opening days (both restaurants)', value: 'Open every day, including public holidays.', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)' },
  'dine.satvikBhoj.diet': { status: 'confirmed', label: 'Satvik Bhoj diet', value: 'Fully vegetarian', source: 'PROJECT_BRIEF.md §6 Dine' },
  // Simply Benares is listed on the platforms as "Hotel Runway Inn"; the links carry that label (no delivery claims).
  'dine.zomato': { status: 'confirmed', label: 'Zomato listing (Simply Benares)', value: { text: 'Hotel Runway Inn', href: 'https://www.zomato.com/varanasi/hotel-runway-inn-babatpur/order' }, source: 'PROJECT_BRIEF.md §6 Dine' },
  'dine.swiggy': { status: 'confirmed', label: 'Swiggy listing (Simply Benares)', value: { text: 'Hotel Runway Inn', href: 'https://www.swiggy.com/city/varanasi/hotel-runway-inn-sagunha-babatpur-rest1111969' }, source: 'PROJECT_BRIEF.md §6 Dine' },
  'dine.menuDisclaimer': { status: 'confirmed', label: 'Menu disclaimer (both restaurants)', value: 'Menu items, prices and dish availability are subject to change. Please contact the restaurant to confirm the latest rates, any new additions and the availability of dishes before ordering.', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)' },
  'dine.menuPdf': { status: 'tbc', label: 'Downloadable menu (PDF, optional)', source: 'PROJECT_BRIEF.md §6 Dine, §16.12' },
  'dine.menus': { status: 'tbc', label: 'Simply Benares and Satvik Bhoj menus', source: 'PROJECT_BRIEF.md §6 Dine, §16.12', note: 'Shown only for a restaurant without an approved menu record (src/menus/index.ts). Both menus were approved 2026-12-03, so this placeholder is currently not rendered.' },

  // ---------- Aqua Lounge (brief §6; restrictions published exactly as approved) ----------
  'aqua.poolAccess': {
    status: 'confirmed', label: 'Pool access restriction',
    value: 'The pool is not open to non-residents without restriction. Prior arrangement and hotel confirmation are required.',
    source: 'PROJECT_BRIEF.md §6 Aqua Lounge',
  },
  'aqua.airportTransfer': {
    status: 'confirmed', label: 'Airport transfer restriction',
    value: 'Chargeable airport pickup and drop-off can be arranged after prior enquiry and confirmation by the hotel. Please contact the hotel to confirm the applicable transfer charge.',
    source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)',
  },
  'aqua.poolIncluded': { status: 'confirmed', label: 'Pool access for room guests', value: 'Swimming pool access is complimentary with a room booking.', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)' },
  'aqua.poolHours': { status: 'confirmed', label: 'Pool hours', value: 'The swimming pool is open 24 hours a day.', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)' },
  'aqua.poolLifeguard': { status: 'confirmed', label: 'Lifeguard', value: 'No lifeguard is on duty.', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)', note: 'Must stay explicit wherever pool information appears (owner).' },
  'aqua.poolChildren': { status: 'confirmed', label: 'Children at the pool', value: 'There is no age restriction. Children must be accompanied and supervised by an adult.', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)' },
  'aqua.spaces': {
    status: 'confirmed', label: 'Aqua Lounge spaces',
    value: ['Rooftop', 'Swimming pool', 'Dining', 'Parties and celebrations'],
    source: 'PROJECT_BRIEF.md §6 Aqua Lounge',
  },
  'aqua.enquiryNotBooking': { status: 'confirmed', label: 'Enquiry status', value: 'Submitting it is an enquiry, not a booking.', source: 'PROJECT_BRIEF.md §6 Aqua Lounge, §8' },
  'aqua.enquiryEndpoint': { status: 'tbc', label: 'Party enquiry form (Basin form endpoint)', source: 'PROJECT_BRIEF.md §8', note: 'Notifies info@ and bookings.runwayinn@ (§8). Needs the Basin form set up by the owner.' },
  'aqua.enquiryFields': { status: 'confirmed', label: 'Aqua Lounge enquiry form fields', value: ['Name', 'Phone number', 'Email address', 'Event date', 'Event type', 'Number of guests', 'Special requests'], source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)', note: 'For the Basin form (on hold, owner). Do not add fields without approval.' },
  'aqua.enquiryResponseTime': { status: 'confirmed', label: 'Enquiry response time', value: 'The hotel will respond to Aqua Lounge enquiries on the same day.', source: 'PROJECT_BRIEF.md §15 (2026-12-03 owner content package)' },

  // ---------- Travel Zone (brief §6 About RI; direct contact only, never its website, no numerical claims) ----------
  'travelZone.relationship': {
    status: 'confirmed', label: 'Travel Zone and Hotel Runway Inn',
    value: 'Travel Zone is Hotel Runway Inn’s sister brand. The same owners run both, and Travel Zone was their first venture.',
    source: 'PROJECT_BRIEF.md §15 (owner, 2026-12-04: sister brand)',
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
  'travelZone.website': { status: 'confirmed', label: 'Travel Zone website', value: { text: 'travelzonevaranasi.com', href: 'https://www.travelzonevaranasi.com/' }, source: 'PROJECT_BRIEF.md §15 (owner, 2026-12-04)' },
} as const satisfies Record<string, Fact>;

export type FactId = keyof typeof facts;
