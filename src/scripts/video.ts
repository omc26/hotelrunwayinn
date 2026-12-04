// Deferred hero video: never requested until the page has loaded and the priority image is decoded.
// Muted, discreet pause/resume, no autoplay under reduced motion or Save-Data (poster/still frame stays).
type NavConn = { saveData?: boolean };

const wrap = document.querySelector<HTMLElement>('.hero-media');
const video = wrap?.querySelector<HTMLVideoElement>('video');
const button = wrap?.querySelector<HTMLButtonElement>('.video-toggle');
const img = wrap?.querySelector<HTMLImageElement>('img');

if (wrap && video && button) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = (navigator as Navigator & { connection?: NavConn }).connection?.saveData === true;
  let attached = false;

  // Icon swaps via CSS on data-state; the name changes with it (no aria-pressed, which would double the state).
  const label = () => {
    const playing = !video.paused;
    const name = playing ? button.dataset.pause! : button.dataset.play!;
    button.dataset.state = playing ? 'playing' : 'paused';
    button.setAttribute('aria-label', name);
  };
  const attach = () => {
    if (attached) return;
    attached = true;
    video.src = video.dataset.src!;
    video.load();
  };
  video.addEventListener('playing', () => { wrap.classList.add('video-on'); label(); });
  video.addEventListener('pause', label);

  button.addEventListener('click', () => {
    attach();
    if (video.paused) video.play().catch(() => undefined); else video.pause();
  });

  // Phone-only video (data-video-phone-only): larger screens keep the photograph and never request the file.
  const phoneOnly = wrap.hasAttribute('data-video-phone-only');
  const start = () => {
    if (phoneOnly && !matchMedia('(max-width: 639px)').matches) return;
    button.hidden = false;
    label();
    if (reduce.matches || saveData) return; // still frame only; the user can still press play
    attach();
    video.play().catch(() => label());
  };

  const afterLoad = () => {
    const ready = img && !img.complete ? img.decode().catch(() => undefined) : Promise.resolve();
    ready.then(() => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 200)));
  };
  if (document.readyState === 'complete') afterLoad(); else addEventListener('load', afterLoad, { once: true });
}
export {};
