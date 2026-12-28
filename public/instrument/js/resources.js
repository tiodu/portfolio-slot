/*
 * Resources: links worth keeping, in lists. Plain data, like skills.js.
 * The page renders whatever is here: a list's count is its links' length,
 * and the sidebar follows the order below. Adding a link is one object.
 *
 * Rule: only links Eduardo has named or uses. A list with no links yet
 * waits here and stays off the page until it has one.
 *
 *   list   { slug, title, links }
 *   link   { title, href, note?, image? }  image = local file in media/resources/
 *          (no remote favicons or screenshots: the site promises no tracking)
 */

export const lists = [
  {
    slug: 'agent-skills',
    title: 'Agent skills',
    links: [
      { title: 'Matt Pocock skills', href: 'https://github.com/mattpocock/skills', note: 'Spec, tickets, TDD and handoff skills' },
      { title: 'ibelick skills', href: 'https://github.com/ibelick/skills', note: 'Design engineering skills, including extract-taste' },
    ],
  },
  {
    slug: 'portfolios',
    title: 'Portfolios',
    links: [
      { title: 'Charles Shin', href: 'https://ch.sh', note: 'Inspiration for these skills and resources pages' },
      { title: 'Will Booth', href: 'https://willbooth.dev', note: 'Side projects as one quiet list' },
    ],
  },
  {
    slug: 'tools',
    title: 'Tools',
    links: [
      { title: 'Claude Code', href: 'https://claude.com/claude-code', note: 'Used to build this site' },
      { title: 'three.js', href: 'https://threejs.org', note: 'The machine on the home page' },
      { title: 'Blender', href: 'https://www.blender.org', note: 'Cabinet modelling tests' },
    ],
  },
  { slug: 'articles', title: 'Articles', links: [] },
  { slug: 'design-systems', title: 'Design systems', links: [] },
  { slug: 'inspiration', title: 'Inspiration', links: [] },
];
