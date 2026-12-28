/*
 * Part of the Radix colour scales (@radix-ui/colors 3.0.0, MIT, copyright 2021 Radix),
 * for the brand colour picker (js/views/brand-colour.js).
 *
 * accents: step 9 of each scale, its purest colour, the same in light and dark,
 * and the grey Radix pairs with it. Gold is left out: beside bronze it reads as the
 * same colour, and 24 fill the picker's rows.
 */
export const accents = [
  { name: 'tomato', solid: '#e54d2e', grey: 'mauve' },
  { name: 'red', solid: '#e5484d', grey: 'mauve' },
  { name: 'ruby', solid: '#e54666', grey: 'mauve' },
  { name: 'crimson', solid: '#e93d82', grey: 'mauve' },
  { name: 'pink', solid: '#d6409f', grey: 'mauve' },
  { name: 'plum', solid: '#ab4aba', grey: 'mauve' },
  { name: 'purple', solid: '#8e4ec6', grey: 'mauve' },
  { name: 'violet', solid: '#6e56cf', grey: 'mauve' },
  { name: 'iris', solid: '#5b5bd6', grey: 'slate' },
  { name: 'indigo', solid: '#3e63dd', grey: 'slate' },
  { name: 'blue', solid: '#0090ff', grey: 'slate' },
  { name: 'sky', solid: '#7ce2fe', grey: 'slate' },
  { name: 'cyan', solid: '#00a2c7', grey: 'slate' },
  { name: 'teal', solid: '#12a594', grey: 'sage' },
  { name: 'mint', solid: '#86ead4', grey: 'sage' },
  { name: 'jade', solid: '#29a383', grey: 'sage' },
  { name: 'green', solid: '#30a46c', grey: 'sage' },
  { name: 'grass', solid: '#46a758', grey: 'olive' },
  { name: 'lime', solid: '#bdee63', grey: 'olive' },
  { name: 'yellow', solid: '#ffe629', grey: 'sand' },
  { name: 'amber', solid: '#ffc53d', grey: 'sand' },
  { name: 'orange', solid: '#f76b15', grey: 'sand' },
  { name: 'brown', solid: '#ad7f58', grey: 'sand' },
  { name: 'bronze', solid: '#a18072', grey: 'sand' },
];

/* Steps by job: 1 page, 2 card, 4 quiet button, 11 quiet text, 12 text. */
export const greys = {
  mauve: {
    light: { page: '#fdfcfd', card: '#faf9fb', soft: '#eae7ec', softInk: '#65636d', ink: '#211f26' },
    dark: { page: '#121113', card: '#1a191b', soft: '#2b292d', softInk: '#b5b2bc', ink: '#eeeef0' },
  },
  slate: {
    light: { page: '#fcfcfd', card: '#f9f9fb', soft: '#e8e8ec', softInk: '#60646c', ink: '#1c2024' },
    dark: { page: '#111113', card: '#18191b', soft: '#272a2d', softInk: '#b0b4ba', ink: '#edeef0' },
  },
  sage: {
    light: { page: '#fbfdfc', card: '#f7f9f8', soft: '#e6e9e8', softInk: '#5f6563', ink: '#1a211e' },
    dark: { page: '#101211', card: '#171918', soft: '#272a29', softInk: '#adb5b2', ink: '#eceeed' },
  },
  olive: {
    light: { page: '#fcfdfc', card: '#f8faf8', soft: '#e7e9e7', softInk: '#60655f', ink: '#1d211c' },
    dark: { page: '#111210', card: '#181917', soft: '#282a27', softInk: '#afb5ad', ink: '#eceeec' },
  },
  sand: {
    light: { page: '#fdfdfc', card: '#f9f9f8', soft: '#e9e8e6', softInk: '#63635e', ink: '#21201c' },
    dark: { page: '#111110', card: '#191918', soft: '#2a2a28', softInk: '#b5b3ad', ink: '#eeeeec' },
  },
};
