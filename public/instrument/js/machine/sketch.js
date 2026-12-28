/*
 * The sketch: on a first visit the light cabinet is drawn, coloured in and
 * put together, from concept to product, before it is ready to pull.
 *
 * Concept: a storyboard as a function of time. draw(t) sets the whole picture
 * for one moment, so it can be skipped, slowed down or filmed frame by frame,
 * and it always ends on the same cabinet. Only the parts move: the cabinet
 * itself stands still, or a drawing being filled in looks like it is shaking.
 *
 * Concept: hidden lines. A draughtsman leaves out the edges behind the object.
 * Here an invisible copy of the cabinet fills the depth buffer, so the strokes
 * behind it fail the depth test and are never drawn.
 *
 * While it plays, the cabinet wears copies of its own materials. end() puts
 * the originals back, so the finished machine is exactly the usual one.
 */
import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { CORE } from './cabinet.js';
import { outline } from './shapes.js';
import { clamp, lerp, smoothstep } from '../motion.js';

const INK = '#2b5c8f';

// The storyboard, in milliseconds. The strokes carry their own times (strokes).
const FILL = [760, 1380];                 // pencil, then colour, from the lower left up
const ARRIVE = { reels: 1200, lever: 1430, badge: 1540, lamps: 1580 };
const LAND = [1950, 2130, 2330];          // the reels stop, left to right
const LIGHT = 2390;                       // the first lamp comes on
const STICK = [2470, 2850], STICK_MS = 540;   // then somebody sticks the stickers on, one after the other
const END = 3420;

const span = (a, b, t) => clamp((t - a) / (b - a));
const easeOut = (p) => 1 - (1 - p) ** 3;
const inOut = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

/* Reel i at time t: it turns fast, slows and lands on `rest` with the same
   small bounce as after a pull (reels.js). */
const STEP = Math.PI / 4, VMAX = 15, POWER = [3, 3.6, 4.4], SLOW = [0.5, 0.56, 0.62];
function reelAt(i, t, rest) {
  const d = SLOW[i], dist = (VMAX * d) / POWER[i], x = (t - LAND[i]) / 1000 + d;
  if (x < 0) return { phi: rest - dist + VMAX * x, speed: VMAX * smoothstep(ARRIVE.reels, ARRIVE.reels + 150, t) };
  const p = Math.min(1, x / d), after = x - d;
  let phi = rest - dist * (1 - p) ** POWER[i];
  if (after > 0) phi += 0.045 * Math.exp(-after / 0.075) * Math.sin(after * 21);
  return { phi, speed: VMAX * (1 - p) ** (POWER[i] - 1) };
}

/* Copies of materials that only show below a sloped line, `cut`. For a
   short way past it they show as pencil hatching instead. */
