/*
 * iGaming Design System, case study. It was called Belloa until Dec 2026.
 * Eduardo owns this copy: edit freely.
 * Show-first layout: see "The show layout" in README.md.
 * Nothing here is invented: gaps are [TODO]. Facts come from Eduardo's own
 * account (22 and 28 Dec 2026), from counting the variables in his Figma file,
 * and from igaming-design-system.vercel.app (116 components, 10 pages).
 */
const B = 'media/belloa-design-system/';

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
    { icon: 'brand', label: 'Built for', value: 'Seven brands, in 12 colour themes' },
    { icon: 'live', label: 'In code', value: '116 React components, 10 full pages' },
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
      alt: 'The same balance card and Deposit button in 12 themes, light and dark. Redrawn from the colour values in the design file, where four of the seven brands were still in progress.',
      caption: 'One card, seven brands, 12 themes' },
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
      { value: '7', label: 'brands' },
      { value: '12', label: 'colour themes' },
    ],
  },

  /* One card in every brand. Values read from the Theming page of the design
     system, 28 Dec 2026. Brand 5 shares Global's colours: only its font differs. */
  brands: {
    heading: 'One card, seven brands',
    text: 'Pick a brand. The card stays the same: only its colours and font change.',
    items: [
      { name: 'Global', font: 'Inter',
        dark: { page: '#101211', card: '#171918', ink: '#edeef0', soft: '#f9fafb12', softInk: '#b0b4ba', action: '#145750', onAction: '#edeef0' },
        light: { page: '#fcfcfd', card: '#f1f3f5', ink: '#11181c', soft: '#0000000d', softInk: '#4b5156', action: '#207e73', onAction: '#fcfcfd' } },
      { name: 'Brand 1', font: 'Rubik',
        dark: { page: '#230d34', card: '#3d1b57', ink: '#dcd6e4', soft: '#8d55b666', softInk: '#f9fafba6', action: '#258ca0', onAction: '#fdfbe6' },
        light: { page: '#efeef1', card: '#ffffff', ink: '#1c1b1d', soft: '#0000001a', softInk: '#000000bf', action: '#4cc2d1', onAction: '#11383e' } },
      { name: 'Brand 2', font: 'Poppins',
        dark: { page: '#0e1420', card: '#0f1a34', ink: '#acbee2', soft: '#f9fafb12', softInk: '#f9fafba6', action: '#66f4ae', onAction: '#213cc1' },
        light: { page: '#e4eaf7', card: '#f5faff', ink: '#363a4a', soft: '#182e501a', softInk: '#000000bf', action: '#213cc1', onAction: '#66f4ae' } },
      { name: 'Brand 3', font: 'Poppins',
        dark: { page: '#0f1923', card: '#1b252f', ink: '#ffffff', soft: '#2b3947', softInk: '#8899a6', action: '#b6fa05', onAction: '#1b252f' },
        light: { page: '#ffffff', card: '#f8f9fa', ink: '#0f1923', soft: '#0000000d', softInk: '#2b3947', action: '#b6fa05', onAction: '#0f1923' } },
      { name: 'Brand 4', font: 'Poppins',
        dark: { page: '#070e1b', card: '#121928', ink: '#bccadf', soft: '#f9fafb12', softInk: '#f9fafba6', action: '#b60000', onAction: '#ffffff' },
        light: { page: '#ffffff', card: '#ebeef4', ink: '#293c5b', soft: '#4a6da826', softInk: '#000000bf', action: '#b60000', onAction: '#ffffff' } },
      { name: 'Brand 5', font: 'Open Sans',
        dark: { page: '#101211', card: '#171918', ink: '#edeef0', soft: '#f9fafb12', softInk: '#b0b4ba', action: '#145750', onAction: '#edeef0' },
        light: { page: '#fcfcfd', card: '#f1f3f5', ink: '#11181c', soft: '#0000000d', softInk: '#4b5156', action: '#207e73', onAction: '#fcfcfd' } },
      { name: 'Brand 6', font: 'Inter',
        dark: { page: '#080809', card: '#1e1e21', ink: '#e6e5e7', soft: '#f9fafb12', softInk: '#bbb9bf', action: '#ffba1a', onAction: '#090703' },
        light: { page: '#ffffff', card: '#f5f5f5', ink: '#111111', soft: '#f0f0f0', softInk: '#555555', action: '#ffba1a', onAction: '#111111' } },
    ],
  },

  /* What shaped it: up to 5, below the carousel. The why, not the what. */
  insights: [
    { title: 'It started with a merger', text: 'Fantasy, sportsbook and casino each had their own tech stack, so I had to make the case for one system first.' },
    { title: 'Fewer colour tokens', text: 'Merging three products left us with overlapping palettes. Two rounds of cuts brought the system down to 44 semantic tokens.' },
    { title: "Shared colours weren't enough", text: 'Fields and buttons still drifted from screen to screen, so we defined shared patterns for them.' },
    { title: 'Agents handled the migration', text: 'Figma agents swapped shared components into existing screens across a few sprints.' },
    { title: 'Then we built it in code', text: 'A system that lives only in Figma is half a system. A colleague and I built the other half in React, with a page of guidance for every component.' },
  ],
};

export default belloa;
