// Header (owner, 2026-12-03: a floating header that "gets smaller into its form" as the page scrolls and opens back out,
// transparent, at the top, "actively reacting to my scroll", and smooth: "use more frames").
// One number drives it: --hp, 0 at the top of the page and 1 after PILL_AT pixels. Rather than jumping to the value a
// scroll step implies (a mouse wheel moves 100px at a time), --hp is eased towards it every animation frame with a
// frame-rate-independent exponential glide, and mapped through a smoothstep curve, so the bar forms and opens as one
// continuous motion at the display's full frame rate whatever the input. The CSS (editorial.css, "Floating header")
// maps it to the inset, height, surface and logo size.
// - Reduced motion: no in-between states; the header is either open (top) or the bar.
// - .is-scrolled (past the first few pixels) is kept for styles and tests that need a simple state.
const header = document.querySelector<HTMLElement>('.site-header');
if (header) {
  const PILL_AT = 260;
  const TAU = 90; // ms: how quickly the header catches up with the scroll (small enough to feel attached to it)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const smooth = (t: number) => t * t * (3 - 2 * t);
  let shown = -1;
  let raf = 0;
  let last = 0;
  const target = () => {
    const y = Math.max(0, scrollY);
    return reduce.matches ? (y > 8 ? 1 : 0) : smooth(Math.min(1, y / PILL_AT));
  };
  const paint = (p: number) => {
    header.style.setProperty('--hp', p.toFixed(4));
    header.classList.toggle('is-pill', p >= 0.999);
  };
  const frame = (now: number) => {
    const goal = target();
    const dt = Math.min(64, now - (last || now - 16));
    last = now;
    shown = shown < 0 || reduce.matches ? goal : shown + (goal - shown) * (1 - Math.exp(-dt / TAU));
    if (Math.abs(goal - shown) < 0.001) shown = goal;
    paint(shown);
    raf = shown === goal ? 0 : requestAnimationFrame(frame);
    if (!raf) last = 0;
  };
  const kick = () => {
    header.classList.toggle('is-scrolled', scrollY > 8);
    if (!raf) raf = requestAnimationFrame(frame);
  };
  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick, { passive: true });
  shown = target(); paint(shown); header.classList.toggle('is-scrolled', scrollY > 8);
  requestAnimationFrame(() => header.classList.add('header-ready'));
}
export {};
