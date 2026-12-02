// Collapses the covenant and edge filters behind a Filters button that matches Find a topic.
// The explorer script later appends Find a topic to #legend; this file moves that button into
// the shared bar once it appears. Filter behaviour and the graph are unchanged.

(() => {
  const btn = document.getElementById('filtersBtn');
  const panel = document.getElementById('filtersPanel');
  const legend = document.getElementById('legend');
  const bar = document.getElementById('legendBar');
  if (!btn || !panel || !legend || !bar) return;

  const open = () => {
    panel.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
  };
  const close = () => {
    panel.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
  };

  btn.addEventListener('click', () => { if (panel.hidden) open(); else close(); });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (panel.hidden) return;
    if (document.getElementById('card')?.classList.contains('on')) return;
    e.preventDefault();
    close();
    btn.focus();
  });

  const placeFinder = () => {
    const findBtn = document.getElementById('topicFindBtn');
    const findBox = document.getElementById('topicFind');
    if (!findBtn || !findBox) return false;
    if (findBtn.parentElement !== bar) bar.append(findBtn);
    // The explorer sets a top border and margin on the wrapper, meant to sit under the
    // always-visible filters. Those are wrong once the button lives in the shared bar.
    findBox.style.cssText = '';
    return true;
  };

  if (!placeFinder()) {
    const obs = new MutationObserver(() => { if (placeFinder()) obs.disconnect(); });
    obs.observe(legend, { childList: true, subtree: true });
  }
})();
