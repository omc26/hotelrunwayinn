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
    logo.getAnimations().forEach((a) => a.cancel());
    logo.style.transform = '';
  }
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

  let exiting = false;
  const exit = () => {
    if (exiting) return;
    exiting = true;
    log('exit');
    const overlay = document.querySelector<HTMLElement>('.loader');
    const fade = overlay?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduced ? 300 : 450, easing: 'ease-out', fill: 'forwards' });

    const stage = window.__pocStage;
    const canMove = !reduced && logo && stage && typeof logo.animate === 'function';
    if (!canMove) { (fade?.finished ?? Promise.resolve()).then(finishStatic, finishStatic); return; }

    const from = `translate(${stage.dx}px, ${stage.dy}px) scale(${stage.scale})`;
    const move = logo.animate([{ transform: from }, { transform: 'none' }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' });
    logo.style.transform = '';
    // Rule 6: if geometry becomes unreliable (resize/rotation) mid-flight, snap to the static header.
    const onResize = () => { log('resize-snap'); move.cancel(); finishStatic(); };
    addEventListener('resize', onResize, { once: true });
    Promise.all([move.finished, fade?.finished]).then(() => { removeEventListener('resize', onResize); finishStatic(); }, finishStatic);
  };

  // User intent wins: any input jumps straight to the final state (interaction is never held back).
  window.__pocLoaderBail = () => { log('skip'); finishStatic(); };
  ['keydown', 'pointerdown', 'wheel', 'touchstart'].forEach((ev) =>
    addEventListener(ev, () => { if (root.classList.contains('js-loading')) { log('skip'); finishStatic(); } }, { once: true, passive: true, capture: true }));

  // Let the ring visibly complete (~250ms) once assets are actually ready; hard cap stays in the inline failsafe.
  Promise.all(tasks).then(() => setTimeout(exit, 250));
  setTimeout(exit, 3500);
}

run();
export {};
