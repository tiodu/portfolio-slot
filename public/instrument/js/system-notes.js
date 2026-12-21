/*
 * The words on the design system page: one plain note per token or
 * component. Names and notes only, never values. The values come from the
 * CSS at runtime (js/live-tokens.js), so a note can be out of date but a
 * number cannot. A name that no longer exists in the CSS warns in the console.
 */

export const colours = {
  page: [
    ['--paper', 'The page itself.'],
    ['--paper-2', 'One step off the page: pressed buttons, hover, images still loading.'],
    ['--ink', 'Main text and icons in use.'],
    ['--ink-2', 'Quieter text: captions, labels, dates.'],
    ['--rule', 'Hairlines between rows. See-through, so it works on any background.'],
    ['--accent', 'The signal orange: the lever knob and the focus ring.'],
    ['--accent-ink', 'The orange for small text, tuned to stay readable.'],
    ['--graphite', 'The frame around a reel face. The same in both themes.'],
  ],
  // [token, note, what the cabinet reads when the token is not set]
  machine: [
    ['--machine-paper', 'Reel faces.', '--paper'],
    ['--machine-ink', 'Numerals on the reels.', '--ink'],
    ['--machine-accent', 'Hazard stripes and the floor light.', '--accent'],
    ['--machine-accent-2', 'Edge strips, indicator lights and the lever knob.', '--accent-2'],
  ],
};

/* Each sample wears the real class, and the page measures the result.
   [name, sample text, class, note, tokens it reads] */
export const type = [
  ['Name', 'Eduardo de Souza', 'name', 'My name at the top of each page.', '--font-helvetica'],
  ['Body', 'Every pull lands a case study.', 'sys-body', 'Paragraphs and rows.', '--font-body'],
  ['Caption', 'Every pull lands a case study.', 'caption', 'Small print beside the machine.', '--font-body'],
  ['Label', 'Work', 'label', 'Section headings.', '--text-mono, --font-label'],
  ['Lead', 'Every pull lands a case study.', 'cs-lead', 'Opening lines in a case study.', '--text-lead, --font-lead'],
  ['Title', 'RoadReady', 'cs-title', 'Case study titles.', '--text-h, --font-display'],
  ['Numeral', '04', 'cs-numeral', 'The number that flies from the reel to the case study. The reel uses the same face, so the two match.', '--text-numeral, --reel-tracking'],
];

export const space = {
  steps: [
    ['--s-1', 'Between things that belong together.'],
    ['--s-2', 'The default gap.'],
    ['--s-3', 'Between groups.'],
    ['--s-4', 'Around the machine and between cards.'],
    ['--s-5', 'Between sections.'],
    ['--s-6', 'Between sections of a case study. Grows with the window.'],
  ],
  layout: [
    ['--column', 'The width of the home column.'],
    ['--col-pad', 'Space either side of the column.'],
    ['--gutter', 'Space either side of a case study.'],
    ['--measure', 'The widest a case study paragraph gets.'],
  ],
};

export const eases = {
  standard: 'The default, for hover and small changes.',
  push: 'The camera moving into the reel. Hesitates, commits, lands softly.',
  pull: 'The camera pulling back out.',
  flip: 'The numeral flying from the reel to the page.',
  settle: 'Content arriving.',
  exit: 'Content leaving, speeding up as it goes.',
};

export const durations = {
  stagger: 'The delay between one item arriving and the next.',
  canvasFade: 'The machine fading to show the page.',
  pageOut: 'A page leaving.',
  calm: 'The crossfade that replaces movement under reduced motion.',
  holdOnWin: 'The pause on a landed reel before the camera moves.',
  reveal: 'Content arriving on a page.',
  flip: 'The numeral in flight.',
  spinMin: 'The shortest time the reels spin.',
  dolly: 'The camera moving into the reel.',
};
