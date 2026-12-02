// Full-screen navigation: native <dialog> opened by Invoker Commands (works without JavaScript),
// with a click fallback for browsers without `command` support. JavaScript adds what native
// dialog does not: aria-expanded and an open/close name on the opener, and explicit focus return.
const dialog = document.querySelector<HTMLDialogElement>('#site-nav');
const opener = document.querySelector<HTMLButtonElement>('.menu-button');
const closer = dialog?.querySelector<HTMLButtonElement>('.nav-close');
const frame = dialog?.querySelector<HTMLElement>('.nav-preview-frame');
const nativeCommands = 'command' in HTMLButtonElement.prototype;

if (dialog && opener) {
  opener.setAttribute('aria-expanded', 'false');
  if (!nativeCommands) {
    opener.addEventListener('click', () => { if (!dialog.open) dialog.showModal(); });
    closer?.addEventListener('click', () => dialog.close());
  }
  // Keep the icon-only trigger's name in step with the dialog: "Open menu" / "Close menu".
  const sync = () => {
    const label = dialog.open ? opener.dataset.closeLabel! : opener.dataset.openLabel!;
    opener.setAttribute('aria-expanded', String(dialog.open));
    opener.setAttribute('aria-label', label); // no title: icon-only, no tooltip text
  };
  new MutationObserver(sync).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  // Native dialog already restores focus; the 'close' event is async, so only step in if focus was lost,
  // never pull focus away from something the user has already moved to.
  dialog.addEventListener('close', () => {
    const a = document.activeElement;
    if (!a || a === document.body) opener.focus();
  });
  // Contextual preview: follows hover (fine pointers) and keyboard focus.
  dialog.querySelectorAll<HTMLAnchorElement>('.nav-links a').forEach((a) => {
    const show = () => { if (frame) frame.dataset.tone = a.dataset.tone ?? 'a'; };
    a.addEventListener('focus', show);
    a.addEventListener('pointerenter', show);
  });
}
// Language popover: native popover handles open/close, light dismiss and Escape; Chromium does not
// expose the expanded state on the invoker, so mirror it explicitly.
const langButton = document.querySelector<HTMLButtonElement>('.lang-button');
const langMenu = document.querySelector<HTMLElement>('#lang-menu');
if (langButton && langMenu) {
  langButton.setAttribute('aria-expanded', 'false');
  langMenu.addEventListener('toggle', (e) => langButton.setAttribute('aria-expanded', String((e as ToggleEvent).newState === 'open')));
}
export {};
