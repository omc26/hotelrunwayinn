// Scroll reactions (animate RECIPES "Scroll reveal"; owner, 2026-12-03: "make every piece of text and image reactive
// with scroll, hover and click, with taste"). Fires once per element and never replays.
// - Images marked .reveal (and every other media frame in the page body) are uncovered from the top while the
//   photograph inside settles from a slight scale: the same curtain language as the loader and the menu.
// - Headings, kickers, paragraphs and lists rise a short distance and fade in; siblings that arrive together are
//   staggered by 70ms so a block reads top to bottom, never all at once.
// - Content already on screen when the page loads is never hidden (no flash, nothing to wait for).
// - Hidden only once this script runs (.reveal-ready): never without JavaScript, never under reduced motion.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if ('IntersectionObserver' in window && !reduce) {
  const root = document.documentElement;
  const main = document.getElementById('main');
  const text = 'h2, h3, .kicker, .eyebrow, p, li, dt, dd, blockquote, figcaption, .onward, .btn';
  const media = '.media-frame';
  const skip = '.hero, .nav-dialog, .menu-book, [data-no-reveal], .fact-tbc';
  const candidates = new Set<HTMLElement>(document.querySelectorAll<HTMLElement>('.reveal'));
  if (main) {
    main.querySelectorAll<HTMLElement>(media).forEach((el) => { if (!el.closest(skip)) { el.classList.add('reveal'); candidates.add(el); } });
    main.querySelectorAll<HTMLElement>(text).forEach((el) => {
      // Only the outermost text block animates (a <p> inside an animated <li> would double up), never inside a frame.
      if (el.closest(skip) || el.closest('.reveal, .reveal-text, .media-frame')) return;
      if (el.parentElement?.closest(text)) return;
      el.classList.add('reveal-text');
      candidates.add(el);
    });
  }
  const fold = innerHeight;
  const pending: HTMLElement[] = [];
  candidates.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < fold && r.bottom > 0) { el.setAttribute('data-visible', ''); return; } // already in view: never hide
    pending.push(el);
  });
  const io = new IntersectionObserver((entries) => {
    const arriving = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top || a.getBoundingClientRect().left - b.getBoundingClientRect().left);
    arriving.forEach((el, i) => {
      el.style.setProperty('--reveal-delay', `${Math.min(i, 6) * 70}ms`);
      el.setAttribute('data-visible', '');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  pending.forEach((el) => io.observe(el));
  root.classList.add('reveal-ready');
}
export {};
