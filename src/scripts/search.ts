// Pagefind search inside the navigation dialog. The index is only fetched on first use.
// baseUrl keeps result links inside the /hotelrunwayinn/ project sub-path.
type PFResult = { data: () => Promise<{ url: string; meta: { title?: string }; excerpt: string }> };
type Pagefind = {
  options: (o: Record<string, unknown>) => Promise<void>;
  init: () => Promise<void>;
  debouncedSearch: (q: string, o?: unknown, ms?: number) => Promise<{ results: PFResult[] } | null>;
};

const form = document.querySelector<HTMLFormElement>('.nav-search');
const input = form?.querySelector<HTMLInputElement>('input[type="search"]');
const status = form?.querySelector<HTMLElement>('.nav-search-status');
const list = form?.querySelector<HTMLUListElement>('.nav-search-results');

if (form && input && status && list) {
  const base = form.dataset.base ?? '/';
  const lang = form.dataset.lang ?? 'en';
  const count = (n: number) => (lang === 'hi' ? `${n} परिणाम।` : `${n} result${n === 1 ? '' : 's'}.`);
  let pf: Promise<Pagefind> | null = null;
  const load = () =>
    (pf ??= import(/* @vite-ignore */ `${base}pagefind/pagefind.js`).then(async (m: Pagefind) => {
      // exactDiacritics: Pagefind otherwise folds Devanagari vowel signs (e.g. सैर also matched सारी).
      // ranking.pageLength (default 0.75) lowered so the long Dine page, which carries both full menus, is not
      // outranked for its own restaurant names by short pages that only mention them.
      await m.options({ baseUrl: base, excerptLength: 18, exactDiacritics: true, ranking: { pageLength: 0.2 } });
      await m.init();
      return m;
    }));

  form.addEventListener('submit', (e) => e.preventDefault());
  input.addEventListener('focus', () => { load().catch(() => undefined); }, { once: true });
  input.addEventListener('input', async () => {
    const q = input.value.trim();
    if (q.length < 2) { list.replaceChildren(); status.textContent = q ? form.dataset.hint! : ''; return; }
    status.textContent = form.dataset.searching!;
    try {
      const search = await (await load()).debouncedSearch(q, {}, 200);
      if (!search) return; // superseded by a newer query
      const items = await Promise.all(search.results.slice(0, 8).map((r) => r.data()));
      list.replaceChildren(...items.map((it) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = it.url;
        a.textContent = it.meta.title ?? it.url;
        const p = document.createElement('p');
        p.innerHTML = it.excerpt; // Pagefind escapes page text and only adds <mark>
        li.append(a, p);
        return li;
      }));
      status.textContent = items.length ? count(search.results.length) : form.dataset.none!;
    } catch {
      status.textContent = form.dataset.none!;
    }
  });
}
export {};
