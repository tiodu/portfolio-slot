/*
 * Swarm. Thousands of agents, one short rule each: smell the trail ahead,
 * left and right, turn to the strongest, leave a bit of your own. Nobody
 * plans the network of paths, it appears. The model is slime mould, and it
 * is the same lesson as working with many small agents.
 */
import { canvasIn, rgb } from './kit.js';

export default function swarm(ctx) {
  const scale = 1 / (ctx.w < 700 ? 2.5 : 3.5);
  const canvas = canvasIn(ctx, scale);
  const x = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  const img = x.createImageData(W, H), ink = rgb(ctx, '--bg-dot');
  let trail = new Float32Array(W * H), next = new Float32Array(W * H);
  const n = Math.round(W * H * 0.055), R = Math.random;
  const ax = new Float32Array(n), ay = new Float32Array(n), dir = new Float32Array(n);
  for (let i = 0; i < n; i++) { ax[i] = R() * W; ay[i] = R() * H; dir[i] = R() * 6.2832; }
  const LOOK = 9, SPREAD = 0.42, TURN = 0.32, SPEED = 0.8;

  const smell = (px, py) => trail[((Math.floor(py) + H) % H) * W + ((Math.floor(px) + W) % W)] || 0;
  function step() {
    const mx = ctx.pointer.x * scale, my = ctx.pointer.y * scale;
    for (let i = 0; i < n; i++) {
      const d = dir[i];
      const f = smell(ax[i] + Math.cos(d) * LOOK, ay[i] + Math.sin(d) * LOOK);
      const l = smell(ax[i] + Math.cos(d - SPREAD) * LOOK, ay[i] + Math.sin(d - SPREAD) * LOOK);
      const r = smell(ax[i] + Math.cos(d + SPREAD) * LOOK, ay[i] + Math.sin(d + SPREAD) * LOOK);
      if (f < l && f < r) dir[i] += (R() < 0.5 ? -1 : 1) * TURN;
      else if (l > r && l > f) dir[i] -= TURN;
      else if (r > l && r > f) dir[i] += TURN;
      const dx = ax[i] - mx, dy = ay[i] - my;
      if (dx * dx + dy * dy < 400) dir[i] = Math.atan2(dy, dx);      // step round the pointer
      ax[i] = (ax[i] + Math.cos(dir[i]) * SPEED + W) % W;
      ay[i] = (ay[i] + Math.sin(dir[i]) * SPEED + H) % H;
      const o = Math.floor(ay[i]) * W + Math.floor(ax[i]);
      if (o < trail.length) trail[o] = Math.min(6, trail[o] + 0.8);
    }
    // The trail spreads a little and fades a little.
    for (let j = 0; j < H; j++) {
      const up = ((j + H - 1) % H) * W, mid = j * W, dn = ((j + 1) % H) * W;
      for (let i = 0; i < W; i++) {
        const a = i ? i - 1 : W - 1, b = i + 1 < W ? i + 1 : 0;
        next[mid + i] = 0.93 * (0.6 * trail[mid + i] + 0.1 * (trail[mid + a] + trail[mid + b] + trail[up + i] + trail[dn + i]));
      }
    }
    [trail, next] = [next, trail];
  }
  function draw() {
    const d = img.data;
    for (let i = 0, o = 0; i < trail.length; i++, o += 4) {
      d[o] = ink[0]; d[o + 1] = ink[1]; d[o + 2] = ink[2];
      d[o + 3] = 215 * (1 - Math.exp(-trail[i] * 0.55));
    }
    x.putImageData(img, 0, 0);
  }
  for (let i = 0; i < (ctx.reduced ? 120 : 60); i++) step();
  draw();
  return {
    fps: 30,
    frame() { step(); draw(); },
    press(px, py) {                 // call a crowd over: they start again from here
      for (let i = 0; i < n; i += 12) { ax[i] = Math.min(W - 1, Math.max(0, px * scale)); ay[i] = Math.min(H - 1, Math.max(0, py * scale)); dir[i] = R() * 6.2832; }
      if (ctx.reduced) { for (let i = 0; i < 60; i++) step(); draw(); }
    },
  };
}
