# Legacy hotelrunwayinn.com URLs → new routes (crawled 2026-12-09)

The current site (www.hotelrunwayinn.com) has 10 pages. When the new site moves to the domain, each old address must
send a **301 (permanent) redirect** to its new page, so search rankings and old links carry over. How the redirects are
written depends on the host chosen (Netlify/Cloudflare Pages `_redirects` file; GitHub Pages cannot send 301s, only
noindex redirect pages).

| Old path (www.hotelrunwayinn.com) | Old page title | New route |
|---|---|---|
| `/` | Hotel Runway Inn Best In Varanasi Near Banaras Airport | `/` |
| `/varanasi-best-hotel-room` | Best Accommodation near Varanasi Airport … | `/rooms/` |
| `/varanasi-hotel-runway-tariff` | The Runway Inn - … Budget-Friendly Hotel | `/rooms/` (no tariffs are published) |
| `/varanasi-airport-restaurant` | Savor Delightful Flavors at Hotel Runway Inn … | `/dine/` |
| `/simply-banaras-best-restaurant` | Savor Delightful Flavors at Hotel Runway Inn … | `/dine/` |
| `/satvij-bhoj-varanasi-hotel` | Hotel Runway Inn Best In Varanasi … | `/dine/` |
| `/best-lounge-varanasi-airport` | Aqua Lounge is the Best Rooftop Lounge … | `/aqua-lounge/` |
| `/varanasi-hotel-airport-gallery` | Best Airport Rooms Restaurant Banquet … | `/gallery/` |
| `/varanasi-runway-inn-contact` | The Runway Inn Airport Boutique Hotel. | `/location/` |
| `/best-banquet-varanasi-hotel` | Banquet for parties at best Event Venue … | `/aqua-lounge/` (owner, 2026-12-09: no banquets page) |

Netlify / Cloudflare Pages `_redirects` (once the host is chosen):

```
/varanasi-best-hotel-room          /rooms/        301
/varanasi-hotel-runway-tariff      /rooms/        301
/varanasi-airport-restaurant       /dine/         301
/simply-banaras-best-restaurant    /dine/         301
/satvij-bhoj-varanasi-hotel        /dine/         301
/best-lounge-varanasi-airport      /aqua-lounge/  301
/varanasi-hotel-airport-gallery    /gallery/      301
/varanasi-runway-inn-contact       /location/     301
/best-banquet-varanasi-hotel       /aqua-lounge/  301
```

Content on the old site that differs from the owner-approved facts (flagged, not copied):
- "a stellar 4.5-star rating on Google": the owner confirmed 4.1 (2026-12-09).
- Four room categories including the Maharaja Luxury Family Suite (removed by the owner 2026-12-02), with sizes
  150 / 240 / 288 / 518 sq ft (sizes not published, owner 2026-12-03).
- Banquets "MEHFIL" and "JALSA": not on the new site (owner, 2026-12-09: no banquets).
- "Pick Up & Drop": the new site publishes the owner-approved wording (chargeable, on prior enquiry).
