// Booking links (owner, 2026-12-02).
// - Primary: MakeMyTrip and Booking.com, the only options in Book a Stay and in page booking calls to action. They
//   open in a new tab (owner, 2026-12-03: "make book now links open in a new tab").
// - More booking options: the platforms below appear ONLY in the global footer (SiteFooter.astro). Never in the
//   hero, room cards or pages, Book a Stay, any button, call to action, menu or page content; no badges or prices.
//   They open in a new tab. They are fallback options, not a guarantee of availability in every country.
// Expedia is deliberately absent: no verified property-specific listing (Google Hotels covers comparison).
import type { FactId } from '../facts';

export const primaryBooking: FactId[] = ['booking.makeMyTrip', 'booking.bookingCom'];

export const moreBookingGroups: { key: 'bookingPlatforms' | 'priceComparison'; ids: FactId[] }[] = [
  { key: 'bookingPlatforms', ids: ['booking.more.agoda', 'booking.more.goibibo', 'booking.more.tripCom', 'booking.more.hotelsCom', 'booking.more.ixigo', 'booking.more.bag2bag'] },
  { key: 'priceComparison', ids: ['booking.more.trivago', 'booking.more.skyscanner', 'booking.more.googleHotels'] },
];
