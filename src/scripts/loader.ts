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
  // Choreography (owner refinement 2026-12-03: slower, smoother, no jitter; Casa Momo-informed glide). Everything
  // animates transform and opacity only, so it runs on the compositor and cannot stutter when the main thread is busy
  // (the hero reveal used to animate clip-path, which repaints every frame).
  //   0ms      the completed ring fades (500ms)
  //   250ms    the SAME logo glides to the header (1500ms, symmetric ease-in-out); the charcoal veil lifts beneath it
  //   250ms    the hero opens: the framed photograph grows to full bleed (1900ms) while the image inside settles
  //            from 1.14 (2400ms)
  //   1100ms+  the hero lines rise one after another (110ms apart, 1000ms each); the header controls arrive last
  // Nothing waits on these: any input finishes every animation at once (see skip below).
  const glide = 'cubic-bezier(0.65, 0, 0.35, 1)';   // symmetric ease-in-out: a calm, deliberate travel
  const settle = 'cubic-bezier(0.22, 1, 0.36, 1)';  // long, soft ease-out: arrivals that come to rest gently
  const running: Animation[] = [];
  const track = (a: Animation | null) => { if (a) running.push(a); return a; };
  let exiting = false;
  const exit = () => {
    if (exiting) return;
    exiting = true;
    log('exit');
    try {
      const fadeMs = reduced ? 400 : 1300;
      track(animate(document.querySelector('.loader-ring'), [{ opacity: 1 }, { opacity: 0 }], { duration: reduced ? 200 : 500, easing: 'ease-out', fill: 'forwards' }));
      const fade = track(animate(document.querySelector('.loader'), [{ opacity: 1 }, { opacity: 0 }], { duration: fadeMs, delay: reduced ? 0 : 350, easing: reduced ? 'ease-out' : glide, fill: 'forwards' }));
      const stage = window.__pocStage;
      const move = track(!reduced && stage
        ? animate(logo, [{ transform: `translate(${stage.dx}px, ${stage.dy}px) scale(${stage.scale})` }, { transform: 'translate(0px, 0px) scale(1)' }], { duration: 1500, delay: 250, easing: glide, fill: 'both' })
        : null);
      // Homepage: the framed photograph grows to full bleed while the logo travels, and the image inside settles, so
      // the reveal has depth. Transform only (compositor). Never under reduced motion.
      const heroMedia = move ? document.querySelector<HTMLElement>('.hero-media') : null;
      const reveal = track(heroMedia
        ? animate(heroMedia, [{ transform: 'scale(0.86)' }, { transform: 'scale(1)' }], { duration: 1900, delay: 250, easing: glide, fill: 'both' })
        : null);
      if (heroMedia) track(animate(heroMedia.querySelector('img'), [{ transform: 'scale(1.14)' }, { transform: 'scale(1)' }], { duration: 2400, delay: 250, easing: settle, fill: 'both' }));
      // Hero lines, then the header controls: an unhurried cascade.
      if (move) {
        const lines = [...document.querySelectorAll<HTMLElement>('.hero-copy > *')];
        lines.forEach((el, i) => track(animate(el, [{ opacity: 0, transform: 'translateY(32px)' }, { opacity: 1, transform: 'translateY(0px)' }], { duration: 1000, delay: 1100 + i * 110, easing: settle, fill: 'backwards' })));
        track(animate(document.querySelector('.site-header .header-actions'), [{ opacity: 0 }, { opacity: 1 }], { duration: 800, delay: 1500, easing: 'ease-out', fill: 'backwards' }));
      }
      if (!move) { // reduced motion, no staging, or the animation could not start: static header
        if (logo) logo.style.transform = '';
        if (!fade) return finishStatic();
      } else if (logo) logo.style.transform = '';
      // Resize/rotation mid-flight makes the geometry unreliable: snap to the static header.
      const onResize = () => { log('resize-snap'); finishAll(); };
      addEventListener('resize', onResize, { once: true });
      // Animations that stall (paused timeline, throttled tab) must not hold the overlay: cap at the longest + 500ms.
      const cap = new Promise((r) => setTimeout(r, (move ? 2650 : fadeMs + 350) + 500));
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
  // The ring completes, then holds for a beat (550ms) so the hand-off never feels abrupt.
  Promise.all(tasks).then(() => setTimeout(exit, 550));
  setTimeout(exit, 3000);
}

run();
export {};
