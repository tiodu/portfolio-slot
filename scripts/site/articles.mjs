/*
 * content/articles/<slug>.md, turned into HTML.
 * Titles and dates live in public/instrument/js/more-work.js, because the
 * home page lists them. A figure is one line in the text:
 *   [figure: betslip] Its caption.
 * and is drawn by public/instrument/js/views/figures.js.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { marked } from "marked";
import { figures } from "../../public/instrument/js/views/figures.js";

const dir = resolve(import.meta.dirname, "../../content/articles");
const FIGURE = /^\[figure: ([\w-]+)\] ?(.*)$/gm;
const WORDS_PER_MINUTE = 230;

export function readArticle(slug) {
  const text = readFileSync(resolve(dir, `${slug}.md`), "utf8");
  if (/todo/i.test(text)) throw new Error(`${slug}.md: a TODO is still in the text`);
  const body = marked.parse(text.replace(FIGURE, (_, name, caption) => {
    if (!figures[name]) throw new Error(`${slug}.md: no figure called "${name}"`);
    // Markdown ends an HTML block at a blank line, so the figure has none.
    return figures[name](caption).replace(/\n\s*(?=\n)/g, "");
  }));
  const words = text.replace(FIGURE, "").trim().split(/\s+/).length;
  return { body, minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)) };
}
