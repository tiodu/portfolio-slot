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
  summary: 'One design system for sportsbook, casino and fantasy. A screen is designed once, then takes on any operator’s brand.',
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
    { kind: 'themes', frame: 'phone', width: 720, height: 1264,
      options: [
        { src: `${B}account-default.webp`, label: 'Default', alt: 'The account screen in the default theme, with teal buttons.' },
        { src: `${B}account-brand.webp`, label: 'Another brand', alt: 'The same account screen in an operator’s theme, with yellow buttons.' },
      ],
      caption: 'Same screen, another brand’s colours' },
    // Redrawn from the Figma variables. Unlabelled: Eduardo to say if the brands can be named.
    { kind: 'image', src: `${B}themes.webp`, fit: 'contain', width: 1600, height: 723,
      alt: 'The same balance card and Deposit button in 12 themes, light and dark. Redrawn from the colour values in the design file, where four of the seven brands were still in progress.',
      caption: 'One card, seven brands, 12 themes' },
    { kind: 'image', src: `${B}tokens.webp`, white: true, fit: 'contain', width: 1137, height: 804,
      alt: 'Documentation for the status colours: critical, success and warning, each with a purpose and its value in the dark theme.',
      caption: 'Every colour is named for its job' },
    { kind: 'image', src: `${B}buttons.webp`, width: 1412, height: 680,
      alt: 'The shared button in seven styles and four sizes, each with a disabled state. Shared parts like this one were swapped into every screen already designed.',
      caption: 'Shared parts, swapped into every screen' },
    { kind: 'image', src: `${B}dialogs.webp`, width: 727, height: 1092,
      alt: 'The pop-up pattern in desktop and phone sizes: success, delete, information and warning.',
      caption: 'One pop-up pattern, many messages' },
    { kind: 'image', src: `${B}dialog-desktop.webp`, fit: 'contain', width: 1584, height: 891,
      alt: 'The delete account pop-up open over the account page on desktop, with Cancel and Delete side by side.',
      caption: 'The pop-up in place on desktop' },
    { kind: 'image', frame: 'phone', src: `${B}dialog-phone.webp`, width: 720, height: 1416,
      alt: 'The same delete account pop-up on a phone, with Delete stacked above Cancel.',
      caption: 'On a phone, the buttons stack' },
    { kind: 'placeholder', frame: 'phone', width: 720, height: 1264,
      alt: 'Recording of one screen switching between brand themes',
      caption: 'One screen, switching brands [TODO]' },
    { kind: 'placeholder', width: 1280, height: 720,
      alt: 'Image of the first audit, with components collected from every product',
      caption: 'The audit it started from [TODO]' },
    { kind: 'image', frame: 'phone', src: 'media/pickem/theme-f12.webp', width: 360, height: 632,
      alt: 'Pick’em, a fantasy product designed alongside the system, in the F12 green theme.',
      caption: 'Pick’em, designed alongside the system' },
  ],

  /* What shaped it: up to 5, below the carousel. The why, not the what. */
  insights: [
    { title: 'It started with a merger', text: 'Fantasy, sportsbook and casino each had their own tech stack, so I had to make the case for one system first.' },
    { title: 'Fewer colour tokens', text: 'We began with too many. Two rounds of cuts brought them down to 44.' },
    { title: 'Shared colours weren’t enough', text: 'Fields and buttons still drifted from screen to screen, so we defined shared patterns for them.' },
    { title: 'Agents did the repetitive part', text: 'Figma agents swapped the shared patterns into every finished screen, in a couple of sprints.' },
  ],
};

export default belloa;
