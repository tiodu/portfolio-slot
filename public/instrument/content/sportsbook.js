/*
 * Sportsbook, case study 03. Eduardo owns this copy: edit freely.
 * Show-first layout: see "The show layout" in README.md.
 * Facts are Eduardo's (22 Dec 2026).
 * Quote no live figures, and claim no launch. Screens are the Figma designs, cropped,
 * with their sample data. Gaps are [TODO].
 */
const S = 'media/sportsbook/';

const sportsbook = {
  layout: 'show',
  title: 'Sportsbook redesign',
  summary: 'A white-label sportsbook template built around live betting: find a match, read the odds, place the bet, track it.',
  role: 'Product Design Manager',
  company: 'WA Technology',
  when: 'Work started in early 2026',

  link: { href: 'https://igaming-design-system.vercel.app/sportsbook', label: 'Try the sportsbook', name: 'Demo', note: 'Working demo, made-up teams', badge: 'Try it', image: { src: 'media/igaming-design-system/sportsbook-teal.webp', width: 975, height: 1950 } },

  facts: [
    { icon: 'goal', label: 'Goal', value: 'Make live betting clear on a phone' },
    { icon: 'role', label: 'My role', value: 'Design lead, in Figma and Claude Code' },
    { icon: 'brand', label: 'Built as', value: "White label, any operator's brand" },
    { icon: 'result', label: 'Result', value: 'Time to bet down from 12s to 7s' },
  ],

  shots: [
    // Figma screens. Teams, odds and sums are sample data, corrected so every bet adds up.
    { kind: 'image', src: `${S}live-betslip.webp`, width: 900, height: 1882,
      alt: 'Live football on a phone, with Arsenal at 2.05 selected. The betslip floats above the navigation as one slim bar, so the matches stay in view.',
      caption: 'The betslip floats, the game stays in view' },
    { kind: 'image', src: `${S}odds-changed.webp`, width: 900, height: 1882,
      alt: 'A pick in the betslip marked Odds changed, with an up arrow beside the new price. The button reads Accept odds and place bet.',
      caption: 'If the odds move, the player decides' },
    { kind: 'image', src: `${S}in-play-desktop.webp`, width: 2096, height: 1320,
      alt: 'Live football on desktop, with the betslip fixed on the right. Chelsea at 3.10 is selected in the list and sits first in the betslip.',
      caption: 'On desktop, it stays fixed on the right' },
    { kind: 'image', src: `${S}in-play-desktop-brand.webp`, stack: true, width: 2096, height: 1320,
      alt: "The same desktop screen in an operator's yellow and purple theme.",
      caption: "The same page in an operator's brand" },
    { kind: 'image', src: `${S}betslip-multiple.webp`, width: 900, height: 1882,
      alt: 'The betslip with four picks in one multiple bet, from football, tennis and basketball. Each pick shows the selection, its odds, the market and the match.',
      caption: 'Every sport follows the same three lines' },
    { kind: 'image', src: `${S}in-play-tennis.webp`, width: 900, height: 1958,
      alt: 'Live tennis matches with odds for the current game, the next game and the server. One price is green with an up arrow, one is red with a down arrow, and one is selected.',
      caption: 'Arrows show which way the odds moved' },
    { kind: 'image', src: `${S}home-default.webp`, width: 900, height: 1855,
      alt: 'The sportsbook home page in the default green theme: search, a banner, sports, featured matches and live matches.',
      caption: 'The default theme' },
    { kind: 'image', src: `${S}home-brand.webp`, width: 900, height: 1855,
      alt: "The same home page in an operator's yellow and purple theme.",
      caption: "The same screen in an operator's brand" },
    { kind: 'image', src: `${S}my-bets.webp`, width: 900, height: 1882,
      alt: 'A live match page with a My Bets tab. The first open bet shows the pick, the score, the stake, the possible return and a cash-out button.',
      caption: 'Track a bet, or cash out in one tap' },
    { kind: 'image', src: `${S}suspended.webp`, width: 900, height: 1882,
      alt: 'A suspended pick, struck through but still in the betslip. The bet button is disabled and reads Remove suspended selections.',
      caption: 'A suspended pick never disappears' },
    { kind: 'placeholder', width: 540, height: 1062,
      alt: 'Recording of the sportsbook, from home page to placed bet',
      caption: 'From home page to placed bet [TODO]' },
  ],

  /* Eduardo's figures (26 Dec 2026): the new template against the legacy template.
     Betslip abandonment was not measured, so it is never a result. */
  results: {
    heading: 'Compared with the legacy template',
    metrics: [
      { label: 'Average time to bet on over 2.5 goals', from: { name: 'Legacy', n: 12 }, to: { name: 'New', n: 7 }, unit: 's' },
    ],
    note: 'Timed by our team, over several runs.',
    items: [
      { title: 'Fewer steps to a bet', text: 'The legacy template sent players to the match page first. Now they scroll less, both down and sideways, and pages load faster.' },
      { title: 'Easier live bets and multiples', text: 'Both were design goals from the start, and the flow now takes less work.' },
      { title: 'Clearer odds changes', text: "The price shows when it moves, and it's clearer what to tap next." },
      { title: "What I'd measure next", text: 'Betslip abandonment. That needs real players.' },
    ],
  },

  /* What shaped it: up to 5, below the carousel. The why, not the what. */
  insights: [
    { title: 'Live betting led the design', text: 'Most players bet while the match is on, so the in-play screens came first.' },
    { title: 'A betslip that keeps the match in view', text: 'It floats on a phone and docks to the right on desktop, so players can build a multiple while they follow the live game.' },
    { title: 'One structure for every bet type', text: 'I documented every market format with Claude as a shared reference, so picks read the same way across football, tennis and basketball.' },
    { title: 'Design and code in parallel', text: 'We prototyped flows in Claude Code to test them, and used Figma to explore and refine the interface.' },
  ],

  /* Why this, not that: one decision and its trade-off, below the insights. From content/stories. */
  decision: {
    title: "Keep a suspended pick, don't remove it",
    why: 'If a pick vanished when its market closed, the player would wonder where it went. If the market reopens, it comes back.',
    cost: 'It takes up space in the slip while nobody can bet on it.',
  },
};

export default sportsbook;
