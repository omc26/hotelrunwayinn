// Scroll reveal for homepage media (animate RECIPES "Scroll reveal": marketing surfaces only). Fires once per
// element. Content is hidden only once this script is running (.reveal-ready), never without JavaScript and never
// under reduced motion; reading and interaction never wait for it.
const items = document.querySelectorAll<HTMLElement>('.reveal');
if (items.length && 'IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.setAttribute('data-visible', '');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach((el) => io.observe(el));
  document.documentElement.classList.add('reveal-ready');
}
export {};
