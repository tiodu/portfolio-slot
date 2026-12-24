/*
 * Clusters. K-means, one of the oldest learning algorithms: give each point
 * to its nearest centre, move each centre to the middle of its points,
 * repeat. The points keep drifting, so it never quite finishes, and the
 * soft colour behind them is each centre's territory.
 */
import { canvasIn, tints } from './kit.js';

export default function clusters(ctx) {
  const { w, h, dpr } = ctx;
  const field = canvasIn(ctx, 1 / 10), live = canvasIn(ctx, dpr);
  const f = field.getContext('2d'), x = live.getContext('2d');
  x.scale(dpr, dpr);
  const colour = tints(ctx), k = colour.length;
  const dot = ctx.token('--bg-dot'), mark = ctx.token('--ink-2');
  const img = f.createImageData(field.width, field.height);
  const R = Math.random, soft = 2 * (Math.min(w, h) * 0.17) ** 2;
  // Loose clumps to start from, so there is something to find.
  const homes = Array.from({ length: k + 2 }, () => [R() * w, R() * h]);
  const pts = Array.from({ length: w < 700 ? 130 : 260 }, (_, i) => {
    const c = homes[i % homes.length], a = R() * 6.28, d = (R() + R()) * Math.min(w, h) * 0.24;
    return { x: c[0] + Math.cos(a) * d, y: c[1] + Math.sin(a) * d, vx: 0, vy: 0, to: 0 };
  });
  const cen = Array.from({ length: k }, () => { const p = pts[Math.floor(R() * pts.length)]; return { x: p.x, y: p.y, tx: p.x, ty: p.y }; });

  function kmeans() {
    const sum = cen.map(() => [0, 0, 0]);
    for (const p of pts) {
      let best = Infinity;
      cen.forEach((c, i) => { const d = (p.x - c.tx) ** 2 + (p.y - c.ty) ** 2; if (d < best) { best = d; p.to = i; } });
      const s = sum[p.to]; s[0] += p.x; s[1] += p.y; s[2]++;
    }
    cen.forEach((c, i) => { if (sum[i][2]) { c.tx = sum[i][0] / sum[i][2]; c.ty = sum[i][1] / sum[i][2]; } });
  }
  function draw() {
    const d = img.data, sx = w / field.width, sy = h / field.height;
    for (let j = 0, o = 0; j < field.height; j++) for (let i = 0; i < field.width; i++, o += 4) {
      let r = 0, g = 0, b = 0, all = 1e-9;
      const px = i * sx, py = j * sy;
      let near = Infinity;
      const ds = cen.map((c) => { const q = (px - c.x) ** 2 + (py - c.y) ** 2; if (q < near) near = q; return q; });
      for (let c = 0; c < k; c++) { const e = Math.exp((near - ds[c]) / soft); r += colour[c][0] * e; g += colour[c][1] * e; b += colour[c][2] * e; all += e; }
      d[o] = r / all; d[o + 1] = g / all; d[o + 2] = b / all; d[o + 3] = 255;
    }
    f.putImageData(img, 0, 0);
    x.clearRect(0, 0, w, h);
    x.fillStyle = dot;
    x.beginPath();
    for (const p of pts) { x.moveTo(p.x + 2, p.y); x.arc(p.x, p.y, 2, 0, 6.2832); }
    x.fill();
    x.strokeStyle = mark; x.globalAlpha = 0.45; x.lineWidth = 1.25;
    x.beginPath();
    for (const c of cen) { x.moveTo(c.x - 6, c.y); x.lineTo(c.x + 6, c.y); x.moveTo(c.x, c.y - 6); x.lineTo(c.x, c.y + 6); }
    x.stroke(); x.globalAlpha = 1;
  }
  const settle = () => { for (let i = 0; i < 12; i++) kmeans(); cen.forEach((c) => { c.x = c.tx; c.y = c.ty; }); };
  kmeans();
  if (ctx.reduced) settle();
  draw();
  let clock = 0;
  return {
    fps: 30,
    frame(_, dt) {
      clock += dt;
      if (clock > 1) { clock = 0; kmeans(); }
      const { pointer } = ctx;
      for (const p of pts) {
        p.vx = p.vx * 0.97 + (R() - 0.5) * 0.05; p.vy = p.vy * 0.97 + (R() - 0.5) * 0.05;
        const dx = p.x - pointer.x, dy = p.y - pointer.y, d2 = dx * dx + dy * dy;
        if (d2 < 14400) { const s = 0.12 * (1 - d2 / 14400) / (Math.sqrt(d2) + 1); p.vx += dx * s; p.vy += dy * s; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) { p.vx *= -1; p.x = Math.min(w, Math.max(0, p.x)); }
        if (p.y < 0 || p.y > h) { p.vy *= -1; p.y = Math.min(h, Math.max(0, p.y)); }
      }
      for (const c of cen) { c.x += (c.tx - c.x) * 0.05; c.y += (c.ty - c.y) * 0.05; }
      draw();
    },
    press(px, py) {                 // a new crowd arrives, and a centre has to go and find it
      for (let i = 0; i < 24; i++) { const p = pts[Math.floor(R() * pts.length)], a = R() * 6.28, d = R() * 70; p.x = px + Math.cos(a) * d; p.y = py + Math.sin(a) * d; }
      if (ctx.reduced) { settle(); draw(); }
    },
  };
}
