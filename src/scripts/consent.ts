// Consent and analytics loader (brief §11). Runs only when the banner exists (analytics IDs configured).
// - No script, cookie or request to Google or Microsoft before the visitor allows analytics.
// - GA4: Google Consent Mode defaults to denied; page addresses are sent without query strings or fragments (no search
//   terms or personal data in URLs); Google signals and ad personalisation are off.
// - Clarity: every form field, the whole consent banner and any element marked data-clarity-mask is masked before
//   Clarity starts; use Clarity's "Strict" masking mode in the project settings as well.
const banner = document.querySelector<HTMLElement>('.consent');
const KEY = 'ri-analytics-consent';
type Choice = 'granted' | 'denied';

const read = (): Choice | null => { try { const v = localStorage.getItem(KEY); return v === 'granted' || v === 'denied' ? v : null; } catch { return null; } };
const write = (v: Choice) => { try { localStorage.setItem(KEY, v); } catch { /* storage blocked: ask again next visit */ } };

let loaded = false;
function load(ga4?: string, clarity?: string) {
  if (loaded) return;
  loaded = true;
  const w = window as unknown as Record<string, unknown> & { dataLayer: unknown[] };
  if (ga4) {
    w.dataLayer = w.dataLayer || [];
    const gtag = (...args: unknown[]) => { w.dataLayer.push(args); };
    w.gtag = gtag;
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' });
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', ga4, {
      page_location: location.origin + location.pathname, // never query strings or fragments
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`;
    document.head.append(s);
  }
  if (clarity) {
    document.querySelectorAll('input, textarea, select, form, [contenteditable]').forEach((el) => el.setAttribute('data-clarity-mask', 'true'));
    const c = ((w.clarity as ((...a: unknown[]) => void) & { q?: unknown[] }) || function (...a: unknown[]) { (c.q = c.q || []).push(a); }) as ((...a: unknown[]) => void) & { q?: unknown[] };
    w.clarity = c;
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.clarity.ms/tag/${encodeURIComponent(clarity)}`;
    document.head.append(s);
    c('consent');
  }
}

if (banner) {
  const ga4 = banner.dataset.ga4;
  const clarity = banner.dataset.clarity;
  const show = () => { banner.hidden = false; };
  const choice = read();
  if (choice === 'granted') load(ga4, clarity);
  else if (choice === null) show();
  banner.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-consent]');
    if (!b) return;
    const v = b.dataset.consent as Choice;
    write(v);
    banner.hidden = true;
    if (v === 'granted') load(ga4, clarity);
    else if (loaded) location.reload(); // withdrawing consent: reload without the scripts
  });
  // Footer "Cookie settings": reopen the banner to change the choice.
  document.querySelectorAll('[data-consent-open]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); show(); banner.querySelector('button')?.focus(); }));
}
export {};
