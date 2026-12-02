// The HTML shell for a book page. Everything interactive lives in web/lib/book-view.js; this only
// carries the title, description and discovery tags, and points at the shared assets, so a book
// page is a short generated shell rather than a copy of the viewer. The h1 and the topic list are
// real HTML (book-content.mjs); book-view.js adopts them when it runs. The Books button and
// the link list are the same markup the home page uses, generated from LIVE_BOOKS.

import { booksButtonHtml, booksMenuHtml } from './books-nav.mjs';
import { bookContentHtml, bookTopicsJsonLd } from './book-content.mjs';
import { DATA_LICENSE_URL, bookTitle, pageUrl, seoHeadTags, webPageJsonLd } from './site.mjs';

export function bookPage(book) {
  const { name, slug } = book.book;
  const { topics, portals, outbound } = book.counts;
  const desc = outbound
    ? `${topics} topics in ${name}, and the ${outbound} cross-references that tie them to the rest of scripture. Built from the King James text.`
    : `${topics} topics in ${name}, wired by what must be understood first. Built from the King James text.`;
  const title = bookTitle(name);
  const url = pageUrl(slug);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
${seoHeadTags({ title, description: desc, url, jsonLd: [webPageJsonLd({ name, description: desc, url, license: DATA_LICENSE_URL, mainEntity: bookTopicsJsonLd(book) })] })}
<link rel="stylesheet" href="../lib/ui.css">
<link rel="stylesheet" href="../lib/book-view.css">
<link rel="stylesheet" href="../lib/books-menu.css">
<noscript><style>html,body{overflow:auto !important;height:auto !important}body{display:flex !important;flex-direction:column}#app{display:block !important;height:auto !important;min-height:0 !important;order:-1}</style></noscript>
<script src="../lib/books-menu.js" defer></script>
</head>
<body>
${booksButtonHtml()}
${booksMenuHtml({ prefix: '../', currentSlug: slug })}
<div id="app" data-portals="${portals}">
${bookContentHtml(book)}
  <noscript><p class="nojs-note">The map needs JavaScript. The topics are listed here without it.</p></noscript>
</div>
<script type="module" src="../lib/book-view.js"></script>
</body>
</html>
`;
}
