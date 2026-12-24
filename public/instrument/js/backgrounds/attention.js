/*
 * Attention. A language model decides which words matter to each other with
 * one sum: softmax(query . key). This runs that sum on the words of the
 * page. A real model learns its vectors; here a word's vector is only its
 * letter groups, so words match by spelling, not by meaning.
 */
import { svg, words, boxOf } from './kit.js';

export const page = true;
const DIM = 64, LINKS = 6;
const COMMON = new Set('the and for with into from that this are was more every about'.split(' '));

function vector(word) {
  const v = new Float32Array(DIM), s = ` ${word} `;
  for (let i = 0; i + 3 <= s.length; i++) {
    let hash = 7;
    for (const ch of s.slice(i, i + 3)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    v[hash % DIM] += 1;
  }
  const len = Math.hypot(...v) || 1;
  return v.map((a) => a / len);
}

export default function attention(ctx) {
  const root = svg('svg', { width: '100%', height: '100%' }, ctx.layer);
  let list = [], active = null, clock = 0;

  function layout() {
    list = words(ctx.home).map((w) => ({ ...w, key: w.text.toLowerCase().replace(/[^\p{L}\d]/gu, '') }))
      .filter((w) => w.key.length > 2 && !COMMON.has(w.key))
      .map((w) => ({ ...w, v: vector(w.key), box: boxOf(w.node, w.at, w.at + w.text.length) }))
      .filter((w) => w.box.w > 0);
    look(pick());
  }
  const onScreen = () => list.filter((w) => w.box.y > scrollY + 40 && w.box.y < scrollY + innerHeight - 160);
  function pick() {
    const near = onScreen();
    return near[Math.floor(Math.random() * near.length)] ?? null;
  }
  function look(q) {
    root.replaceChildren();
    active = q;
    if (!q) return;
    // Scores for words within reach, then softmax: they become shares of 1.
    const reach = list.filter((w) => w !== q && Math.abs(w.box.y - q.box.y) < innerHeight * 0.75);
    const scored = reach.map((w) => ({ w, e: Math.exp(6 * w.v.reduce((a, b, i) => a + b * q.v[i], 0)) }));
    const top = scored.sort((a, b) => b.e - a.e).slice(0, LINKS);
    const best = top[0]?.e ?? 1;
    const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2];
    const chip = (b, cls, o = 1) => svg('rect', { x: b.x - 4, y: b.y - 1, width: b.w + 8, height: b.h + 2, rx: 5, class: cls, style: `--o:${o}` }, root);
    const [x1, y1] = mid(q.box);
    top.forEach(({ w, e }, i) => {
      const share = 0.3 + 0.7 * (e / best);
      const [x2, y2] = mid(w.box);
      const side = (x1 + x2) / 2 < ctx.w / 2 ? -1 : 1;         // bow out towards the nearer margin
      const bow = side * Math.min(ctx.w * 0.42, 50 + Math.abs(y2 - y1) * 0.55);
      svg('path', { d: `M${x1} ${y1} C${x1 + bow} ${y1} ${x2 + bow} ${y2} ${x2} ${y2}`, pathLength: 1, class: 'att-line', 'stroke-width': 0.75 + share * 2.25, style: `--o:${share};--i:${i}` }, root);
      chip(w.box, 'att-key', share);
    });
    chip(q.box, 'att-query');
  }
  function wordAt(px, py) {
    const X = px + scrollX, Y = py + scrollY;
    return list.find(({ box: b }) => X > b.x - 4 && X < b.x + b.w + 4 && Y > b.y - 4 && Y < b.y + b.h + 4);
  }
  layout();
  return {
    layout, fps: 10,
    frame(_, dt) {
      clock += dt;
      const under = wordAt(ctx.pointer.x, ctx.pointer.y);
      if (under && under !== active && matchMedia('(hover: hover)').matches) { look(under); clock = 0; }
      if (clock > 2.2 && !under) { look(pick()); clock = 0; }
    },
    press(px, py) { const w = wordAt(px, py); if (w) { look(w); clock = -3; } },
  };
}
