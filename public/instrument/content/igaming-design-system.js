/*
 * iGaming Design System, case study. It was called Belloa until Dec 2026.
 * Eduardo owns this copy: edit freely.
 * Show-first layout: see "The show layout" in README.md.
 * Nothing here is invented: gaps are [TODO]. Facts come from Eduardo's own
 * account (22 and 28 Dec 2026), from counting the variables in his Figma file,
 * and from igaming-design-system.vercel.app (116 components, 10 pages).
 */
const B = 'media/igaming-design-system/';

const belloa = {
  layout: 'show',
  title: 'iGaming Design System',
  summary: "One design system for sportsbook, casino and fantasy. A screen is designed once, then takes on any operator's brand.",
  role: 'Product Design Manager',
  team: '3 designers, 2 product managers, 3 engineers',
  company: 'WA Technology',

  /* The sportsbook demo, not the casino one: that shows real studios' artwork. */
  link: { href: 'https://igaming-design-system.vercel.app/sportsbook', label: 'Try the sportsbook built with it' },

  /* Up to 5. icon: goal, live, role, brand or result (js/views/show.js). */
  facts: [
    { icon: 'goal', label: 'Goal', value: 'One system for merged companies' },
    { icon: 'role', label: 'My role', value: 'Made the case, then led the design' },
    { icon: 'brand', label: 'Built for', value: 'Any brand, in light and dark' },
    { icon: 'live', label: 'In code', value: 'Built in React with our PM' },
    { icon: 'result', label: 'Result', value: 'Colour tokens cut down to 44' },
  ],

  /* The carousel, in order. fit: 'contain' keeps a wide screen whole. */
  shots: [
    { kind: 'image', src: `${B}kit-sportsbook-phone.webp`, width: 975, height: 1950,
      alt: 'A sportsbook home page on a phone, built from the coded components: search, a live match banner, sports and featured matches. Teams and prices are made up.',
      caption: 'A sportsbook built from the coded parts' },
    { kind: 'image', src: `${B}kit-sportsbook.webp`, width: 1600, height: 1000,
      alt: 'The same sportsbook on a desktop, with a menu on the left, matches in the middle and the betslip on the right.',
      caption: 'The same parts on a desktop' },
    { kind: 'image', src: `${B}kit-components.webp`, width: 1600, height: 1000, stack: true,
      alt: 'The documentation site: a list of all 116 components, with live previews of the match card, featured match card and match header.',
      caption: 'Every component has its own page' },
    { kind: 'image', src: `${B}account-default.webp`, width: 720, height: 1264,
      alt: 'The account screen in the default theme, with teal buttons.',
      caption: 'The account screen in the default theme', briefMd: true },
    { kind: 'image', src: `${B}account-brand.webp`, width: 720, height: 1264,
      alt: "The same account screen in an operator's theme, with yellow buttons.",
      caption: 'The same screen in another brand', briefMd: true },
    // Redrawn from the Figma variables. Unlabelled: Eduardo to say if the brands can be named.
    { kind: 'image', src: `${B}themes.webp`, phone: { src: `${B}themes-phone.webp`, width: 1050, height: 1368 }, width: 1600, height: 723,
      alt: 'The same balance card and Deposit button in the colours of different brands, light and dark. Redrawn from the colour values in the design file.',
      caption: 'One card, in the colours of different brands' },
    { kind: 'image', src: `${B}tokens.webp`, phone: { src: `${B}tokens-phone.webp`, width: 1050, height: 1368 }, width: 1520, height: 1280,
      alt: 'The status colours: critical, success and warning, each with a foreground and a background, its purpose and its value in the dark theme.',
      caption: 'Every colour is named for its job' },
    { kind: 'image', src: `${B}buttons.webp`, phone: { src: `${B}buttons-phone.webp`, width: 1050, height: 1368 }, width: 1560, height: 1280,
      alt: 'The shared button in seven styles and three sizes, plus the disabled state. Shared parts like this one were swapped into every screen already designed.',
      caption: 'Shared parts, swapped into every screen' },
    { kind: 'image', src: `${B}dialog-delete.webp`, width: 900, height: 1580,
      alt: 'A pop-up over the account screen: a red bin icon, the title Delete account, a warning, then a red Delete button above Cancel.',
      caption: 'Pop-ups share one pattern' },
    { kind: 'image', src: `${B}dialog-limits.webp`, width: 900, height: 1580,
      alt: 'The same pop-up asking the player to set session limits, with a yellow warning icon and a green Confirm button.',
      caption: 'Only the icon, words and colour change' },
    { kind: 'placeholder', width: 1280, height: 720,
      alt: 'Image of the first audit, with components collected from every product',
      caption: 'The audit it started from [TODO]' },
  ],

  results: {
    heading: 'The system in numbers',
    metrics: [
      { value: '44', label: 'colour tokens, after two rounds of cuts' },
      { value: '116', label: 'React components' },
      { value: '10', label: 'full pages' },
    ],
  },

  /* The brand colour picker (js/views/brand-colour.js). start: a colour in js/radix-colors.js. */
  brand: {
    heading: 'Pick any brand colour',
    text: 'There is no fixed list of brands. Slide to a colour and a neutral, and the card follows.',
    start: 'teal',
  },

  /* What shaped it: up to 5, below the carousel. The why, not the what. */
  insights: [
    { title: 'It started with a merger', text: 'Fantasy, sportsbook and casino each had their own tech stack, so I had to make the case for one system first.' },
    { title: "Shared colours weren't enough", text: 'Fields and buttons still drifted from screen to screen, so we defined shared patterns for them.' },
    { title: 'Agents handled the migration', text: 'Figma agents swapped shared components into existing screens across a few sprints.' },
    { title: 'Then we built it in code', text: 'A system that lives only in Figma is half a system. Our PM and I built the other half in React, with a page of guidance for every component.' },
  ],

  /* Why this, not that: one decision and its trade-off, below the insights. From content/stories. */
  decision: {
    title: '44 colour tokens, not 84',
    why: 'Merging three products left us with overlapping palettes. After two rounds of cuts, a new brand has 44 colours to set.',
    cost: 'Each brand gets fewer places to be different.',
  },
};

export default belloa;
