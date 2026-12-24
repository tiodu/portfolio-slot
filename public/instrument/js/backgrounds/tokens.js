/*
 * Tokens. A language model never sees words, it sees tokens. This trains a
 * real tokeniser (byte pair encoding) on the text of this page, live: start
 * from single letters, find the most common neighbouring pair, glue it into
 * one token, repeat. The tint behind the text shows each token.
 */
import { svg, words, boxOf } from './kit.js';

export const page = true;
const MERGES = 260, STAGES = 9;

/** The page cut up after each stage of merging: stages[s][word] = pieces. */
function train(texts) {
  const now = texts.map((t) => [...t]);
  const stages = [now.map((p) => p.slice())];
  for (let m = 1; m <= MERGES; m++) {
    const count = new Map();
    for (const p of now) for (let i = 0; i + 1 < p.length; i++) { const key = `${p[i]}\n${p[i + 1]}`; count.set(key, (count.get(key) ?? 0) + 1); }
    let best = null, top = 1;
    for (const [key, n] of count) if (n > top) { top = n; best = key; }
    if (!best) break;
    const [l, r] = best.split('\n');
    for (const p of now) for (let i = 0; i + 1 < p.length; i++) if (p[i] === l && p[i + 1] === r) p.splice(i, 2, l + r);
    // Early merges change the most, so look more often at the start.
    if (stages.length < STAGES && m >= MERGES * (stages.length / STAGES) ** 2) stages.push(now.map((p) => p.slice()));
  }
  stages.push(now);
  return stages;
}

export default function tokens(ctx) {
  const root = svg('svg', { width: '100%', height: '100%' }, ctx.layer);
  let stages = [], list = [], shown = -1, clock = 0;

  function draw(s) {
    shown = s;
    root.replaceChildren();
    let c = 0;
    list.forEach((w, i) => {
      let at = w.at;
      for (const piece of stages[s][i]) {
        const b = boxOf(w.node, at, at + piece.length);
        at += piece.length;
        c = (c + 1) % 5;
        if (b.w) svg('rect', { x: b.x, y: b.y, width: b.w, height: b.h, rx: 2.5, fill: `var(--bg-tint-${c + 1})` }, root);
      }
    });
  }
  function layout() {
    list = words(ctx.home);
    stages = train(list.map((w) => w.text));
    draw(stages.length - 1);
  }
  layout();
  if (!ctx.reduced) draw(0);
  return {
    layout, fps: 10,
    frame(_, dt) {
      clock += dt;
      if (shown < stages.length - 1 && clock > (shown ? 0.4 : 0.9)) { clock = 0; draw(shown + 1); }
    },
    press() { if (!ctx.reduced) { clock = 0; draw(0); } },
  };
}
