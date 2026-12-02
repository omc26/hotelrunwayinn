// Exclusive accordion fallback: <details name="…"> closes its siblings natively (Chrome 120, Firefox 130,
// Safari 17.2). In older browsers, do the same in script so only one item stays open.
if (!('name' in HTMLDetailsElement.prototype)) {
  document.addEventListener('toggle', (e) => {
    const d = e.target as HTMLDetailsElement;
    const name = d instanceof HTMLDetailsElement ? d.getAttribute('name') : null;
    if (!name || !d.open) return;
    document.querySelectorAll<HTMLDetailsElement>(`details[name="${CSS.escape(name)}"][open]`).forEach((o) => { if (o !== d) o.open = false; });
  }, true);
}
export {};
