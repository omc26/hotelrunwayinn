// Native lightbox behaviour (src/components/Lightbox.astro). Gesture rules from the `gestures` skill:
// track phase 1:1 with the finger (transform written directly, pointer capture, no easing), rubber-band at the
// first and last photograph, release phase decided by distance OR velocity, then settle with the animate skill's
// ease-out (no spring library in this project). Reduced motion: no slide on change; tracking itself stays.
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'; // --ease-out (tokens.css)

document.querySelectorAll<HTMLUListElement>('[data-lightbox]').forEach((grid) => {
  const dialog = document.getElementById(grid.dataset.lightbox!) as HTMLDialogElement | null;
  if (!dialog || typeof dialog.showModal !== 'function') return; // no <dialog>: thumbnails stay plain links
  const thumbs = [...grid.querySelectorAll<HTMLAnchorElement>('.lightbox-thumb')];
  const stage = dialog.querySelector<HTMLElement>('.lightbox-stage')!;
  const figure = dialog.querySelector<HTMLElement>('.lightbox-figure')!;
  const img = dialog.querySelector<HTMLImageElement>('.lightbox-image')!;
  const caption = dialog.querySelector<HTMLElement>('.lightbox-caption')!;
  const counter = dialog.querySelector<HTMLElement>('.lightbox-counter')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let opener: HTMLElement | null = null;

  // Only the photographs currently shown in the grid (the gallery filter hides the others) are stepped through.
  const visible = () => thumbs.filter((t) => !t.closest('li')?.hidden);
  // Fetch a photograph ahead of time (decoded, so the swap is instant when it is needed).
  const cache = new Map<string, Promise<void>>();
  const preload = (url: string | undefined) => {
    if (!url) return Promise.resolve();
    let p = cache.get(url);
    if (!p) {
      const im = new Image();
      im.decoding = 'async';
      im.src = url;
      p = (typeof im.decode === 'function' ? im.decode() : new Promise<void>((res, rej) => { im.onload = () => res(); im.onerror = rej; }))
        .catch(() => { cache.delete(url); }); // a failed load is retried next time
      cache.set(url, p);
    }
    return p;
  };
  // Show photograph i. The browser keeps painting the previous file until a new src has loaded, so the old photograph
  // used to stay on screen under the new counter on slow connections (owner, 2026-12-09). Now the previous photograph is
  // hidden at once, the new one is shown only when it has loaded and decoded, and its neighbours are fetched ahead.
  let token = 0;
  const show = (i: number): Promise<void> => {
    const list = visible();
    index = (i + list.length) % list.length;
    const t = list[index];
    const url = t.dataset.full!;
    const mine = ++token;
    counter.textContent = `${index + 1} of ${list.length}`;
    figure.style.transform = '';
    const ready = preload(url);
    const apply = () => {
      if (mine !== token) return; // a later step has taken over
      img.width = Number(t.dataset.w); img.height = Number(t.dataset.h); // intrinsic size: no layout jump
      img.src = url;
      img.alt = t.dataset.alt ?? '';
      caption.textContent = t.dataset.credit ?? '';
      caption.hidden = !t.dataset.credit;
      dialog.classList.remove('is-loading');
      dialog.removeAttribute('aria-busy');
      // Neighbours next, so the following step is usually instant.
      preload(list[(index + 1) % list.length]?.dataset.full);
      preload(list[(index - 1 + list.length) % list.length]?.dataset.full);
    };
    if (img.getAttribute('src') !== url) {
      dialog.classList.add('is-loading');
      dialog.setAttribute('aria-busy', 'true');
    }
    return ready.then(apply);
  };
  // Slide out in the direction of travel, swap, slide in from the other side (or swap instantly under reduced motion).
  const go = (dir: 1 | -1, fromPx = 0) => {
    if (reduce.matches || typeof figure.animate !== 'function') return show(index + dir);
    const w = stage.clientWidth;
    const next = index + dir;
    const out = figure.animate([{ transform: `translateX(${fromPx}px)` }, { transform: `translateX(${-dir * w * 0.35}px)`, opacity: 0 }], { duration: 180, easing: EASE_OUT, fill: 'forwards' });
    // Slide in only once the new photograph is ready (it stays hidden off to the side until then).
    out.finished.then(() => show(next), () => show(next)).then(() => {
      out.cancel();
      figure.animate([{ transform: `translateX(${dir * w * 0.35}px)`, opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { duration: 220, easing: EASE_OUT });
    });
  };

  thumbs.forEach((t) => t.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    opener = t;
    show(visible().indexOf(t));
    dialog.showModal();
  }));
  dialog.querySelector('.lightbox-close')!.addEventListener('click', () => dialog.close());
  dialog.querySelector('.lightbox-prev')!.addEventListener('click', () => go(-1));
  dialog.querySelector('.lightbox-next')!.addEventListener('click', () => go(1));
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'Home') { e.preventDefault(); show(0); }
    else if (e.key === 'End') { e.preventDefault(); show(visible().length - 1); }
  });
  dialog.addEventListener('close', () => { token++; img.removeAttribute('src'); dialog.classList.remove('is-loading'); dialog.removeAttribute('aria-busy'); opener?.focus(); });
  // A click on the dark area around the photograph closes the lightbox (but not a click on the photograph).
  stage.addEventListener('click', (e) => { if (e.target === stage) dialog.close(); });

  // Swipe: 1:1 tracking, then distance-or-velocity decision.
  let startX = 0, startT = 0, dx = 0, tracking = false, pointer = -1;
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || tracking) return; // touch and pen swipe; mice use the buttons and keys
    tracking = true; pointer = e.pointerId; startX = e.clientX; startT = performance.now(); dx = 0;
    stage.setPointerCapture(e.pointerId);
    figure.getAnimations().forEach((a) => a.cancel());
  });
  stage.addEventListener('pointermove', (e) => {
    if (!tracking || e.pointerId !== pointer) return;
    dx = e.clientX - startX;
    const atEdge = (dx > 0 && index === 0) || (dx < 0 && index === visible().length - 1);
    const w = stage.clientWidth;
    const shown = atEdge ? (dx * w * 0.55) / (w + 0.55 * Math.abs(dx)) : dx; // rubber-band (apple-design §9)
    figure.style.transform = `translateX(${shown}px)`;
  });
  const release = (e: PointerEvent) => {
    if (!tracking || e.pointerId !== pointer) return;
    tracking = false;
    const w = stage.clientWidth;
    const velocity = Math.abs(dx) / Math.max(1, performance.now() - startT); // px per ms
    const dir = dx < 0 ? 1 : -1;
    const canMove = (dir === 1 && index < visible().length - 1) || (dir === -1 && index > 0);
    const current = new DOMMatrix(getComputedStyle(figure).transform).m41;
    if (canMove && (Math.abs(dx) > w * 0.25 || (velocity > 0.5 && Math.abs(dx) > 30))) go(dir as 1 | -1, current);
    else if (reduce.matches || typeof figure.animate !== 'function') figure.style.transform = '';
    else figure.animate([{ transform: `translateX(${current}px)` }, { transform: 'translateX(0)' }], { duration: 200, easing: EASE_OUT }).finished.then(() => { figure.style.transform = ''; }, () => {});
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
});
export {};
