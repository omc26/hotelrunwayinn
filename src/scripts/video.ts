// Deferred hero video: never requested until the page has loaded and the priority image is decoded.
// Muted, discreet pause/resume, no autoplay under reduced motion or Save-Data (poster/still frame stays).
// Keep playing (owner, 2026-12-09: "should play automatically and shouldn't stop; even if it does it should
// automatically start playing"): whenever the browser stops it (tab hidden and shown again, scrolled off screen and
// back, back/forward restore, an interruption, Low Power Mode blocking autoplay, a stall), it starts again by itself.
// Only the visitor's own pause button keeps it paused (WCAG 2.2.2 pause control), until they press play.
type NavConn = { saveData?: boolean };

const wrap = document.querySelector<HTMLElement>('.hero-media');
const video = wrap?.querySelector<HTMLVideoElement>('video');
const button = wrap?.querySelector<HTMLButtonElement>('.video-toggle');
const img = wrap?.querySelector<HTMLImageElement>('img');

if (wrap && video && button) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = (navigator as Navigator & { connection?: NavConn }).connection?.saveData === true;
  let attached = false;
  let running = false;    // autoplay has been started for this page
  let userPaused = false; // the visitor pressed pause: respect it until they press play
  video.muted = true;     // as a property too: iOS only autoplays when the element is muted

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

  // Resume whenever it is stopped, unless the visitor paused it.
  const resume = () => {
    if (!running || userPaused || !video.paused || document.hidden) return;
    video.play().catch(() => label()); // blocked (e.g. Low Power Mode): the next touch or the watchdog retries
  };
  video.addEventListener('pause', () => setTimeout(resume, 250));
  video.addEventListener('ended', resume); // loop should prevent this; belt and braces
  video.addEventListener('stalled', () => setTimeout(resume, 1000));
  video.addEventListener('error', () => { if (!running) return; setTimeout(() => { video.load(); resume(); }, 2000); });
  document.addEventListener('visibilitychange', resume);
  addEventListener('pageshow', resume);
  addEventListener('focus', resume);
  // Back on screen after scrolling (browsers pause muted videos that are off screen).
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) resume(); }).observe(wrap);
  // Autoplay refused (iOS Low Power Mode): the first touch anywhere starts it.
  ['touchstart', 'pointerdown', 'scroll'].forEach((ev) => addEventListener(ev, resume, { passive: true }));
  // Watchdog: every 2s, a stopped video that should be playing is started again.
  setInterval(resume, 2000);

  button.addEventListener('click', () => {
    attach();
    if (video.paused) { userPaused = false; running = true; video.play().catch(() => undefined); }
    else { userPaused = true; video.pause(); }
  });

  // Phone-only video (data-video-phone-only): larger screens keep the photograph and never request the file.
  const phoneOnly = wrap.hasAttribute('data-video-phone-only');
  const start = () => {
    if (phoneOnly && !matchMedia('(max-width: 639px)').matches) return;
    button.hidden = false;
    label();
    if (reduce.matches || saveData) return; // still frame only; the user can still press play
    attach();
    running = true;
    video.play().catch(() => label());
  };

  const afterLoad = () => {
    const ready = img && !img.complete ? img.decode().catch(() => undefined) : Promise.resolve();
    ready.then(() => ('requestIdleCallback' in window ? requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 200)));
  };
  if (document.readyState === 'complete') afterLoad(); else addEventListener('load', afterLoad, { once: true });
}
export {};
