// Page curtain (owner, 2026-12-03: "when clicking any link first there should be a curtain down and then curtain up").
// Leaving: a click on any link to another page of the site drops the charcoal curtain (660ms), then navigates.
// Arriving: the next page opens under the closed curtain (set before first paint by the inline bootstrap in
// BaseLayout, .curtain-in) and the curtain lifts while the hero photograph settles beneath it: the same motion as the
// first-visit opening (loader.ts), so every page change speaks one language.
// - Transform only (compositor). Never under reduced motion: navigation is then instant.
// - Never blocks: the curtain is pointer-events: none, any input lifts it at once, and a failsafe lifts it after 2.5s.
// - Ignored: new-tab and modified clicks, downloads, external links, mail/phone, same-page #anchors, handled clicks.
const root = document.documentElement;
const curtain = document.querySelector<HTMLElement>('.page-curtain');
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = 'cubic-bezier(0.76, 0, 0.24, 1)';
const settle = 'cubic-bezier(0.22, 1, 0.36, 1)';

function lift() {
  if (!root.classList.contains('curtain-in') || !curtain) return;
  const heroImg = document.querySelector<HTMLElement>('.hero-media img, .page-opening img');
  const done = () => { root.classList.remove('curtain-in'); curtain.style.transform = ''; };
  try {
    const a = curtain.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { duration: 1000, easing: ease, fill: 'forwards' });
    heroImg?.animate([{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 1600, easing: settle });
    const intro = document.querySelector<HTMLElement>('main h1:not(.visually-hidden)');
    intro?.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: 450, easing: settle, fill: 'backwards' });
    a.finished.then(() => { done(); a.cancel(); }, done);
  } catch { done(); }
}

if (root.classList.contains('curtain-in')) {
  // Lift once the priority image is ready (or after 450ms at most): the page is never held back for long.
  const img = document.querySelector<HTMLImageElement>('img[fetchpriority="high"]:not(.site-logo img)');
  const ready = img && !img.complete ? img.decode().catch(() => undefined) : Promise.resolve();
  Promise.race([ready, new Promise((r) => setTimeout(r, 450))]).then(lift);
  ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach((ev) => addEventListener(ev, () => root.classList.remove('curtain-in'), { once: true, passive: true }));
}

document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || reduce() || !curtain) return;
  const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
  if (!a || a.target && a.target !== '_self' || a.hasAttribute('download')) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
  if (url.pathname === location.pathname && url.search === location.search) return; // same page (anchors, reload)
  e.preventDefault();
  try { sessionStorage.setItem('ri-curtain', String(Date.now())); } catch { /* storage may be unavailable */ }
  root.classList.add('curtain-out');
  let gone = false;
  const go = () => { if (!gone) { gone = true; location.assign(url.href); } };
  try {
    curtain.animate([{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }], { duration: 660, easing: ease, fill: 'forwards' }).finished.then(go, go);
  } catch { go(); }
  setTimeout(go, 1200); // failsafe
});

// Back/forward cache: a page restored from memory must not come back covered.
addEventListener('pageshow', (e) => {
  if (!(e as PageTransitionEvent).persisted || !curtain) return;
  root.classList.remove('curtain-out', 'curtain-in');
  curtain.getAnimations().forEach((a) => a.cancel());
});
export {};
