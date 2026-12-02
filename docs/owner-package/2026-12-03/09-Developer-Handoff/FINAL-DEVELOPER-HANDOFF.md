# Hotel Runway Inn — Final Developer Handoff
Updated: 3 December 2026

## 1. Project status

Phase 1 factual decisions and Phase 2 photography collection have been consolidated. This package is ready for website implementation and staging review, but it is **not a launch approval**. The developer must complete the launch checks in Section 8 and obtain owner approval on the finished staging website.

## 2. Website structure and content

Recommended core sections:
- Home
- Rooms & Suites
- Dining: Simply Benares and Satvik Bhoj
- Aqua Lounge
- Gallery
- About
- Location & Contact
- Privacy Policy and applicable legal notices

Introduce Hotel Runway Inn before mentioning Travel Zone. Travel Zone is a separate travel venture associated with the same owners; do not present it as a hotel department or merge its contact details with hotel enquiries.

### Hotel identity
- Public and owner-confirmed registered legal name: **Hotel Runway Inn**.
- Approved address: **16 GHA, Lal Bahadur Shastri International Airport, Babatpur, Varanasi, Uttar Pradesh 221006, India**.
- Correct the old “16 GH” address typo wherever it appears on the current website.
- Owner-provided directions link: https://maps.app.goo.gl/ChyxZyH474ueMqEE8
- Owner-provided Google Maps / Business Profile share link: https://maps.app.goo.gl/t9U5QwQU57xqKirn8
- Display the directions link only. Do not publish airport walking distance or time.
- Airport pickup/drop-off is chargeable, requires prior enquiry and hotel confirmation, and has no published fixed tariff.

### Rooms
Active categories only:
1. Premium Economy
2. Business Class — homepage featured room
3. Junior Family Suite

Maharaja Luxury Family Suite is discontinued and must not appear anywhere in navigation, copy, room data, image labels or structured metadata.

For all three active categories:
- Maximum occupancy: 2–3 guests.
- King-size and queen-size beds are available; configurations vary by room and are subject to availability.
- Do not publish bed dimensions or guarantee a specific configuration.
- Shared amenities: air conditioning, free Wi-Fi, television, wardrobe, attached bathroom, hot and cold water, room service, electric kettle, daily housekeeping and swimming pool access.
- Do not publish room areas or room rates; no owner-confirmed area values or approved room tariffs are supplied.

Breakfast and pool:
- Complimentary breakfast is not included with every room booking. Guests may purchase breakfast separately; price varies.
- Pool access is complimentary with a room booking.
- Pool is open 24 hours a day. No lifeguard is on duty. There is no age restriction. Children must be accompanied and supervised by an adult.
- Non-resident pool access requires prior arrangement and hotel confirmation.

### Room reservations
- The Hotel Runway Inn website must not offer direct room booking, payment or checkout.
- Guests reserve through external booking platforms.
- Primary booking platforms selected by the owner: MakeMyTrip and Booking.com.
- Additional platform names approved for footer placement: Agoda, Goibibo, Trip.com, Hotels.com, ixigo and Bag2Bag.
- Comparison/discovery services: Trivago, Skyscanner and Google Hotels. Do not present comparison services as the hotel's own booking engine.
- Verify exact outbound URLs, link destinations and any partner/affiliate relationship before adding links. Do not invent commission or partnership claims.
- Room rates remain unpublished on the initial website.

### Dining
Simply Benares:
- Main multicuisine restaurant.
- Open every day, including public holidays.
- Breakfast 7:00 AM–11:00 AM; lunch 12:00 PM–2:00 PM; dinner from 6:30 PM; last order 10:00 PM.

Satvik Bhoj:
- Fully vegetarian.
- Open every day, including public holidays.
- Same operating schedule as Simply Benares.

Menu source files are retained unchanged in `03-Restaurant-Menus-and-Hours/`.
- Simply Benares: `SIMPLY-BENARES-MENU-FINAL.pdf` (10 pages).
- Satvik Bhoj: `VEG-MENU-FINAL-2.pdf` (2 pages; owner-confirmed as Satvik Bhoj despite Simply Benares logo artwork).
- Publish each menu's own items, prices, symbols, descriptions, categories and tax/service-charge notes exactly as supplied. Never transfer prices between outlets or silently correct source wording.
- Simply Benares PDF states government tax applies and a 5% service charge is levied, marked optional.
- Satvik Bhoj PDF states government tax applies; it does not show the same 5% optional service-charge note.
- Approved menu disclaimer: “Menu items, prices and dish availability are subject to change. Please contact the restaurant to confirm the latest rates, any new additions and the availability of dishes before ordering.”
- Satvik Bhoj menu ratings may be shown only with “Ratings are subject to change”: Tripadvisor 4.8 / “#1 of 40 Restaurants in Babatpur”; Google 4.7 / 1,233 reviews. These are restaurant ratings printed on the supplied menu, not hotel ratings.

### Aqua Lounge
- Rooftop, swimming pool, dining, parties and celebrations.
- Party enquiry contact: +91 93058 04900.
- Enquiry form fields: name, phone number, email address, event date, event type, number of guests and special requests.
- Form backend: Basin.
- Notifications: info@hotelrunwayinn.com and bookings.runwayinn@gmail.com.
- Same-day response commitment.
- Submission is an enquiry only, not a confirmed booking.
- Include a required consent checkbox, privacy disclosure linked to the Privacy Policy, spam protection, accessible inline validation/errors/success states.
- Never send form values or personal information to analytics or session-recording tools.
- Keep airport-transfer enquiries separate from Aqua Lounge party enquiries.

