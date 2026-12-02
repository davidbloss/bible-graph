// Opens the Books list that already sits in the page as a <nav> of real links.
// The list is generated from LIVE_BOOKS; this file does not keep a second copy.

const btn = document.querySelector('.books-btn');
const menu = document.getElementById('books-menu');

if (btn && menu) {
  const panel = menu.querySelector('.books-menu-panel');
  const closeBtn = menu.querySelector('.books-menu-close');
  let returnTo = null;

  // The home canvas listens for pointer and wheel events on #wrap. The button lives inside
  // #wrap, so a press on it has to stop there or the graph starts a drag.
  const stop = (e) => e.stopPropagation();
  for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'wheel', 'click']) {
    btn.addEventListener(type, stop);
  }

  // Book pages draw their sidebar into #app after graph.json loads. Park the button at the
  // top of that sidebar once it exists; on the home page there is no #app and the button
  // stays where the markup put it.
  const app = document.getElementById('app');
  if (app) {
    const place = () => {
      const side = document.getElementById('side');
      if (!side) return false;
      if (btn.parentElement !== side) side.prepend(btn);
      return true;
    };
    if (!place()) {
      const obs = new MutationObserver(() => { if (place()) obs.disconnect(); });
      obs.observe(app, { childList: true, subtree: true });
    }
  }

  const focusables = () => [...panel.querySelectorAll('a[href], button:not([disabled])')];

  function open() {
    returnTo = document.activeElement;
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    // Reopening keeps the previous scroll otherwise, so a second look starts mid-list.
    panel.scrollTop = 0;
    const current = panel.querySelector('[aria-current="page"]');
    if (current) {
      current.focus();
      current.scrollIntoView({ block: 'nearest' });
    } else closeBtn.focus({ preventScroll: true });
    document.addEventListener('keydown', onKey, true);
  }

  function close() {
    menu.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('keydown', onKey, true);
    const back = returnTo && returnTo.isConnected ? returnTo : btn;
    back.focus();
  }

  function onKey(e) {
    if (menu.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = focusables();
    if (!items.length) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    const forward = !e.shiftKey && (active === last || !panel.contains(active));
    const backward = e.shiftKey && (active === first || !panel.contains(active));
    if (forward || backward) {
      e.preventDefault();
      e.stopPropagation();
      (forward ? first : last).focus();
    }
  }

  btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-expanded') === 'true') close();
    else open();
  });
  closeBtn.addEventListener('click', close);
  menu.addEventListener('click', (e) => {
    if (e.target === menu) close();
  });
}
