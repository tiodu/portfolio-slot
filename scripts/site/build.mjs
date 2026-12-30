/*
 * Writes everything machines read, from site.mjs and the site's own content:
 * - the head block (with the analytics script) and the prerendered lists inside the hand-written pages
 *   (between <!-- gen:x --> markers, everything else is left alone);
 * - work/<slug>.html, a plain page per case study with its own head, and
 *   work/<slug>.md for the ones on the show layout;
 * - articles/<slug>.html, a page per article, from content/articles/<slug>.md;
 * - llms.txt, robots.txt and sitemap.xml at the site root.
 * Then check.mjs stops the build if a page is missing something search engines need.
 *
 * Runs before every `npm run build`, so it cannot drift from the content.
 * By hand: npm run site. Share images need Chrome: npm run site:images.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { BASE, HOME, ORIGIN, pages, person, urlOf } from "./site.mjs";
import { articleBanner, articleCards, cases, experience, fmtDate, lists, more, prerendered, renderCase, sideProjects, writing, years } from "./content.mjs";
import { readArticle } from "./articles.mjs";
import { toMarkdown } from "./markdown.mjs";
import { checkPages } from "./check.mjs";
import { pageTitle } from "../../public/instrument/js/content.js";

const pub = resolve(import.meta.dirname, "../../public");
const dir = resolve(pub, "instrument");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ------------------------------------------------------------------ head
/* WhatsApp and others keep a preview image for its address, so the address
   changes with the picture. */
function shareImage(id) {
  const file = resolve(dir, `media/share/${id}.jpg`);
  const version = existsSync(file) ? `?v=${createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 8)}` : "";
  return `${BASE}/media/share/${id}.jpg${version}`;
}

function head({ id, file, title, description, card, googleVerification, type = "website" }, graph) {
  const url = urlOf(file);
  const image = shareImage(id);
  // "<" is escaped so no string can close the script tag.
  const ld = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 1).replaceAll("<", "\\u003c");
  return `
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <meta name="author" content="${esc(person.name)}">
  <link rel="canonical" href="${url}">${googleVerification ? `
  <meta name="google-site-verification" content="${googleVerification}">` : ""}
  <link rel="icon" type="image/png" sizes="96x96" href="media/icons/favicon-96.png">
  <link rel="apple-touch-icon" href="media/icons/touch-icon.png">
  <meta property="og:type" content="${type}">
  <meta property="og:site_name" content="${esc(person.name)}">
  <meta property="og:locale" content="en_GB">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(`${card.title === person.name ? "" : `${card.title}. `}${person.name}, ${person.role}.`)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:creator" content="@tiodu">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${image}">
  <script type="application/ld+json">
${ld}
  </script>
  <script type="module" src="js/analytics.js"></script>
  `;
}

// --------------------------------------------------------------- JSON-LD
const personId = `${HOME}#person`;
const personNode = {
  "@type": "Person", "@id": personId, name: person.name, jobTitle: person.role, description: person.bio,
  url: HOME, image: `${BASE}/media/avatar.webp`,
  worksFor: { "@type": "Organization", name: person.employer },
  homeLocation: { "@type": "Country", name: "Ireland" },
  knowsAbout: person.topics, sameAs: person.profiles.map(([, href]) => href),
};
const work = cases.map((c) => ({
  id: c.slug, file: `work/${c.slug}.html`, type: "article",
  title: pageTitle(c), description: c.description,
  card: { title: c.title, note: "Case study", cover: c.cover }, study: c,
}));
const caseNode = (p) => ({
  "@type": "CreativeWork", "@id": `${urlOf(p.file)}#work`, name: p.study.title, description: p.description,
  url: urlOf(p.file), image: shareImage(p.id), genre: "Case study", inLanguage: "en-GB",
  about: p.study.platform, ...(/^\d{4}/.test(p.study.year) && { dateCreated: p.study.year.slice(0, 4) }),   // a range counts from its first year
  author: { "@id": personId },
});
const articles = writing.map((a) => ({
  id: a.slug, file: `articles/${a.slug}.html`, type: "article",
  title: `${a.title}, ${person.name}`, description: a.blurb,
  card: { title: a.title, note: "Article", cover: `media/articles/${a.slug}.webp`, ground: a.ground }, article: a,
}));
const articleNode = (p) => ({
  "@type": "BlogPosting", "@id": `${urlOf(p.file)}#article`, headline: p.article.title, description: p.description,
  url: urlOf(p.file), image: shareImage(p.id), inLanguage: "en-GB",
  datePublished: p.article.date, author: { "@id": personId },
});
const homeGraph = (p) => [
  { "@type": "ProfilePage", url: urlOf(p.file), name: p.title, inLanguage: "en-GB", mainEntity: { "@id": personId } },
  personNode,
  { "@type": "ItemList", name: "Case studies", itemListElement: work.map((w, i) => ({ "@type": "ListItem", position: i + 1, name: w.study.title, url: urlOf(w.file) })) },
];
const pageGraph = (p) => [
  { "@type": p.schema ?? "CollectionPage", url: urlOf(p.file), name: p.title, description: p.description, inLanguage: "en-GB", author: { "@id": personId } },
  personNode,
];

// ------------------------------------------------- the hand-written pages
function stamp(html, name, content) {
  const re = new RegExp(`(<!-- gen:${name} -->)[\\s\\S]*?(<!-- /gen:${name} -->)`);
  if (!re.test(html)) throw new Error(`Marker gen:${name} is missing`);
  return html.replace(re, (_, open, close) => open + content + close);
}

