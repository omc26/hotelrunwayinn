// Full-screen navigation, in layers (progressive enhancement):
// 1. Native: <button command="show-modal"> opens the <dialog> as a modal (also without JavaScript).
// 2. This script: click fallback to showModal() where `command` is unsupported, plus what native
//    dialog does not do: aria-expanded and an "Open menu"/"Close menu" name on the opener, focus return.
// 3. No showModal(): the dialog is shown non-modally (`open` + .is-fallback), Escape closes it.
// 4. Script never runs: the inline safety net in BaseLayout and the no-JS <noscript> link use #site-nav (:target).
const dialog = document.querySelector<HTMLDialogElement>('#site-nav');
const opener = document.querySelector<HTMLButtonElement>('.menu-button');
const closer = dialog?.querySelector<HTMLButtonElement>('.nav-close');
const previews = [...(dialog?.querySelectorAll<HTMLElement>('.nav-preview-item') ?? [])];
const nativeCommands = 'command' in HTMLButtonElement.prototype;

if (dialog && opener) {
  (window as Window & { __navReady?: boolean }).__navReady = true;
  const nativeModal = typeof dialog.showModal === 'function';
  const open = () => {
    if (dialog.open) return;
    if (nativeModal) { dialog.showModal(); return; }
    dialog.classList.add('is-fallback');
    dialog.setAttribute('open', '');
    closer?.focus();
  };
  const close = () => {
    if (nativeModal) { dialog.close(); return; }
    dialog.removeAttribute('open');
    dialog.classList.remove('is-fallback');
    opener.focus();
  };
  if (!nativeCommands || !nativeModal) {
    opener.addEventListener('click', open);
    if (!nativeModal) closer?.addEventListener('click', close); // with showModal, the animated close below handles it
  }
  if (!nativeModal) addEventListener('keydown', (e) => { if (e.key === 'Escape' && dialog.open) close(); });
  // Animated close in every browser (owner, 2026-12-04: "close menu doesn't play the curtain animation"). Safari cannot
  // keep a closing <dialog> on screen for a CSS exit transition, so the menu stays open while .is-closing lifts the
  // curtain (CSS), then closes for real. The close button and Escape both go through it; instant under reduced motion.
  if (nativeModal) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let closing = false;
    const animatedClose = () => {
      if (!dialog.open || closing) return;
      if (reduce.matches) { dialog.close(); return; }
      closing = true;
      dialog.classList.add('is-closing');
      setTimeout(() => {
        dialog.classList.add('no-exit');   // the curtain is already up: no second exit transition
        dialog.close();
        dialog.classList.remove('is-closing');
        requestAnimationFrame(() => requestAnimationFrame(() => dialog.classList.remove('no-exit')));
        closing = false;
      }, 760);
    };
    closer?.addEventListener('click', (e) => { e.preventDefault(); animatedClose(); }); // preventDefault stops the native close command
    dialog.addEventListener('cancel', (e) => { e.preventDefault(); animatedClose(); }); // Escape
  }
  // Arriving with #site-nav in the URL (e.g. from the no-JS fallback): use the proper menu instead.
  if (location.hash === '#site-nav') { history.replaceState(null, '', location.pathname + location.search); open(); }

  // Keep the icon-only trigger's name in step with the dialog: "Open menu" / "Close menu".
  opener.setAttribute('aria-expanded', 'false');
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
  // Contextual preview: follows keyboard focus, and hover on mouse/trackpad only (brief §5). Touch never
  // depends on it: tapping a link simply navigates.
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  // No photograph until a page name is hovered or focused (owner, 2026-12-03); it clears again when the pointer
  // leaves the list or focus leaves the links, and whenever the menu closes.
  const activate = (key: string | undefined) => {
    if (key && !previews.some((p) => p.dataset.key === key)) return;
    previews.forEach((p) => p.toggleAttribute('data-active', !!key && p.dataset.key === key));
  };
  const list = dialog.querySelector<HTMLElement>('.nav-links');
  dialog.querySelectorAll<HTMLAnchorElement>('.nav-links a').forEach((a) => {
    a.addEventListener('focus', () => activate(a.dataset.key));
    a.addEventListener('blur', () => requestAnimationFrame(() => { if (!list?.contains(document.activeElement)) activate(undefined); }));
    a.addEventListener('pointerenter', (e) => { if (finePointer.matches && e.pointerType !== 'touch') activate(a.dataset.key); });
  });
  list?.addEventListener('pointerleave', () => { if (!list.contains(document.activeElement)) activate(undefined); });
  dialog.addEventListener('close', () => activate(undefined));
}

// Popovers (Book a Stay; Phase 2 language menu): the native popover handles open/close, light dismiss and
// Escape. Chromium does not expose the expanded state on the invoker, so mirror it explicitly.
document.querySelectorAll<HTMLButtonElement>('button[popovertarget]').forEach((button) => {
  const target = document.getElementById(button.getAttribute('popovertarget')!);
  if (!target) return;
  button.setAttribute('aria-expanded', 'false');
  target.addEventListener('toggle', (e) => button.setAttribute('aria-expanded', String((e as ToggleEvent).newState === 'open')));
});
export {};
