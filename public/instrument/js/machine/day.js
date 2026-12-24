/*
 * The day cabinet: what the home machine is in light mode. A slot machine
 * that had a baby with an 80s all-in-one desktop computer: beige plastic,
 * reels behind a sloped screen opening, a disk slot, a striped mark.
 * The pair to night.js. Its reel colours are the --machine-* tokens that
 * light mode sets in css/pages.css.
 *
 * body.lift stands the machine on a taller chin: the reels keep their core
 * position on the cabinet and the whole cabinet is raised, so the floor is
 * at -lift and base.height is where the front shell starts.
 */
const helvetica = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const PUTTY = '#cbc6ba';

export const day = {
  name: 'day',
  studio: 'daylight',           // a white room with a window on the left (studio.js)
  cabinet: {
    body: { style: 'compact', width: 3.36, height: 3.74, depth: 1.84, lift: 0.6, fasciaInset: 0.04, fasciaRadius: 0.1 },
    window: { style: 'tube', width: 2.68, height: 1.52 },
    finish: { body: { preset: 'moulded', color: '#b9b4a8' }, fascia: { preset: 'moulded', color: PUTTY } },
    decals: { font: '"Helvetica Neue", Helvetica, Arial, sans-serif', weight: 500, grille: 'none', ink: '#4a4638', nameplate: false, rule: false, smallPrint: false, words: false },
    base: { style: 'compact', height: -0.32 },
    indicators: { style: 'led', xs: [-1.3, -1.04, -0.78, -0.52], y: 0.86, off: '#4a2a1c' },
    lever: { knob: 'ball', guard: 'none', mount: 'boss', out: 0.26, finish: { preset: 'moulded', color: '#b9b4a8' } },
    shadow: { style: 'cast' },
    frame: { fit: 'compact' },
  },
  tokens: { 'font-display': helvetica, 'font-body': helvetica, 'font-label': helvetica, 'display-weight': 500 },   // the fonts the stage waits for
};
