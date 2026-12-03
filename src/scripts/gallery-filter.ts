// Gallery filter (owner, 2026-12-03: refine the website). Shows one group of photographs at a time (The hotel, Rooms,
// Dining, Aqua Lounge) or all of them. Plain buttons with aria-pressed; the grid's items are hidden or shown, and the
// lightbox steps through the visible ones only (lightbox.ts). Without JavaScript the bar stays hidden and every
// photograph is shown.
document.querySelectorAll<HTMLElement>('[data-gallery-filter]').forEach((bar) => {
  const grid = document.querySelector<HTMLElement>(`[data-lightbox="${bar.dataset.galleryFilter}"]`);
  if (!grid) return;
  const items = [...grid.querySelectorAll<HTMLLIElement>(':scope > li')];
  const buttons = [...bar.querySelectorAll<HTMLButtonElement>('button[data-group]')];
  const select = (group: string) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.group === group)));
    items.forEach((li) => { li.hidden = group !== 'all' && li.dataset.group !== group; });
  };
  buttons.forEach((b) => b.addEventListener('click', () => select(b.dataset.group!)));
  bar.hidden = false;
  select('all');
});
export {};
