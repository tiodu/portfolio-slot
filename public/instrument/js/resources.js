/*
 * Resources: links worth keeping, in lists. Plain data, like skills.js.
 * The page renders whatever is here: a list's count is its links' length,
 * and the sidebar follows the order below. Adding a link is one object.
 *
 * Rule: only links Eduardo has named, uses or approved. A list with no links yet
 * waits here and stays off the page until it has one.
 *
 *   list   { slug, title, links }
 *   link   { title, href, note?, image? }  image = local file in media/resources/
 *          (no remote favicons or screenshots: the site promises no tracking)
 */

export const lists = [
  {
    slug: 'articles',
    title: 'Articles',
    links: [
      { title: 'Design engineering at Vercel', href: 'https://vercel.com/blog/design-engineering-at-vercel', note: 'What the role looks like on a real team' },
      { title: 'A collection of design engineers', href: 'https://maggieappleton.com/design-engineers', note: 'Maggie Appleton profiles ten people doing the job' },
      { title: 'Invisible details of interaction design', href: 'https://rauno.me/craft/interaction-design', note: 'Rauno Freiberg on why some gestures feel right' },
      { title: '7 practical animation tips', href: 'https://emilkowal.ski/ui/7-practical-animation-tips', note: 'Small motion fixes from Emil Kowalski' },
      { title: 'Details that make interfaces feel better', href: 'https://jakub.kr/writing/details-that-make-interfaces-feel-better', note: 'Jakub Krehel on radii, text wrapping and alignment' },
      { title: 'Introduction to spring physics', href: 'https://www.joshwcomeau.com/animation/a-friendly-introduction-to-spring-physics/', note: 'Josh Comeau on mass, tension and friction' },
    ],
  },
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
      { title: 'Bruno Simon', href: 'https://bruno-simon.com', note: 'A 3D portfolio you drive around in' },
      { title: 'Paco Coursey', href: 'https://paco.me', note: 'Webmaster at Linear, very quiet, very polished' },
    ],
  },
  {
    slug: 'tools',
    title: 'Tools',
    links: [
      { title: 'Claude Code', href: 'https://claude.com/claude-code', note: 'Used to build this site' },
      { title: 'three.js', href: 'https://threejs.org', note: 'The machine on the home page' },
      { title: 'Blender', href: 'https://www.blender.org', note: 'Cabinet modelling tests' },
      { title: 'Motion', href: 'https://motion.dev', note: 'Animation library for React and JavaScript' },
      { title: 'Utopia', href: 'https://utopia.fyi', note: 'Type and spacing that scale with the screen' },
      { title: 'OKLCH colour picker', href: 'https://oklch.com', note: 'Pick and convert OKLCH colours' },
    ],
  },
  {
    slug: 'design-systems',
    title: 'Design systems',
    links: [
      { title: 'The Component Gallery', href: 'https://component.gallery', note: 'The same component compared across design systems' },
      { title: 'Base UI', href: 'https://base-ui.com', note: 'Unstyled, accessible React components' },
      { title: 'shadcn/ui', href: 'https://ui.shadcn.com', note: 'Components you copy in and own' },
      { title: 'Geist', href: 'https://vercel.com/geist/introduction', note: "Vercel's design system, documented in public" },
      { title: 'Design Tokens Community Group', href: 'https://www.designtokens.org', note: 'The shared standard for design tokens' },
    ],
  },
  {
    slug: 'inspiration',
    title: 'Inspiration',
    links: [
      { title: 'Web Interface Guidelines', href: 'https://interfaces.rauno.me', note: 'A checklist for interface details' },
      { title: 'Design Spells', href: 'https://www.designspells.com', note: 'Micro-interactions and easter eggs' },
      { title: '60fps', href: 'https://60fps.design', note: 'iOS app animations, frame by frame' },
      { title: 'Codrops', href: 'https://tympanus.net/codrops/', note: 'Creative front-end demos and tutorials' },
    ],
  },
];
