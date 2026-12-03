// Hero bloom (owner, 2026-12-03: the owner-edited hero, supplied with and without its background). The building
// (the cutout) rises into place alone on charcoal, then the full photograph, sky and surroundings, fades in around it
// and the cutout fades away, leaving the ordinary hero photograph. Transform and opacity only. Used by the
// first-visit opening (loader.ts) and by the page curtain when it lifts onto the homepage (page-curtain.ts).
export function bloom(delay = 0): Animation[] {
  const cut = document.querySelector<HTMLElement>('.hero-cutout');
  const photo = document.querySelector<HTMLElement>('.hero-media');
  if (!cut || !photo || typeof cut.animate !== 'function') return [];
  const settle = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const out: Animation[] = [];
  try {
    out.push(cut.animate([{ opacity: 1, transform: 'translateY(6%) scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 1500, delay, easing: settle, fill: 'backwards' }));
    out.push(photo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1300, delay: delay + 1100, easing: 'ease-in-out', fill: 'backwards' }));
    out.push(cut.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, delay: delay + 1900, easing: 'ease-out', fill: 'backwards' }));
  } catch { /* the static hero is shown */ }
  return out;
}