const resourceLinks = `<noscript><ul>${lists.flatMap((l) => l.links.map((a) =>
  `\n    <li>${esc(l.title)}: <a href="${esc(a.href)}">${esc(a.title)}</a>${a.note ? `, ${esc(a.note)}` : ""}</li>`)).join("")}\n  </ul></noscript>`;

for (const p of pages) {
  const path = resolve(dir, p.file);
  let html = stamp(readFileSync(path, "utf8"), "head", head(p, (p.id === "home" ? homeGraph : pageGraph)(p)));
  for (const [, name] of html.matchAll(/<!-- gen:([\w-]+) -->/g)) {
    if (name !== "head") html = stamp(html, name, name === "resource-links" ? resourceLinks : prerendered[name]);
  }
  writeFileSync(path, html);
}

// --------------------------------------------------- one page per case study
/* The full story behind a case page, for its .md only. Optional. */
const storyOf = (slug) => {
  const file = resolve(import.meta.dirname, `../../content/stories/${slug}.md`);
  return existsSync(file) ? readFileSync(file, "utf8") : undefined;
};

const template = readFileSync(resolve(import.meta.dirname, "case-page.html"), "utf8");
mkdirSync(resolve(dir, "work"), { recursive: true });
for (const f of readdirSync(resolve(dir, "work"))) if (/\.(html|md)$/.test(f)) rmSync(resolve(dir, "work", f));

/* The case view, as rendered for home.html, turned into a page of its own. */
function plainPage(html, next) {
  return html
    // Clips need a play button until the page's script takes over.
    .replaceAll("<video ", "<video controls ")
    // There is no machine on this page, so the last button is a link.
    .replace(/<button type="button" class="pull-again"[\s\S]*?<\/button>/,
      `<a class="pull-again" href="/work/${next.slug}">
        <span class="pa-label">Next case study</span>
        <span class="pa-next mono">${next.n}, ${next.title}</span>
      </a>`);
}

for (const p of work) {
  const { index, next, styles, slug } = p.study;
  const body = plainPage(renderCase(index), next);
  if (p.study.show) writeFileSync(resolve(dir, `work/${slug}.md`), toMarkdown({ ...p.study.show, slug }, { base: BASE, home: HOME, page: urlOf(p.file), author: person, story: storyOf(slug) }));
  const fill = {
    markdown: p.study.show ? `<link rel="alternate" type="text/markdown" href="/work/${slug}.md">\n  ` : "",
    head: head(p, [caseNode(p), personNode]),
    styles: styles ? `<link rel="stylesheet" href="${styles}">` : "",
    slug, body,
  };
  writeFileSync(resolve(dir, p.file), template.replace(/\{\{(\w+)\}\}/g, (_, k) => fill[k]));
}

// ------------------------------------------------------- one page per article
const articleTemplate = readFileSync(resolve(import.meta.dirname, "article-page.html"), "utf8");
mkdirSync(resolve(dir, "articles"), { recursive: true });
for (const f of readdirSync(resolve(dir, "articles"))) if (f.endsWith(".html")) rmSync(resolve(dir, "articles", f));
// The icon bar is the about page's own.
const nav = readFileSync(resolve(dir, "about.html"), "utf8").match(/<nav class="icon-bar"[\s\S]*?<\/nav>/)[0];

for (const p of articles) {
  const { slug, title, blurb, date } = p.article;
  const fill = {
    ...readArticle(slug), slug, date, nav, banner: articleBanner(p.article, `alt="${esc(p.article.banner)}" fetchpriority="high"`), title: esc(title), blurb: esc(blurb), day: fmtDate(date),
    head: head(p, [articleNode(p), personNode]),
    more: articleCards(writing.filter((a) => a.slug !== slug)),
  };
  writeFileSync(resolve(dir, p.file), articleTemplate.replace(/\{\{(\w+)\}\}/g, (_, k) => fill[k]));
}

// --------------------------------------------------------- the root files
const all = [...pages, ...work, ...articles];
if (all.some((p) => /\[TODO\]/.test(p.title + p.description))) throw new Error("A [TODO] reached a title or description");

writeFileSync(resolve(pub, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${all.map((p) => `  <url><loc>${urlOf(p.file)}</loc></url>`).join("\n")}
</urlset>
`);

writeFileSync(resolve(pub, "robots.txt"), `# Everyone may read this site, AI assistants included.
# Search indexing is off outside the main domain: see next.config.ts.
User-agent: *
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
`);

const line = (title, href, note) => `- [${title}](${href})${note ? `: ${note}` : ""}`;
writeFileSync(resolve(pub, "llms.txt"), `# ${person.name}

> ${person.role}, now at ${person.employer}. ${person.location}.

${person.bio}

Previously ${person.previously}.

## Experience

${experience.map((j) => `- ${j.role}, ${j.company} (${years(j)})`).join("\n")}

## Case studies

${work.map((w) => line(w.study.title, w.study.show ? `${urlOf(w.file)}.md` : urlOf(w.file), w.description)).join("\n")}

## More work

${more.map((m) => line(m.title, `${HOME}#more`, `${m.what}, ${m.year}`)).join("\n")}

## Side projects

${sideProjects.map((s) => line(s.title, s.href, s.blurb)).join("\n")}

## Articles

${articles.map((p) => line(p.article.title, urlOf(p.file), p.description)).join("\n")}

## Pages

${pages.map((p) => line(p.title, urlOf(p.file), p.description)).join("\n")}

## Contact

${line("Contact links", HOME, "on the home page")}
${person.profiles.map(([name, href]) => `- ${name}: ${href}`).join("\n")}
`);

console.log(`site: ${pages.length} pages, ${work.length} case pages, ${articles.length} articles, for ${ORIGIN}`);

if (process.argv.includes("--images")) await (await import("./images.mjs")).renderImages(all, person.name);

checkPages(all);
