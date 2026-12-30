/*
 * Concept: one drawing, two renderers. The numerals are bitmaps, typed out
 * below like an old screen font. The reel's shader reads them as a tiny
 * texture and the case study page draws them as an SVG, so the number that
 * lands in the machine is the number at the top of the page, pixel for pixel,
 * whatever fonts a device has.
 */
const DIGITS = {
  0: '..####.. .######. ##....## ##....## ##....## ##....## ##....## ##....## ##....## ##....## .######. ..####..',
  1: '...## ..### ##### ##.## ...## ...## ...## ...## ...## ...## ...## ...##',
  2: '..####.. .######. ##....## ##....## ......## .....### ....###. ..###... .###.... ###..... ######## ########',
  3: '..####.. .######. ##....## ......## ......## ...####. ...####. ......## ......## ##....## .######. ..####..',
  4: '.....##. ....###. ...####. ..##.##. ..##.##. .##..##. ##...##. ######## ######## .....##. .....##. .....##.',
  5: '######## ######## ##...... ##...... ######.. #######. ......## ......## ......## ##....## .######. ..####..',
  6: '..####.. .######. ##....## ##...... ##.###.. #######. ###...## ##....## ##....## ##....## .######. ..####..',
  7: '######## ######## ......## .....##. .....##. ....##.. ....##.. ...##... ...##... ..##.... ..##.... ..##....',
  8: '..####.. .######. ##....## ##....## ##....## .######. .######. ##....## ##....## ##....## .######. ..####..',
  9: '..####.. .######. ##....## ##....## ##....## ##...### .####### ..###.## ......## ##....## .######. ..####..',
};
// Small signs in the same pixels, for the demo button (views/show.js).
const SIGNS = {
  play: '#.... ##... ###.. ####. ##### ####. ###.. ##... #....',
  docs: '#####.. #...##. #...### #.....# #.###.# #.....# #.###.# #.....# #######',
  out: '..###### ......## .....#.# ....#..# ...#...# ..#..... .#...... #.......',
};
const GAP = '..';

// The pixels of a whole reel face, and the row its numeral starts on.
export const FACE = { across: 34, down: 29, top: 7 };

/** '01' as rows of '#' and '.', all the same length. */
export function pixelRows(text) {
  const digits = [...text].map((d) => DIGITS[d].split(' '));
  return digits[0].map((_, y) => digits.map((d) => d[y]).join(GAP));
}

/** Where the numeral lies on a reel face, in fractions of the face. */
export function pixelBox(text) {
  const rows = pixelRows(text), left = Math.floor((FACE.across - rows[0].length) / 2);
  return { x: left / FACE.across, y: FACE.top / FACE.down, w: rows[0].length / FACE.across, h: rows.length / FACE.down };
}

/** The numeral for the page. Its size is set in CSS: --px is the side of one pixel. */
export const pixelSvg = (text) => draw(pixelRows(text));
export const pixelSign = (name) => draw(SIGNS[name].split(' '));

function draw(rows) {
  const w = rows[0].length;
  const runs = rows.flatMap((row, y) => [...row.matchAll(/#+/g)].map((m) => `M${m.index} ${y}h${m[0].length}v1h-${m[0].length}z`));
  return `<svg viewBox="0 0 ${w} ${rows.length}" style="--w: ${w}; --h: ${rows.length}" shape-rendering="crispEdges" fill="currentColor"><path d="${runs.join('')}"/></svg>`;
}
