// Header state (brief §4): transparent over full-bleed opening imagery, charcoal once the page scrolls.
// An IntersectionObserver watches a marker at the top of the page, so nothing runs on every scroll event.
// .header-live is set before first paint by the inline bootstrap in BaseLayout, only where IntersectionObserver
// exists; without it (or without JavaScript) the CSS keeps the header charcoal. The fade is enabled only after
// the first state is known (.header-ready), so loading a page never animates the header.
const header = document.querySelector<HTMLElement>('.site-header[data-header="overlay"]');
const sentinel = document.querySelector<HTMLElement>('.header-sentinel');

if (header && sentinel && 'IntersectionObserver' in window) {
  let first = true;
  new IntersectionObserver(([entry]) => {
    header.classList.toggle('is-scrolled', !entry.isIntersecting);
    if (first) { first = false; requestAnimationFrame(() => header.classList.add('header-ready')); }
  }).observe(sentinel);
}
export {};
