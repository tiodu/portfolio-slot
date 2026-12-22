/*
 * EXPERIMENT: show-first case pages. One content file in, two files out:
 * work/<slug>.html and work/<slug>.md. Called by build.mjs.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { renderShow } from "../../public/instrument/js/views/show.js";
import pickemShow from "../../public/instrument/content/pickem-show.js";

const TODO = "[TODO]";
const CAPTION_MAX = 48;   // one line at 390 px
const shows = [pickemShow];

const shotsOf = (g) => g.rows.flat();
const holds = (...text) => text.some((t) => String(t).includes(TODO));

/* The .md states facts only: anything with a gap in it is left out. */
export function toMarkdown(s, { base, author }) {
  const url = (src) => `${base}/${src}`;
  const shot = (it) => (it.kind === "wipe"
    ? [`- **${it.caption.split(".")[0]}.** ${it.before.alt} ${it.after.alt}`, `  - ${it.before.label}: ${url(it.before.src)}`, `  - ${it.after.label}: ${url(it.after.src)}`]
    : [`- **${it.caption}.** ${it.alt}`, `  - ${it.kind === "video" ? "Clip" : "Image"}: ${url(it.src)}`]).join("\n");
  const groups = s.groups.map((g) => ({ ...g, shots: shotsOf(g).filter((it) => !holds(it.caption)) })).filter((g) => g.shots.length);
  const parts = [
    `# ${s.title}: case study by ${author.name}`,
    `> ${s.summary}`,
    [`- Role: ${s.role}`, `- Company: ${s.company}`, `- Team: ${s.team}`, `- Live product: ${s.link.href}`, `- Page: ${base}/work/${s.slug}.html`].join("\n"),
    "## Impact",
    s.impact.filter((it) => !holds(it.value, it.label)).map((it) => `- **${it.value}**: ${it.label}`).join("\n"),
    ...groups.flatMap((g) => [`## ${g.heading ?? "In motion"}`, g.shots.map(shot).join("\n")]),
    ...(holds(s.lesson.text) ? [] : [`## ${s.lesson.heading}`, s.lesson.text]),
    "## Author",
    [`${author.name}, ${author.role} at ${author.employer}. ${author.location}.`, "", ...author.profiles.map(([name, href]) => `- ${name}: ${href}`)].join("\n"),
  ];
  const md = `${parts.join("\n\n")}\n`;
  if (holds(md)) throw new Error(`${s.slug}.md: a ${TODO} got through`);
  return md;
}

export function writeShows({ dir, base, author, esc }) {
  const template = readFileSync(resolve(import.meta.dirname, "show-page.html"), "utf8");
  for (const s of shows) {
    if (s.impact.length < 3 || s.impact.length > 5) throw new Error(`${s.slug}: impact needs 3 to 5 lines`);
    for (const { caption } of s.groups.flatMap(shotsOf)) {
      if (caption.length > CAPTION_MAX) throw new Error(`${s.slug}: caption over ${CAPTION_MAX} characters: "${caption}"`);
    }
    const fill = {
      slug: s.slug, title: esc(`${s.title}, ${author.name}`), description: esc(s.summary),
      canonical: `${base}/work/${s.original}.html`,
      // The page sits one folder deeper than the media paths.
      body: renderShow(s).replace(/\b(src|poster)="media\//g, '$1="../media/'),
    };
    writeFileSync(resolve(dir, `work/${s.slug}.html`), template.replace(/\{\{(\w+)\}\}/g, (_, k) => fill[k]));
    writeFileSync(resolve(dir, `work/${s.slug}.md`), toMarkdown(s, { base, author }));
  }
  return shows.length;
}
