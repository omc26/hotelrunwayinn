// Page curtain (owner, 2026-12-03: "clicking any menu page or the logo should trigger curtain down then curtain up").
// Leaving: a click on any link to another page of the site (menu, logo, footer, buttons) drops the charcoal curtain
// from the top, then navigates once it has closed. The curtain is a popover, so it sits in the top layer: above the
// open menu dialog too (a plain fixed element would be hidden behind the menu, which looked like a jump).
// Arriving: the next page starts covered (set before first paint by the inline bootstrap in BaseLayout, .curtain-in);
// once its main image is ready the curtain lifts upward and the hero photograph settles beneath it.
// - Timing (2026-12-04 final pass): 550ms down, 800ms up, about 1.4s door to door instead of 2s; the best hotel
//   sites keep a page change near a second, and the curtain should feel like a breath, not a wait.
// - One element, one easing, transform only: no layout or paint work while it moves, so it cannot stutter.
// - Never under reduced motion (navigation is then instant). Never blocks: pointer-events none; any input lifts it;
//   a failsafe lifts it after 2.5s. Back/forward restores pages uncovered.
// - Ignored: new-tab and modified clicks, downloads, external links, mail/phone, same-page #anchors.
const root = document.documentElement;
const curtain = document.querySelector<HTMLElement>('.page-curtain');
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(0.76, 0, 0.24, 1)';
const SETTLE = 'cubic-bezier(0.22, 1, 0.36, 1)';

function lift() {
  if (!curtain || !root.classList.contains('curtain-in')) return;
  const finish = () => { root.classList.remove('curtain-in'); curtain.style.transform = ''; };
  try {
    const a = curtain.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { duration: 800, easing: EASE, fill: 'forwards' });
    document.dispatchEvent(new CustomEvent('ri:uncover')); // the page entrance starts 200ms from now (enter.ts)
    a.finished.then(() => { finish(); a.cancel(); }, finish);
  } catch { finish(); }
}

if (root.classList.contains('curtain-in')) {
  scrollTo(0, 0);
  const img = document.querySelector<HTMLImageElement>('main img[fetchpriority="high"]');
  const ready = img && !img.complete ? img.decode().catch(() => undefined) : Promise.resolve();
  // A short, fixed hold so the arrival always reads as one deliberate motion, never a flicker.
  Promise.all([Promise.race([ready, new Promise((r) => setTimeout(r, 600))]), new Promise((r) => setTimeout(r, 100))]).then(lift);
  ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach((ev) => addEventListener(ev, () => root.classList.remove('curtain-in'), { once: true, passive: true }));
}

let leaving = false;
document.addEventListener('click', (e) => {
  if (leaving || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || reduce() || !curtain) return;
  const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
  if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
  // Same page: in-page #anchors scroll as usual; a plain link to the page itself (the logo on the homepage) plays the
  // curtain and reopens the page from the top (owner, 2026-12-03).
  if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
  e.preventDefault();
  leaving = true;
  try { sessionStorage.setItem('ri-curtain', String(Date.now())); } catch { /* storage may be unavailable */ }
  let gone = false;
  const go = () => { if (!gone) { gone = true; location.assign(url.href); } };
  try {
    if (typeof curtain.showPopover === 'function') curtain.showPopover();
    root.classList.add('curtain-out');
    curtain.animate([{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }], { duration: 550, easing: EASE, fill: 'forwards' }).finished.then(go, go);
  } catch { go(); }
  setTimeout(go, 1100); // failsafe
});

addEventListener('pageshow', (e) => {
  if (!(e as PageTransitionEvent).persisted || !curtain) return;
  leaving = false;
  root.classList.remove('curtain-out', 'curtain-in');
  curtain.getAnimations().forEach((a) => a.cancel());
  try { curtain.hidePopover(); } catch { /* not open */ }
});
export {};
