// Production site identity and the tags that point at it. The book-page generator and the
// Pages assembler share this so the sitemap, robots file, 404 page, and each <head> cannot
// drift from one another. The home page <head> is hand-written to match these constants.

import { LIVE_BOOKS, slugOf } from './books.mjs';
import { booksButtonHtml, booksMenuHtml } from './books-nav.mjs';

export const SITE_NAME = 'bible-taxonomy';
export const SITE_ORIGIN = 'https://davidbloss.github.io/bible-graph';
export const SITE_URL = `${SITE_ORIGIN}/`;
export const CREATOR_NAME = 'David Bloss';
export const DATA_LICENSE_URL = 'https://creativecommons.org/licenses/by-sa/4.0/';
export const MIT_LICENSE_URL = 'https://github.com/davidbloss/bible-graph/blob/main/LICENSE';

// Title and description are taken from the home page h1 and kicker, plus the King James
// attribution already in the header. No topic counts (those are filled in by JavaScript).
export const HOME_TITLE = `Every story in the Bible | ${SITE_NAME}`;
export const HOME_DESCRIPTION = 'The open map of scripture, wired by what comes first and what quotes what. Passage text is the King James, from Project Gutenberg eBook #10.';

export const esc = (s) => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

export const bookTitle = (name) => `${name} | ${SITE_NAME}`;
export const pageUrl = (slug = '') => (slug ? `${SITE_ORIGIN}/${slug}/` : SITE_URL);

export function jsonLdScript(data) {
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

export function seoHeadTags({ title, description, url, jsonLd = [] }) {
  return [
    `<meta name="description" content="${esc(description)}">`,
    `<title>${esc(title)}</title>`,
    `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}">`,
    `<meta name="twitter:card" content="summary">`,
    ...jsonLd.map(jsonLdScript),
  ].join('\n');
}

export function websiteJsonLd({ name = 'Every story in the Bible', description = HOME_DESCRIPTION, url = SITE_URL } = {}) {
  return { '@context': 'https://schema.org', '@type': 'WebSite', name, url, description };
}

export function datasetJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: SITE_NAME,
    description: HOME_DESCRIPTION,
    url: SITE_URL,
    license: DATA_LICENSE_URL,
    creator: { '@type': 'Person', name: CREATOR_NAME },
  };
}

export function webPageJsonLd({ name, description, url, license, mainEntity }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name,
    url,
    description,
    ...(license ? { license } : {}),
    ...(mainEntity ? { mainEntity } : {}),
  };
}

export function robotsTxt() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`;
}

export function sitemapXml(slugs = LIVE_BOOKS.map(slugOf)) {
  const urls = [SITE_URL, ...slugs.map((slug) => pageUrl(slug))];
  const body = urls.map((loc) => `  <url>\n    <loc>${esc(loc)}</loc>\n  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

// Favicon is inlined so a missing path under a deep 404 URL does not 404 the icon.
const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='7' r='3' fill='%237FB77E'/%3E%3Ccircle cx='9' cy='17' r='2.6' fill='%23D9A441'/%3E%3Ccircle cx='23' cy='17' r='2.6' fill='%23C05746'/%3E%3Ccircle cx='16' cy='27' r='3.4' fill='%23E8C15A'/%3E%3Cpath d='M16 7 9 17M16 7l7 10M9 17h14M9 17l7 10M23 17l-7 10' stroke='%23566' stroke-width='1.4' fill='none'/%3E%3C/svg%3E";

// Asset paths are rooted at /bible-graph/ because GitHub Pages keeps the missing URL in the
// address bar when it serves this file.
export function notFoundPage() {
  const title = `Page not found | ${SITE_NAME}`;
  const asset = (path) => `/bible-graph/${path}`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="robots" content="noindex">
<link rel="icon" href="${FAVICON}">
<link rel="stylesheet" href="${asset('lib/ui.css')}">
<link rel="stylesheet" href="${asset('lib/books-menu.css')}">
<style>
html,body{height:auto; min-height:100%; overflow:auto}
body{
  min-height:100vh; min-height:100dvh;
  padding:48px 34px 80px;
  background:radial-gradient(110% 85% at 50% 118%, rgba(90,70,40,.20), transparent 55%), var(--bg);
}
.logo{font:700 19px ui-rounded,system-ui,sans-serif; letter-spacing:-.02em; color:var(--ink)}
.logo .sub{display:block; margin-top:5px; font-size:11px; letter-spacing:.16em; text-transform:uppercase; color:var(--faint); font-weight:500}
h1{
  font-family:ui-serif,Georgia,"Times New Roman",serif; font-weight:500;
  font-size:clamp(42px,5.4vw,74px); line-height:1.03; letter-spacing:-.022em;
  margin-top:48px; color:#fff;
}
h1 .rp{color:var(--gold)}
.kicker{margin-top:16px; font-size:15px; color:#C6CDE0; max-width:38ch}
#ctas{margin-top:20px; display:flex; gap:14px; align-items:center; flex-wrap:wrap}
.btn{
  display:inline-block; padding:9px 18px; border-radius:999px; text-decoration:none;
  border:1px solid var(--stroke); background:rgba(20,24,38,.7); color:var(--ink);
  font-size:13.5px; font-weight:600; transition:border-color .16s,background .16s;
}
.btn:hover{border-color:rgba(217,164,65,.55); background:rgba(30,26,20,.8)}
#ctas .books-btn{position:static}
@media (max-width:720px){
  body{padding:32px 18px 64px}
  h1{margin-top:36px; font-size:34px}
}
</style>
<script src="${asset('lib/books-menu.js')}" defer></script>
</head>
<body>
  <header class="logo">bible-taxonomy<span class="sub">Genesis to Revelation</span></header>
  <main>
  <h1>Page not found<span class="rp">.</span></h1>
  <p class="kicker">That address is not a page on this site.</p>
  <div id="ctas">
    <a class="btn" href="/bible-graph/">Every story in the Bible</a>
    ${booksButtonHtml()}
  </div>
  </main>
  ${booksMenuHtml({ prefix: '/bible-graph/' })}
</body>
</html>
`;
}

export const liveBookSlugs = () => LIVE_BOOKS.map(slugOf);