### Contacts
Use only confirmed hotel contact details:
- Main/reservations/party enquiries: +91 93058 04900
- Manager Operations: +91 94152 26003
- Landlines: +91 542 2622384 and +91 542 2623100
- Email: info@hotelrunwayinn.com
- Booking email: bookings.runwayinn@gmail.com
- Privacy requests: info@hotelrunwayinn.com
- Travel Zone is separate; its number +91 94153 02919 and travelzonetours@gmail.com must not be used as Hotel Runway Inn contacts.

## 3. Photography inventory

All supplied originals are retained, along with descriptive byte-identical copies. No photo was removed, cropped, resized or converted. Exact duplicates are flagged, not deleted.

| Category | Original photographs |
|---|---:|
| Hotel Exterior | 11 |
| Premium Economy | 10 |
| Business Class | 20 |
| Junior Family Suite | 19 |
| Simply Benares | 29 |
| Satvik Bhoj | 2 |
| Aqua Lounge | 12 |
| **Total** | **103** |

There are 103 original photographs and 103 descriptive copies. Four Junior Family Suite photos are exact cross-category duplicates of earlier room-category photos. Three Aqua Lounge AVIF files are exact copies of the same pool image. All are retained and flagged in their category inventories. The owner has marked all seven photo categories complete.

The available hotel videos were not uploaded because the owner judged them low resolution. Do not use them. Video collection is deferred until suitable footage is available. No `09-Approved-Videos/` folder should be created unless higher-resolution videos are later supplied.

## 4. Design/content implementation rules

- Use the supplied genuine hotel photographs; do not substitute stock or AI-generated hotel imagery.
- Keep all active room categories accurate; do not imply every room photo represents one identical room layout.
- Do not infer bed type, amenities, food ingredients, dietary status or service availability from photographs.
- Do not display hotel room rates.
- Do not show an unsupported airport walking time or distance.
- Do not show a direct room-booking form or checkout.
- Do not state that every room booking includes complimentary breakfast.
- Keep hotel ratings separate from restaurant ratings.
- Do not invent response-time promises for non-Aqua enquiries.
- Do not expose Basin credentials, API keys, tokens or private configuration.
- Keep owner-provided original source PDFs unchanged.

## 5. Privacy, cookies and analytics

- Owner-confirmed registered legal name for legal notices: Hotel Runway Inn.
- Privacy request contact: info@hotelrunwayinn.com.
- Owner is unsure whether Google Analytics, Meta Pixel or other tracking tools will be used.
- Before drafting/finalising the Cookie and Privacy Policies, inspect the production build for all scripts, tags, embeds, cookies, pixels, analytics, session replay and third-party form integrations.
- Confirm the final tracking inventory with the owner. Do not claim that tracking is or is not used until verified.
- Ensure personal information submitted through Aqua Lounge is excluded from analytics/session replay.
- Add consent controls where legally and technically required.
- Have the Privacy Policy, Cookie Policy, Terms and applicable data-protection disclosures reviewed for legal compliance before launch. Do not invent a legal form, registration number, postal legal notice address or data-processing purpose.

## 6. Decisions still open

- Website language: English-only versus English and Hindi has not been decided. Do not assume Hindi translation is approved.
- Exact outbound booking-platform URLs and any affiliate/partner tracking arrangements need verification.
- Who specifically handles Aqua Lounge enquiries internally (role/team) is not named; notification recipients and response time are confirmed.
- Exact live Google Business Profile rating/review count and a dated screenshot remain outstanding.
- The two owner-provided Google Maps short links must be opened on a device before launch to confirm their resolved destinations.
- Final copy and the complete staging website still require owner review and explicit approval.

## 7. Source package map

- `02-Room-Details/` — active room facts and room publication rules.
- `03-Restaurant-Menus-and-Hours/` — source menu PDFs, hours and menu-source review.
- `04-Hotel-Information-and-Location/` — address, maps, contact/location facts and rating caveats.
- `05-Enquiry-Details/` — Aqua Lounge form, notifications and airport-transfer enquiry notes.
- `06-Content-Approvals/` — staging approval checklist.
- `08-Approved-Photography/` — all seven completed photo categories, originals, labelled copies and inventories.
- `07-Varanasi-Destination-Photos-Optional/` — optional destination imagery; do not represent it as hotel property photography.

## 8. Pre-launch checklist

- [ ] Correct all old “16 GH” address instances to “16 GHA”.
- [ ] Verify both owner-provided Maps short links resolve to the correct hotel location/profile.
- [ ] Recheck the live hotel rating and review count from the exact owner-provided profile; capture a dated screenshot or omit rating/count.
- [ ] Verify every external booking-platform link and confirm whether any are affiliate/partner links.
- [ ] Confirm the chosen website language(s).
- [ ] Inspect production scripts, cookies, tags, pixels, embeds and form integrations; confirm tracking status with owner.
- [ ] Complete and legally review Privacy Policy, Cookie Policy, Terms and form consent disclosure.
- [ ] Test Basin form notifications, same-day response workflow, spam protection, consent, accessible validation and success states.
- [ ] Confirm Aqua Lounge form submissions are not treated as confirmed bookings.
- [ ] Confirm no room tariff or direct booking/checkout appears anywhere.
- [ ] Check menu transcription against both original PDFs page by page, including prices, symbols, descriptions and tax/service-charge notes.
- [ ] Verify all 103 original photos and 103 labelled copies are present; preserve duplicate flags.
- [ ] Confirm no low-resolution videos or placeholder video assets are used.
- [ ] Review desktop, tablet and mobile layouts, navigation, accessibility, performance and broken links.
- [ ] Present staging website to owner and obtain explicit page-by-page approval before publication.

---
This handoff records owner decisions and implementation constraints. It does not itself constitute legal approval, final copy approval or permission to publish before the checklist is completed.
