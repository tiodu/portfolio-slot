/*
 * The Branding section on the home page. Plain data, like content.js.
 * Rule: only facts Eduardo has stated. Anything else is a visible [TODO].
 * Source: eduardodesouza.me, read 20 Dec 2026, and js/experience.js.
 *
 * To add a brand, add an entry; the section, its write-up and llms.txt follow.
 *   what    a few words: the tiles are 105px wide on a phone
 *   year    optional
 *   cover   3:4 upright image in media/branding/, 528 x 704, webp
 *   mark    until there is a cover: a small square logo, shown on a plain tile
 *   detail  optional write-up. With it the tile is a button that opens it
 */
export const branding = [
  {
    slug: 'road-ready',
    title: 'RoadReady',
    what: 'Brand and product',
    year: '2024',
    cover: 'media/branding/road-ready.webp',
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
  {
    // Placeholder: Eduardo to supply the cover, the year and the write-up.
    slug: 'wa-technology',
    title: 'WA Technology',
    what: 'Brand identity',
    mark: 'media/employers/wa-technology.webp',
  },
];
