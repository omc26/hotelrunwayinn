// Inner parallax (owner, 2026-12-08): each photograph slides vertically inside its unchanged frame while the page
// scrolls, so the frame works like a window. The frame never moves or changes size.
//
// Frames opt in through markup: `data-parallax-frame` (standard preset) or `data-parallax-frame="hero"` (the homepage
// hero and the page covers). Anything inside `data-parallax="off"` is skipped (the gallery, lightbox strips and bands,
// the menu). Per-frame overrides: `data-parallax-strength` and `data-parallax-zoom` on the frame.
//
// THE PRESETS live in src/styles/tokens.css (--parallax-hero-strength/-zoom, --parallax-strength/-zoom), the one place
// to change them: CSS needs the strength before first paint for the overscan (no layout shift), and this script reads
// the same values.
//
// Plain JavaScript, no library: GSAP is approved only for the Dine carousel on desktop and never loads on phones
// (CLAUDE.md §1), and this needs nothing it offers. The site's inertial wheel scroll (smooth-scroll.ts) moves the real
// page with scrollTo(), so the window scroll event already follows it.
const MIN_HEIGHT = 200; // px: smaller photographs stay still
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;

interface Frame { el: HTMLElement; img: HTMLImageElement; strength: number; zoom: number }
const frames = new Map<Element, Frame>();
const visible = new Set<Frame>();
let raf = 0;

const num = (v: string | undefined | null, fallback: number) => {
  const n = v === undefined || v === null || v.trim() === '' ? NaN : Number(v);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};
const presets = () => {
  const cs = getComputedStyle(root);
  return {
    hero: { strength: num(cs.getPropertyValue('--parallax-hero-strength'), 0.16), zoom: num(cs.getPropertyValue('--parallax-hero-zoom'), 0) },
    standard: { strength: num(cs.getPropertyValue('--parallax-strength'), 0.22), zoom: num(cs.getPropertyValue('--parallax-zoom'), 0.03) },
  };
};

const io = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const f = frames.get(e.target);
    if (!f) continue;
    if (e.isIntersecting) visible.add(f); else visible.delete(f);
  }
  schedule();
}, { rootMargin: '25% 0px' });

function collect() {
  const p = presets();
  document.querySelectorAll<HTMLElement>('[data-parallax-frame]').forEach((el) => {
    if (frames.has(el) || el.closest('[data-parallax="off"]')) return;
    const img = el.querySelector('img');
    if (!img) return;
    const preset = el.dataset.parallaxFrame === 'hero' ? p.hero : p.standard;
    const f: Frame = {
      el, img,
      strength: Math.min(0.4, num(el.dataset.parallaxStrength, preset.strength)),
      zoom: num(el.dataset.parallaxZoom, preset.zoom),
    };
    // Only an override changes the overscan the CSS already gave this frame.
    if (el.dataset.parallaxStrength !== undefined) el.style.setProperty('--px-strength', String(f.strength));
    frames.set(el, f);
    io.observe(el);
  });
}

function update() {
  raf = 0;
  if (reduce.matches) return;
  const vh = innerHeight;
  // Read every frame first, then write: one layout read per frame, no interleaving.
  const reads: [Frame, number, number][] = [];
  for (const f of visible) {
    const r = f.el.getBoundingClientRect();
    reads.push([f, r.top, r.height]);
  }
  for (const [f, top, h] of reads) {
    if (h < MIN_HEIGHT) { f.img.style.transform = ''; continue; } // also hidden (0 height) frames
    const p = Math.min(1, Math.max(0, (vh - top) / (vh + h)));
    const y = (p - 0.5) * 2 * f.strength * h;
    const s = 1 + f.zoom * (1 - p);
    // At rest (centred, no zoom) the photo carries no transform at all, exactly as before.
    f.img.style.transform = Math.abs(y) < 0.01 && s === 1 ? '' : `translate3d(0, ${y.toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
  }
}

function schedule() { if (!raf) raf = requestAnimationFrame(update); }

function apply() {
  if (reduce.matches) {
    root.classList.remove('px-on');
    frames.forEach((f) => { f.img.style.transform = ''; });
    return;
  }
  root.classList.add('px-on');
  collect();
  update(); // place every photo before the first scroll, so nothing jumps
}

apply();
addEventListener('scroll', schedule, { passive: true });
addEventListener('resize', schedule, { passive: true });
addEventListener('load', schedule, { once: true });
reduce.addEventListener('change', apply);
export {};
