/*
 * PROTOTYPE: three ways the light cabinet can be built up on the home page.
 * 'sketch'   it is drawn, coloured in, then its parts snap on
 * 'exploded' it hangs apart and closes together
 * 'printed'  it grows from the floor, a layer at a time
 *
 * Concept: one clock. Each version is a function draw(t) that sets the whole
 * picture for a moment in time, so it can be played, skipped, replayed or
 * filmed frame by frame, and it always ends on the same cabinet.
 * The cabinet's own materials are swapped for copies while it is built and
 * put back at the end, so the finished machine is exactly the usual one.
 */
import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { CORE } from './cabinet.js';
import { outline } from './shapes.js';
import { clamp, lerp, smoothstep } from '../motion.js';

const INK = '#2b5c8f', HOT = '#ff5a1f';
const span = (a, b, t) => clamp((t - a) / (b - a));
const out3 = (p) => 1 - (1 - p) ** 3;
const inOut = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
const back = (p, s = 1.5) => 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2;   // lands a touch too far, then settles

/* ------------------------------------------------------------- the reels
   Reel i at time t: it turns fast, slows and lands with a small bounce. */
const STEP = Math.PI / 4, VMAX = 15, POWER = [3, 3.6, 4.4], SLOW = [0.5, 0.56, 0.62];
function reelAt(i, t, rest, start, land) {
  const d = SLOW[i], dist = (VMAX * d) / POWER[i], x = (t - land) / 1000 + d;
  if (x < 0) return { phi: rest - dist + VMAX * x, speed: VMAX * smoothstep(start, start + 150, t) };
  const p = Math.min(1, x / d), after = x - d;
  let phi = rest - dist * (1 - p) ** POWER[i];
  if (after > 0) phi += 0.045 * Math.exp(-after / 0.075) * Math.sin(after * 21);
  return { phi, speed: VMAX * (1 - p) ** (POWER[i] - 1) };
}

/* ------------------------------------------------------ cut-away materials
   A copy of a material that only shows below a sloped plane. `ahead`: what
   shows just past it (pencil hatching). `hot`: a glowing top layer. */
