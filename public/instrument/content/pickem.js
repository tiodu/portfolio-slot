/*
 * Pick'em, case study 01. Eduardo owns this copy: edit freely.
 * Facts come from his live case study (eduardodesouza.me, Dec 2026).
 * Nothing here is invented: gaps are [TODO]. Block types: see README.md.
 */
const M = 'media/pickem/';

/* Pizza Logic, drawn: eight layers, darkest at the bottom. The swatches
   are the Radix Mauve dark scale with the purple accent, for
   illustration only. */
const layers = [
  ['08', 'Overlay', 'Scrims and sheets over everything'],
  ['07', 'Accent', 'Selected picks, primary actions'],
  ['06', 'Icon &amp; Text', 'Content that sits on any layer'],
  ['05', 'High Contrast', 'Chips and badges that must pop'],
  ['04', 'Elevated', 'Drawers and the bet slip'],
  ['03', 'Surface', 'Player cards and panels'],
  ['02', 'Base', 'Lists and page sections'],
  ['01', 'Background', 'The darkest step, the page itself'],
];
const pizza = `
<figure class="pz">
  <div class="pz-stack" aria-hidden="true">
    ${layers.map(([n], i) => `<span class="pz-layer" style="--i:${7 - i}" data-n="${n}"></span>`).join('')}
  </div>
  <ol class="pz-key" reversed>
    ${layers.map(([n, name, use]) => `<li><span class="pz-n">${n}</span><span class="pz-name">${name}</span><span class="pz-use">${use}</span></li>`).join('')}
  </ol>
  <figcaption>Each layer steps one level lighter than the one under it. Swatches are illustrative, from the Radix Mauve dark scale. Example uses: [TODO] confirm.</figcaption>
</figure>`;

/* Launch, as a path rather than dates: the dates are a gap. */
const path = `
<ol class="pk-path">
  <li><span class="pk-step">01</span><strong>Benchmark</strong><span>DraftKings Pick 6, PrizePicks, Underdog Fantasy</span></li>
  <li><span class="pk-step">02</span><strong>Design and playtest</strong><span>Screen by screen, tested internally</span></li>
  <li class="is-live"><span class="pk-step">03</span><strong>Live with F12</strong><span>Brazil, as Chute Certo</span></li>
  <li><span class="pk-step">04</span><strong>Next operators</strong><span>Manat365, Poligon, SpinPokio</span></li>
</ol>`;

