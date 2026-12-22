/*
 * EXPERIMENT: Pick'em told by showing it. The text-led page is pickem.js.
 *
 * One file, two readers: scripts/site/show.mjs turns this object into
 * work/pickem-show.html (for people) and work/pickem-show.md (for AI
 * agents and anyone who wants the file). Edit here, never in those two.
 *
 * Copy follows the Fantasy draft of 22 Dec 2026, not yet approved by
 * Eduardo. Nothing is invented. Anything holding [TODO] shows as a gap on
 * the page and is left out of the .md. Captions stay under 48 characters,
 * so they hold one line on a phone: the build fails if one is longer.
 */
const P = 'media/pickem/';
const F = 'media/free-to-play/';

const pickemShow = {
  slug: 'pickem-show',
  original: 'pickem',                       // the page this is a variant of
  title: 'Pick’em',
  summary: 'A fantasy game that betting sites run under their own brand. Pick a player, say More or Less.',
  role: 'Product Design Manager',
  team: '3 designers, 1 product manager, 6 engineers',
  company: 'WA Technology',
  link: { href: 'https://f12.bet.br/modules/pickem/', label: 'See it live' },

  /* 3 to 5. Each has to stand on its own. */
  impact: [
    { value: 'Live', label: 'in Brazil with F12 since late 2025, as Chute Certo' },
    { value: '0 to 1', label: 'my first product from a blank page' },
    { value: 'Lead', label: 'on design, from the first benchmark to launch' },
    { value: '3 games', label: 'on one design system' },
    { value: '[TODO]', label: 'one result after launch' },
  ],

  groups: [
    {
      rows: [
        [{ kind: 'video', src: `${P}promo.mp4`, poster: `${P}promo.webp`, white: true, width: 1280, height: 720,
          alt: 'Pick’em on a phone turning in 3D: player cards with More and Less buttons, then the lineup.',
          caption: 'One card, one player, one question' }],
      ],
    },
    {
      heading: 'How it plays',
      rows: [
        [
          { kind: 'video', frame: 'phone', src: `${P}player-select.mp4`, poster: `${P}player-select.webp`, width: 540, height: 1062,
            alt: 'Picking basketball players from the board. Each More or Less adds a pick, and the bar at the bottom goes from 12x to 20x to 40x.',
            caption: 'Every pick raises the top payout' },
          { kind: 'video', frame: 'phone', src: `${P}bet-option.mp4`, poster: `${P}bet-option.webp`, width: 540, height: 1062,
            alt: 'The lineup screen, switching between Power Play, where all three picks must be correct, and Flex Play, where two of three is enough.',
            caption: 'Power Play needs all. Flex forgives a miss' },
          { kind: 'video', frame: 'phone', src: `${P}open-entries.mp4`, poster: `${P}open-entries.webp`, width: 540, height: 1062,
            alt: 'The list of open entries. One opens to show each player’s progress towards the number.',
            caption: 'Open an entry to follow each player' },
        ],
      ],
    },
    {
      heading: 'The whole product',
      rows: [
        [{ kind: 'video', src: `${P}desktop.mp4`, poster: `${P}desktop.webp`, white: true, width: 1280, height: 720,
          alt: 'Pick’em on desktop: the board of player cards with the lineup docked on the right.',
          caption: 'On desktop, the lineup docks to the right' }],
        [
          { kind: 'video', frame: 'phone', src: `${P}navigation.mp4`, poster: `${P}navigation.webp`, width: 540, height: 1136,
            alt: 'Scrolling the board on a phone, then opening the lineup.',
            caption: 'From the board to the lineup' },
          { kind: 'video', frame: 'phone', src: `${P}filters.mp4`, poster: `${P}filters.webp`, width: 540, height: 1062,
            alt: 'Opening the filters and choosing a match from a list grouped by competition.',
            caption: 'Filter by match or team' },
        ],
        [{ kind: 'image', src: `${P}library.webp`, width: 1600, height: 900,
          alt: 'The Pick’em component library on a dark canvas: player cards, More and Less buttons, entry slips, Power Play and Flex Play panels.',
          caption: 'The component library behind it' }],
      ],
    },
    {
      heading: 'Any operator’s brand',
      rows: [
        [{ kind: 'wipe', frame: 'phone', width: 360, height: 632,
          before: { src: `${P}theme-default.webp`, label: 'Default', alt: 'Pick’em in the default purple theme.' },
          after: { src: `${P}theme-f12.webp`, label: 'F12', alt: 'The same Pick’em screen in the F12 green theme.' },
          caption: 'Same screen, two brands. Drag to compare' }],
      ],
    },
    {
      heading: 'Out in the world',
      rows: [
        [
          { kind: 'placeholder', width: 800, height: 600,
            alt: 'Recording of Chute Certo on F12’s live site',
            caption: 'Chute Certo, live on F12 [TODO]' },
          { kind: 'image', src: `${P}ice.webp`, width: 800, height: 600,
            alt: 'The WA Technology booth at the ICE convention, seen from an escalator, with Pick’em on the screens.',
            caption: 'On the WA Technology booth at ICE' },
        ],
      ],
    },
    {
      heading: 'Then, two free games',
      rows: [
        [
          { kind: 'video', frame: 'card', src: `${F}reveal.webm`, poster: `${F}reveal-poster.webp`, width: 720, height: 780,
            alt: 'Player Reveals athlete cards scrolling past, each with a kit, a name, a club and a country.',
            caption: 'Player Reveals: the card is the game' },
          { kind: 'image', frame: 'phone', src: `${F}predict6-entry.webp`, width: 510, height: 1011,
            alt: 'Predict 6 on a phone: a countdown, then a score picker for each match.',
            caption: 'Predict 6: six scores before the round' },
          // predict6-results.webp is left out: it shows other studios' slot artwork.
        ],
      ],
    },
  ],

  lesson: {
    heading: 'What I got wrong',
    text: 'I went straight to high fidelity and skipped testing. We redid the same player card sprint after sprint.',
  },
};

export default pickemShow;
