/*
 * iGaming Design System, case study. It was called Belloa until Dec 2026.
 * Eduardo owns this copy: edit freely.
 * Show-first layout: see "The show layout" in README.md.
 * Nothing here is invented: gaps are [TODO]. Facts come from Eduardo's own
 * account (22 and 28 Dec 2026), from counting the variables in his Figma file,
 * and from igaming-design-system.vercel.app (111 components, 22 pages
 * on 29 Dec 2026: version 0.9.0 merged twelve components into others).
 */
const B = 'media/igaming-design-system/';

const belloa = {
  layout: 'show',
  title: 'iGaming Design System',
  summary: "One design system for sportsbook, casino and fantasy. A screen is designed once, then takes on any operator's brand.",
  role: 'Product Design Manager',
  team: '3 designers, 2 product managers, 3 engineers',
  company: 'WA Technology',

  link: { href: 'https://igaming-design-system.vercel.app/', label: 'Read the documentation', name: 'Documentation', note: '111 components, 22 pages', badge: 'Docs', image: { src: 'media/igaming-design-system/docs-home.webp', width: 1600, height: 1000 } },

  /* Up to 5. icon: goal, live, role, brand or result (js/views/show.js). */
  facts: [
    { icon: 'goal', label: 'Goal', value: 'One system for merged companies' },
    { icon: 'role', label: 'My role', value: 'Made the case, then led the design' },
    { icon: 'brand', label: 'Built for', value: 'Any brand, in light and dark' },
    { icon: 'live', label: 'In code', value: 'Built in React with our PM' },
    { icon: 'result', label: 'Result', value: 'Colour tokens cut down to 44' },
  ],

  /* The carousel, in order. Screens of igaming-design-system.vercel.app, 29 Dec 2026.
     The demo's teams and prices are made up. No casino screens: they show real studios' artwork. */
  shots: [
    { kind: 'image', src: `${B}docs-home.webp`, phone: { src: `${B}docs-home-phone.webp`, width: 1050, height: 1508 }, width: 1600, height: 1000,
      alt: 'The home page of the documentation site. It says that a sportsbook, a casino or both can be built from the same 111 React components and 22 ready-made pages, in the colours of any brand.',
      caption: 'The documentation site for designers and developers' },
    { kind: 'image', src: `${B}brands.webp`, width: 1200, height: 1850,
      alt: 'The same match card and Place bet button in six brands: teal, violet, indigo, lime, crimson and amber.',
      caption: 'One card in six of the many brands it can take' },
    { kind: 'image', src: `${B}sportsbook-teal.webp`, width: 975, height: 1950,
      alt: 'A sportsbook home page on a phone in the global theme, teal on dark: search, a live match banner, sports and featured matches.',
      caption: 'A sportsbook built from the coded parts' },
    { kind: 'image', src: `${B}sportsbook-crimson.webp`, width: 975, height: 1950,
      alt: 'The same sportsbook page in a crimson brand and light mode. The layout has not changed.',
      caption: 'The same page in another brand, in light mode' },
    { kind: 'image', src: `${B}brand-controls.webp`, width: 1600, height: 1000,
      alt: 'The sportsbook on a desktop in amber, with a panel open. The panel has a slider for the brand colour, one for the neutral, and a switch for the dark theme.',
      caption: 'Slide to a colour and the whole product follows' },
    { kind: 'image', src: `${B}show-components.webp`, width: 1600, height: 1000, stack: true,
      alt: 'The sportsbook with Show components switched on. The match card under the pointer has a blue outline and its name, MatchCard.',
      caption: 'Point at any part to see which component it is' },
    { kind: 'image', src: `${B}docs-components.webp`, phone: { src: `${B}docs-components-phone.webp`, width: 1050, height: 1400 }, width: 1600, height: 1000,
      alt: 'The Components page: 111 components in sportsbook, casino and shared groups, each with a live preview.',
      caption: 'Every component, with a live preview' },
    { kind: 'image', src: `${B}docs-anatomy.webp`, phone: { src: `${B}docs-anatomy-phone.webp`, width: 1050, height: 1399 }, width: 1600, height: 1000,
      alt: 'The MatchCard page. A drawing names each part of the card: crest, team, score, price, status and extras.',
      caption: 'Each page names the parts of its component' },
    { kind: 'image', src: `${B}docs-colours.webp`, phone: { src: `${B}docs-colours-phone.webp`, width: 1050, height: 1400 }, width: 1600, height: 1000,
      alt: 'The Colours page. Each colour has a name for its job, such as surface-page or content-primary, and its value.',
      caption: 'Every colour is named for its job' },
    { kind: 'image', src: `${B}docs-pages.webp`, phone: { src: `${B}docs-pages-phone.webp`, width: 1050, height: 1400 }, width: 1600, height: 1000,
      alt: 'The Pages page: 22 ready-made screens, with In play, Competition and Match in view.',
      caption: '22 ready-made pages to start from' },
    { kind: 'placeholder', width: 1280, height: 720,
      alt: 'Image of the first audit, with components collected from every product',
      caption: 'The audit it started from [TODO]' },
  ],

  results: {
    heading: 'The system in numbers',
    metrics: [
      { value: '44', label: 'colour tokens, after two rounds of cuts' },
      { value: '111', label: 'React components' },
      { value: '22', label: 'ready-made pages' },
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
