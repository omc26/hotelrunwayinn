// Loader sequence: a gold hairline tracks real asset readiness, then the charcoal veil lifts like a curtain and the SAME
// header logo element rides up with it from the centre to its header slot. See PROJECT_BRIEF.md §5 (logo-transition fallbacks).
import { bloom } from './hero-bloom';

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
  const heroImg = document.querySelector<HTMLElement>('.hero-media img');
  if (heroImg) { try { heroImg.getAnimations().forEach((a) => a.cancel()); } catch { /* animation API unavailable */ } }
  root.classList.remove('js-loading', 'logo-staged');
  root.classList.add('loader-done');
  try { sessionStorage.setItem('poc-loader-seen', '1'); } catch { /* storage may be unavailable */ }
  log('done');
}

function run() {
  if (!root.classList.contains('js-loading')) return; // already bailed, or loader seen this session
  window.__pocLoaderActive = true;
  log('start');

  const bar = document.querySelector<HTMLElement>('.loader-progress');
  const logo = document.querySelector<HTMLElement>('.site-logo');
  const reduced = root.classList.contains('rm');
  const started = performance.now();

  // Readiness = priority images + web fonts. Video is deliberately excluded (it never blocks).
  const imgs = [...document.querySelectorAll<HTMLImageElement>('img[fetchpriority="high"]')];
  const tasks: Promise<unknown>[] = [
    ...imgs.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined))),
    document.fonts ? document.fonts.ready : Promise.resolve(),
  ];
  let done = 0;
  // The gold hairline fills with real readiness (transform only).
  const setProgress = (p: number) => { if (bar) bar.style.transform = `scaleX(${p})`; };
  setProgress(0);
  tasks.forEach((p) => p.then(() => { done++; setProgress(done / tasks.length); }));

  // Rule 6: any failure in the animation path falls back to the static header immediately.
  const animate = (el: Element | null, kf: Keyframe[], opts: KeyframeAnimationOptions): Animation | null => {
    if (!el || typeof el.animate !== 'function') return null;
    try { return el.animate(kf, opts); } catch { return null; }
  };
  // Choreography (owner redesign 2026-12-03: "completely redesign the loading animation"). One motif runs through
  // the site: a curtain. The menu drops as a curtain, the page content rises over the hero as a curtain, and the
  // opening lifts as one (Hotel 6000 / Red Dot Tours-informed):
  //   0ms      the hairline, now full, fades (400ms)
  //   200ms    the charcoal veil lifts upwards off the screen (1200ms, the same in-out curve as the menu curtain), and
  //            the SAME logo rides up with it into its header slot (same duration and curve, so they move as one)
  //   200ms    beneath, the hero photograph settles from 1.12 to 1 (1800ms, long ease-out): depth, not a zoom
  //   1000ms+  the hero line rises (900ms); the header controls fade in last
  // Transform and opacity only (compositor), so nothing stutters on a busy main thread. Any input finishes it at once.
  const curtain = 'cubic-bezier(0.76, 0, 0.24, 1)'; // in-out: unhurried start, decisive middle, soft landing
  const settle = 'cubic-bezier(0.22, 1, 0.36, 1)';  // long, soft ease-out: arrivals that come to rest gently
  const running: Animation[] = [];
  const track = (a: Animation | null) => { if (a) running.push(a); return a; };
  let exiting = false;
  const exit = () => {
    if (exiting) return;
    exiting = true;
    log('exit');
    try {
      track(animate(document.querySelector('.loader-line'), [{ opacity: 1 }, { opacity: 0 }], { duration: reduced ? 200 : 400, easing: 'ease-out', fill: 'forwards' }));
      const veil = document.querySelector('.loader');
      const lift = track(reduced
        ? animate(veil, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease-out', fill: 'forwards' })
        : animate(veil, [{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { duration: 1200, delay: 200, easing: curtain, fill: 'forwards' }));
      const stage = window.__pocStage;
      const move = track(!reduced && stage
        ? animate(logo, [{ transform: `translate(${stage.dx}px, ${stage.dy}px) scale(${stage.scale})` }, { transform: 'translate(0px, 0px) scale(1)' }], { duration: 1200, delay: 200, easing: curtain, fill: 'both' })
        : null);
      // Homepage: the photograph beneath the curtain settles as it is uncovered. Never under reduced motion.
      // With the owner's cutout, the hero blooms (building first, then the world around it); otherwise the
      // photograph settles from a slight scale.
      const bloomed = move ? bloom(200) : [];
      bloomed.forEach(track);
      const heroImg = move && !bloomed.length ? document.querySelector<HTMLElement>('.hero-media img') : null;
      const reveal = track(heroImg
        ? animate(heroImg, [{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 1800, delay: 200, easing: settle, fill: 'both' })
        : null);
      if (move) {
        const lines = [...document.querySelectorAll<HTMLElement>('.hero-copy > :not(.visually-hidden)')];
        lines.forEach((el, i) => track(animate(el, [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'translateY(0px)' }], { duration: 900, delay: 1000 + i * 100, easing: settle, fill: 'backwards' })));
        track(animate(document.querySelector('.site-header .header-actions'), [{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 1100, easing: 'ease-out', fill: 'backwards' }));
      }
      if (!move) { // reduced motion, no staging, or the animation could not start: static header
        if (logo) logo.style.transform = '';
        if (!lift) return finishStatic();
      } else if (logo) logo.style.transform = '';
      // Resize/rotation mid-flight makes the geometry unreliable: snap to the static header.
      const onResize = () => { log('resize-snap'); finishAll(); };
      addEventListener('resize', onResize, { once: true });
      // Animations that stall (paused timeline, throttled tab) must not hold the overlay: cap at the longest + 500ms.
      const cap = new Promise((r) => setTimeout(r, (move ? 2000 : 600) + 500));
      Promise.race([Promise.all([move?.finished, lift?.finished, reveal?.finished]), cap])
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

  // Once assets are ready the hairline completes, then holds: the logo is shown for at least 1.4s in all, so a fast
  // connection never makes the opening feel rushed. Hard limit 3s; the inline failsafe caps everything at 7.5s.
  Promise.all(tasks).then(() => setTimeout(exit, Math.max(450, 1400 - (performance.now() - started))));
  setTimeout(exit, 3000);
}

run();
export {};
