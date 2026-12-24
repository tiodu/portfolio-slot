/*
 * Vision. How a computer-vision model reports what it sees: a box and a
 * label for each thing. There is no model here and so no made-up confidence
 * scores. The labels come from the page's own HTML, which is the honest
 * version: a page an agent can read is a page built properly.
 */
import { svg } from './kit.js';

export const page = true;
const FINDS = [
  ['.intro .avatar', 'image'], ['.summary', 'paragraph'], ['.machine-slot', 'slot machine'], ['#spin', 'button'],
  ['.stats', 'list'], ['.shipped', 'text'], ['.work-title, .write-text .work-title', ''], ['#work .cover', 'image'],
  ['#home h2', 'heading'], ['.more-link', 'link'], ['.thumb', 'image'],
];

export default function vision(ctx) {
  const root = svg('svg', { width: '100%', height: '100%' }, ctx.layer);
  let finds = [], hot = null;
  function layout() {
    root.replaceChildren();
    finds = [];
    for (const [selector, label] of FINDS) for (const el of ctx.home.querySelectorAll(selector)) {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      const pad = label === 'slot machine' ? -2 : 5;
      const b = { x: Math.max(3, r.left + scrollX - pad), y: r.top + scrollY - pad, w: 0, h: r.height + pad * 2 };
      b.w = Math.min(ctx.w - 3, r.right + scrollX + pad) - b.x;
      const g = svg('g', { class: 'see' }, root);
      svg('rect', { x: b.x, y: b.y, width: b.w, height: b.h, class: 'see-box' }, g);
      const t = Math.min(9, b.w / 3, b.h / 3), X = b.x + b.w, Y = b.y + b.h;
      svg('path', { class: 'see-corner', d: `M${b.x} ${b.y + t}V${b.y}H${b.x + t} M${X - t} ${b.y}H${X}V${b.y + t} M${X} ${Y - t}V${Y}H${X - t} M${b.x + t} ${Y}H${b.x}V${Y - t}` }, g);
      if (label) svg('text', { x: X, y: b.y - 3, 'text-anchor': 'end', class: 'see-label' }, g).textContent = label;
      finds.push({ g, b, on: false });
    }
    scan();
  }
  function scan() {
    const line = scrollY + innerHeight * 0.86;       // things are found as they scroll in
    let wait = 0;
    for (const f of finds) if (!f.on && (ctx.reduced || f.b.y < line)) {
      f.on = true;
      f.g.style.setProperty('--wait', `${Math.min(900, wait++ * 70)}ms`);
      f.g.classList.add('is-on');
    }
    const px = ctx.pointer.x + scrollX, py = ctx.pointer.y + scrollY;
    const under = finds.findLast(({ b }) => px > b.x && px < b.x + b.w && py > b.y && py < b.y + b.h) ?? null;
    if (under !== hot) { hot?.g.classList.remove('is-hot'); under?.g.classList.add('is-hot'); hot = under; }
  }
  layout();
  return { layout, fps: 15, frame: scan };
}
