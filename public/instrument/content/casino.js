/*
 * Casino, case study 04. Eduardo owns this copy: edit freely.
 * Show-first layout: see "The show layout" in README.md.
 * Nothing here is invented: gaps are [TODO]. Facts are from Eduardo's
 * answers of 22 Dec 2026 and the lobby's design file. He confirmed
 * the game artwork can be shown, and that operators rearrange the lobby in a
 * back office the team built and he reviewed.
 * Quote no live figures, and claim no launch.
 */
const C = 'media/casino/';

const casino = {
  layout: 'show',
  title: 'Casino redesign',
  summary: 'A casino lobby made of widgets. Operators can rearrange it in a back office our team built, without waiting for a developer.',
  role: 'Product Design Manager',
  team: '2 designers, 1 product owner, 1 developer',
  company: 'WA Technology',
  when: 'Work started in early 2026',

  link: { href: 'https://igaming-design-system.vercel.app/casino', label: 'Try the casino', name: 'Demo', note: 'Working demo of the lobby', badge: 'Try it', image: { src: 'media/casino/themed.webp', width: 1600, height: 1000 } },

  /* Up to 5. icon: goal, live, role, brand or result (js/views/show.js). */
  facts: [
    { icon: 'goal', label: 'Goal', value: 'Let operators run their own lobby' },
    { icon: 'role', label: 'My role', value: 'Led two designers, designed core widgets, reviewed the back office' },
    { icon: 'brand', label: 'Built as', value: "One template, any operator's brand" },
    { icon: 'result', label: 'Result', value: 'Finding a game is 20 to 30% faster' },
  ],

  /* The back office demo (js/views/operator.js). The real one also schedules
     collections and switches single games on and off for each brand. */
  operator: {
    heading: 'Be the operator',
    text: 'Our back office lets operators change the lobby without a developer. Here is a small version to try.',
    widgets: [
      { name: 'Top 10 games', src: `${C}widget-top-10.webp`, width: 800, height: 220 },
      { name: 'New this week', src: `${C}widget-new.webp`, width: 800, height: 190 },
      { name: 'Something wicked', src: `${C}widget-themed.webp`, width: 800, height: 253 },
      { name: 'Jackpots', src: `${C}widget-jackpots.webp`, width: 800, height: 208 },
      { name: 'Video spotlight', src: `${C}widget-spotlight.webp`, width: 800, height: 287 },
    ],
  },

  /* The carousel, in order. */
  shots: [
    // Figma widgets and game art. Titles, order and jackpot sums are sample data.
    { kind: 'image', src: `${C}spotlight.webp`, phone: { src: `${C}spotlight-phone.webp`, width: 1050, height: 1440 }, width: 2000, height: 1393,
      alt: 'Two lobby widgets, one above the other: a video spotlight with three games beside it, then a numbered top 10 row. Both open with the same header, a title and two arrows.',
      caption: 'Every widget opens with the same header' },
    { kind: 'image', src: `${C}rows.webp`, phone: { src: `${C}rows-phone.webp`, width: 1050, height: 1500 }, width: 2200, height: 1419,
      alt: 'The five shapes a game row can take, each filled with game art: single square, double square, single wide, double wide and vertical.',
      caption: 'Game rows come in five shapes' },
    { kind: 'image', src: `${C}jackpots.webp`, phone: { src: `${C}jackpots-phone.webp`, width: 1050, height: 1368 }, width: 1312, height: 1476,
      alt: 'The jackpots widget: diamond, gold, silver and bronze cards, each with its prize and three games.',
      caption: 'Jackpots get a widget of their own' },
    { kind: 'image', src: `${C}themed.webp`, phone: { src: `${C}themed-phone.webp`, width: 1050, height: 1440 }, width: 2000, height: 1256,
      alt: 'A themed widget, with a large 3 Witches banner and smaller game tiles over a painted night forest, above a plain row of new games.',
      caption: 'A themed widget breaks up the rows' },
    { kind: 'image', src: `${C}theme-teal.webp`, width: 900, height: 1770,
      alt: 'The lobby on a phone in the default teal theme: a jackpot widget with four prize tiers, then a top 10 row.',
      caption: 'The lobby on a phone' },
    { kind: 'image', src: `${C}search-casino.webp`, width: 900, height: 1770,
      alt: 'The search screen on a phone. Typing "olym" finds two games, Gates of Olympus 1000 and 1000 Olympus Rivals.',
      caption: 'Casino search: "olym" returns slots, not Olympique Marseille' },
    { kind: 'image', src: `${C}search-sports.webp`, width: 900, height: 1770,
      alt: 'Sportsbook search on a phone. Typing "Galatasaray" shows their next two matches with odds, then three competitions.',
      caption: 'Sports search finds matches and leagues' },
    { kind: 'image', src: `${C}filter.webp`, width: 900, height: 1770,
      alt: 'The game filter on a phone, open over the lobby, with tabs for provider, volatility and RTP. A note under the volatility tab says low means frequent wins and smaller payouts.',
      caption: 'Filters explain volatility in plain words' },
    { kind: 'placeholder', width: 1032, height: 781,
      alt: 'The back office screen where an operator rearranges the lobby widgets',
      caption: 'Our back office, which I reviewed [TODO]' },
    { kind: 'placeholder', width: 540, height: 1062,
      alt: 'Recording of the casino lobby in motion',
      caption: 'The lobby in motion [TODO]' },
  ],

  /* Eduardo's account (26 and 28 Dec 2026), against the legacy casino. */
  results: {
    heading: 'Compared with the legacy casino',
    metrics: [
      { value: '20 to 30%', label: 'faster to find a game' },
    ],
    note: 'Timed by our team.',
    items: [
      { title: 'Search helps before you type', text: 'One tap shows recently played and featured games. Results then appear with each letter.' },
      { title: 'Less waiting', text: 'The whole casino loads much faster than before, so players reach a game sooner.' },
      { title: 'Easier to scan', text: "Each game's name and provider sit outside the artwork, which our tests found easier to scan." },
      { title: 'Themed rows of games', text: 'Moving sideways with an arrow was a flaw in the legacy casino. Themed rows of thumbnails fixed it.' },
    ],
  },

  /* What shaped it: up to 5, below the carousel. The why, not the what. */
  insights: [
    { title: 'Breaking up the wall of thumbnails', text: 'Most casino lobbies are an endless grid of games. Video spotlights, jackpot cards and top 10 rows let operators surface key games without burying them.' },
    { title: 'Desk research set the direction', text: "Direct player testing wasn't possible in this market, so we audited leading casino lobbies to benchmark navigation, search and filtering." },
    { title: 'One component at a time', text: 'We worked in sprints, mostly in Figma, and a developer built every component in React with Claude Code.' },
    { title: 'One lobby for every brand', text: "Each operator's colours and font come from our design system, so nobody redraws the lobby.", link: { slug: 'igaming-design-system', label: 'Try a brand colour' } },
  ],

  /* Why this, not that: one decision and its trade-off, below the insights. From content/stories. */
  decision: {
    title: 'Two searches, not one for the whole site',
    why: 'People look for a game and a match in different ways. Splitting the search also helps results load faster.',
    cost: 'People have to be in the right section before they search.',
  },
};

export default casino;
