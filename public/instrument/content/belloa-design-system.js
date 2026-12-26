/*
 * Belloa Design System, case study. Eduardo owns this copy: edit freely.
 * Show-first layout: see "The show layout" in README.md.
 * Nothing here is invented: gaps are [TODO]. Facts come from Eduardo's own
 * account (22 Dec 2026) and from counting the variables in his Figma file.
 */
const B = 'media/belloa-design-system/';

const belloa = {
  layout: 'show',
  title: 'Belloa Design System',
  summary: "One design system for sportsbook, casino and fantasy. A screen is designed once, then takes on any operator's brand.",
  role: 'Product Design Manager',
  team: '3 designers, 2 product managers, 3 engineers',
  company: 'WA Technology',

  /* Up to 5. icon: goal, live, role, brand or result (js/views/show.js). */
  facts: [
    { icon: 'goal', label: 'Goal', value: 'One system for merged companies' },
    { icon: 'role', label: 'My role', value: 'Made the case, then led the design' },
    { icon: 'brand', label: 'Built for', value: 'Seven brands, in 12 colour themes' },
    { icon: 'result', label: 'Result', value: 'Colour tokens cut down to 44' },
    { icon: 'live', label: 'Template', value: 'Working React demo, not launched' },
  ],

  /* The carousel, in order. fit: 'contain' keeps a wide screen whole. */
  shots: [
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
    { kind: 'placeholder', width: 720, height: 1264,
      alt: 'Recording of one screen switching between brand themes',
      caption: 'One screen, switching brands [TODO]' },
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

  /* What shaped it: up to 5, below the carousel. The why, not the what. */
  insights: [
    { title: 'It started with a merger', text: 'Fantasy, sportsbook and casino each had their own tech stack, so I had to make the case for one system first.' },
    { title: 'Fewer colour tokens', text: 'Merging three products left us with overlapping palettes. Two rounds of cuts brought the system down to 44 semantic tokens.' },
    { title: "Shared colours weren't enough", text: 'Fields and buttons still drifted from screen to screen, so we defined shared patterns for them.' },
    { title: 'Agents handled the migration', text: 'Figma agents swapped shared components into existing screens across a few sprints.' },
  ],
};

export default belloa;
