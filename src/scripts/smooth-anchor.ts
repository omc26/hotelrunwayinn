// In-page links marked data-smooth-scroll (homepage "Explore the rooms"): glide to the target, then move focus to
// its heading so keyboard and screen-reader users land in the same place they see. Instant under reduced motion.
// Without JavaScript the link is an ordinary #fragment jump (scroll-padding keeps it clear of the header).
document.querySelectorAll<HTMLAnchorElement>('a[data-smooth-scroll]').forEach((link) => {
  link.addEventListener('click', (event) => {
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    const heading = target.querySelector<HTMLElement>('h2') ?? target;
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
    history.pushState(null, '', link.hash);
  });
});
export {};
