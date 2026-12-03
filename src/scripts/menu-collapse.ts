// Menu on phones (owner, 2026-12-03: "retain the whole menu", made easier to scan). Below 640px each category folds to
// its heading: the heading becomes a button (aria-expanded) and the dishes sit in a body hidden "until found", so the
// browser's find-in-page still reaches every dish and opens its category. The first category starts open; the
// category bar opens the category it jumps to. Larger screens, and pages without JavaScript, show everything.
const phone = matchMedia('(max-width: 639px)');
document.querySelectorAll<HTMLElement>('.menu-book').forEach((book) => {
  if (!phone.matches) return;
  const cats = [...book.querySelectorAll<HTMLElement>('.menu-category')];
  const setOpen = (cat: HTMLElement, open: boolean) => {
    const btn = cat.querySelector<HTMLButtonElement>('.menu-category-toggle');
    const body = cat.querySelector<HTMLElement>('.menu-category-body');
    if (!btn || !body) return;
    btn.setAttribute('aria-expanded', String(open));
    if (open) body.removeAttribute('hidden'); else body.setAttribute('hidden', 'until-found');
  };
  cats.forEach((cat, k) => {
    const h = cat.querySelector<HTMLElement>('.menu-category-title');
    if (!h) return;
    const body = document.createElement('div');
    body.className = 'menu-category-body';
    body.id = `${cat.id}-body`;
    while (h.nextSibling) body.appendChild(h.nextSibling);
    cat.appendChild(body);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'menu-category-toggle';
    btn.setAttribute('aria-controls', body.id);
    while (h.firstChild) btn.appendChild(h.firstChild);
    h.appendChild(btn);
    btn.addEventListener('click', () => setOpen(cat, btn.getAttribute('aria-expanded') !== 'true'));
    body.addEventListener('beforematch', () => setOpen(cat, true));
    setOpen(cat, k === 0);
  });
  book.querySelectorAll<HTMLAnchorElement>('.menu-nav a').forEach((a) => a.addEventListener('click', () => {
    const cat = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (cat) setOpen(cat, true);
  }));
});
export {};
