// Fit the headline, the counts line and the open topic's sections to their
// columns. Pretext (vendored under ./pretext/, MIT) measures the text without
// reflowing the page on every candidate size. If it fails to load, the CSS
// sizes stay as they are and nothing is thrown.
//
// Narrow layout (max-width: 720px), matching the mobile split:
//   h1     clamp(20px, 7.2vw, 32px)
//   counts clamp(11px, 3.3vw, 13.5px)
// The clamp ends are the min and max. The largest size that fits the column
// is used. Wider viewports, including 844x390 landscape, are left to CSS.

const NARROW = '(max-width: 720px)';

function textOf(el) {
  return (el?.textContent || '').replace(/\s+/g, ' ').trim();
}

function metrics(el) {
  const cs = getComputedStyle(el);
  const size = parseFloat(cs.fontSize) || 16;
  const lh = parseFloat(cs.lineHeight);
  const ls = parseFloat(cs.letterSpacing);
  return {
    weight: cs.fontWeight || '500',
    family: cs.fontFamily || 'sans-serif',
    ratio: Number.isFinite(lh) && lh > 0 ? lh / size : 1.2,
    letterRatio: Number.isFinite(ls) ? ls / size : 0,
  };
}

function blockHeight(prepare, layout, meta, text, size, width) {
  const font = `${meta.weight} ${size}px ${meta.family}`;
  const prepared = prepare(text, font, { letterSpacing: meta.letterRatio * size });
  const lh = Math.max(1, size * meta.ratio);
  return layout(prepared, Math.max(1, width), lh);
}

// Largest size in [min, max] whose wrapped block stays within maxLines.
function fitSize(prepare, layout, el, min, max, maxLines) {
  const text = textOf(el);
  const width = el.clientWidth;
  if (!text || width < 8) return null;
  const meta = metrics(el);
  const cap = Math.max(min, max);
  let lo = min, hi = cap, best = min;
  for (let i = 0; i < 11; i++) {
    const size = (lo + hi) / 2;
    const box = blockHeight(prepare, layout, meta, text, size, width - 1);
    const lh = Math.max(1, size * meta.ratio);
    if (box.lineCount <= maxLines && box.height <= maxLines * lh + 1) {
      best = size;
      lo = size;
    } else {
      hi = size;
    }
  }
  return best;
}

function applySize(el, px) {
  if (!el || px == null || !Number.isFinite(px)) return;
  const next = px.toFixed(2) + 'px';
  if (el.style.fontSize === next) return;
  const cur = parseFloat(getComputedStyle(el).fontSize);
  if (!el.style.fontSize && Math.abs(cur - px) < 0.6) return;
  el.style.fontSize = next;
}

function otherHeight(head, skip) {
  let h = 0;
  for (const child of head.children) {
    if (skip.has(child)) continue;
    const cs = getComputedStyle(child);
    if (cs.display === 'none' || cs.visibility === 'hidden') continue;
    h += child.offsetHeight + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0);
  }
  return h;
}

function fitColumn(prepare, layout) {
  if (!matchMedia(NARROW).matches) return;
  const head = document.getElementById('head');
  const h1 = head?.querySelector('h1');
  const counts = head?.querySelector('.counts');
  if (!h1 || !counts) return;
  const width = head.clientWidth;
  const budget = head.clientHeight;
  if (width < 8 || budget < 8) return;

  const h1Text = textOf(h1);
  const countsText = textOf(counts);
  if (!h1Text || !countsText) return;
  const h1Meta = metrics(h1);
  const countsMeta = metrics(counts);
  const countsMargin = parseFloat(getComputedStyle(counts).marginTop) || 0;
  const avail = budget - otherHeight(head, new Set([h1, counts])) - countsMargin - 6;
  if (avail < 24) return;

  const h1Min = 20, h1Max = 32, cMin = 11, cMax = 13.5;
  const heightAt = (h1Size, cSize) => {
    const a = blockHeight(prepare, layout, h1Meta, h1Text, h1Size, width - 1);
    const b = blockHeight(prepare, layout, countsMeta, countsText, cSize, width - 1);
    return a.height + b.height;
  };

  // One parameter keeps the two faces of the clamp in step: t = 1 is both maxima.
  let lo = 0, hi = 1, best = 0;
  for (let i = 0; i < 12; i++) {
    const t = (lo + hi) / 2;
    const h1Size = h1Min + (h1Max - h1Min) * t;
    const cSize = cMin + (cMax - cMin) * t;
    if (heightAt(h1Size, cSize) <= avail) { best = t; lo = t; }
    else hi = t;
  }
  applySize(h1, h1Min + (h1Max - h1Min) * best);
  applySize(counts, cMin + (cMax - cMin) * best);
}

function fitCard(prepare, layout) {
  const card = document.getElementById('card');
  if (!card) return;
  const title = card.querySelector('.ctl');
  if (title && textOf(title)) {
    // .ctl is 21px in the shared stylesheet. Stay at or under that.
    const max = Math.min(21, parseFloat(getComputedStyle(title).fontSize) || 21);
    applySize(title, fitSize(prepare, layout, title, 14, Math.max(14, max), 3));
  }
  for (const sel of ['.sec-pre', '.sec-next']) {
    const sec = card.querySelector(sel);
    if (!sec) continue;
    const rows = [...sec.querySelectorAll('.rt')];
    if (!rows.length) continue;
    let size = 12.5;
    let any = false;
    for (const row of rows) {
      const max = Math.min(12.5, parseFloat(getComputedStyle(row).fontSize) || 12.5);
      const fit = fitSize(prepare, layout, row, 11, Math.max(11, max), 3);
      if (fit == null) continue;
      any = true;
      size = Math.min(size, fit);
    }
    if (!any) continue;
    for (const row of rows) applySize(row, size);
  }
}

let queued = false;
let api = null;

function fitNow() {
  if (!api) return;
  fitColumn(api.prepare, api.layout);
  fitCard(api.prepare, api.layout);
}

function schedule() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    try { fitNow(); } catch { /* CSS sizes remain */ }
  });
}

async function start() {
  try {
    const mod = await import('./pretext/layout.js');
    if (typeof mod.prepare !== 'function' || typeof mod.layout !== 'function') return;
    api = mod;
  } catch {
    return;
  }
  window.bgFitText = schedule;
  addEventListener('resize', schedule);
  addEventListener('orientationchange', schedule);
  if (typeof ResizeObserver === 'function') {
    const ro = new ResizeObserver(() => schedule());
    const head = document.getElementById('head');
    const card = document.getElementById('card');
    if (head) ro.observe(head);
    if (card) ro.observe(card);
  }
  const ready = document.fonts?.ready;
  if (ready && typeof ready.then === 'function') ready.then(() => schedule()).catch(() => {});
  schedule();
  if (window.__bgFitPending) schedule();
}

start();
