// "Veg only" filter for the menu (owner, 2026-12-04). One toggle button (aria-pressed): when on, every non-veg dish,
// non-veg group and all-non-veg category is hidden, and the category bar drops the categories that empty out. The
// count is announced politely. Without JavaScript the button stays hidden and the whole menu shows, marks included.
document.querySelectorAll<HTMLElement>('.menu-book').forEach((book) => {
  const group = book.querySelector<HTMLElement>('[data-menu-filter]');
  const btn = group?.querySelector<HTMLButtonElement>('button');
  const status = group?.querySelector<HTMLElement>('[data-menu-filter-status]');
  if (!group || !btn) return;
  group.hidden = false;
  btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(on));
    book.classList.toggle('is-veg-only', on);
    const shown = book.querySelectorAll('.menu-item:not([data-diet="non-veg"])').length;
    if (status) status.textContent = on ? `Showing vegetarian dishes only: ${shown}.` : 'Showing the whole menu.';
    dispatchEvent(new Event('scroll')); // let the category bar re-mark the current category
  });
});
export {};
