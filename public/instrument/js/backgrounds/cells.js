/*
 * Cells. A neural cellular automaton: a grid where every cell runs the same
 * tiny network. It weighs its eight neighbours and itself with one 3 x 3
 * filter, bends the result with one curve, and that is its next value. No
 * cell knows about the pattern. The pattern is what they add up to.
 */
import { canvasIn, rgb } from './kit.js';

const SIDE = -0.9, CORNER = 0.68, SELF = -0.66;    // the whole network: three weights

export default function cells(ctx) {
  const canvas = canvasIn(ctx, 1 / (ctx.w < 700 ? 3.5 : 4));
  canvas.style.imageRendering = 'pixelated';       // crisp cells, like an old dithered screen
  const x = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  const img = x.createImageData(W, H);
  const ink = rgb(ctx, '--bg-dot');
  let a = Float32Array.from({ length: W * H }, Math.random), b = new Float32Array(W * H);
  const seen = new Float32Array(W * H);            // eased, so the page never flickers

  function step() {
    for (let j = 0; j < H; j++) {
      const up = ((j + H - 1) % H) * W, mid = j * W, dn = ((j + 1) % H) * W;
      for (let i = 0; i < W; i++) {
        const l = i ? i - 1 : W - 1, r = i + 1 < W ? i + 1 : 0;
        const s = CORNER * (a[up + l] + a[up + r] + a[dn + l] + a[dn + r])
          + SIDE * (a[up + i] + a[mid + l] + a[mid + r] + a[dn + i]) + SELF * a[mid + i];
        b[mid + i] = 1 - 1 / 2 ** (0.6 * s * s);
      }
    }
    [a, b] = [b, a];
  }
  function draw(ease) {
    const d = img.data;
    for (let i = 0, o = 0; i < a.length; i++, o += 4) {
      seen[i] += (a[i] - seen[i]) * ease;
      d[o] = ink[0]; d[o + 1] = ink[1]; d[o + 2] = ink[2];
      d[o + 3] = Math.min(1, seen[i] * 1.2) * 170;
    }
    x.putImageData(img, 0, 0);
  }
  function stir(px, py, rad) {
    const cx = (px / ctx.w) * W, cy = (py / ctx.h) * H;
    for (let j = Math.max(0, Math.floor(cy - rad)); j < Math.min(H, cy + rad); j++) {
      for (let i = Math.max(0, Math.floor(cx - rad)); i < Math.min(W, cx + rad); i++) {
        if ((i - cx) ** 2 + (j - cy) ** 2 < rad * rad) a[j * W + i] = Math.random();
      }
    }
  }
  for (let i = 0; i < 300; i++) step();
  draw(1);
  return {
    fps: 12,
    // Two steps a frame: the fine checks swap on every step, so an even count holds them still.
    frame() { stir(ctx.pointer.x, ctx.pointer.y, 5); step(); step(); draw(0.3); },
    press(px, py) { stir(px, py, 16); if (ctx.reduced) { for (let i = 0; i < 120; i++) step(); draw(1); } },
  };
}
