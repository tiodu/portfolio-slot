/*
 * Part of the Radix colour scales (@radix-ui/colors 3.0.0, MIT, copyright 2021 Radix),
 * for the brand colour picker (js/views/brand-colour.js).
 *
 * accents: step 9 of each scale, its purest colour, the same in light and dark,
 * and the neutral Radix pairs with it. In hue order, so the strip reads as a
 * spectrum. Brown, bronze and gold are left out: they would break it.
 */
export const accents = [
  { name: 'tomato', solid: '#e54d2e', neutral: 'mauve' },
  { name: 'red', solid: '#e5484d', neutral: 'mauve' },
  { name: 'ruby', solid: '#e54666', neutral: 'mauve' },
  { name: 'crimson', solid: '#e93d82', neutral: 'mauve' },
  { name: 'pink', solid: '#d6409f', neutral: 'mauve' },
  { name: 'plum', solid: '#ab4aba', neutral: 'mauve' },
  { name: 'purple', solid: '#8e4ec6', neutral: 'mauve' },
  { name: 'violet', solid: '#6e56cf', neutral: 'mauve' },
  { name: 'iris', solid: '#5b5bd6', neutral: 'slate' },
  { name: 'indigo', solid: '#3e63dd', neutral: 'slate' },
  { name: 'blue', solid: '#0090ff', neutral: 'slate' },
  { name: 'cyan', solid: '#00a2c7', neutral: 'slate' },
  { name: 'sky', solid: '#7ce2fe', neutral: 'slate' },
  { name: 'mint', solid: '#86ead4', neutral: 'sage' },
  { name: 'teal', solid: '#12a594', neutral: 'sage' },
  { name: 'jade', solid: '#29a383', neutral: 'sage' },
  { name: 'green', solid: '#30a46c', neutral: 'sage' },
  { name: 'grass', solid: '#46a758', neutral: 'olive' },
  { name: 'lime', solid: '#bdee63', neutral: 'olive' },
  { name: 'yellow', solid: '#ffe629', neutral: 'sand' },
  { name: 'amber', solid: '#ffc53d', neutral: 'sand' },
  { name: 'orange', solid: '#f76b15', neutral: 'sand' },
];

/* solid: step 9. Then steps by job: 1 page, 2 card, 4 quiet button, 11 quiet text, 12 text. */
export const neutrals = [
  {
    name: 'gray', solid: '#8d8d8d',
    light: { page: '#fcfcfc', card: '#f9f9f9', soft: '#e8e8e8', softInk: '#646464', ink: '#202020' },
    dark: { page: '#111111', card: '#191919', soft: '#2a2a2a', softInk: '#b4b4b4', ink: '#eeeeee' },
  },
  {
    name: 'mauve', solid: '#8e8c99',
    light: { page: '#fdfcfd', card: '#faf9fb', soft: '#eae7ec', softInk: '#65636d', ink: '#211f26' },
    dark: { page: '#121113', card: '#1a191b', soft: '#2b292d', softInk: '#b5b2bc', ink: '#eeeef0' },
  },
  {
    name: 'slate', solid: '#8b8d98',
    light: { page: '#fcfcfd', card: '#f9f9fb', soft: '#e8e8ec', softInk: '#60646c', ink: '#1c2024' },
    dark: { page: '#111113', card: '#18191b', soft: '#272a2d', softInk: '#b0b4ba', ink: '#edeef0' },
  },
  {
    name: 'sage', solid: '#868e8b',
    light: { page: '#fbfdfc', card: '#f7f9f8', soft: '#e6e9e8', softInk: '#5f6563', ink: '#1a211e' },
    dark: { page: '#101211', card: '#171918', soft: '#272a29', softInk: '#adb5b2', ink: '#eceeed' },
  },
  {
    name: 'olive', solid: '#898e87',
    light: { page: '#fcfdfc', card: '#f8faf8', soft: '#e7e9e7', softInk: '#60655f', ink: '#1d211c' },
    dark: { page: '#111210', card: '#181917', soft: '#282a27', softInk: '#afb5ad', ink: '#eceeec' },
  },
  {
    name: 'sand', solid: '#8d8d86',
    light: { page: '#fdfdfc', card: '#f9f9f8', soft: '#e9e8e6', softInk: '#63635e', ink: '#21201c' },
    dark: { page: '#111110', card: '#191918', soft: '#2a2a28', softInk: '#b5b3ad', ink: '#eeeeec' },
  },
];
