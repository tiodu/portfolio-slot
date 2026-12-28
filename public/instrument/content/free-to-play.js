/*
 * Free to Play Fantasy Games Library: the case page.
 * Source: Eduardo's live-site copy (eduardodesouza.me/projects/free-to-play),
 * tightened, British English, no em dashes. Facts only; gaps are [TODO].
 * Eduardo owns the final copy: edit freely, the page renders whatever is here.
 */
const M = 'media/free-to-play';

const freeToPlay = {
  styles: 'css/cases/free-to-play.css',
  summary: 'A white-label library of free-to-play fantasy games for B2B operators, led by <strong>Player Reveals</strong> and <strong>Predict 6</strong>. Built on the Belloa design system, so any operator can launch a game under its own brand.',
  team: '2 designers, 1 PM, 4 engineers, over 6 months',
  platform: 'White-label fantasy games, inside sportsbook and casino platforms',
  scope: 'Two game formats, their visual language, and the shared components behind them',

  cover: {
    src: `${M}/reveal-components.webp`, width: 1600, height: 900,
    alt: 'Player Reveals components on a dark canvas: athlete cards, a round countdown, progress checks and a "Prediction placed" confirmation.',
    caption: 'Player Reveals, the component set: athlete cards, round countdown, progress and confirmation states.',
  },

  sections: [
    {
      type: 'stats',
      items: [
        { value: '2', label: 'game formats shipped: Player Reveals and Predict 6' },
        { value: '6 months', label: 'with 2 designers, 1 PM and 4 engineers' },
        { value: '0', label: 'bespoke engineering work per operator brand' },
      ],
    },
    {
      type: 'text',
      heading: 'The problem', anchor: 'problem', toc: 'Problem',
      lead: 'Operators pay heavily to acquire players, then watch engagement fall away between big sporting events.',
      body: [
        "Free-to-play games keep casual audiences coming back: low stakes, easy to share, no deposit needed. WA Technology had no game of its own to offer, so operators were stitching together third-party tools that didn't match their brand and couldn't be customised at scale.",
      ],
    },
    {
      type: 'text',
      heading: 'The brief',
      body: [
        'Build a library of white-label free-to-play formats that any operator could launch quickly. Every game had to theme through the Belloa design system, run inside existing sportsbook and casino platforms, and be fun to play. Two formats would lead the library: Player Reveals and Predict 6.',
      ],
    },
    {
      type: 'text',
      heading: 'Player Reveals', anchor: 'player-reveals', toc: 'Player Reveals',
      lead: 'A card-flip prediction game. The reveal is the hook.',
      body: [
        'Before a match, players see a set of athlete cards face down and predict whether each player will hit a stat threshold: goals, assists or points. Then the card flips and shows the outcome. It borrows the pull of collectible cards, where opening the pack is the best part.',
        'The reveal had to feel earned. We explored peel, flip and shatter before settling on a clean 3D flip that reads as final without overworking the transition. The stat under the card had to stay legible in that moment.',
      ],
    },
    {
      type: 'video', size: 'column',
      src: `${M}/reveal.webm`, poster: `${M}/reveal-poster.webp`, width: 580, height: 780,
      alt: 'Athlete cards scrolling past one by one: Erling Haaland, Ollie Watkins, Evanilson, Jordan Henderson, Kaoru Mitoma.',
      caption: 'The athlete deck in motion. Each card carries a kit, a name, and the club, position and country.',
    },
    {
      type: 'text',
      heading: 'Design direction',
      body: [
        'Both games had to stand as products in their own right, not features bolted onto a sportsbook. The visual language rests on athlete photography, a strong type hierarchy and sport-coded colour.',
        'The dark surface system from <a href="#/work/pickem">Pick\'em</a> carried over. That kept the <a href="#/work/igaming-design-system">Belloa</a> token architecture intact while each operator put its own brand on top.',
      ],
    },
    {
      type: 'image', size: 'column',
      src: `${M}/reveal-cards.webp`, width: 620, height: 272,
      alt: 'Three athlete cards side by side: Erling Haaland, Mo Salah and Cole Palmer, each with country, position and club.',
      caption: 'Card faces. One template, any squad.',
    },
    {
      type: 'text',
      heading: 'An AI feedback loop',
      body: [
        'We used generative tools to prototype visual variations of the card states and reveal animations. Explorations that would have taken days took hours.',
        'None of it was production-ready. What it bought was earlier alignment: stakeholders reacted to concrete options instead of abstract direction, and the conversation moved on to trade-offs, which is where the real design decisions get made.',
      ],
    },
    {
      type: 'text',
      heading: 'Predict 6', anchor: 'predict-6', toc: 'Predict 6',
      lead: 'Six fixtures, six predictions, one entry before kick-off.',
      body: [
        'A pre-match prediction game with a long history in football. It is familiar enough to keep acquisition cost low and structured enough to bring players back every week.',
        'We built it as a modular template. The fixture feed, entry form, results screen and leaderboard are separate components that operators can mix and configure.',
      ],
    },
    {
      type: 'pair',
      items: [
        {
          src: `${M}/predict6-entry.webp`, width: 454, height: 906,
          alt: 'Predict 6 entry screen on a phone: a round countdown and fixtures with plus and minus score pickers, and a "Save your predictions" button.',
          caption: 'Entry: a score for each fixture, before the round closes.',
        },
        {
          src: `${M}/predict6-results.webp`, width: 510, height: 1011,
          alt: 'Predict 6 after entry: "Prediction entered", the countdown, all six picks in a grid, and the prize tiers.',
          caption: 'Entered: the countdown, all six picks at a glance, and an edit route.',
        },
      ],
    },
    {
      type: 'image', size: 'wide',
      src: `${M}/predict6-components.webp`, width: 1600, height: 900,
      alt: 'Predict 6 components: fixture score pickers, live and full-time result cards in neutral, correct and incorrect states, a round history menu and the countdown.',
      caption: 'Predict 6 components, including the live, correct and incorrect result states.',
    },
    {
      type: 'list',
      heading: 'One library, not two games',
      lead: 'Designing both games in parallel showed where they overlapped. We pulled those parts out into reusable components that now sit in the Belloa library, ready for any future free-to-play format.',
      items: [
        { title: 'Entry confirmation', body: 'One pattern for confirming a prediction, in every format.' },
        { title: 'Result states', body: 'One way to show how a prediction did, shared by both games.' },
        { title: 'Leaderboard', body: 'One leaderboard, configured per game rather than rebuilt.' },
      ],
    },
    {
      type: 'text',
      heading: 'Getting buy-in',
      body: [
        'Free-to-play earns no direct revenue, so it was a harder sell internally than a conversion product. The case rested on retention and cross-sell: operators who kept players engaged between live events saw higher lifetime value. [TODO] A real figure for this, or soften the claim.',
        'What landed it was framing the library as infrastructure, not a feature. Not two games, but the base of a retention toolkit. The question changed from whether it was worth building to how fast it could reach operators.',
      ],
    },
    {
      type: 'list',
      heading: 'Outcome', anchor: 'outcome', toc: 'Outcome',
      items: [
        { title: 'Two formats shipped', body: 'Player Reveals and Predict 6.' },
        { title: 'Shared parts in Belloa', body: 'Entry, result and leaderboard patterns, available to every future format.' },
        { title: 'No bespoke work per client', body: 'Deployed across multiple operator brands with no custom engineering for each one. [TODO] Which operators, if they can be named.' },
        { title: 'A library, not a one-off', body: 'The foundation for an ongoing free-to-play library.' },
      ],
    },
    {
      type: 'text',
      heading: 'Looking back',
      lead: "Retention products don't need to be complex. They need to be fast, familiar and fun.",
      body: [
        'Building on Belloa meant two finished games without reinventing the design system, and a set of parts the next format starts from.',
      ],
    },
  ],
};

export default freeToPlay;
