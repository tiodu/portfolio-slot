/*
 * Descent. A made-up loss landscape drawn as a contour map. Each dot does
 * real gradient descent with momentum: read the slope under you, step
 * downhill, repeat. It is how a neural network learns, in two dimensions
 * instead of billions.
 */
import { canvasIn } from './kit.js';

export default function descent(ctx) {
  const { w, h, dpr } = ctx;
  const map = canvasIn(ctx, dpr), live = canvasIn(ctx, dpr);
  const m = map.getContext('2d'), x = live.getContext('2d');
  m.scale(dpr, dpr); x.scale(dpr, dpr);
  const line = ctx.token('--bg-line'), mark = ctx.token('--accent');
  const unit = Math.max(260, Math.min(w, h) * 0.5);

  // Hills and hollows on a loose grid, so every screen shape gets some.
  let s = 11;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const bumps = [];
  const nx = Math.ceil(w / unit) + 1, ny = Math.ceil(h / unit) + 1;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    bumps.push({ x: (i + rnd() * 0.8 - 0.4) * unit, y: (j + rnd() * 0.8 - 0.4) * unit, r: unit * (0.32 + rnd() * 0.3), a: ((i + j) % 2 ? 1 : -1) * (0.5 + rnd() * 0.6) });
  }
  const loss = (px, py) => bumps.reduce((v, b) => v + b.a * Math.exp(-((px - b.x) ** 2 + (py - b.y) ** 2) / (2 * b.r * b.r)), 0);

  // Contours by marching squares: where does each level cross a cell's edges?
  const step = 8, cols = Math.ceil(w / step) + 1, rows = Math.ceil(h / step) + 1;
  const f = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) f[j * cols + i] = loss(i * step, j * step);
  m.strokeStyle = line;
  for (let k = -16; k <= 16; k++) {
    const level = k * 0.085 + 0.01;
    m.lineWidth = k % 4 === 0 ? 1.4 : 0.8;
    m.beginPath();
    for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
      const c = [f[j * cols + i], f[j * cols + i + 1], f[(j + 1) * cols + i + 1], f[(j + 1) * cols + i]].map((v) => v - level);
      const pts = [];
      const cut = (a, b) => a / (a - b);
      if (c[0] * c[1] < 0) pts.push([i + cut(c[0], c[1]), j]);
      if (c[1] * c[2] < 0) pts.push([i + 1, j + cut(c[1], c[2])]);
      if (c[3] * c[2] < 0) pts.push([i + cut(c[3], c[2]), j + 1]);
      if (c[0] * c[3] < 0) pts.push([i, j + cut(c[0], c[3])]);
      for (let p = 0; p + 1 < pts.length; p += 2) { m.moveTo(pts[p][0] * step, pts[p][1] * step); m.lineTo(pts[p + 1][0] * step, pts[p + 1][1] * step); }
    }
    m.stroke();
  }

  const balls = [];
  const drop = (px, py) => balls.push({ x: px, y: py, vx: 0, vy: 0, age: 0, rest: 0, trail: [] });
  const many = w < 700 ? 5 : 9;
  const somewhere = () => drop(Math.random() * w, Math.random() * h);
  for (let i = 0; i < many; i++) somewhere();

  function move(b) {
    const e = 2;
    const gx = (loss(b.x + e, b.y) - loss(b.x - e, b.y)) / (2 * e);
    const gy = (loss(b.x, b.y + e) - loss(b.x, b.y - e)) / (2 * e);
    b.vx = b.vx * 0.965 - gx * unit * 0.034;       // momentum, minus learning rate x slope
    b.vy = b.vy * 0.965 - gy * unit * 0.034;
    b.x += b.vx; b.y += b.vy; b.age++;
    b.trail.push(b.x, b.y);
    if (b.trail.length > 180) b.trail.splice(0, 2);
    b.rest = Math.hypot(b.vx, b.vy) < 0.05 && b.age > 30 ? b.rest + 1 : 0;
  }
  function draw() {
    x.clearRect(0, 0, w, h);
    x.strokeStyle = x.fillStyle = mark;
    x.lineWidth = 1.25;
    for (const b of balls) {
      const fade = Math.min(1, b.age / 20) * Math.max(0, 1 - b.rest / 60);
      x.globalAlpha = 0.35 * fade;
      x.beginPath();
      for (let i = 0; i < b.trail.length; i += 2) x.lineTo(b.trail[i], b.trail[i + 1]);
      x.stroke();
      x.globalAlpha = 0.8 * fade;
      x.beginPath(); x.arc(b.x, b.y, 3.5, 0, 7); x.fill();
    }
    x.globalAlpha = 1;
  }
  if (ctx.reduced) { for (let i = 0; i < 90; i++) balls.forEach(move); draw(); }
  return {
    fps: 60,
    frame() {
      balls.forEach(move);
      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        if (b.rest > 60 || b.age > 1500 || b.x < -60 || b.y < -60 || b.x > w + 60 || b.y > h + 60) balls.splice(i, 1);
      }
      if (balls.length < many && Math.random() < 0.03) somewhere();
      draw();
    },
    press(px, py) {
      if (balls.length > 40) balls.shift();
      drop(px, py);
      if (ctx.reduced) { const b = balls[balls.length - 1]; for (let i = 0; i < 90; i++) move(b); draw(); }
    },
  };
}
