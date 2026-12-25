/*
 * The site's own renderers, run in Node.
 *
 * Concept: prerendering. The browser modules turn data into HTML strings,
 * so the same functions can run at build time and write that HTML into
 * the files. A crawler that never runs JavaScript then reads the same
 * copy a visitor does, from one source. The few browser globals the
 * modules touch while loading are stubbed first.
 */
const noop = () => {};
globalThis.matchMedia ??= () => ({ matches: false, addEventListener: noop });
globalThis.document ??= {
  hidden: true, addEventListener: noop, querySelector: () => null,
  createElement: () => ({ dataset: {} }), head: { append: noop },
};

const js = (path) => import(`../../public/instrument/${path}`);
const { studies } = await js("js/content.js");
const { renderCase } = await js("js/views/case.js");
const { renderColumnIndex } = await js("js/views/column-index.js");
const { articleRows, fmtDate, renderMoreWork, renderWriting } = await js("js/views/more-work.js");
const { renderSideProjects } = await js("js/views/side-projects.js");
const { renderSkills } = await js("js/views/skills.js");
const { experienceRows, experienceFull, years } = await js("js/views/experience.js");
const { experience } = await js("js/experience.js");
const { testimonialList, testimonialDigits, testimonialCount } = await js("js/views/testimonials.js");
const { more, writing } = await js("js/more-work.js");
const { sideProjects } = await js("js/side-projects.js");
const { lists } = await js("js/resources.js");

const plain = (html) => html.replace(/<[^>]+>/g, "").replaceAll("&amp;", "&").replace(/\s+/g, " ").trim();

/* What a view writes into its list element, as a string. */
function capture(render) {
  const el = { innerHTML: "", closest: (s) => (s === "section" ? {} : null), addEventListener: noop };
  render(el);
  return el.innerHTML.trim();
}

const cases = await Promise.all(studies.map(async (s, i) => {
  const detail = (await js(`content/${s.slug}.js`)).default;
  return {
    ...s, title: detail.title ?? s.title, description: plain(detail.summary ?? s.summary),
    styles: detail.styles, show: detail.layout === "show" ? detail : null, index: i, next: studies[(i + 1) % studies.length],
  };
}));

export { cases, experience, years, more, writing, sideProjects, lists, renderCase, articleRows, fmtDate };

export const prerendered = {
  // Without JavaScript the list links to the plain pages, not the hash routes.
  "work-list": capture(renderColumnIndex).replace(/href="#\/work\/([\w-]+)"/g, 'href="work/$1.html"'),
  "more-list": capture(renderMoreWork),
  "writing-list": capture(renderWriting),
  "side-list": capture(renderSideProjects),
  "experience-rows": experienceRows(),
  "experience-full": experienceFull(),
  "testimonials": testimonialList(),
  "testimonial-digits": testimonialDigits(),
  "testimonial-count": testimonialCount(),
  "skills-list": capture(renderSkills),
};
