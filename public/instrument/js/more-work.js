/*
 * Work that is not on the machine, and writing. Plain data, like content.js.
 * Rule: only facts Eduardo has stated. Anything else is a visible [TODO].
 * Source: eduardodesouza.me, read 20 Dec 2026 (Back Office case study,
 * home page card and article cards).
 *
 * The home page renders these lists as they are: add or remove an entry
 * here and the sections follow. An entry with `detail` opens in place;
 * one without is a single line. Kept apart from content.js so the machine's
 * four studies and this list can change on their own.
 */

const media = (slug, file) => `media/more/${slug}/${file}`;

export const more = [
  {
    slug: 'belloa-back-office',
    title: 'Belloa Back Office Redesign',
    what: 'Back office for staff and operators',
    year: '2024–2025',
    thumb: media('belloa-back-office', 'thumb.webp'),
    detail: {
      meta: ['Product Design Manager', '2 designers, 1 PM', '6 months'],
      lead: "The back office is WA Technology's admin hub, used every day by internal teams and operator clients. It was never designed. It grew on a legacy admin framework: dense forms, 11px Arial, a dark sidebar and no shared visual language. I led a three-phase redesign, grounded in user research and aligned with the Belloa Design System.",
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
      todo: '[TODO] A measured result (onboarding time, support tickets, task time), if one exists.',
    },
  },
];

export const writing = [
  {
    title: 'Design KPIs for iGaming',
    blurb: 'Revenue tells you that something broke. These seven iGaming KPIs tell you where, and each one costs you something when you push it.',
    date: '2026-12-19',
    href: 'https://www.eduardodesouza.me/articles/the-numbers-i-design-for',
  },
  {
    title: 'Nobody hires a solid 7',
    blurb: "What a 2011 dating-site study taught me about portfolios, and why I'm rebuilding mine to be loved by some and skipped by others.",
    date: '2026-12-01',
    href: 'https://www.eduardodesouza.me/articles/nobody-hires-a-solid-7',
  },
];
