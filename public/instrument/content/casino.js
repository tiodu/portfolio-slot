/*
 * Casino, case study 03. Eduardo owns this copy: edit freely.
 * Show-first layout: see "The show layout" in README.md.
 * Nothing here is invented: gaps are [TODO]. Facts are from Eduardo's
 * answers of 22 Dec 2026 and the lobby's design file. The studios' game
 * artwork and logos are blurred in every screen: they are not ours to show.
 */
const C = 'media/casino/';

const casino = {
  layout: 'show',
  title: 'Casino',
  summary: 'A casino lobby made of widgets, so operators can change the page without waiting for a developer.',
  role: 'Product Design Manager',
  team: '2 designers, 1 product owner, 1 developer',
  company: 'WA Technology',

  /* Up to 5. icon: goal, live, role, brand or result (js/views/show.js). */
  facts: [
    { icon: 'goal', label: 'Goal', value: 'Let operators run their own lobby' },
    { icon: 'live', label: 'Status', value: 'Working component demo, not launched' },
    { icon: 'role', label: 'My role', value: 'Led two designers, then designed it hands-on' },
    { icon: 'brand', label: 'Built as', value: 'One template, any operator’s brand' },
    { icon: 'result', label: 'Result', value: '[TODO] what the demo proved' },
  ],

  /* The carousel, in order. */
  shots: [
    { kind: 'image', src: `${C}spotlight.webp`, fit: 'contain', width: 1032, height: 781,
      alt: 'Two lobby widgets, one above the other: a video spotlight with three games beside it, then a numbered top 10 row. Both open with the same header, a title and two arrows. The game artwork is blurred.',
      caption: 'Every widget opens with the same header' },
    { kind: 'themes', frame: 'phone', width: 360, height: 708,
      options: [
        { src: `${C}theme-teal.webp`, label: 'Teal', alt: 'The lobby on a phone in the default teal theme: a jackpot widget with four prize tiers, then a top 10 row.' },
        { src: `${C}theme-yellow.webp`, label: 'Yellow', alt: 'The same lobby in a yellow and purple theme.' },
      ],
      caption: 'Same lobby, any operator’s brand' },
    { kind: 'image', src: `${C}rows.webp`, fit: 'contain', width: 1032, height: 795,
      alt: 'Two game rows on desktop: a single line of square tiles, then a double line. The design has five row shapes: single and double square, single and double wide, and vertical. The game artwork is blurred.',
      caption: 'Game rows come in five shapes' },
    { kind: 'image', src: `${C}jackpots.webp`, fit: 'contain', width: 780, height: 468,
      alt: 'The jackpots widget: a colour card for each game studio, with the top prize and three games on it. Logos and artwork are blurred.',
      caption: 'Jackpots get a widget of their own' },
    { kind: 'image', frame: 'phone', src: `${C}search-casino.webp`, width: 360, height: 708,
      alt: 'Casino search on a phone. Typing “olym” shows a grid of games only, drawn as grey tiles. One search for the whole site would mix Gates of Olympus, a slot, with Olympique Marseille, a football club.',
      caption: 'Two searches: “olym” finds games here' },
    { kind: 'image', frame: 'phone', src: `${C}search-sports.webp`, width: 360, height: 708,
      alt: 'Sportsbook search on a phone. Typing “Galatasaray” shows their next match with its odds, then three competitions.',
      caption: 'Sports search finds matches and leagues' },
    { kind: 'image', frame: 'phone', src: `${C}filter.webp`, width: 360, height: 708,
      alt: 'The game filter on a phone, with tabs for provider, volatility and RTP. Volatility is explained in plain words: low means frequent wins and smaller payouts.',
      caption: 'Filters explain volatility in plain words' },
    { kind: 'placeholder', width: 1032, height: 781,
      alt: 'The screen where an operator reorders the lobby widgets',
      caption: 'Where operators reorder the lobby [TODO]' },
    { kind: 'placeholder', frame: 'phone', width: 540, height: 1062,
      alt: 'Recording of the casino lobby in the working demo',
      caption: 'The lobby in motion [TODO]' },
  ],
};

export default casino;
