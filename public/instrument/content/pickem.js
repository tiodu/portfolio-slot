/*
 * Pick'em, case study 01. Eduardo owns this copy: edit freely.
 * Show-first layout: see "The show layout" in README.md.
 * Nothing here is invented: gaps are [TODO]. The opening line and the goal
 * are Eduardo's words (22 Dec 2026), tidied. The results are his (26 Dec 2026).
 * F12's site closed with Brazil's 2026 betting ban, so there is no live link.
 */
const P = 'media/pickem/';
const F = 'media/free-to-play/';

const pickem = {
  layout: 'show',
  title: "Pick'em",
  summary: 'An acquisition tool for sportsbooks. People new to betting get an easy way in: one player, one number, More or Less.',
  role: 'Product Design Manager',
  team: '3 designers, 1 product manager, 6 engineers',
  company: 'WA Technology',

  /* Up to 5. icon: goal, live, role, brand or result (js/views/show.js). */
  facts: [
    { icon: 'goal', label: 'Goal', value: 'Bring in new sportsbook players' },
    { icon: 'live', label: 'Ran', value: 'With F12 in Brazil, 2025 to 2026' },
    { icon: 'role', label: 'My role', value: 'Design lead, first screen to launch' },
    { icon: 'brand', label: 'Built as', value: "White label, any operator's brand" },
    { icon: 'result', label: 'Result', value: 'Deposits up 12% in the first month' },
  ],

  /* The carousel, in order. */
  shots: [
    { kind: 'video', src: `${P}promo.mp4`, poster: `${P}promo.webp`, width: 1280, height: 720,
      alt: "A tour of Pick'em on a 3D phone: choosing players, More or Less, Power Play or Flex Play, and past entries.",
      caption: 'Pick a player, then More or Less' },
    { kind: 'video', src: `${P}desktop.mp4`, poster: `${P}desktop.webp`, stack: true, width: 1152, height: 584,
      alt: "Pick'em on desktop: the board of player cards with the lineup docked on the right, switching to Power Play and setting the stake.",
      caption: 'On desktop, the lineup docks to the right' },
    { kind: 'video', src: `${P}player-select.mp4`, poster: `${P}player-select.webp`, width: 540, height: 1062,
      alt: 'Picking basketball players from the board. Each More or Less adds a pick, and the bar at the bottom goes from 12x to 20x to 40x.',
      caption: 'Every pick raises the top payout' },
    { kind: 'video', src: `${P}bet-option.mp4`, poster: `${P}bet-option.webp`, width: 540, height: 1062,
      alt: 'The lineup screen, switching between Power Play, where all three picks must be correct, and Flex Play, where two of three is enough.',
      caption: 'Flex Play forgives a miss' },
    { kind: 'image', src: `${P}theme-default.webp`, width: 360, height: 632,
      alt: "Pick'em in the default purple theme.",
      caption: "Pick'em in its default theme", briefMd: true },
    { kind: 'image', src: `${P}theme-f12.webp`, width: 360, height: 632,
      alt: "The same Pick'em screen in the F12 green theme.",
      caption: "The same screen in F12's brand", briefMd: true },
    { kind: 'placeholder', width: 540, height: 1062,
      alt: "Recording of Chute Certo on F12's site",
      caption: 'Chute Certo on F12 [TODO]' },
    { kind: 'image', src: `${P}ice.webp`, width: 800, height: 600,
      alt: "The WA Technology booth at the ICE convention, seen from an escalator, with Pick'em on the screens.",
      caption: 'On the WA Technology booth at ICE' },
    { kind: 'video', src: `${F}reveal.webm`, poster: `${F}reveal-poster.webp`, width: 580, height: 780,
      alt: 'Player Reveals athlete cards scrolling past, each with a kit, a name, a club and a country.',
      caption: 'Same system, free game: Player Reveals' },
    // predict6-results.webp is left out: it shows other studios' slot artwork.
    { kind: 'image', src: `${F}predict6-entry.webp`, width: 454, height: 906,
      alt: 'Predict 6 on a phone: a countdown, then a score picker for each match.',
      caption: 'Same system, free game: Predict 6' },
  ],

  /* Measured results only. An expected effect does not belong here. */
  results: {
    heading: 'Results with F12',
    metrics: [
      { value: '+12%', label: 'deposits in the first month' },
      { value: '+6%', label: 'traffic to F12' },
      { value: '4%', label: 'went on to bet on the sportsbook' },
    ],
    note: "Deposits are F12's total, so I can't credit all of the rise to Pick'em. The 4% bet on both in the same session.",
    items: [
      { title: "What I'd measure next", text: "Player satisfaction and retention. There wasn't time to track either." },
    ],
  },

  /* What shaped it: up to 5, below the carousel. The why, not the what. */
  insights: [
    { title: 'Designed for people new to betting', text: 'Operator feedback showed a simpler game is an easier first step than a full sportsbook.' },
    { title: 'Built from a blank page', text: 'With no earlier version to build on, I led the design through to launch with F12 in Brazil.' },
    { title: 'Star players work like brands', text: 'People recognise them at a glance, so every card leads with the athlete.' },
    { title: 'Vector kits solved the image rights problem', text: "Where player photos weren't licensed, my team drew vector kits in-house." },
    { title: 'Built alongside the design system', text: 'Every card and slip component fed straight into it, and two free-to-play games now reuse the same parts.' },
  ],

  /* Why this, not that: one decision and its trade-off, below the insights. From content/stories. */
  decision: {
    title: 'One question, not a list of markets',
    why: 'With no market menus or odds formats to learn first, someone new can start straight away.',
    cost: 'Experienced bettors get fewer options than in a sportsbook.',
  },
};

export default pickem;
