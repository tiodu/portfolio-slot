/*
 * Textures: the marks each case study's colour is printed with, taken from
 * its subject. Pick'em is its own More and Less arrows, Sportsbook footballs,
 * Casino the cherries from the cabinet's sticker, and the Design System its
 * controls. The names and colours are tokens in css/rooms.css.
 *
 * Concept: tone, as in a halftone print. A texture draws one number, how much
 * ink there is at a point (0 none, 1 solid), by making the marks bigger where
 * there is more. So one function draws both a dissolving edge and a soft
 * shade: they only differ in the tone they ask for.
 *
 * tone(x, y) takes page coordinates, so three strips side by side line up.
 */
const clamp = (v) => Math.min(1, Math.max(0, v));
const TAU = Math.PI * 2;

/* Each mark is a path in a box from -0.5 to 0.5. A shape inside another is a
   hole (the even-odd rule). k counts along the row and down the rows. */
function polygon(p, points) {
  points.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x, y));
  p.closePath();
}
function disc(p, x, y, r) { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); }
function make(draw) { const p = new Path2D(); draw(p); return p; }

const arrow = (up) => make((p) => polygon(p,
  [[0, -0.5], [0.46, -0.02], [0.17, -0.02], [0.17, 0.5], [-0.17, 0.5], [-0.17, -0.02], [-0.46, -0.02]].map(([x, y]) => [x, up ? y : -y])));

const arrows = [arrow(true), arrow(false)];

/* A ball: the middle patch, and five more that run off the edge. */
const football = make((p) => {
  const at = (turn, r) => [Math.sin(turn * TAU) * r, -Math.cos(turn * TAU) * r];
  disc(p, 0, 0, 0.5);
  polygon(p, [0, 1, 2, 3, 4].map((i) => at(i / 5, 0.19)));
  for (let i = 0; i < 5; i++) {
    const t = i / 5;
    polygon(p, [at(t, 0.33), at(t + 0.055, 0.4), at(t + 0.04, 0.475), at(t - 0.04, 0.475), at(t - 0.055, 0.4)]);
  }
});

/* Drawn on a pixel grid, like the numerals on the reels. */
const CHERRIES = [
  '......####..',
  '.....#####..',
  '....##.##...',
  '....#...#...',
  '...#....#...',
  '...#.....#..',
  '.###....###.',
  '#.###..#.###',
  '#####..#####',
  '#####..#####',
  '.###....###.',
];
const cherries = make((p) => {
  const px = 1 / 12;
  CHERRIES.forEach((row, y) => {
    for (const run of row.matchAll(/#+/g)) p.rect(run.index * px - 0.5, (y + 0.5) * px - 0.5, run[0].length * px, px);
  });
});

const controls = [
  make((p) => { p.roundRect(-0.5, -0.29, 1, 0.58, 0.29); disc(p, 0.21, 0, 0.2); }),                 // a switch, on
  make((p) => { p.roundRect(-0.4, -0.4, 0.8, 0.8, 0.16); polygon(p, [[-0.24, 0.01], [-0.14, -0.09], [-0.05, 0], [0.15, -0.2], [0.25, -0.1], [-0.05, 0.2]]); }),   // a tick box
  make((p) => { disc(p, 0, 0, 0.42); disc(p, 0, 0, 0.28); disc(p, 0, 0, 0.15); }),                 // a radio button
  make((p) => { p.roundRect(-0.5, -0.25, 1, 0.5, 0.12); p.roundRect(-0.28, -0.05, 0.56, 0.1, 0.05); }),   // a button and its label
];

/* step: the space each mark has. pick: which mark goes where. */
const textures = {
  arrows: { step: 34, pick: (col, row) => arrows[(col + row) & 1] },
  footballs: { step: 38, pick: () => football },
  cherries: { step: 36, pick: () => cherries },
  controls: { step: 40, pick: (col, row) => controls[(col + row * 2) & 3] },
};
export const hasTexture = (name) => name in textures;

/* Marks in staggered rows. They grow with the tone to fill their space, and
   past that a line round them thickens until the last gap closes. */
function print(c, name, { x, y, w, h }, tone) {
  const { step, pick } = textures[name], rise = step * 0.8;
  c.lineJoin = 'round';
  for (let row = Math.floor(y / rise) - 1; row * rise < y + h + step; row++) {
    for (let col = Math.floor(x / step) - 1; col * step < x + w + step; col++) {
      const px = (col + (row & 1) / 2) * step, py = row * rise, t = clamp(tone(px, py));
      const size = step * 0.86 * Math.min(1, Math.sqrt(t / 0.6));
      if (size < 3) continue;
      const mark = pick(col, row), over = clamp((t - 0.6) / 0.35);
      c.save();
      c.translate(px, py);
      c.scale(size, size);
      c.fill(mark, 'evenodd');
      if (over) { c.lineWidth = over * 0.6; c.stroke(mark); }
      c.restore();
    }
  }
}

/* One strip's piece of a texture, on a canvas of its own.
   box: where it is on the page, in CSS pixels. */
function piece(name, box, color, tone) {
  const el = document.createElement('canvas'), scale = Math.min(2, devicePixelRatio || 1);
  el.width = Math.ceil(box.w * scale);
  el.height = Math.ceil(box.h * scale);
  const c = el.getContext('2d');
  c.scale(scale, scale);
  c.translate(-box.x, -box.y);
  c.fillStyle = c.strokeStyle = color;
  print(c, name, box, tone);
  return el;
}

/* The edge a strip falls with: solid at the top, nothing at the foot. */
export function drawEdge(name, box, color) {
  return piece(name, box, color, (x, y) => 1 - (y - box.y) / box.h);
}

/* The shade a strip wears once it is down: calm behind the machine, heavier at the floor. */
export function drawShade(name, box, color) {
  return piece(name, box, color, (x, y) => clamp((y / (box.y + box.h) - 0.42) / 0.6) * 0.62);
}
