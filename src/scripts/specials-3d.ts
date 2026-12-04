// Chef's specials as a 3D scroll carousel (owner, 2026-12-04: "apply 3D libraries and animation"; GSAP 3.15.0 +
// ScrollTrigger, standard no-charge licence). On desktop the section pins while the 26 cards travel sideways, each
// card turning in perspective as it crosses the screen (scroll-linked: forwards when scrolling down, backwards up,
// still when the page is still). Phones and tablets keep the native swipe row; reduced motion keeps the plain grid.
// Nothing is hidden: every card stays in the page and in reading order; keyboard and screen-reader users scroll
// through the same run (arrow keys and Page Down move the page, which drives the carousel).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
const section = document.querySelector<HTMLElement>('.dine-specials');
const track = section?.querySelector<HTMLElement>('.specials-grid');

if (section && track) {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
    section.classList.add('is-3d');
    const cards = gsap.utils.toArray<HTMLElement>('.special-card', track);
    const distance = () => track.scrollWidth - section.clientWidth + parseFloat(getComputedStyle(section).paddingRight || '0');
    const move = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
    });
    cards.forEach((card) => {
      gsap.set(card, { rotateY: -28, z: -120 });
      gsap.to(card, {
        keyframes: { rotateY: [-28, 0, 28], z: [-120, 0, -120], easeEach: 'none' }, ease: 'none',
        scrollTrigger: { trigger: card, containerAnimation: move, start: 'left right', end: 'right left', scrub: true },
      });
    });
    return () => { section.classList.remove('is-3d'); gsap.set(cards, { clearProps: 'all' }); gsap.set(track, { clearProps: 'all' }); };
  });
  // Fonts and lazy images change sizes after load: measure again.
  addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}
export {};