function cutter() {
  const cut = { value: 0 }, hatch = { value: 0 }, ink = { value: new THREE.Color(INK).convertLinearToSRGB() };
  const copies = new Map();
  function copy(m) {
    if (copies.has(m)) return copies.get(m);
    const c = m.clone();
    c.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uCut: cut, uHatch: hatch, uInk: ink });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvAt = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uCut, uHatch; uniform vec3 uInk;')
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          float past = vAt.x * 0.42 + vAt.y * 0.9 - uCut;
          float line = abs(fract((vAt.x * 0.8 + vAt.z * 0.8 - vAt.y) * 9.0) - 0.5) * 2.0;
          bool pencil = past > 0.0 && past < uHatch * (0.8 + 0.2 * sin(vAt.x * 4.0 + vAt.y * 2.0)) && line > 0.84;
          if (past > 0.0 && !pencil) discard;`)
        .replace('#include <dithering_fragment>', '#include <dithering_fragment>\nif (pencil) gl_FragColor = vec4(uInk, 1.0);');
    };
    c.customProgramCacheKey = () => 'sketch';
    copies.set(m, c);
    return c;
  }
  return { cut, hatch, copy, dispose: () => copies.forEach((c) => c.dispose()) };
}

/* ----------------------------------------------------------- the drawing
   Every stroke by hand: the edges a draughtsman would draw, not the edges
   the mesh has. [points, start ms, length ms, width px, part] */
function strokes(spec) {
  const b = spec.body, y0 = spec.base.height, y1 = y0 + b.height, mid = (y0 + y1) / 2, hw = b.width / 2, hh = b.height / 2;
  const c = CORE, F = c.plateFront + 0.006, wy = c.winY, rear = c.faceZ - b.depth, S = 0.72;
  const list = [];
  const add = (pts, at, ms, w = 1.4, part = 'shell') => list.push({ pts, at, ms, w, part });
  const flat = (o, z) => { const p = o.map((v) => [v.x, v.y, z]); return [...p, p[0]]; };
  const circle = (fn, n = 40) => Array.from({ length: n + 1 }, (_, i) => fn(Math.cos((i / n) * Math.PI * 2 + 1.6), Math.sin((i / n) * Math.PI * 2 + 1.6)));

  // Guides first: long, faint, past the corners.
  const g = 0.32;
  for (const [y, at] of [[y1, 0], [y0, 40], [wy, 90]]) add([[-hw - g, y, F], [hw + g, y, F]], at, 260, 0.7, 'guide');
  for (const [x, at] of [[-hw, 30], [hw, 70], [0, 110]]) add([[x, y0 - g * 0.8, F], [x, y1 + g * 0.8, F]], at, 260, 0.7, 'guide');
  for (const s of [-1, 1]) add([[0, y1 + 0.17, F], [s * hw, y1 + 0.17, F]], 180, 240, 0.7, 'guide');
  for (const s of [-1, 1]) add([[s * hw - 0.05, y1 + 0.12, F], [s * hw + 0.05, y1 + 0.22, F]], 380, 60, 1, 'guide');

  // The front shell, its depth, and the screen opening.
  add(flat(outline(0, mid, hw - 0.012, hh - 0.012, 0.13), F - 0.03), 120, 420, 1.9);
  add(flat(outline(0, mid, hw + 0.004, hh + 0.004, 0.13), S), 260, 380);
  for (const [x, y] of [[1, 1], [1, -1], [-1, 1]]) add([[x * (hw - 0.02), y * (hh - 0.02) + mid + y * 0.012, F - 0.04], [x * (hw - 0.02), y * (hh - 0.02) + mid + y * 0.012, S]], 380, 120, 1);
  add(flat(outline(0, wy, 1.45, 0.925, 0.115), F - 0.03), 240, 340, 1.6);
  add(flat(outline(0, wy, 1.375, 0.83, 0.13), c.plateFront - 0.19), 320, 320, 1.1);
  add(flat(outline(0, wy, 1.32, 0.735, 0.16, 0.03), c.plateFront - 0.19), 380, 300, 1.1);

  // The rear case, its top falling away, and the cooling slots.
  const rx = hw - 0.045 + 0.008, ry = y1 - 0.045, drop = ry - 0.4;
  for (const s of [1, -1]) add([[s * rx, y0 + 0.05, S], [s * rx, y0 + 0.05, rear], [s * rx, drop, rear], [s * rx, ry, -0.3], [s * rx, ry, S]], 340, 320);
  for (let r = 0; r < 7; r++) for (const z of [-0.72, -0.13]) add([[rx, y0 + 0.62 - r * 0.088 + 0.25, z], [rx, y0 + 0.62 - r * 0.088 + 0.25, z + 0.52]], 520 + r * 18, 90, 1);

  // The foot.
  const fw = hw - 0.13, fz = c.plateFront - 0.195, floor = -b.lift;
  add([[-fw, y0, fz], [-fw, floor, fz], [fw, floor, fz], [fw, y0, fz]], 420, 260);
  add([[fw + 0.004, floor, fz], [fw + 0.004, floor, rear + 0.06]], 560, 120, 1);

  // Disk slot, badge and lamps.
  const X0 = 0.02, N = 0.84, X1 = 1.34, sy = 0.82, a = 0.0375, h2 = 0.135;
  add([[X0, sy - a], [N, sy - a], [N, sy - h2], [X1, sy - h2], [X1, sy + h2], [N, sy + h2], [N, sy + a], [X0, sy + a], [X0, sy - a]].map(([x, y]) => [x, y, F]), 520, 260, 1.3);
  add(flat(outline(-1.27, 0.1, 0.2, 0.2, 0.04), F + 0.012), 600, 160, 1.1, 'badge');
  for (const [x, y] of [[-1.33, 0.05], [-1.2, 0.03]]) add(circle((p, q) => [x + p * 0.062, y + q * 0.062, F + 0.014], 20), 680, 100, 1, 'badge');
  spec.indicators.xs.forEach((x, i) => add(circle((p, q) => [x + p * 0.05, spec.indicators.y + q * 0.05, F + 0.03], 20), 600 + i * 40, 100, 1, 'lamps'));

  // Reels, as they curve away: their edges and one face line each side of the payline.
  const R = c.R + 0.012, arc = (x) => Array.from({ length: 25 }, (_, i) => { const y = -0.72 + i * 0.06; return [x, wy + y, c.reelZ + Math.sqrt(R * R - y * y)]; });
  for (const x of [-0.5, -0.4, 0.4, 0.5]) add(arc(x), 520, 240, 1, 'reels');
  for (const k of [-1, 1]) { const an = (k * STEP) / 2; for (const x of c.reelXs) add([[x - 0.4, wy + R * Math.sin(an), c.reelZ + R * Math.cos(an)], [x + 0.4, wy + R * Math.sin(an), c.reelZ + R * Math.cos(an)]], 620, 140, 1, 'reels'); }

  // The lever.
  const lx = c.lever.x + spec.lever.out, ly = c.lever.y, L = c.lever.length, q = -0.12;
  add(circle((p, s) => [hw + 0.012, ly + s * 0.41, p * 0.41]), 460, 200, 1.1, 'lever');
  add(circle((p, s) => [lx - 0.08, ly + s * 0.24, p * 0.24]), 540, 160, 1.1, 'lever');
  const arm = (x, y) => [lx + x, ly + y * Math.cos(q), y * Math.sin(q) + 0.05];
  for (const s of [-1, 1]) add([arm(s * 0.046, 0.1), arm(s * 0.04, L - 0.17)], 600, 160, 1.2, 'lever');
  add(circle((p, s) => { const o = arm(0, L); return [o[0] + p * 0.176, o[1] + s * 0.176, o[2] + 0.03]; }), 700, 160, 1.6, 'lever');
  return list;
}

function drawing(spec) {
  const root = new THREE.Group();
  const lines = strokes(spec).map((s) => {
    const pts = [];                       // short, even steps, so a line can stop anywhere
    s.pts.forEach((p, i) => {
      if (!i) { pts.push(...p); return; }
      const o = s.pts[i - 1], n = Math.max(1, Math.ceil(Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]) / 0.035));
      for (let k = 1; k <= n; k++) pts.push(...p.map((v, j) => lerp(o[j], v, k / n)));
    });
    const geo = new LineGeometry().setPositions(pts), guide = s.part === 'guide';
    const mat = new LineMaterial({ color: INK, linewidth: s.w, transparent: true, depthWrite: false, depthTest: !guide, toneMapped: false });
    const mesh = new Line2(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 5;
    root.add(mesh);
    return { ...s, mesh, mat, geo, n: pts.length / 3 - 1 };
  });
  return {
    root,
    draw(t, gone) {
      for (const l of lines) {
        const p = inOut(span(l.at, l.at + l.ms, t)), o = (l.part === 'guide' ? 0.42 : 1) * (1 - gone(l.part));
        l.geo.instanceCount = Math.ceil(p * l.n);
        l.mat.opacity = o;
        l.mesh.visible = p > 0 && o > 0.01;
      }
    },
    dispose() { lines.forEach((l) => { l.geo.dispose(); l.mat.dispose(); }); },
  };
}

/* The cabinet, invisible: it only fills the depth buffer, a hair behind the
   real surfaces, so strokes lying on them still show. */
function ghostOf(parts) {
  const mask = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 12 });
  const root = new THREE.Group();
  const solid = (o) => !o.isMesh || ![].concat(o.material)[0].transparent;      // prints and shades hide nothing
  for (const [part, objects] of parts) for (const o of objects.filter(solid)) {
    const copy = o.clone(true);
    copy.userData = { part };
    copy.traverse((m) => {
      if (!m.isMesh) return;
      const own = [].concat(m.material)[0];
      m.visible = !own.transparent && own.visible;
      m.material = mask;
      m.renderOrder = -5;
    });
    root.add(copy);
  }
  return { root, dispose: () => mask.dispose() };
}

/* A sticker going on by hand: held in front of the panel with its far side
   curled back, then smoothed down from one side to the other. The bend is the
   one that lifts the Figma corner (stickers.js), with a fold that travels.
   Every point is worked out from where it ends up, so p = 1 is the sticker.
   Its shadow is the same shape pressed flat, further off the higher it is. */
const HOLD = 0.45, CURL = 0.2, CURL_MAX = 1.9;        // share of the time held, radius, how far it turns
function sticking(object, [dx, dy]) {
  const front = object.children[0], geo = front.geometry, pos = geo.attributes.position;   // the backing shares it
  const final = pos.array.slice(), normals = geo.attributes.normal.array.slice();
  geo.computeBoundingBox();
  const mid = geo.boundingBox.getCenter(new THREE.Vector3()), flat = geo.boundingBox.min.z;
  let from = Infinity, to = -Infinity;
  for (let i = 0; i < final.length; i += 3) { const u = final[i] * dx + final[i + 1] * dy; from = Math.min(from, u); to = Math.max(to, u); }

  const shape = geo.clone(), under = shape.attributes.position;
  const shadow = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({
    map: front.material.map, color: '#2a2010', alphaTest: 0.02, transparent: true, opacity: 0, toneMapped: false,
    depthFunc: THREE.LessDepth, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
  }));
  shadow.frustumCulled = false;
  object.add(shadow);

  function restore() {
    pos.array.set(final); geo.attributes.normal.array.set(normals);
    pos.needsUpdate = geo.attributes.normal.needsUpdate = true;
    shadow.visible = false;
  }
  return {
    restore,
    dispose() { shadow.removeFromParent(); shape.dispose(); shadow.material.dispose(); },
    at(p) {
      if (p >= 1) { restore(); return; }
      const near = 1 - inOut(span(0.1, HOLD, p));                     // 1 in the hand, 0 on the panel
      const size = lerp(0.6, 1, easeOut(span(0, 0.16, p))) * (1 + 0.22 * near);
      const fold = lerp(from + (to - from) * 0.45, to, inOut(span(HOLD - 0.08, 1, p)));
      for (let i = 0; i < final.length; i += 3) {
        let x = final[i], y = final[i + 1], z = final[i + 2];
        const past = x * dx + y * dy - fold;
        if (past > 0) {
          const a = Math.min(past / CURL, CURL_MAX), rest = past - a * CURL;
          const along = CURL * Math.sin(a) + rest * Math.cos(CURL_MAX) - past;
          x += dx * along; y += dy * along;
          z += CURL * (1 - Math.cos(a)) + rest * Math.sin(CURL_MAX);
        }
        x = mid.x + (x - mid.x) * size + 0.1 * near;
        y = mid.y + (y - mid.y) * size - 0.16 * near;
        z += 0.45 * near;
        pos.array[i] = x; pos.array[i + 1] = y; pos.array[i + 2] = z;
        const high = z - flat;
        under.array[i] = x + high * 0.22; under.array[i + 1] = y - high * 0.3; under.array[i + 2] = flat - 0.0005;
      }
      pos.needsUpdate = under.needsUpdate = true;
      geo.computeVertexNormals();
      shadow.visible = true;
      shadow.material.opacity = 0.3 * (1 - 0.45 * near) * span(0, 0.12, p) * (1 - span(0.85, 1, p));
    },
  };
}

/* stage: what the picture is made of (stage.js, prepareSketch). The cabinet's
   parts are told apart by the names buildCabinet gives them. */
export function createSketch({ cabinet, reels, lever, spec, render }) {
  const { group } = cabinet;
  const parts = { body: [], slot: [], badge: [], lamps: [], stickers: [], shadow: [], reels: [reels.root], lever: [lever.pivot] };
  group.children.forEach((o) => parts[o.userData.part]?.push(o));
  const { body, slot, badge, stickers, shadow } = parts;
  const over = [...cabinet.shades, cabinet.glass, cabinet.payline];     // what lies on the reels
  const all = Object.values(parts).flat();
  const base = new Map(all.map((o) => [o, { at: o.position.clone(), visible: o.visible }]));
  const rest = reels.pose(), blurs = reels.root.children.map((r) => r.children[CORE.cells].material);
  const shade = shadow.map((o) => o.material.opacity);

  const paper = drawing(spec);
  const ghost = ghostOf([['body', body], ['reels', parts.reels], ['lever', parts.lever]]);
  const hands = stickers.map((o, i) => sticking(o, i % 2 ? [0.6, 0.8] : [0.8, 0.6]));
  const cut = cutter(), worn = [];
  for (const root of [...body, ...slot]) root.traverse((o) => {
    if (!o.isMesh) return;
    worn.push([o, o.material]);
    o.material = Array.isArray(o.material) ? o.material.map(cut.copy) : cut.copy(o.material);
  });
  group.add(paper.root, ghost.root);

  const show = (objects, on) => objects.forEach((o) => { o.visible = on && base.get(o).visible; });
  // A part slides in from an offset and stops where it belongs: no overshoot, no knock.
  // Until then it waits, unseen, in its place, so the lever can be grabbed where it is drawn.
  function arrive(objects, start, ms, t, [x, y, z]) {
    const far = t > start ? 1 - easeOut(span(start, start + ms, t)) : 0;
    show(objects, t > start);
    objects.forEach((o) => { const b = base.get(o).at; o.position.set(b.x + x * far, b.y + y * far, b.z + z * far); });
  }
  // How far a stroke has faded: a part's own strokes as it arrives, the rest under the colour.
  const faded = (t) => (part) => (ARRIVE[part] ? span(ARRIVE[part] + 60, ARRIVE[part] + 220, t) : part === 'guide' ? span(1150, 1500, t) : span(1180, 1420, t));

  function draw(t) {
    cut.cut.value = lerp(-1.6, 4.9, inOut(span(...FILL, t)));
    cut.hatch.value = 1.15 * span(FILL[0], FILL[0] + 100, t) * (1 - span(FILL[1] - 130, FILL[1], t));
    show([...body, ...slot], t > FILL[0]);
    paper.draw(t, faded(t));
    ghost.root.children.forEach((o) => { o.visible = t < (ARRIVE[o.userData.part] ?? FILL[1] + 50); });

    arrive(parts.reels, ARRIVE.reels, 300, t, [0, 0, -0.7]);
    arrive(parts.lever, ARRIVE.lever, 320, t, [0.55, 0, 0]);
    arrive(badge, ARRIVE.badge, 240, t, [0, 0, 0.35]);
    show(parts.lamps, t > ARRIVE.lamps);
    stickers.forEach((o, i) => { show([o], t > STICK[i]); hands[i].at(span(STICK[i], STICK[i] + STICK_MS, t)); });

    const now = rest.map((phi, i) => reelAt(i, t, phi));
    reels.restore(now.map((r) => r.phi));
    blurs.forEach((m, i) => { m.opacity = smoothstep(5, 13, now[i].speed); });
    cabinet.setLed(t > LIGHT ? 0 : -1);
    shadow.forEach((o, i) => { o.visible = t > 900; o.material.opacity = shade[i] * smoothstep(900, 1450, t); });
    render(() => {
      const lit = smoothstep(1350, 1550, t);
      over.forEach((o) => { o.visible = lit > 0; o.material.opacity *= lit; });
    });
  }

  function end() {
    worn.forEach(([o, m]) => { o.material = m; });
    base.forEach((b, o) => { o.position.copy(b.at); o.visible = b.visible; });
    hands.forEach((hand) => { hand.restore(); hand.dispose(); });
    over.forEach((o) => { o.visible = true; });
    shadow.forEach((o, i) => { o.material.opacity = shade[i]; });
    for (const extra of [paper, ghost]) { extra.root.removeFromParent(); extra.dispose(); }
    cut.dispose();
    reels.restore(rest);
    blurs.forEach((m) => { m.opacity = 0; });
    cabinet.setLed(0);
    render();
  }
  return { ms: END, draw, end };
}
