/*
 * Denoise. Image models start from noise and remove a little of it at a
 * time until a picture is left. This plays that idea on the dotted paper:
 * every dot starts at a random size and takes 14 steps to its place in the
 * picture. The steps are scripted here, there is no image model running.
 */
import { canvasIn } from './kit.js';
import { drawMark } from '../machine/mark.js';

const STEPS = 14, STEP_S = 0.26, HOLD_S = 6;

/* The pictures, in a 100 x 100 box: the machine's cherries, the floppy, a cursor. */
const pictures = [
  (x) => drawMark(x, 100),
  (x) => {
    x.beginPath(); x.moveTo(12, 12); x.lineTo(78, 12); x.lineTo(90, 24); x.lineTo(90, 90); x.lineTo(12, 90); x.closePath(); x.fill();
    x.globalCompositeOperation = 'destination-out';
    x.fillRect(30, 12, 40, 26); x.fillRect(26, 52, 50, 38);
    x.globalCompositeOperation = 'source-over';
    x.fillRect(56, 16, 9, 18); x.fillRect(33, 62, 36, 4); x.fillRect(33, 74, 36, 4);
  },
  (x) => {
    x.beginPath();
    [[24, 8], [24, 80], [42, 64], [54, 92], [67, 86], [55, 59], [80, 59]].forEach(([a, b]) => x.lineTo(a, b));
    x.closePath(); x.fill();
  },
];

export default function denoise(ctx) {
  const { w, h, dpr } = ctx;
  const canvas = canvasIn(ctx, dpr);
  const x = canvas.getContext('2d');
  x.scale(dpr, dpr);
  x.fillStyle = ctx.token('--bg-dot');
  const gap = w < 700 ? 9 : 11;
  const cols = Math.ceil(w / gap) + 1, rows = Math.ceil(h / gap) + 1, n = cols * rows;
  const side = 17 * gap, pitch = side * 1.5;      // each picture is 17 dots wide
  const noise = new Float32Array(n), size = new Float32Array(n), goal = new Float32Array(n);
  const targets = pictures.map((paint) => {
    const c = document.createElement('canvas');
    c.width = cols; c.height = rows;
    const p = c.getContext('2d', { willReadFrequently: true });
    // The picture repeats like wallpaper, every other row half a step along,
    // so some of it always shows round the text and the machine.
    const one = document.createElement('canvas');
    one.width = one.height = 170;
    const o = one.getContext('2d');
    o.scale(1.7, 1.7);
    paint(o);
    for (let r = 0; r * pitch < h + side; r++) for (let q = -1; q * pitch < w + side; q++) {
      p.drawImage(one, Math.round(((q + (r % 2) / 2) * pitch + (w % pitch) / 2) / gap), Math.round((r * pitch + gap * 2) / gap), 17, 17);
    }
    const px = p.getImageData(0, 0, cols, rows).data;
    return Float32Array.from({ length: n }, (_, i) => 0.7 + (px[i * 4 + 3] / 255) * gap * 0.3);
  });
  const scramble = () => { for (let i = 0; i < n; i++) noise[i] = 0.3 + Math.random() ** 2 * gap * 0.42; };
  let shown = 0, step = 0, clock = 0;
  scramble();

  function aim() {
    const left = Math.max(0, 1 - step / STEPS) ** 1.5;   // how much noise is still in
    const t = targets[shown];
    for (let i = 0; i < n; i++) goal[i] = t[i] * (1 - left) + noise[i] * left;
  }
  function draw() {
    x.clearRect(0, 0, w, h);
    x.beginPath();
    for (let j = 0, i = 0; j < rows; j++) for (let k = 0; k < cols; k++, i++) {
      const r = size[i], px = k * gap, py = j * gap;
      x.moveTo(px + r, py); x.arc(px, py, r, 0, 6.2832);
    }
    x.fill();
  }
  aim(); size.set(goal);
  if (ctx.reduced) { step = STEPS; aim(); size.set(goal); }
  draw();
  let still = false;
  return {
    fps: 30,
    frame(_, dt) {
      clock += dt;
      if (step < STEPS && clock > STEP_S) { clock = 0; step++; scramble(); aim(); still = false; }
      else if (step === STEPS && clock > HOLD_S) this.press();
      if (still) return;                        // holding the picture costs nothing
      let moved = 0;
      for (let i = 0; i < n; i++) { const d = (goal[i] - size[i]) * 0.3; size[i] += d; moved += Math.abs(d); }
      still = step === STEPS && moved / n < 0.002;
      draw();
    },
    press() {
      shown = (shown + 1) % targets.length;
      step = ctx.reduced ? STEPS : 0; clock = 0; still = false;
      scramble(); aim();
      if (ctx.reduced) { size.set(goal); draw(); }
    },
  };
}
