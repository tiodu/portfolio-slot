/*
 * EXPERIMENT: show-first case pages. One content file in, two files out:
 * work/<slug>.html and work/<slug>.md. Called by build.mjs.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderShow } from "../../public/instrument/js/views/show.js";
import { studies } from "../../public/instrument/js/content.js";
import pickemShow from "../../public/instrument/content/pickem-show.js";

const TODO = "[TODO]";
const CAPTION_MAX = 42;   // one line under the narrowest slide
const shows = [pickemShow];

const holds = (...text) => text.some((t) => String(t).includes(TODO));

/* The .md states facts only: anything with a gap in it is left out. */
export function toMarkdown(s, { base, author }) {
  const url = (src) => `${base}/${src}`;
  const shot = (it) => (it.kind === "themes"
    ? [`- **${it.caption}.** ${it.options.map((o) => o.alt).join(" ")}`, ...it.options.map((o) => `  - ${o.label}: ${url(o.src)}`)]
    : [`- **${it.caption}.** ${it.alt}`, `  - ${it.kind === "video" ? "Clip" : "Image"}: ${url(it.src)}`]).join("\n");
  const parts = [
    `# ${s.title}: case study by ${author.name}`,
    `> ${s.summary}`,
    "## Key facts",
    [
      ...s.facts.filter((it) => !holds(it.value)).map((it) => `- ${it.label}: ${it.value}`),
      `- Title: ${s.role} at ${s.company}`, `- Team: ${s.team}`, `- Live product: ${s.link.href}`, `- Page: ${base}/work/${s.slug}.html`,
    ].join("\n"),
    "## Screens",
    s.shots.filter((it) => !holds(it.caption)).map(shot).join("\n"),
    "## Author",
    [`${author.name}, ${author.role} at ${author.employer}. ${author.location}.`, "", ...author.profiles.map(([name, href]) => `- ${name}: ${href}`)].join("\n"),
  ];
  const md = `${parts.join("\n\n")}\n`;
  if (holds(md)) throw new Error(`${s.slug}.md: a ${TODO} got through`);
  return md;
}

export function writeShows({ dir, base, author, esc, plainPage }) {
  const template = readFileSync(resolve(import.meta.dirname, "show-page.html"), "utf8");
  for (const s of shows) {
    if (s.facts.length > 5) throw new Error(`${s.slug}: five key facts at most`);
    const index = studies.findIndex((it) => it.slug === s.original);
    for (const { caption } of s.shots) {
      if (caption.length > CAPTION_MAX) throw new Error(`${s.slug}: caption over ${CAPTION_MAX} characters: "${caption}"`);
    }
    const fill = {
      slug: s.slug, title: esc(`${s.title}, ${author.name}`), description: esc(s.summary),
      canonical: `${base}/work/${s.original}.html`,
      body: plainPage(renderShow(s, studies, index), studies[(index + 1) % studies.length]),
    };
    writeFileSync(resolve(dir, `work/${s.slug}.html`), template.replace(/\{\{(\w+)\}\}/g, (_, k) => fill[k]));
    writeFileSync(resolve(dir, `work/${s.slug}.md`), toMarkdown(s, { base, author }));
  }
  return shows.length;
}
