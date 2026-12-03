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
  // Choreography (redesign 2026-12-03). One continuous hand-off, on the design system's critically damped spring
  // (tokens.css --ease-spring; ease-out fallback where linear() easing is unsupported):
  //   0ms     the ring dissolves (it has done its job: assets are ready)
  //   80ms    the SAME logo travels to the header (spring, ~950ms); the charcoal veil lifts underneath it
  //   80ms    the hero photograph opens from its inset and settles from a slight scale (spring, ~1150ms)
  //   520ms+  the hero lines rise into place one after another; the booking block and header controls arrive last
  // Nothing waits on these: any input finishes every animation at once (see skip below).
  const tokenSpring = getComputedStyle(root).getPropertyValue('--ease-spring').trim();
  const spring = tokenSpring && typeof CSS !== 'undefined' && CSS.supports('animation-timing-function', tokenSpring) ? tokenSpring : 'cubic-bezier(0.23, 1, 0.32, 1)';
  const running: Animation[] = [];
  const track = (a: Animation | null) => { if (a) running.push(a); return a; };
  let exiting = false;
  const exit = () => {
    if (exiting) return;
    exiting = true;
    log('exit');
    try {
      const fadeMs = reduced ? 300 : 700;
      // Reduced motion: opacity only (no scale), like every other part of the reduced opening.
      track(animate(document.querySelector('.loader-ring'), reduced
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [{ opacity: 1, transform: 'rotate(-90deg) scale(1)' }, { opacity: 0, transform: 'rotate(-90deg) scale(1.04)' }], { duration: reduced ? 150 : 260, easing: 'ease-out', fill: 'forwards' }));
      const fade = track(animate(document.querySelector('.loader'), [{ opacity: 1 }, { opacity: 0 }], { duration: fadeMs, delay: reduced ? 0 : 120, easing: 'ease-out', fill: 'forwards' }));
      const stage = window.__pocStage;
      const move = track(!reduced && stage
        ? animate(logo, [{ transform: `translate(${stage.dx}px, ${stage.dy}px) scale(${stage.scale})` }, { transform: 'none' }], { duration: 950, delay: 80, easing: spring, fill: 'both' })
        : null);
      // Homepage: the hero opens from a rounded inset to full bleed while the logo travels, and the photograph inside
      // settles from 1.12 to 1, so the reveal has depth rather than reading as a flat wipe. Never under reduced motion.
      const heroMedia = move ? document.querySelector<HTMLElement>('.hero-media') : null;
      const reveal = track(heroMedia
        ? animate(heroMedia, [{ clipPath: 'inset(12% 9% round 28px)' }, { clipPath: 'inset(0% 0% round 0px)' }], { duration: 1150, delay: 80, easing: spring, fill: 'both' })
        : null);
      if (heroMedia) track(animate(heroMedia.querySelector('img'), [{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 1400, delay: 80, easing: spring, fill: 'backwards' }));
      // Hero lines, then the booking block, then the header controls: a short cascade (60ms apart), 24px rise + fade.
      if (move) {
        const lines = [...document.querySelectorAll<HTMLElement>('.hero-copy > *, .hero-book')];
        lines.forEach((el, i) => track(animate(el, [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 520 + i * 60, easing: spring, fill: 'backwards' })));
        track(animate(document.querySelector('.site-header .header-actions'), [{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 760, easing: 'ease-out', fill: 'backwards' }));
      }
      if (!move) { // reduced motion, no staging, or the animation could not start: static header
        if (logo) logo.style.transform = '';
        if (!fade) return finishStatic();
      } else if (logo) logo.style.transform = '';
      // Resize/rotation mid-flight makes the geometry unreliable: snap to the static header.
      const onResize = () => { log('resize-snap'); finishAll(); };
      addEventListener('resize', onResize, { once: true });
      // Animations that stall (paused timeline, throttled tab) must not hold the overlay: cap at the longest + 500ms.
      const cap = new Promise((r) => setTimeout(r, (move ? 1400 : fadeMs) + 500));
      Promise.race([Promise.all([move?.finished, fade?.finished, reveal?.finished]), cap])
        .then(() => { removeEventListener('resize', onResize); finishStatic(); }, () => { log('anim-failed'); finishAll(); });
    } catch {
      log('anim-failed');
      finishAll();
    }
  };
  // Jump every running piece of the opening to its end state, then the static header.
  const finishAll = () => { running.forEach((a) => { try { a.finish(); } catch { /* already gone */ } }); finishStatic(); };

  // User intent wins: any input jumps straight to the final state (interaction is never held back).
  window.__pocLoaderBail = () => { log('skip'); finishAll(); };
  ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach((ev) =>
    addEventListener(ev, () => { if (root.classList.contains('js-loading') || running.some((a) => a.playState === 'running')) { log('skip'); finishAll(); } }, { once: true, passive: true, capture: true }));

  // Let the ring visibly complete (~250ms) once assets are actually ready. Inline failsafe caps everything at 6s.
  Promise.all(tasks).then(() => setTimeout(exit, 250));
  setTimeout(exit, 3500);
}

run();
export {};
