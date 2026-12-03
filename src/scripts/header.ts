// Header (owner, 2026-12-03: a rounded, floating header like the reference; "when I scroll down it should get smaller
// into its form and when I come back at the hero image it gets transparent and back to its original place, actively
// reacting to my scroll").
// One number drives it: --hp, the header's scroll progress, 0 at the top of the page and 1 after PILL_AT pixels,
// written once per frame while scrolling. The CSS (editorial.css, "Floating header") maps it continuously to the
// header's inset, height, corner radius, surface opacity and logo size, so the header shrinks into a centred pill
// as the page scrolls down and opens back out, transparent over the hero, as it scrolls up. Nothing is timed.
// - Reduced motion: no in-between states; the header is either open (top) or the pill.
// - .is-scrolled (past the first few pixels) is kept for styles and tests that need a simple state.
// - .header-ready marks that the first state is known (set before first paint by the inline bootstrap's
//   .header-live, so loading never animates the header).
const header = document.querySelector<HTMLElement>('.site-header');
if (header) {
  const PILL_AT = 220;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let queued = false;
  const update = () => {
    queued = false;
    const y = Math.max(0, scrollY);
    const p = reduce.matches ? (y > 8 ? 1 : 0) : Math.min(1, y / PILL_AT);
    header.style.setProperty('--hp', p.toFixed(4));
    header.classList.toggle('is-scrolled', y > 8);
    header.classList.toggle('is-pill', p >= 1);
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update, { passive: true });
  update();
  requestAnimationFrame(() => header.classList.add('header-ready'));
}
export {};