function cutter() {
  const u = { uCut: { value: new THREE.Vector4(0, 1, 0, 99) }, uHatch: { value: 0 }, uHot: { value: 0 }, uInk: { value: new THREE.Color(INK).convertLinearToSRGB() }, uGlow: { value: new THREE.Color(HOT).convertLinearToSRGB() } };
  const copies = new Map();
  function copy(m) {
    if (copies.has(m)) return copies.get(m);
    const c = m.clone();
    c.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvAt = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform vec4 uCut; uniform float uHatch, uHot; uniform vec3 uInk, uGlow;')
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
          float past = dot(vAt, uCut.xyz) - uCut.w;
          float line = abs(fract((vAt.x * 0.8 + vAt.z * 0.8 - vAt.y) * 9.0) - 0.5) * 2.0;
          bool pencil = past > 0.0 && past < uHatch * (0.8 + 0.2 * sin(vAt.x * 4.0 + vAt.y * 2.0)) && line > 0.84;
          if (past > 0.0 && !pencil) discard;`)
        .replace('#include <dithering_fragment>', `#include <dithering_fragment>
          if (pencil) gl_FragColor = vec4(uInk, 1.0);
          if (uHot > 0.0) {
            float depth = -past, fresh = exp(-depth * 2.4) * uHot;
            float ridge = smoothstep(0.25, 0.75, abs(fract(vAt.y / 0.07) - 0.5) * 2.0);
            gl_FragColor.rgb *= 1.0 - 0.34 * ridge * fresh;
            gl_FragColor.rgb = mix(gl_FragColor.rgb, uGlow, exp(-depth * 26.0) * uHot);
          }`);
    };
    c.customProgramCacheKey = () => 'buildup';
    copies.set(m, c);
    return c;
  }
  return { u, copy, dispose: () => copies.forEach((c) => c.dispose()) };
}

/* ----------------------------------------------------------- the drawing
   Every stroke by hand: the edges a draughtsman would draw, not the edges
   the mesh has. [points, start ms, length ms, width px, part] */
function strokes(spec, stickers) {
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
  for (const s of [-1, 1]) add([[s * hw * 0.0, y1 + 0.17, F], [s * hw, y1 + 0.17, F]], 180, 240, 0.7, 'guide');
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

  // Stickers, as rough boxes to be filled later.
  for (const [cx, cy, w, h, an] of stickers) add(flat(outline(0, 0, w / 2, h / 2, 0.06), 0).map(([x, y]) => [cx + x * Math.cos(an) - y * Math.sin(an), cy + x * Math.sin(an) + y * Math.cos(an), F + 0.012]), 680, 160, 1, 'stickers');
  return list;
}

function drawing(spec, stickers) {
  const root = new THREE.Group();
  const lines = strokes(spec, stickers).map((s) => {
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

/* ---------------------------------------------------------------- parts
   Which meshes make up which part, told apart by where they are. */
function sort(cabinet, reels, lever) {
  const g = cabinet.group, name = new Map();
  const over = new Set([...cabinet.shades, cabinet.glass, cabinet.sweep, cabinet.payline]);
  const box = new THREE.Box3(), c = new THREE.Vector3(), s = new THREE.Vector3();
  // In the order compact.js and cabinet.js add them.
  const body = ['front', 'front', 'tube', 'tube', 'dark', 'rear', 'front', 'front', 'front', 'front', 'disk', 'badge', 'badge', 'rear', 'rear', 'foot', 'foot', 'foot'];
  g.children.forEach((o, i) => {
    if (o === reels.root) return name.set(o, 'reels');
    if (o === lever.pivot) return name.set(o, 'lever');
    if (over.has(o)) return name.set(o, 'over');
    if (i < body.length) return name.set(o, body[i]);
    if (o.isGroup) return name.set(o, 'stickers');
    o.updateMatrix();
    o.geometry.computeBoundingBox();
    box.copy(o.geometry.boundingBox).applyMatrix4(o.matrix); box.getCenter(c); box.getSize(s);
    if (s.x > 6) name.set(o, 'shadow');
    else if (s.z < 0.05 && s.x < 0.09) name.set(o, 'lamps');
    else if (c.x > 1.5) name.set(o, 'boss');
    else name.set(o, 'front');
  });
  return name;
}

export function createBuildup(kind, P) {
  const { THREE: _t, scene, camera, renderer, machine, cabinet, reels, lever, view, hop, canvas, spec } = P;
  const group = cabinet.group;
  machine.updateMatrixWorld(true);
  const part = sort(cabinet, reels, lever);
  const of = (...names) => [...part].filter(([, n]) => names.includes(n)).map(([o]) => o);
  const base = new Map([...part.keys(), lever.knob].map((o) => [o, { p: o.position.clone(), s: o.scale.clone(), v: o.visible }]));
  const rest = reels.pose(), led = cabinet.led;
  const blurs = reels.root.children.map((r) => r.children[CORE.cells].material);
  const shadow = of('shadow')[0], over = of('over');
  const homeFrame = { ...P.frame };
  const extras = [], swapped = [];
  const cut = cutter();
  let depthOnly = null;

  const at = (o, dx, dy, dz, k = 1) => { const b = base.get(o); o.position.set(b.p.x + dx, b.p.y + dy, b.p.z + dz); if (o !== shadow) o.scale.copy(b.s).multiplyScalar(k); };
  const show = (names, on) => of(...names).forEach((o) => { o.visible = on && base.get(o).v; });
  function wear(names, extra) {
    for (const root of of(...names)) root.traverse((o) => {
      if (!o.isMesh || o === lever.hit) return;
      swapped.push([o, o.material]);
      o.material = Array.isArray(o.material) ? o.material.map(cut.copy) : cut.copy(o.material);
      extra?.(o);
    });
  }
  function turnReels(t, start, land) {
    const now = [0, 1, 2].map((i) => reelAt(i, t, rest[i], start, land[i]));
    reels.restore(now.map((r) => r.phi));
    now.forEach((r, i) => { blurs[i].opacity = smoothstep(5, 13, r.speed); });
  }
  const thunk = (t, when, size = 0.03) => when.reduce((s, a) => s + (t > a ? size * Math.exp(-(t - a) / 80) * Math.sin((t - a) / 34) : 0), 0);
  const overlay = (o) => over.forEach((m) => { m.visible = o > 0.01 && m !== cabinet.sweep; if (m.material.transparent) m.material.opacity *= o; });

  const versions = {
    // -------------------------------------------------- 1. sketch to product
    sketch() {
      const LAND = [1950, 2130, 2330];
      const paper = drawing(spec, [[1.26, 0.24, 0.36, 0.5, -0.09], [0.99, 0.14, 0.4, 0.4, 0.22]]);
      group.add(paper.root); extras.push(paper);
      wear(['front', 'tube', 'dark', 'rear', 'foot', 'boss']);
      cut.u.uCut.value.set(0.42, 0.9, 0, 0);
      // The finished cabinet, invisible, but it hides the lines behind it.
      const mask = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 12 });
      const ghost = new THREE.Group();
      for (const n of ['front', 'tube', 'dark', 'rear', 'foot', 'boss', 'reels', 'lever']) for (const root of n === 'front' ? of(n).slice(0, 2) : of(n)) {   // the panel and its slope: not the open disk slot
        const c = root.clone(true);
        c.userData.part = n;
        c.traverse((o) => { if (o.isMesh) { o.visible = !([].concat(o.material)[0].transparent) && [].concat(o.material)[0].visible !== false; o.material = mask; o.renderOrder = -5; } });
        ghost.add(c);
      }
      group.add(ghost);
      depthOnly = { dispose() { group.remove(ghost); mask.dispose(); } };
      const when = { reels: 1200, lever: 1430, badge: 1540, lamps: 1580, stickers: 1640 };
      return {
        ms: 2650,
        draw(t) {
          const fill = inOut(span(760, 1380, t));
          cut.u.uCut.value.w = lerp(-1.6, 4.9, fill);
          cut.u.uHatch.value = 1.15 * (1 - span(1250, 1380, t)) * span(760, 860, t);
          show(['front', 'tube', 'dark', 'rear', 'foot', 'boss'], t > 760);
          paper.draw(t, (p) => (when[p] ? span(when[p] + 60, when[p] + 220, t) : p === 'guide' ? span(1150, 1500, t) : span(1180, 1420, t)));
          // Behind the lines: only what has not arrived yet needs its ghost.
          ghost.children.forEach((c) => { c.visible = t < (when[c.userData.part] ?? 1430); });

          const drop = (name, ms, from, k = 0) => {
            const p = span(when[name], when[name] + ms, t), e = back(p, k);
            show([name], p > 0);
            of(name).forEach((o, i) => { const f = 1 - e; at(o, from[0] * f, from[1] * f, from[2] * f); });
            return p;
          };
          drop('reels', 300, [0, 0, -0.9]);
          drop('lever', 280, [0.75, 0.1, 0], 1.6);
          drop('badge', 200, [0, 0, 0.7]);
          drop('lamps', 200, [0, 0, 0.7]);
          show(['stickers'], false);
          of('stickers').forEach((o, i) => { const s = when.stickers + i * 130, p = span(s, s + 190, t); o.visible = p > 0; at(o, 0.25 * (1 - p * p), 0.12 * (1 - p * p), 1.1 * (1 - p * p)); });
          turnReels(t, when.reels, LAND);
          cabinet.setLed(t > LAND[2] + 60 ? 0 : t > 1950 ? 2 : -1);
          const s = smoothstep(900, 1450, t);
          shadow.visible = s > 0; shadow.material.opacity = s;
          return { over: smoothstep(1350, 1550, t), kick: thunk(t, [1690, 1830, 1960]) * 0.7 + thunk(t, LAND, 0.014) };
        },
      };
    },

    // -------------------------------------------------------- 2. exploded view
    exploded() {
      const LAND = [1750, 1930, 2130];
      // [part, offset, starts closing, takes, overshoot]
      const plan = [
        ['reels', [0, 0.32, 0.25], 720, 520, 0.9], ['dark', [0, 0.32, -0.5], 720, 460, 0], ['tube', [0, 0.32, 1.15], 780, 500, 0.9],
        ['rear', [0, 0.32, -1.5], 760, 560, 0.7], ['front', [0, 0.32, 1.75], 860, 540, 0.9], ['disk', [0, 0, 0], 0, 1, 0],
        ['foot', [0, -0.02, 0], 900, 400, 0], ['boss', [0.55, 0.32, 0], 1000, 420, 1], ['lever', [1.05, 0.32, 0], 1060, 460, 1.4],
        ['lamps', [0, 0.32, 1.75], 860, 540, 0.9], ['badge', [0, 0.32, 2.0], 1080, 420, 0], ['stickers', [0.05, 0.32, 2.15], 1140, 420, 0],
      ];
      return {
        ms: 2450,
        draw(t) {
          const open = lerp(0.8, 1, out3(span(0, 760, t)));
          for (const [name, off, start, ms, k] of plan) {
            const f = (1 - back(span(start, start + ms, t), k)) * open;
            of(name).forEach((o, i) => at(o, off[0] * f, off[1] * f, off[2] * f * (name === 'stickers' ? 1 + i * 0.12 : 1)));
          }
          const f = 1 - back(span(1060, 1520, t), 1.2);
          const kb = base.get(lever.knob).p; lever.knob.position.set(kb.x, kb.y + 0.45 * f * open, kb.z);
          turnReels(t, 0, LAND);
          for (const b of blurs) b.opacity *= smoothstep(500, 800, t);
          cabinet.setLed(t > LAND[2] + 60 ? 0 : -1);
          const turn = inOut(span(420, 1480, t));
          shadow.visible = true; shadow.material.opacity = smoothstep(0, 1400, t);
          return {
            over: smoothstep(1250, 1450, t), alpha: span(0, 260, t),
            turn: -0.62 * (1 - turn) - 0.1 * (1 - out3(span(0, 900, t))), pitch: 3.2 * (1 - turn),
            frame: { cx: 0.12, cy: 2.0, w: 6.9, h: 5.5 }, near: turn,
            kick: thunk(t, [1330, 1440], 0.05) + thunk(t, LAND, 0.014),
          };
        },
      };
    },

    // ----------------------------------------------------- 3. printed in layers
    printed() {
      const LAND = [2050, 2230, 2430], TOP = 4.12, LAYER = 0.07, DONE = 1650;
      wear(['front', 'tube', 'dark', 'rear', 'foot', 'boss', 'badge', 'stickers', 'reels', 'lever'], (o) => { o.material && [].concat(o.material).forEach((m) => { if (m.transparent && m.map && m.opacity === 0) m.visible = false; }); });
      cut.u.uCut.value.set(0, 1, 0, 0);
      // The printer: a rail that climbs, and a head that runs along it.
      const steel = new THREE.MeshStandardMaterial({ color: '#8d9094', metalness: 0.8, roughness: 0.3, transparent: true });
      const dark = new THREE.MeshStandardMaterial({ color: '#26262a', roughness: 0.5, transparent: true });
      const tip = new THREE.MeshBasicMaterial({ color: HOT, transparent: true, toneMapped: false });
      const rail = new THREE.Group(), head = new THREE.Group();
      const Z = CORE.plateFront + 0.14;
      rail.add(new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 4.3, 12).rotateZ(Math.PI / 2).translate(0.2, 0.34, Z), steel));
      head.add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.2).translate(0, 0.35, Z), dark),
        new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.025, 0.14, 20).translate(0, 0.13, Z), steel),
        new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 12).translate(0, 0.055, Z), tip));
      rail.add(head); machine.add(rail);
      extras.push({ root: rail, dispose() { rail.traverse((o) => o.geometry?.dispose()); steel.dispose(); dark.dispose(); tip.dispose(); } });
      return {
        ms: 2750,
        draw(t) {
          const p = span(120, DONE, t), eased = 0.35 * p + 0.65 * (p * p * (3 - 2 * p));
          const h = Math.ceil((eased * TOP) / LAYER) * LAYER;
          cut.u.uCut.value.w = t >= DONE ? 99 : h;
          show(['lamps'], h > 1.5);          // setLed changes their material, so they switch on whole
          cut.u.uHot.value = 1;
          rail.position.y = h + 0.7 * inOut(span(DONE, DONE + 350, t));
          head.position.x = 0.1 + 1.65 * Math.sin((t / 1000) * 15) * (1 - span(DONE - 100, DONE + 100, t));
          const o = span(0, 140, t) * (1 - span(DONE + 60, DONE + 330, t));
          steel.opacity = dark.opacity = tip.opacity = o; rail.visible = o > 0;
          turnReels(t, DONE - 100, LAND);
          if (t < DONE - 100) { reels.restore(rest); blurs.forEach((b) => { b.opacity = 0; }); }
          cabinet.setLed(t > LAND[2] + 60 ? 0 : -1);
          shadow.visible = true; shadow.material.opacity = smoothstep(150, 1300, t);
          return { over: smoothstep(DONE - 150, DONE + 60, t), kick: thunk(t, LAND, 0.014) };
        },
      };
    },
  };

  const { ms, draw: pose } = versions[kind]();
  if (depthOnly) extras.push(depthOnly);
  const opaque = shadow.material.opacity;

  function draw(t) {
    const now = pose(Math.min(t, ms));
    const n = now.near ?? 1;
    P.frame = now.frame ? Object.fromEntries(Object.keys(homeFrame).map((k) => [k, lerp(now.frame[k], homeFrame[k], n)])) : homeFrame;
    hop.turn = now.turn ?? 0;
    view.yaw = 0; view.pitch = now.pitch ?? 0;
    P.kick = now.kick ?? 0;
    P.applyCamera();
    overlay(now.over);
    canvas.style.opacity = now.alpha ?? 1;
    renderer.render(scene, camera);
  }
  function end() {
    swapped.forEach(([o, m]) => { o.material = m; });
    base.forEach((b, o) => { o.position.copy(b.p); o.scale.copy(b.s); o.visible = b.v; });
    over.forEach((m) => { m.visible = true; });
    extras.forEach((x) => { x.root?.removeFromParent(); x.dispose(); });
    cut.dispose();
    shadow.material.opacity = opaque;
    reels.restore(rest);
    blurs.forEach((b) => { b.opacity = 0; });
    cabinet.setLed(0);
    P.frame = homeFrame; hop.turn = 0; view.yaw = view.pitch = 0; P.kick = 0;
    canvas.style.opacity = '';
    P.applyCamera();
    renderer.render(scene, camera);
  }
  return { ms, draw, end, led };
}
