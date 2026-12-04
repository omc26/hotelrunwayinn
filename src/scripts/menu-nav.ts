// Category bar for each menu (owner, 2026-12-03: it should not stick to the header). While a menu is being read,
// its bar floats as a liquid-glass strip at the bottom of the screen (.is-floating); elsewhere it sits in place above
// the menu. It marks the category currently being read (aria-current): the last category whose top has passed the
// line just under the header. Checked at most once per frame while scrolling (cheap, deterministic).
// Only the bar itself is scrolled sideways to keep the current category in view, never the page being read.
document.querySelectorAll<HTMLElement>('.menu-book').forEach((book) => {
  const nav = book.querySelector<HTMLElement>('.menu-nav');
  const bar = book.querySelector<HTMLElement>('.menu-nav ul');
  const links = [...book.querySelectorAll<HTMLAnchorElement>('.menu-nav a')];
  const sections = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  if (!nav || sections.some((s) => !s)) return;
  let current = -1;
  let queued = false;
  let pinned: number | null = null; // a category the visitor just chose, kept until they scroll themselves
  const mark = (index: number) => {
    if (index === current) return;
    current = index;
    links.forEach((a, i) => (i === index ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    const a = links[index];
    if (bar && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2;
  };
  // Keep the bar's place in the page while it floats, so nothing below it moves.
  const placeholder = () => { if (!nav.classList.contains('is-floating')) nav.style.minHeight = `${nav.offsetHeight}px`; };
  const float = () => {
    const r = book.getBoundingClientRect();
    const on = r.top < innerHeight * 0.35 && r.bottom > innerHeight * 0.65;
    if (on !== nav.classList.contains('is-floating')) { if (on) placeholder(); nav.classList.toggle('is-floating', on); }
  };
  const update = () => {
    queued = false;
    float();
    if (pinned !== null) return mark(pinned);
    const header = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0;
    const line = (nav.classList.contains('is-floating') ? header : Math.max(header, nav.getBoundingClientRect().bottom)) + 56;
    let index = 0;
    sections.forEach((s, i) => { if (s!.offsetParent !== null && s!.getBoundingClientRect().top <= line) index = i; }); // filtered-out categories are skipped
    // At the very end of the page the last categories can never reach the bar: take the last one on screen.
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
      sections.forEach((s, i) => { if (s!.getBoundingClientRect().top < innerHeight) index = Math.max(index, i); });
    }
    mark(index);
  };
  links.forEach((a, i) => a.addEventListener('click', () => { pinned = i; mark(i); }));
  // A keyboard-focused category link partly outside the bar is scrolled fully into the bar (WCAG 2.4.11); browsers
  // leave a partly visible link where it is. Sideways only: the page itself is not moved.
  if (bar) links.forEach((a) => a.addEventListener('focus', () => {
    const b = bar.getBoundingClientRect(), r = a.getBoundingClientRect();
    if (r.left < b.left) bar.scrollLeft -= b.left - r.left;
    else if (r.right > b.right) bar.scrollLeft += r.right - b.right;
  }));
  ['wheel', 'touchmove', 'keydown'].forEach((ev) => addEventListener(ev, (e) => {
    if (e.type === 'keydown' && (e as KeyboardEvent).key === 'Enter') return; // the Enter that followed a link
    pinned = null;
  }, { passive: true }));
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();
});
export {};
