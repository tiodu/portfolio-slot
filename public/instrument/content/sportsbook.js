/*
 * Sportsbook, case study 02. Eduardo owns this copy: edit freely.
 * Show-first layout: see "The show layout" in README.md.
 * Facts are Eduardo's (22 Dec 2026). Nothing went live, so there is no
 * result to show: the page says so. Screens are the Figma designs, cropped,
 * with their sample data. Gaps are [TODO].
 */
const S = 'media/sportsbook/';

const sportsbook = {
  layout: 'show',
  title: 'Sportsbook',
  summary: 'A sportsbook template for betting operators, built around live betting: find a match, read the odds, place the bet, track it.',
  role: 'Product Design Manager',
  company: 'WA Technology',

  facts: [
    { icon: 'goal', label: 'Goal', value: 'Make live betting clear on a phone' },
    { icon: 'live', label: 'Status', value: 'Working React demo, not launched' },
    { icon: 'role', label: 'My role', value: 'Design lead, in Figma and Claude Code' },
    { icon: 'brand', label: 'Built as', value: 'White label, any operator’s brand' },
  ],

  shots: [
    { kind: 'image', frame: 'phone', src: `${S}betslip-multiple.webp`, width: 720, height: 1292,
      alt: 'The betslip with six picks in one multiple bet, from football, tennis and basketball. Each pick shows the selection, its odds, the market and the match.',
      caption: 'Every sport follows the same three lines' },
    { kind: 'image', frame: 'phone', src: `${S}in-play-tennis.webp`, width: 720, height: 1146,
      alt: 'Live tennis matches with odds for the current game, the next game and the server. One price is green with an up arrow, one is red with a down arrow, and one is selected.',
      caption: 'Arrows show which way the odds moved' },
    { kind: 'themes', frame: 'phone', width: 720, height: 1240,
      options: [
        { src: `${S}home-default.webp`, label: 'Default', alt: 'Featured and live matches on the sportsbook home page, in the default green theme.' },
        { src: `${S}home-brand.webp`, label: 'Operator', alt: 'The same home page in an operator’s yellow and purple theme.' },
      ],
      caption: 'Same screen, any operator’s brand' },
    { kind: 'image', frame: 'phone', src: `${S}odds-changed.webp`, width: 720, height: 860,
      alt: 'A pick in the betslip marked Odds changed, with an up arrow beside the new price. The button reads Accept odds and place bet.',
      caption: 'If the odds move, the player decides' },
    { kind: 'image', frame: 'phone', src: `${S}suspended.webp`, width: 720, height: 832,
      alt: 'A suspended pick, struck through but still in the betslip. The bet button is disabled and reads Remove suspended selections.',
      caption: 'A suspended pick never just disappears' },
    { kind: 'image', frame: 'phone', src: `${S}keypad.webp`, width: 712, height: 1264,
      alt: 'The betslip with its own number pad open under the bet button, and quick stakes of 25, 50 and 100 lira.',
      caption: 'A built-in keypad for the stake' },
    { kind: 'image', frame: 'phone', src: `${S}my-bets.webp`, width: 720, height: 1569,
      alt: 'My Bets, with tabs for Open, Cash Out, Live and Settled. Two open bets each show the stake, the possible return and a cash-out button.',
      caption: 'Track a bet, or cash out in one tap' },
    { kind: 'placeholder', frame: 'phone', width: 540, height: 1062,
      alt: 'Recording of the working demo, from home page to placed bet',
      caption: 'The working demo, recorded [TODO]' },
  ],

  /* What shaped it: up to 5, below the carousel. The why, not the what. */
  insights: [
    { title: 'Live betting led the design', text: 'Players in our market bet while the match is on, so the live screens mattered most.' },
    { title: 'A betslip that keeps the match in view', text: 'It floats on a phone and docks to the right on desktop, so players can build a multiple while they follow the live game.' },
    { title: 'One structure for every bet type', text: 'I documented the bet types with Claude as a shared reference, so each pick reads the same way in every sport.' },
    { title: 'Design and code in parallel', text: 'We prototyped flows in Claude Code to test them, and used Figma to explore and refine the interface.' },
  ],
};

export default sportsbook;
