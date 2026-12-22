/*
 * The night cabinet: what the home machine turns into in dark mode.
 * The Command cabinet from the theme POC (PR #38): chamfered purple armour,
 * lime edge strips, hazard plates, a shoulder guard over the lever. Its
 * printed words are set in the page's Helvetica, and the reels keep the
 * page's numeral face (--reel-font), so only the object changes.
 *
 * Its colours come from the --machine-* tokens that dark mode sets in
 * css/pages.css; `tokens` here only names the fonts the stage should wait for.
 */
const helvetica = '"Helvetica Neue", Helvetica, Arial, sans-serif';

export const night = {
  name: 'night',
  field: { color: 'accent' },   // lands with octagon rings across the floor (field.js)
  cabinet: {
    body: { width: 3.2, height: 3.4, depth: 1.6, radius: 0.22, fasciaInset: 0.08, fasciaRadius: 0.16, corner: 'chamfer' },
    top: { shape: 'flat', rise: 0 },
    finish: { body: { preset: 'satin', color: '#2f1a52' }, fascia: { preset: 'satin', color: '#36205f' } },
    trim: {
      style: 'none',
      bezel: { from: 0.02, to: 0.13, height: 0.05, corner: 'chamfer', finish: { preset: 'satin', color: '#1b1622' } },
      edges: { segments: [[0.15, 1.1], [2.1, 3.25]], finish: { preset: 'satin', color: 'accent-2' } },
      grille: { x: 0, y: 0.86, r: 0.27, color: '#1e1729', ring: { preset: 'satin', color: '#2b1f3d' } },
      plates: [
        // Front, above the window: the caution plate, hazard stripes, a ridge.
        { face: 'front', points: [[-1.44, 2.9], [-0.62, 2.9], [-0.46, 3.06], [-0.62, 3.22], [-1.44, 3.22]], finish: { preset: 'satin', color: '#1b1622' } },
        { face: 'front', points: [[-1.5, 3.3], [-0.35, 3.3], [-0.2, 3.5], [-1.5, 3.5]], depth: 0.03, finish: { preset: 'satin', color: '#ffffff' }, pattern: { colors: ['accent', '#15111a'], period: 0.2 } },
        { face: 'front', points: [[0.7, 2.92], [1.44, 2.92], [1.44, 3.2], [0.88, 3.2]], depth: 0.03, finish: { preset: 'satin', color: '#ffffff' }, pattern: { colors: ['accent', '#15111a'], period: 0.16 } },
        { face: 'front', points: [[-0.38, 3.26], [0.5, 3.26], [0.62, 3.44], [-0.18, 3.44]], depth: 0.03, finish: { preset: 'satin', color: '#5a3592' } },
        // Front, below: lime lines round the grille.
        { face: 'front', points: [[-0.98, 1.12], [-0.9, 1.12], [-0.42, 0.6], [-0.5, 0.6]], depth: 0.02, finish: { preset: 'satin', color: 'accent-2' } },
        { face: 'front', points: [[0.9, 1.12], [0.98, 1.12], [0.5, 0.6], [0.42, 0.6]], depth: 0.02, finish: { preset: 'satin', color: 'accent-2' } },
        { face: 'front', points: [[-0.5, 0.56], [0.5, 0.56], [0.5, 0.6], [-0.5, 0.6]], depth: 0.02, finish: { preset: 'satin', color: 'accent-2' } },
        // Clamps on the base.
        { face: 'front', on: 1.32, points: [[-1.25, 0.03], [-0.7, 0.03], [-0.7, 0.17], [-1.25, 0.17]], depth: 0.03, finish: { preset: 'satin', color: '#141118' } },
        { face: 'front', on: 1.32, points: [[0.7, 0.03], [1.25, 0.03], [1.25, 0.17], [0.7, 0.17]], depth: 0.03, finish: { preset: 'satin', color: '#141118' } },
        // Left side: an orange slash and a fin above the top.
        { face: 'left', points: [[0.45, 0.35], [0.15, 0.35], [-0.35, 1.95], [-0.05, 1.95]], finish: { preset: 'satin', color: 'accent' } },
        { face: 'left', points: [[0.35, 3.1], [-0.35, 3.1], [-0.45, 3.95], [0.2, 3.75]], depth: 0.1, finish: { preset: 'satin', color: '#3a2163' } },
        { face: 'left', out: 0.1, points: [[0.2, 3.75], [0.35, 3.1], [0.42, 3.1], [0.27, 3.78]], depth: 0.02, finish: { preset: 'satin', color: 'accent-2' } },
        // Right side, below the lever: a darker armour plate with a lime edge.
        { face: 'right', points: [[0.55, 0.3], [-0.7, 0.3], [-0.7, 0.95], [-0.2, 1.05], [0.4, 0.95]], depth: 0.05, finish: { preset: 'satin', color: '#36205c' } },
        { face: 'right', out: 0.05, points: [[0.4, 0.95], [0.5, 0.95], [0.6, 0.35], [0.5, 0.35]], depth: 0.02, finish: { preset: 'satin', color: 'accent-2' } },
      ],
    },
    decals: {
      font: helvetica, weight: 700, grille: 'none', ink: '#d9d3e6', nameplate: false, rule: false, smallPrint: false,
      labels: [
        { text: 'CAUTION', x: -1.0, y: 3.06, size: 0.17, lift: 0.045 },
        { text: 'EMERGENCY', x: -1.0, y: 0.5, size: 0.15 },
        { text: 'REEL 01', x: 1.1, y: 0.5, size: 0.15 },
      ],
    },
    lights: { style: 'none', floor: { color: 'accent', width: 6.5, depth: 4, opacity: 0.45 } },
    base: {
      style: 'plinth', height: 0.2, overhang: 0.08, front: 1.32, finish: { preset: 'satin', color: '#2c1a4a' },
      tray: { width: 2.8, height: 0.1, inside: '#140d20' },
    },
    indicators: { style: 'led', color: 'accent-2' },
    lever: {
      knob: 'ball', out: 0.18, color: 'accent-2', finish: { preset: 'satin', color: '#1d1a22' },
      guard: 'shoulder', guardFinish: { preset: 'satin', color: '#3a2163' }, guardLift: 0.35, guardDepth: [-1.08, -0.74],
      guardShape: [[-0.05, 0.12], [0.25, 0.28], [0.5, 0.05], [0.54, -0.95], [0.47, -1.25], [0.43, -0.29], [-0.05, -0.22]],
      guardPanels: [
        { points: [[0.42, -0.02], [0.485, 0.02], [0.515, -0.78], [0.455, -0.6]], finish: { preset: 'satin', color: 'accent' } },
        { points: [[0.0, 0.1], [0.24, 0.24], [0.24, 0.18], [0.0, 0.05]], finish: { preset: 'satin', color: 'accent-2' } },
      ],
    },
  },
  tokens: { 'font-display': helvetica, 'font-body': helvetica, 'font-label': helvetica, 'display-weight': 500 },
};
