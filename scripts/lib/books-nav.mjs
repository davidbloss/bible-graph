// Markup for the Books menu. Names, slugs and testaments come from the same tables as the
// payloads, so the list cannot drift from LIVE_BOOKS. The home page keeps a copy of this
// markup between markers; build-graph.mjs refreshes it, and check-web.mjs rejects a stale copy.

import { BOOK_NAMES, LIVE_BOOKS, slugOf } from './books.mjs';
import { testamentOf } from './graph-layout.mjs';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const BOOKS_MENU_START = '<!-- books-menu:start -->';
export const BOOKS_MENU_END = '<!-- books-menu:end -->';

const GROUPS = [
  ['OT', 'Old Testament'],
  ['NT', 'New Testament'],
];

export function booksButtonHtml() {
  return '<button type="button" class="books-btn" aria-expanded="false" aria-controls="books-menu" aria-haspopup="dialog">Books</button>';
}

// prefix is '' on the home page and '../' on a book page. currentSlug marks the open book.
export function booksMenuHtml({ prefix = '', currentSlug = null } = {}) {
  const books = LIVE_BOOKS.map((code) => ({
    name: BOOK_NAMES[code],
    slug: slugOf(code),
    t: testamentOf(code),
  }));
  const sections = GROUPS.map(([t, label]) => {
    const items = books.filter((b) => b.t === t).map((b) => {
      const current = b.slug === currentSlug ? ' aria-current="page"' : '';
      return `<li><a href="${prefix}${esc(b.slug)}/"${current}>${esc(b.name)}</a></li>`;
    }).join('\n        ');
    return `<section>
      <h3>${label}</h3>
      <ul>
        ${items}
      </ul>
    </section>`;
  }).join('\n    ');
  // The <nav> is in the document either way, so a crawler sees an <a href> for every book.
  // Without JavaScript the noscript style shows that same list in the page flow.
  return `<noscript><style>html,body{overflow:auto !important;height:auto !important}#wrap{height:auto !important;min-height:100vh !important;overflow:visible !important}#cv,#boot{display:none !important}#books-menu[hidden]{display:block !important;position:static !important;background:none !important}#books-menu .books-menu-panel{position:static !important;width:auto !important;max-height:none !important;inset:auto !important;border-radius:20px}.books-btn,.books-menu-close{display:none !important}</style></noscript>
<nav id="books-menu" class="books-menu" aria-label="Books of the Bible" hidden>
  <div class="books-menu-panel" role="dialog" aria-modal="true" aria-labelledby="books-menu-title">
    <div class="books-menu-bar">
      <h2 id="books-menu-title">Books</h2>
      <button type="button" class="books-menu-close">Close</button>
    </div>
    ${sections}
  </div>
</nav>`;
}

export function withBooksMenu(html) {
  const start = html.indexOf(BOOKS_MENU_START);
  const end = html.indexOf(BOOKS_MENU_END);
  if (start < 0 || end < 0 || end < start) throw new Error('web/index.html is missing books-menu markers');
  const block = `${BOOKS_MENU_START}\n${booksMenuHtml({ prefix: '', currentSlug: null })}\n${BOOKS_MENU_END}`;
  return html.slice(0, start) + block + html.slice(end + BOOKS_MENU_END.length);
}