export default {
  title: "WA Fantasy Pick'em",
  summary: 'A white-label Pick\'em engine any sportsbook can plug in and make its own. I led the design, from the first benchmark to the launch in Brazil.',
  role: 'Product Design Manager',
  year: '2024',
  team: '3 designers, 1 PM, 6 engineers',
  platform: 'B2B white label, delivered as an iFrame through casino aggregators',
  scope: 'UX direction, design system architecture, internal playtesting and iteration',
  styles: 'css/cases/pickem.css',
  links: [
    { href: 'https://f12.bet.br/modules/pickem/', label: 'See it live: F12 Chute Certo' },
    { href: 'https://affpapa.com/affpapa-awards-2024/sports-provider-of-the-year/', label: 'Sports Provider of the Year 2024' },
  ],

  cover: {
    size: 'page',
    src: `${M}promo.mp4`, poster: `${M}promo.webp`, width: 1280, height: 720,
    alt: 'Pick\'em on a phone: player cards with More and Less buttons, turning in 3D.',
  },

  sections: [
    {
      type: 'stats',
      items: [
        { value: '9', label: 'months, from benchmark to launch' },
        { value: '84 → 44', label: 'tokens to theme a new operator, after the reduction Pick\'em started' },
        { value: '4', label: 'operators: F12 live, three more in the pipeline' },
        { value: '2024', label: 'Sports Provider of the Year, AffPapa' },
      ],
    },

    {
      type: 'text', anchor: 'context', toc: 'Context', heading: 'Context',
      lead: 'Sportsbooks were built for a different fan.',
      body: [
        'Most were designed for desktop, for experienced bettors, and for markets priced in decimal odds. The modern fan follows LeBron or Messi rather than a team, and they were largely ignored.',
        'B2C disruptors like Underdog Fantasy and PrizePicks had shown that one binary choice, More or Less, could bring in an entirely new audience. No B2B version existed. Our opportunity was the first white-label Pick\'em engine that any operator could plug in and own.',
      ],
    },
    {
      type: 'video', size: 'column', frame: 'phone',
      src: `${M}navigation.mp4`, poster: `${M}navigation.webp`, width: 540, height: 1136,
      alt: 'Screen recording of Pick\'em on a phone: scrolling the board, switching sports, opening a player.',
      caption: 'General navigation: the board, sports tabs and player cards.',
    },

    {
      type: 'text', anchor: 'benchmark', toc: 'Benchmark', heading: 'Benchmark',
      lead: 'Learn from the B2C leaders, then build the B2B version.',
      body: [
        'We ran a competitive analysis of the leading B2C products. DraftKings Pick 6 shaped our navigation and the hierarchy of the player card. PrizePicks had perfected the high-velocity bet slip: fast, frictionless, hard to put down.',
        'We did not copy either. We kept what worked and designed a version native to B2B: fully themeable, and delivered as an iFrame through the casino aggregators operators already use.',
      ],
    },
    {
      type: 'image', size: 'wide', src: `${M}benchmark.webp`, width: 1145, height: 606,
      alt: 'Reference screens from DraftKings Pick 6, PrizePicks and Underdog Fantasy, side by side.',
      caption: 'Reference screens: DraftKings Pick 6, PrizePicks and Underdog Fantasy.',
    },

    {
      type: 'text', anchor: 'iteration', toc: 'Iteration', heading: 'Design iteration',
      lead: 'A game at every touchpoint, never a financial product.',
      body: [
        'Several sprints of exploration, internal playtesting and iteration followed. We built the library screen by screen: player cards, bet slips, multiplier displays, outcome states. Each component was tested internally before we moved to the next.',
      ],
    },
    {
      type: 'pair',
      items: [
        { src: `${M}player-select.mp4`, poster: `${M}player-select.webp`, width: 540, height: 1062, frame: 'phone',
          alt: 'Screen recording: picking basketball players from the board.', caption: 'Picking players: one tap per card.' },
        { src: `${M}bet-option.mp4`, poster: `${M}bet-option.webp`, width: 540, height: 1062, frame: 'phone',
          alt: 'Screen recording: the entry slip, choosing between Power Play and Flex Play and setting a stake.', caption: 'The entry slip: Power Play or Flex Play, then the stake.' },
      ],
    },
    {
      type: 'image', size: 'full', src: `${M}library.webp`, width: 1600, height: 900,
      alt: 'The Pick\'em component library on a dark canvas: player cards, More and Less buttons, entry slips, Power Play and Flex Play panels.',
      caption: 'The library: player cards, slips, multipliers and outcome states, on the purple default theme.',
    },

    {
      type: 'list', anchor: 'decisions', toc: 'Decisions', heading: 'Key decisions',
      items: [
        { title: 'White label from day one',
          body: 'Pick\'em was a B2B product, so it had to wear any operator\'s brand. Multi-brand scale was a requirement, not a later phase.' },
        { title: 'Radix colours, Mauve neutrals, one purple accent',
          body: 'We built on Radix UI colours, with Mauve as the neutral base and purple as the primary accent, so every theme started from an accessible scale.' },
        { title: 'Pizza Logic for depth',
          body: 'The interface stacks layers, panels and drawers. We gave depth one rule, so contrast held on every brand. More below.' },
        { title: 'Delivered as an iFrame',
          body: 'Shipping through the casino aggregators operators already used meant no new integration for them to build.' },
      ],
    },

    {
      type: 'text', anchor: 'pizza-logic', toc: 'Pizza Logic', heading: 'Pizza Logic',
      lead: 'The bottom layer is the darkest. Each topping is one step lighter.',
      body: [
        'Pick\'em has many overlapping layers, panels and drawers. To keep depth and contrast consistent on any white-label theme, we coined Pizza Logic: the bottom layer uses the darkest Radix surface tokens, and each component stacked on top steps one level lighter up the scale. WCAG-compliant contrast at every depth, on every brand.',
      ],
    },
    { type: 'html', wide: true, html: pizza },
    {
      type: 'pair',
      items: [
        { src: `${M}theme-default.webp`, width: 360, height: 632, frame: 'phone',
          alt: 'Pick\'em in the default purple theme: soccer player cards with More and Less buttons.', caption: 'Default theme, purple accent.' },
        { src: `${M}theme-f12.webp`, width: 360, height: 632, frame: 'phone',
          alt: 'The same screen in the F12 green theme.', caption: 'The same screen, themed for F12.' },
      ],
    },

    {
      type: 'text', anchor: 'tokens', toc: 'Tokens', heading: 'Token architecture',
      lead: 'Pick\'em made the token problem impossible to ignore.',
      body: [
        'Our first framework needed 84 tokens to style a new white label. The complexity Pick\'em added became the catalyst for a token reduction I led across the company, down to a 44-token semantic layer that supports fast operator onboarding without breaking.',
        '<a href="#/work/belloa-design-system">Read the Belloa Design System case study →</a>',
      ],
    },
    {
      type: 'video', size: 'wide',
      src: `${M}desktop.mp4`, poster: `${M}desktop.webp`, width: 1280, height: 720,
      alt: 'Screen recording of Pick\'em on desktop: the board with the entry slip docked on the right.',
      caption: 'The same system on desktop, slip docked to the right.',
    },

    {
      type: 'text', anchor: 'launch', toc: 'Launch', heading: 'Launch',
      lead: 'First live with F12 in Brazil, as Chute Certo.',
      body: [
        'F12, our main Brazilian client, struggled to move casino players into its sportsbook: a 5% drop in that cross-sell funnel. Chute Certo was built to bridge it: familiar enough for casino players, engaging enough to keep them.',
        'With the foundation live, Pick\'em moved into the pipeline for Manat365 in Azerbaijan, Poligon in Turkey and SpinPokio in Australia.',
      ],
    },
    { type: 'html', wide: true, html: path },
    {
      type: 'image', size: 'wide', src: `${M}ice.webp`, width: 800, height: 600,
      alt: 'The WA Technology booth at the ICE convention, seen from above an escalator, with Pick\'em on the screens.',
      caption: 'Pick\'em on the WA Technology booth at ICE.',
    },

    {
      type: 'text', anchor: 'outcome', toc: 'Outcome', heading: 'Outcome',
      lead: 'Sports Provider of the Year 2024, at the AffPapa awards.',
      body: [
        'The award belongs to a cross-functional team: designers, engineers and product leads working closely for nine months. My part ran across the whole lifecycle, from the first UX direction and the design system architecture to internal playtesting and iteration.',
        '[TODO] Results after launch, if you can share them: cross-sell, entries or retention on Chute Certo.',
      ],
    },
    {
      type: 'pair',
      items: [
        { src: `${M}filters.mp4`, poster: `${M}filters.webp`, width: 540, height: 1062, frame: 'phone',
          alt: 'Screen recording: filtering the board by competition and team.', caption: 'Filters by competition and team.' },
        { src: `${M}open-entries.mp4`, poster: `${M}open-entries.webp`, width: 540, height: 1062, frame: 'phone',
          alt: 'Screen recording: the list of open entries with stakes and potential payouts.', caption: 'Open entries, tracked in one list.' },
      ],
    },
  ],
};
