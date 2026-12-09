// Page entrance (owner, 2026-12-09): on every page, the main headline rises word by word out of an invisible mask, then
// the intro text drifts up and the opening photograph is revealed from the bottom like a blind. CSS holds the states and
// timing (editorial.css "Page entrance"); this file splits the headline and decides when to play.
//
// Targets (set in the shared components, so every page and any page added later gets it): data-enter="words" on the
// h1, data-enter="fade" on the intro text, data-enter="clip" on the opening photograph (Hero.astro, PageIntro.astro;
// 404.astro by hand).
//
// When it plays: the site is a multi-page site (every navigation is a full page load), so it plays on each page's
// arrival. If the page arrives covered (the page curtain, or the first-visit loader veil), it starts 200ms after the
// cover BEGINS to move away (the 'ri:uncover' event from page-curtain.ts / loader.ts), so the words rise while the
// page is uncovered. Back/forward restores (bfcache) replay it.
//
// Safety: the waiting state (html.enter-wait) is set before first paint by the inline script in BaseLayout, only when
// motion is allowed; that script removes it after 4s if this file never runs, so nothing can stay hidden.
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const UNCOVER_LAG = 200; // ms after the cover begins to move away
const STEP_MAX = 70;     // ms between words
const STEP_SPAN = 280;   // ms: the last word always starts within 0.10s + this

/** Wrap each word of a headline in a mask + inner span, keeping spaces, line breaks and inline markup. */
export function splitWords(el: HTMLElement): number {
  if (el.dataset.split) return Number(el.dataset.split);
  const label = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
  const texts: Text[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) texts.push(n as Text);
  let i = 0;
  for (const t of texts) {
    const parts = (t.nodeValue ?? '').split(/(\s+)/);
    if (!parts.some((p) => p && !/^\s+$/.test(p))) continue; // whitespace only: leave as it is
    const frag = document.createDocumentFragment();
    for (const part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) { frag.append(part); continue; } // keep the spaces: the headline wraps as before
      const mask = document.createElement('span');
      mask.className = 'wm';
      mask.setAttribute('aria-hidden', 'true');
      const word = document.createElement('span');
      word.className = 'wi';
      word.style.setProperty('--i', String(i++));
      word.textContent = part;
      mask.append(word);
      frag.append(mask);
    }
    t.replaceWith(frag);
  }
  el.setAttribute('aria-label', label); // screen readers read the headline as one phrase
  const step = i > 1 ? Math.min(STEP_MAX, STEP_SPAN / (i - 1)) : 0; // same pace whatever the length
  el.style.setProperty('--step', `${step.toFixed(2)}ms`);
  el.dataset.split = String(i);
  return i;
}

/** Play (or replay) the entrance inside a container. */
export function playEnter(container: HTMLElement = document.body) {
  container.querySelectorAll<HTMLElement>('[data-enter="words"]').forEach(splitWords);
  container.classList.remove('is-in');
  void container.offsetHeight; // apply the start state before playing
  requestAnimationFrame(() => container.classList.add('is-in'));
}

if (root.classList.contains('enter-wait')) {
  root.classList.add('enter-ran'); // tells the inline failsafe this file is running
  // Split now, before the cover lifts, so nothing reflows later.
  document.querySelectorAll<HTMLElement>('[data-enter="words"]').forEach(splitWords);
  let played = false;
  const play = () => { if (played) return; played = true; playEnter(document.body); };
  const covered = () => root.classList.contains('curtain-in') || root.classList.contains('js-loading');
  if (!covered() || reduce.matches) play();
  else {
    document.addEventListener('ri:uncover', () => setTimeout(play, UNCOVER_LAG), { once: true });
    // The cover can also go without moving (any input skips it, or a failsafe clears it): play then.
    const mo = new MutationObserver(() => { if (!covered()) { mo.disconnect(); play(); } });
    mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    setTimeout(play, 4000); // last resort
  }
  addEventListener('pageshow', (e) => { if ((e as PageTransitionEvent).persisted) playEnter(document.body); });
}
