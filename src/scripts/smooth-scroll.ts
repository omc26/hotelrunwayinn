// Inertial wheel scrolling (owner, 2026-12-03: "add smooth scroll too like in casa momo"). A small, dependency-free
// take on the Lenis approach: the page itself still scrolls natively (scroll position, scroll-driven CSS, anchors,
// find-in-page and assistive technology all keep working); only mouse-wheel and trackpad deltas are eased towards
// their target with a frame-rate-independent exponential glide.
// - Only on fine pointers with hover (mouse/trackpad). Touch keeps the platform's own momentum, untouched.
// - Never under reduced motion. Keyboard, scrollbar, anchors and focus scrolling stay native and are respected.
// - Ctrl/Cmd + wheel (zoom), horizontal gestures, open dialogs/menus and inner scroll areas are left alone.
const root = document.documentElement;
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

let target = scrollY;
let current = scrollY;
let raf = 0;
let last = 0;

const max = () => root.scrollHeight - innerHeight;
const TAU = 170; // ms: time constant of the glide (≈ 0.8 s to settle; a deliberate, Casa Momo-like weight)

function frame(now: number) {
  const dt = Math.min(64, now - (last || now - 16));
  last = now;
  current += (target - current) * (1 - Math.exp(-dt / TAU));
  if (Math.abs(target - current) < 0.5) current = target;
  scrollTo(0, current);
  if (current !== target) raf = requestAnimationFrame(frame);
  else { raf = 0; last = 0; }
}

function scrollableAncestor(el: Element | null, dy: number): boolean {
  for (let n = el; n && n !== document.body && n !== root; n = n.parentElement) {
    const cs = getComputedStyle(n);
    if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) {
      if ((dy > 0 && n.scrollTop + n.clientHeight < n.scrollHeight - 1) || (dy < 0 && n.scrollTop > 0)) return true;
    }
  }
  return false;
}

function onWheel(e: WheelEvent) {
  if (!fine.matches || reduce.matches || e.defaultPrevented || e.ctrlKey || e.metaKey) return;
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  if (document.querySelector('dialog[open], .lightbox[open], :popover-open')) return;
  if (root.classList.contains('js-loading')) return;
  if (scrollableAncestor(e.target as Element, e.deltaY)) return;
  const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1;
  e.preventDefault();
  if (!raf) { current = scrollY; target = scrollY; }
  target = Math.max(0, Math.min(max(), target + e.deltaY * unit));
  if (!raf) raf = requestAnimationFrame(frame);
}

// Any other scroll (keyboard, scrollbar drag, anchor, focus, find-in-page) takes over: stop gliding and follow it.
addEventListener('scroll', () => {
  if (raf && Math.abs(scrollY - current) < 2) return; // our own glide
  if (raf) { cancelAnimationFrame(raf); raf = 0; last = 0; }
  target = current = scrollY;
}, { passive: true });
addEventListener('keydown', () => { if (raf) { cancelAnimationFrame(raf); raf = 0; last = 0; target = current = scrollY; } });
addEventListener('wheel', onWheel, { passive: false });
export {};
