/*
 * The .md twin of a show-first case page, for a recruiter's AI assistant.
 * One content file in (content/<slug>.js), the page and work/<slug>.md out.
 * The page is the short version. When content/stories/<slug>.md exists, the
 * .md tells that full story in place of the page's results, insights and decision.
 */
import { metricLine } from "../../public/instrument/js/views/metrics.js";

const TODO = "[TODO]";
const FACTS_MAX = 5;
const INSIGHTS_MAX = 5;
const CAPTION_MAX = 60;   // two lines under a phone-width slide

/* Marks a visit that came from a link inside the .md, so js/analytics.js can count it. */
const FROM_AI = "?from=ai";

const holds = (...text) => text.some((t) => String(t).includes(TODO));

const points = (heading, items = [], { metrics = [], note } = {}) => {
  const done = items.filter((it) => !holds(it.title, it.text));
  const lines = [...metrics.map((m) => `- **${metricLine(m)}**`), ...(note ? [`- ${note}`] : []), ...done.map((it) => `- **${it.title}.** ${it.text}`)];
  return lines.length ? [`## ${heading}`, lines.join("\n")] : [];
};

/* The .md states facts only: anything with a gap in it is left out. */
export function toMarkdown(s, { base, home, page, author, story }) {
  if (s.facts.length > FACTS_MAX) throw new Error(`${s.slug}: ${FACTS_MAX} key facts at most`);
  const insights = s.insights ?? [];
  if (insights.length > INSIGHTS_MAX) throw new Error(`${s.slug}: ${INSIGHTS_MAX} insights at most`);
  for (const { caption } of s.shots) {
    if (caption.length > CAPTION_MAX) throw new Error(`${s.slug}: caption over ${CAPTION_MAX} characters: "${caption}"`);
  }
  const url = (src) => `${base}/${src}`;
  // briefMd: the alt only repeats the caption, so the .md leaves it out.
  const shot = (it) => [`- **${it.caption}.**${it.briefMd ? "" : ` ${it.alt}`}`, `  - ${it.kind === "video" ? "Clip" : "Image"}: ${url(it.src)}`].join("\n");
  const parts = [
    `# ${s.title}: case study by ${author.name}`,
    ...(holds(s.summary) ? [] : [`> ${s.summary}`]),
    "## Key facts",
    [
      ...s.facts.filter((it) => !holds(it.value)).map((it) => `- ${it.label}: ${it.value}`),
      ...[["Title", s.role], ["Company", s.company], ["Team", s.team], ["When", s.when], [s.link?.name ?? "Demo", s.link?.href], ["Page", `${page}${FROM_AI}`]]
        .filter(([, v]) => v && !holds(v)).map(([k, v]) => `- ${k}: ${v}`),
    ].join("\n"),
    ...(story ? [story.trim()] : []),
    "## Screens",
    s.shots.filter((it) => !holds(it.caption)).map(shot).join("\n"),
    ...(story ? [] : points(s.results?.heading, s.results?.items, s.results)),
    ...(s.operator ? [`## ${s.operator.heading}`, `${s.operator.text} On the page, a visitor can reorder ${s.operator.widgets.length} lobby widgets (${s.operator.widgets.map((w) => w.name).join(", ")}) or switch them off, and the lobby follows.`] : []),
    ...(s.brand ? [`## ${s.brand.heading}`, `${s.brand.text} On the page, a visitor can give one match card any of 22 Radix colours and six neutrals, in light and dark. The text on its button is always black or white, whichever has more contrast.`] : []),
    ...(story ? [] : points("What shaped it", insights)),
    ...(story || !s.decision || holds(s.decision.title, s.decision.why, s.decision.cost) ? [] : ["## Why this, not that", `**${s.decision.title}.** ${s.decision.why} The cost: ${s.decision.cost}`]),
    "## Author",
    [`${author.name}, ${author.role}, now at ${author.employer}. ${author.location}.`, "", author.proof, "", `- All work and contact: ${home}${FROM_AI}`, ...author.profiles.map(([name, href]) => `- ${name}: ${href}`)].join("\n"),
  ];
  const md = `${parts.join("\n\n")}\n`;
  if (holds(md)) throw new Error(`${s.slug}.md: a ${TODO} got through`);
  return md;
}
