/*
 * Work that is not on the machine, and writing. Plain data, like content.js.
 * Rule: only facts Eduardo has stated. Anything else is a visible [TODO].
 * Source: eduardodesouza.me, read 20 Dec 2026 (Back Office case study and
 * home page card), articles brought over 25 Dec 2026.
 *
 * The home page renders these lists as they are: add or remove an entry
 * here and the sections follow. An entry with `detail` opens in place;
 * one without is a single line. Kept apart from content.js so the machine's
 * four studies and this list can change on their own. A study that is on
 * the machine is left out here, so it never shows up twice.
 */
import { bySlug } from './content.js';

const media = (slug, file) => `media/more/${slug}/${file}`;

const all = [
  {
    slug: 'belloa-back-office',
    title: 'Belloa back office redesign',
    what: 'Back office for staff and operators',
    year: '2024 to 2025',
    thumb: media('belloa-back-office', 'thumb.webp'),
    detail: {
      meta: ['Product Design Manager', '2 designers, 1 PM', '6 months'],
      lead: "The back office is WA Technology's admin hub, used every day by internal teams and operator clients. It was never designed. It grew on a legacy admin framework: dense forms, 11px Arial, a dark sidebar and no shared visual language. I led a three-phase redesign based on six user interviews, bringing every module onto the Belloa Design System.",
      compare: {
        before: { src: media('belloa-back-office', 'before.webp'), alt: 'The legacy back office: dark sidebar with small unlabelled icons and dense dashboard panels', label: 'Before' },
        after: { src: media('belloa-back-office', 'phase-1.webp'), alt: 'Phase 1: a light, Belloa-aligned header and sidebar with menu search', label: 'Phase 1' },
      },
      phases: [
        {
          name: 'Structural foundation',
          when: 'Jan to Feb 2025',
          text: 'Navigation first. A light header and sidebar in line with Belloa, menu search, a date and time component, and real hover, active and collapsed states.',
        },
        {
          name: 'Research and refinement',
          when: 'Mar to May 2025',
          text: 'Six one-to-one interviews (five internal roles and one operator, F12.bet) and two affinity sessions. People lost confidence at feedback moments and refreshed pages to check that an action had worked, so feedback popups and hover states were redesigned.',
          figure: { src: media('belloa-back-office', 'phase-2-affinity.webp'), alt: 'Affinity synthesis board from the six interviews, with sticky notes clustered by theme', caption: 'Affinity synthesis from six interviews' },
        },
        {
          name: 'Role-based UX',
          when: 'June 2025, ongoing',
          text: 'Pages shaped around who uses them, starting with Customer Support. Also favourites at the top of the menu, global search, breadcrumbs, one avatar menu, and one accent, type size and input style across modules.',
          figure: { src: media('belloa-back-office', 'phase-3-player.webp'), alt: 'Phase 3 player information page: identity, account and balance data in one view, with breadcrumbs and tabs', caption: 'Player information, built for Customer Support' },
        },
      ],
      outcome: 'Operators gave positive feedback on the new look, and internal staff reported faster navigation and more confidence in the interface. Phase 2 was the first structured research the back office had ever had, and its findings now shape the wider roadmap.',
    },
  },
  {
    slug: 'road-ready',
    title: 'RoadReady',
    what: 'Brand and marketplace for learner drivers in Ireland',
    year: '2024',
    thumb: 'media/covers/road-ready-square.webp',
    detail: {
      meta: ['Branding and Product Design Lead', '1 designer, 1 engineer, 2 stakeholders', '3 months'],
      lead: 'A marketplace for Irish learner drivers and driving instructors. I designed the brand and product, and shipped the live Vue.js site in three months.',
      phases: [
        {
          name: 'Brand',
          text: "My first logo sat too close to Revolut's, so I went back to research. The final mark, patterns and colours all come from the geometry of European roads, set out in 17 pages of guidelines.",
          figure: { src: 'media/road-ready/guide-brand-patterns.webp', width: 1400, height: 787, alt: 'Brand patterns: rounded road segments, a stacked R, stripes and a dotted grid, in teal, red and yellow', caption: 'Patterns cut from the same road geometry as the mark' },
        },
        {
          name: 'Search to book',
          text: 'One flow mattered most. Instructor cards show price, availability, car and rating, everything a learner needs to trust someone before booking.',
          figure: { src: 'media/road-ready/instructor-cards.webp', width: 1062, height: 483, alt: 'Four instructor cards with a portrait, car details, price per lesson, availability and a star rating', caption: 'Instructor cards' },
        },
      ],
      outcome: 'Brand, product and build shipped in three months, and the site is still running.',
      link: { href: 'https://getmeroadready.ie/', label: 'See it live' },
    },
  },
];

export const more = all.filter((w) => bySlug(w.slug) < 0);

/* Articles, newest first. The text is content/articles/<slug>.md, and the
   build writes articles/<slug>.html from it (scripts/site/articles.mjs).
   Every article has a banner, 1600x900, at media/articles/<slug>.webp;
   `banner` says what is in it, for people who cannot see it. */
export const writing = [
  {
    title: 'How I built this portfolio',
    blurb: 'It is a slot machine. These are the neon signs, Blender cabinets and Figma pages that came before it, and why most of them never shipped.',
    date: '2026-12-30',
    slug: 'how-i-built-this-portfolio',
    banner: 'Six slot machines from the project: neon, gig poster, fast-food tabletop, black instrument, and the final dark and light cabinets',
    ground: '#151514',   // behind the share image, because this banner has no flat colour of its own
  },
  {
    title: 'Design KPIs for iGaming',
    blurb: 'Revenue tells you that something broke. These seven iGaming KPIs tell you where, and each one costs you something when you push it.',
    date: '2026-12-19',
    slug: 'igaming-design-kpis',
    banner: 'Seven tiles, one for each KPI: a timer, a paid card, a rising line, a tapped button, an abandoned slip, a half-full card and a limit slider',
  },
  {
    title: 'Nobody hires a solid 7',
    blurb: "What a 2011 dating-site study taught me about portfolios, and why I'm rebuilding mine to be loved by some and skipped by others.",
    date: '2026-12-01',
    slug: 'nobody-hires-a-solid-7',
    banner: 'Four rows of faded sevens, with one bright ten and one orange zero',
  },
];
