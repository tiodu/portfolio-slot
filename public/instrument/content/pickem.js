/*
 * Pick'em, case study 01. Eduardo owns this copy: edit freely.
 * Show-first layout: see "The show layout" in README.md.
 * Nothing here is invented: gaps are [TODO]. The opening line and the goal
 * are Eduardo's words (22 Dec 2026), tidied.
 */
const P = 'media/pickem/';
const F = 'media/free-to-play/';

const pickem = {
  layout: 'show',
  title: 'Pick’em',
  summary: 'An acquisition tool for sportsbooks. People new to betting get an easy way in: one player, one number, More or Less.',
  role: 'Product Design Manager',
  team: '3 designers, 1 product manager, 6 engineers',
  company: 'WA Technology',
  link: { href: 'https://f12.bet.br/modules/pickem/', label: 'See it live' },

  /* Up to 5. icon: goal, live, role, brand or result (js/views/show.js). */
  facts: [
    { icon: 'goal', label: 'Goal', value: 'Bring in new sportsbook players' },
    { icon: 'live', label: 'Live', value: 'With F12 in Brazil, since late 2025' },
    { icon: 'role', label: 'My role', value: 'Design lead, from zero to launch' },
    { icon: 'brand', label: 'Built as', value: 'White label, any operator’s brand' },
    { icon: 'result', label: 'Result', value: '[TODO] after launch' },
  ],

  /* The carousel, in order. fit: 'contain' keeps a wide screen whole. */
  shots: [
    { kind: 'video', src: `${P}promo.mp4`, poster: `${P}promo.webp`, white: true, width: 1280, height: 720,
      alt: 'Pick’em on a phone turning in 3D: player cards with More and Less buttons, then the lineup.',
      caption: 'One card, one player, one question' },
    { kind: 'video', frame: 'phone', src: `${P}player-select.mp4`, poster: `${P}player-select.webp`, width: 540, height: 1062,
      alt: 'Picking basketball players from the board. Each More or Less adds a pick, and the bar at the bottom goes from 12x to 20x to 40x.',
      caption: 'Every pick raises the top payout' },
    { kind: 'video', frame: 'phone', src: `${P}bet-option.mp4`, poster: `${P}bet-option.webp`, width: 540, height: 1062,
      alt: 'The lineup screen, switching between Power Play, where all three picks must be correct, and Flex Play, where two of three is enough.',
      caption: 'Flex Play forgives a miss' },
    { kind: 'themes', frame: 'phone', width: 360, height: 632,
      options: [
        { src: `${P}theme-default.webp`, label: 'Default', alt: 'Pick’em in the default purple theme.' },
        { src: `${P}theme-f12.webp`, label: 'F12', alt: 'The same Pick’em screen in the F12 green theme.' },
      ],
      caption: 'Same screen, any operator’s brand' },
    { kind: 'video', src: `${P}desktop.mp4`, poster: `${P}desktop.webp`, white: true, fit: 'contain', width: 1280, height: 720,
      alt: 'Pick’em on desktop: the board of player cards with the lineup docked on the right.',
      caption: 'On desktop, the lineup docks to the right' },
    { kind: 'video', frame: 'phone', src: `${P}open-entries.mp4`, poster: `${P}open-entries.webp`, width: 540, height: 1062,
      alt: 'The list of open entries. One opens to show each player’s progress towards the number.',
      caption: 'Open an entry to follow each player' },
    { kind: 'video', frame: 'phone', src: `${P}filters.mp4`, poster: `${P}filters.webp`, width: 540, height: 1062,
      alt: 'Opening the filters and choosing a match from a list grouped by competition.',
      caption: 'Filter by match or team' },
    { kind: 'image', src: `${P}library.webp`, width: 1600, height: 900,
      alt: 'The Pick’em component library on a dark canvas: player cards, More and Less buttons, entry slips, Power Play and Flex Play panels.',
      caption: 'The component library behind it' },
    { kind: 'placeholder', frame: 'phone', width: 540, height: 1062,
      alt: 'Recording of Chute Certo on F12’s live site',
      caption: 'Chute Certo, live on F12 [TODO]' },
    { kind: 'image', src: `${P}ice.webp`, width: 800, height: 600,
      alt: 'The WA Technology booth at the ICE convention, seen from an escalator, with Pick’em on the screens.',
      caption: 'On the WA Technology booth at ICE' },
    { kind: 'video', frame: 'card', src: `${F}reveal.webm`, poster: `${F}reveal-poster.webp`, width: 720, height: 780,
      alt: 'Player Reveals athlete cards scrolling past, each with a kit, a name, a club and a country.',
      caption: 'Same system, free game: Player Reveals' },
    // predict6-results.webp is left out: it shows other studios' slot artwork.
    { kind: 'image', frame: 'phone', src: `${F}predict6-entry.webp`, width: 510, height: 1011,
      alt: 'Predict 6 on a phone: a countdown, then a score picker for each match.',
      caption: 'Same system, free game: Predict 6' },
  ],

  /* What shaped it: up to 5, below the carousel. The why, not the what. */
  insights: [
    { title: 'Designed for people new to betting', text: 'Our instinct, shaped by conversations with industry leaders, was that a simpler game is an easier first step than a sportsbook.' },
    { title: 'From blank page to live product', text: 'With no earlier version to build on, I led the design from the first screens to launch with F12 in Brazil.' },
    { title: 'Star players work like brands', text: 'People recognise them at a glance, so every card leads with the athlete.' },
    { title: 'Jerseys solved the copyright problem', text: 'Where player photos weren’t an option, cards show vector jerseys, drawn in-house by my team under my direction.' },
    { title: 'Built alongside the design system', text: 'Both were designed at the same time, and two free games now use the same parts.' },
  ],
};

export default pickem;
