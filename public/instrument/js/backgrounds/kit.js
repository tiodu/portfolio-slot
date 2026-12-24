/* Small helpers the backgrounds share. */

/** A canvas that fills the layer, `scale` device pixels per CSS pixel. */
export function canvasIn({ layer, w, h }, scale) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * scale));
  c.height = Math.max(1, Math.round(h * scale));
  layer.append(c);
  return c;
}

/** A CSS colour token as [r, g, b], 0 to 255. */
export function rgb(ctx, name) {
  const c = document.createElement('canvas');
  c.width = c.height = 1;
  const x = c.getContext('2d');
  x.fillStyle = ctx.token(name);
  x.fillRect(0, 0, 1, 1);
  return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3);
}
export const tints = (ctx) => [1, 2, 3, 4, 5].map((i) => rgb(ctx, `--bg-tint-${i}`));

const NS = 'http://www.w3.org/2000/svg';
export function svg(tag, attrs = {}, parent = null) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  parent?.append(el);
  return el;
}

/** Every visible word on the home page, with its text node and place in it.
    Skips what is only for screen readers and the small print that changes. */
export function words(home) {
  const out = [];
  const walk = document.createTreeWalker(home, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (!n.data.trim() || n.parentElement.closest('.sr-only, .hint, .name, .role, script, style, [hidden], [aria-hidden="true"], details:not([open]) > :not(summary)')
      ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  while (walk.nextNode()) {
    for (const m of walk.currentNode.data.matchAll(/\S+/g)) out.push({ node: walk.currentNode, at: m.index, text: m[0] });
  }
  return out;
}

const range = document.createRange();
/** Where characters a to b of a text node are, in page coordinates. */
export function boxOf(node, a, b) {
  range.setStart(node, a);
  range.setEnd(node, b);
  const r = range.getBoundingClientRect();
  return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
}
