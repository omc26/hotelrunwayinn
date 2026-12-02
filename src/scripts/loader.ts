// Loader sequence: radial progress tracks real asset readiness, then the SAME header logo element
// moves from the loader centre to its header slot. See PROJECT_BRIEF.md §5 (logo-transition fallbacks).
declare global {
  interface Window {
    __pocLoaderActive?: boolean;
    __pocLoaderBail?: () => void;
    __pocStage?: { dx: number; dy: number; scale: number };
    __pocLoaderEvents?: string[];
  }
}

const root = document.documentElement;
const log = (e: string) => (window.__pocLoaderEvents ??= []).push(`${Math.round(performance.now())}:${e}`);

function finishStatic() {
  const logo = document.querySelector<HTMLElement>('.site-logo');
  if (logo) {
    try { logo.getAnimations().forEach((a) => a.cancel()); } catch { /* animation API unavailable */ }
    logo.style.transform = '';
  }
  const heroMedia = document.querySelector<HTMLElement>('.hero-media');
  if (heroMedia) { try { heroMedia.getAnimations().forEach((a) => a.cancel()); } catch { /* animation API unavailable */ } }
  root.classList.remove('js-loading', 'logo-staged');
  root.classList.add('loader-done');
  try { sessionStorage.setItem('poc-loader-seen', '1'); } catch { /* storage may be unavailable */ }
  log('done');
}

function run() {
  if (!root.classList.contains('js-loading')) return; // already bailed, or loader seen this session
  window.__pocLoaderActive = true;
  log('start');

  const ring = document.querySelector<SVGCircleElement>('.loader-progress');
  const logo = document.querySelector<HTMLElement>('.site-logo');
  const reduced = root.classList.contains('rm');

  // Readiness = priority images + web fonts. Video is deliberately excluded (it never blocks).
  const imgs = [...document.querySelectorAll<HTMLImageElement>('img[fetchpriority="high"]')];
  const tasks: Promise<unknown>[] = [
    ...imgs.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined))),
    document.fonts ? document.fonts.ready : Promise.resolve(),
  ];
  let done = 0;
  const setProgress = (p: number) => ring?.style.setProperty('stroke-dashoffset', String(100 - p * 100));
  setProgress(0);
  tasks.forEach((p) => p.then(() => { done++; setProgress(done / tasks.length); }));

  // Rule 6: any failure in the animation path falls back to the static header immediately.
  const animate = (el: Element | null, kf: Keyframe[], opts: KeyframeAnimationOptions): Animation | null => {
    if (!el || typeof el.animate !== 'function') return null;
    try { return el.animate(kf, opts); } catch { return null; }
  };
  let exiting = false;
  const exit = () => {
    if (exiting) return;
    exiting = true;
    log('exit');
    try {
      const fadeMs = reduced ? 300 : 450;
      const fade = animate(document.querySelector('.loader'), [{ opacity: 1 }, { opacity: 0 }], { duration: fadeMs, easing: 'ease-out', fill: 'forwards' });
      const stage = window.__pocStage;
      const move = !reduced && stage
        ? animate(logo, [{ transform: `translate(${stage.dx}px, ${stage.dy}px) scale(${stage.scale})` }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' })
        : null;
      // Homepage only (Casa Momo-informed, adapted): the hero imagery opens from a rounded inset to full bleed
      // while the same logo travels to the header, on the same duration and curve, so the two read as one motion.
      // It starts from the inset set by CSS (.js-loading .hero-media); never under reduced motion; skipped with it.
      const heroMedia = move ? document.querySelector<HTMLElement>('.hero-media') : null;
      const reveal = heroMedia
        ? animate(heroMedia, [{ clipPath: 'inset(12% 9% round 28px)' }, { clipPath: 'inset(0% 0% round 0px)' }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' })
        : null;
      if (!move) { // reduced motion, no staging, or the animation could not start: static header
        if (logo) logo.style.transform = '';
        if (!fade) return finishStatic();
      } else if (logo) logo.style.transform = '';
      // Resize/rotation mid-flight makes the geometry unreliable: snap to the static header.
      const onResize = () => { log('resize-snap'); finishStatic(); };
      addEventListener('resize', onResize, { once: true });
      // Animations that stall (paused timeline, throttled tab) must not hold the overlay: cap at duration + 500ms.
      const cap = new Promise((r) => setTimeout(r, (move ? 900 : fadeMs) + 500));
      Promise.race([Promise.all([move?.finished, fade?.finished, reveal?.finished]), cap])
        .then(() => { removeEventListener('resize', onResize); finishStatic(); }, () => { log('anim-failed'); finishStatic(); });
    } catch {
      log('anim-failed');
      finishStatic();
    }
  };

  // User intent wins: any input jumps straight to the final state (interaction is never held back).
  window.__pocLoaderBail = () => { log('skip'); finishStatic(); };
  ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach((ev) =>
    addEventListener(ev, () => { if (root.classList.contains('js-loading')) { log('skip'); finishStatic(); } }, { once: true, passive: true, capture: true }));

  // Let the ring visibly complete (~250ms) once assets are actually ready. Inline failsafe caps everything at 6s.
  Promise.all(tasks).then(() => setTimeout(exit, 250));
  setTimeout(exit, 3500);
}

run();
export {};
