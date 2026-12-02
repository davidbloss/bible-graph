// The server-rendered body of a book page: an <h1>, a factual intro and the book's topics in
// reading order. Everything here comes from the same payload the map draws, so the HTML a crawler
// or a no-JavaScript reader gets says the same thing the map does. web/lib/book-view.js adopts
// this markup when it runs (the <h1> and the topic list are moved into the sidebar, not redrawn).
//
// Anchors: each topic is <li id="topic-<id>">, where <id> is the id ?topic= takes, so
// /genesis/#topic-bt_gen_creation and /genesis/?topic=bt_gen_creation name the same topic.
// The "<Book> Overview" link points at ./ so a ?topic= URL can return to the book page
// with JavaScript off. book-view.js moves that same node next to the Filters button.

import { refFormatter } from '../../web/lib/text.js';
import { esc, pageUrl } from './site.mjs';

export const topicAnchor = (id) => `topic-${id}`;

const plural = (n, one, many = `${one}s`) => `${n.toLocaleString('en-GB')} ${n === 1 ? one : many}`;

const coreOf = (book) => book.nodes.filter((n) => !n.p);

// Sections that hold topics, in map order: "Across the book" first, then each section.
function sectionsOf(book) {
  const core = coreOf(book);
  return book.lanes
    .filter((l) => l.s >= -1)
    .map((l) => ({ lane: l, topics: core.filter((n) => n.s === l.s) }))
    .filter((s) => s.topics.length);
}

export function bookIntro(book) {
  const { name } = book.book;
  const { topics, portals, outbound } = book.counts;
  const inBook = book.edges.filter(([a, b]) => !book.nodes[a].p && !book.nodes[b].p).length;
  const secs = book.lanes.filter((l) => l.s >= 0);
  const parts = [
    `${esc(name)} has ${plural(topics, 'topic')}${secs.length ? ` in ${plural(secs.length, 'section')}` : ''}, joined by ${plural(inBook, 'prerequisite link')} that say what to understand first.`,
  ];
  if (outbound) parts.push(`It has ${plural(outbound, 'cross-reference')} to ${plural(portals, 'topic')} in other books.`);
  else if (portals) parts.push(`It has prerequisite links to ${plural(portals, 'topic')} in other books.`);
  else parts.push('It has no cross-references to other books yet.');
  parts.push('Passage text is the King James. A v0 draft: no part of it has been human-reviewed.');
  return parts.join(' ');
}

export function bookContentHtml(book) {
  const { name } = book.book;
  const { collapseRefs } = refFormatter(book.books);
  const sections = sectionsOf(book);
  const topicLi = (n) => {
    const kind = n.ty.replace(/_/g, ' ').toLowerCase();
    const refs = n.pp.length ? collapseRefs(n.pp) : '';
    return `<li class="topic" id="${esc(topicAnchor(n.id))}">
        <a class="topic-name" href="?topic=${encodeURIComponent(n.id)}">${esc(n.t)}</a>
        <span class="topic-meta">${esc(kind)}${refs ? ` &middot; ${esc(refs)}` : ''}</span>
        ${n.d ? `<p class="topic-desc">${esc(n.d)}</p>` : ''}
      </li>`;
  };
  const groups = sections.map(({ lane, topics }) => `<section class="topic-group">
      <h3>${esc(lane.label)}<span class="topic-range"> &middot; ${esc(lane.range)} &middot; ${plural(topics.length, 'topic')}</span></h3>
      <ol>
      ${topics.map(topicLi).join('\n      ')}
      </ol>
    </section>`).join('\n    ');
  return `<div id="book-static" class="book-static">
  <header>
    <p class="crumb"><a href="../">All of scripture</a> &rsaquo; ${esc(name)}</p>
    <p class="overview-line"><a id="overview-link" class="overview-btn" href="./">${esc(name)} Overview</a></p>
    <h1>${esc(name)}<span class="rp">.</span></h1>
    <p class="intro">${bookIntro(book)}</p>
  </header>
  <section id="book-topics" class="book-topics" aria-labelledby="book-topics-title">
    <h2 id="book-topics-title">All topics in ${esc(name)}</h2>
    ${groups}
  </section>
</div>`;
}

// Added to the page's WebPage entry: the topics as an ordered list, each pointing at its anchor.
export function bookTopicsJsonLd(book) {
  const url = pageUrl(book.book.slug);
  const ordered = sectionsOf(book).flatMap((s) => s.topics);
  return {
    '@type': 'ItemList',
    name: `Topics in ${book.book.name}`,
    numberOfItems: ordered.length,
    itemListOrder: 'https://schema.org/ItemListOrderAscending',
    itemListElement: ordered.map((n, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: n.t,
      url: `${url}#${topicAnchor(n.id)}`,
    })),
  };
}
