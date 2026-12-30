/*
 * content/articles/<slug>.md, turned into HTML.
 * Titles and dates live in public/instrument/js/more-work.js, because the
 * home page lists them. A figure is one line in the text:
 *   [figure: betslip] Its caption.
 * and is drawn by public/instrument/js/views/figures.js.
 * A picture is one line too, a .webp in public/instrument/media/articles/<slug>/:
 *   ![What it shows](file-name) Its caption.
 *   ![What it shows](file-name "wide") Its caption.   (wider than the text on a desktop)
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { marked } from "marked";
import { figures } from "../../public/instrument/js/views/figures.js";

const dir = resolve(import.meta.dirname, "../../content/articles");
const media = resolve(import.meta.dirname, "../../public/instrument/media/articles");
const PICTURE = /^!\[([^\]]+)\]\(([\w-]+)( "wide")?\) ?(.*)$/gm;
const FIGURE = /^\[figure: ([\w-]+)\] ?(.*)$/gm;
const WORDS_PER_MINUTE = 230;

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

/* The size sits in the file's first bytes. With it in the HTML, the page
   keeps the space free and the text does not jump when a picture loads. */
function sizeOf(path) {
  const b = readFileSync(path);
  if (b.toString("latin1", 12, 16) !== "VP8 ") throw new Error(`${path}: save it as a lossy .webp without transparency`);
  return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
}

function picture(slug, alt, name, wide, caption) {
  const { width, height } = sizeOf(resolve(media, slug, `${name}.webp`));
  const shape = wide ? " is-wide" : height > width * 1.2 ? " is-tall" : "";
  return `<figure class="shot${shape}"><img src="media/articles/${slug}/${name}.webp" alt="${esc(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async">${caption ? `<figcaption>${esc(caption)}</figcaption>` : ""}</figure>`;
}

export function readArticle(slug) {
  const text = readFileSync(resolve(dir, `${slug}.md`), "utf8");
  if (/todo/i.test(text)) throw new Error(`${slug}.md: a TODO is still in the text`);
  const body = marked.parse(text.replace(PICTURE, (_, ...parts) => picture(slug, ...parts)).replace(FIGURE, (_, name, caption) => {
    if (!figures[name]) throw new Error(`${slug}.md: no figure called "${name}"`);
    // Markdown ends an HTML block at a blank line, so the figure has none.
    return figures[name](caption).replace(/\n\s*(?=\n)/g, "");
  }));
  const words = text.replace(PICTURE, "").replace(FIGURE, "").trim().split(/\s+/).length;
  return { body, minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)) };
}
