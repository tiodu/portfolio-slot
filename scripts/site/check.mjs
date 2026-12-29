/*
 * Stops the build when a page would be hard to find or read by a machine.
 *
 * Concept: a build gate. It reads the finished files, not the data behind
 * them, so it catches a gap wherever it came from, and nobody has to remember.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { ORIGIN, urlOf } from "./site.mjs";

const pub = resolve(import.meta.dirname, "../../public");
const dir = resolve(pub, "instrument");

/* Old prototypes: they forward to the home page (next.config.ts). */
const RETIRED = ["index.html", "poc.html"];
const TITLE = [15, 70];
const DESCRIPTION = [50, 200];
const MIN_WORDS = 60;   // the text a crawler gets without running JavaScript

const between = (n, [min, max]) => n >= min && n <= max;
const decode = (s) => s.replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");

function problemsOf(html, url, sitemap) {
  const found = [];
  const need = (ok, problem) => { if (!ok) found.push(problem); };
  const pick = (re) => decode(html.match(re)?.[1] ?? "").trim();

  const title = pick(/<title>([^<]*)<\/title>/);
  const description = pick(/<meta name="description" content="([^"]*)"/);
  need(between(title.length, TITLE), `the title has ${title.length} characters, it needs ${TITLE.join(" to ")}`);
  need(between(description.length, DESCRIPTION), `the description has ${description.length} characters, it needs ${DESCRIPTION.join(" to ")}`);
  need(pick(/<link rel="canonical" href="([^"]*)"/) === url, `the canonical link is not ${url}`);
  need(!/<meta name="robots"[^>]*noindex/i.test(html), "it asks search engines to stay away (noindex)");
  need(sitemap.includes(`<loc>${url}</loc>`), "it is not in sitemap.xml");

  const headings = html.match(/<h1[\s>]/g)?.length ?? 0;
  need(headings === 1, `it has ${headings} h1 headings, it needs one`);
  const noAlt = (html.match(/<img\b[^>]*>/g) ?? []).filter((tag) => !/\salt=/.test(tag)).length;
  need(!noAlt, `${noAlt} images have no alt attribute`);
  const text = (html.split("<body")[1] ?? "").replace(/<(script|style)\b[\s\S]*?<\/\1>|<[^>]+>/g, " ");
  const words = text.split(/\s+/).filter(Boolean).length;
  need(words >= MIN_WORDS, `only ${words} words are readable without JavaScript`);

  try {
    JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  } catch {
    found.push("its structured data (JSON-LD) is missing or broken");
  }
  const image = pick(/<meta property="og:image" content="([^"]*)"/).replace(ORIGIN, "").replace(/\?.*$/, "");
  need(image && existsSync(resolve(pub, `.${image}`)), `its share image is missing: ${image || "no og:image"} (npm run site:images)`);
  return { title, description, found };
}

export function checkPages(pages) {
  const sitemap = readFileSync(resolve(pub, "sitemap.xml"), "utf8");
  const errors = [];
  const seen = new Map();
  for (const { file } of pages) {
    const { title, description, found } = problemsOf(readFileSync(resolve(dir, file), "utf8"), urlOf(file), sitemap);
    for (const [kind, text] of [["title", title], ["description", description]]) {
      if (seen.has(text)) found.push(`it has the same ${kind} as ${seen.get(text)}`);
      seen.set(text, file);
    }
    errors.push(...found.map((f) => `${file}: ${f}`));
  }

  // A page nobody listed gets no head tags and no place in the sitemap.
  const listed = new Set([...RETIRED, ...pages.map((p) => p.file)]);
  for (const f of readdirSync(dir)) {
    if (f.endsWith(".html") && !listed.has(f)) errors.push(`${f}: it is not listed in scripts/site/site.mjs`);
  }

  if (errors.length) throw new Error(`Search check failed:\n- ${errors.join("\n- ")}`);
  console.log(`search check: ${pages.length} pages OK`);
}
