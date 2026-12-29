/*
 * Textures: each case study's colour has a print texture of its own.
 * Pick'em is halftone, Sportsbook contour lines, Casino dither and the
 * Design System wireframe. The names and colours are tokens in css/rooms.css.
 *
 * Concept: tone. A texture is a way to draw one number, how much ink there
 * is at a point (0 none, 1 solid), with only solid marks. So one set of
 * functions can draw both a dissolving edge and a soft shade: they only
 * differ in the tone they ask for.
 *
 * tone(x, y) takes page coordinates, so three strips side by side line up.
 */
const clamp = (v) => Math.min(1, Math.max(0, v));

/* Smooth value noise, 0 to 1: the hills under the contour lines. */
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const top = hash(i, j) * (1 - u) + hash(i + 1, j) * u, foot = hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u;
  return top * (1 - v) + foot * v;
}

/* Dots on a grid turned 45 degrees, bigger where there is more ink. */
function halftone(c, { x, y, w, h }, tone) {
  const step = 6.5, full = step * 1.02;       // half the diagonal of a cell: at full size the dots close up
  c.beginPath();
  for (let row = Math.floor(y / step) - 1; row * step < y + h + step; row++) {
    for (let col = Math.floor(x / step) - 1; col * step < x + w + step; col++) {
      if ((row + col) & 1) continue;
      const px = col * step, py = row * step, r = Math.sqrt(clamp(tone(px, py))) * full;
      if (r < 0.4) continue;
      c.moveTo(px + r, py);
      c.arc(px, py, r, 0, Math.PI * 2);
    }
  }
  c.fill();
}

/* Square pixels, on or off against a fixed 8 x 8 pattern (ordered dither). */
const BAYER = Array.from({ length: 64 }, (_, i) => {
  let v = 0;
  for (let b = 0, x = (i & 7) ^ (i >> 3), y = i >> 3; b < 3; b++) v = v * 4 + ((x >> b) & 1) * 2 + ((y >> b) & 1);
  return (v + 0.5) / 64;
});
function dither(c, { x, y, w, h }, tone) {
  const px = 4;
  c.beginPath();
  for (let row = Math.floor(y / px); row * px < y + h; row++) {
    let from = null;                          // neighbours in a row are one rectangle
    const last = Math.ceil((x + w) / px);
    for (let col = Math.floor(x / px); col <= last; col++) {
      const on = col < last && tone(col * px, row * px) > BAYER[(row & 7) * 8 + (col & 7)];
      if (on && from === null) from = col;
      if (!on && from !== null) { c.rect(from * px, row * px, (col - from) * px, px); from = null; }
    }
  }
  c.fill();
}

/* A square grid whose lines thicken until they meet. */
function wireframe(c, { x, y, w, h }, tone) {
  const cell = 26, part = cell / 2;
  c.beginPath();
  for (let gy = Math.floor(y / cell) * cell; gy < y + h + cell; gy += cell) {
    for (let gx = Math.floor(x / cell) * cell; gx < x + w + cell; gx += cell) {
      for (const [dx, dy] of [[0, 0], [part, 0], [0, part]]) {
        const t = clamp(tone(gx + dx, gy + dy));
        if (t < 0.02) continue;
        const thick = Math.min(1, t * 8) + t * t * (cell - 1);
        if (!dy) c.rect(gx + dx, gy - thick / 2, part, thick);
        if (!dx) c.rect(gx - thick / 2, gy + dy, thick, part);
      }
    }
  }
  c.fill();
}

/* Lines of equal height over noise hills (marching squares). */
function contour(c, { x, y, w, h }, tone) {
  const step = 8, levels = 14, x0 = Math.floor(x / step) * step, y0 = Math.floor(y / step) * step;
  const cols = Math.ceil((x + w - x0) / step) + 1, rows = Math.ceil((y + h - y0) / step) + 1;
  const at = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) at[j * cols + i] = tone(x0 + i * step, y0 + j * step) * levels;
  c.lineCap = 'round';
  for (let level = 0; level < levels; level++) {
    const z = level + 0.5;
    c.beginPath();
    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const a = at[j * cols + i], b = at[j * cols + i + 1], d = at[(j + 1) * cols + i], e = at[(j + 1) * cols + i + 1];
        if ((a > z) === (b > z) && (a > z) === (d > z) && (a > z) === (e > z)) continue;
        const px = x0 + i * step, py = y0 + j * step, cut = (p, q) => step * (z - p) / (q - p), hits = [];
        if ((a > z) !== (b > z)) hits.push(px + cut(a, b), py);
        if ((b > z) !== (e > z)) hits.push(px + step, py + cut(b, e));
        if ((d > z) !== (e > z)) hits.push(px + cut(d, e), py + step);
        if ((a > z) !== (d > z)) hits.push(px, py + cut(a, d));
        for (let k = 0; k < hits.length; k += 4) { c.moveTo(hits[k], hits[k + 1]); c.lineTo(hits[k + 2], hits[k + 3]); }
      }
    }
    c.lineWidth = 1 + (level / levels) * 3;
    c.stroke();
  }
  // Lines alone never close up, so the highest ground is solid.
  const top = levels - 0.5;
  c.beginPath();
  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const ring = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([dx, dy]) => ({ dx, dy, v: at[(j + dy) * cols + i + dx] }));
      if (ring.every((q) => q.v <= top)) continue;
      const line = [];
      ring.forEach((q, k) => {
        const n = ring[(k + 1) % 4];
        if (q.v > top) line.push([q.dx, q.dy]);
        if ((q.v > top) !== (n.v > top)) { const f = (top - q.v) / (n.v - q.v); line.push([q.dx + (n.dx - q.dx) * f, q.dy + (n.dy - q.dy) * f]); }
      });
      line.forEach(([dx, dy], k) => c[k ? 'lineTo' : 'moveTo'](x0 + (i + dx) * step, y0 + (j + dy) * step));
      c.closePath();
    }
  }
  c.fill();
}

const textures = { halftone, dither, wireframe, contour };
export const hasTexture = (name) => name in textures;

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
  textures[name](c, box, tone);
  return el;
}

/* The edge a strip falls with: solid at the top, nothing at the foot. */
export function drawEdge(name, box, color) {
  const hills = name === 'contour';
  const fall = (y) => 1 - (y - box.y) / box.h;
  return piece(name, box, color, hills
    ? (x, y) => fall(y) * 1.25 - 0.2 + (noise(x / 90, y / 90) - 0.5) * 0.45 * Math.min(1, 4 * fall(y))
    : (x, y) => fall(y));
}

/* The shade a strip wears once it is down: calm behind the machine, heavier at the floor. */
export function drawShade(name, box, color) {
  const rise = (y) => clamp((y / (box.y + box.h) - 0.42) / 0.6);
  return piece(name, box, color, name === 'contour'
    ? (x, y) => noise(x / 130, y / 130) * 0.8 * clamp((y / (box.y + box.h) - 0.1) / 0.6)
    : (x, y) => rise(y) * 0.62);
}
