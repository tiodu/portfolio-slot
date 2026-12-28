/*
 * The compact body: an all-in-one desktop computer from the mid 80s, with
 * three reels where its picture tube would be. A front shell with a deep,
 * sloped screen opening, a tall chin with a disk slot, a slimmer rear case
 * with vents, and a foot set back underneath.
 *
 * Concept: a tube, not a box.
 * The first cabinet is a solid box, so its window can only be as tall as
 * the slice of reel that pokes out of the front. This body is hollow behind
 * the screen, so the opening can be nearly as tall as the reels and you see
 * them curve away, the way picture-tube glass does. The reels themselves
 * have not moved.
 *
 * Everything here is original: no maker's badge. The mark on the chin is a
 * pair of cherries in five stripes, the slot-machine fruit.
 */
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { decal } from './textures.js';
import { drawMark } from './mark.js';
import { roundedRect, extrudeBetween, outline, skin } from './shapes.js';
import { faceMap, footMap, sidePrint, shadeSkin, tubeShine, rubberPads } from './moulding.js';
import { clamp, smoothstep } from '../motion.js';

const CREASE = 0.7;
const smooth = (g) => toCreasedNormals(g, CREASE);

// Where the disk slot sits on the chin (core coordinates).
const SLOT = { x0: 0.02, x1: 1.34, y: 0.82, h: 0.075, notchX: 0.84, notchH: 0.27 };
const BADGE = { x: -1.27, y: 0.1, size: 0.36 };

/* The disk slot's outline: a long thin mouth that opens into a finger notch
   on the right. `grow` pushes the edge outwards. */
function slotShape(target, grow = 0) {
  const s = SLOT, g = grow;
  const pts = [
    [s.x0 - g, s.y - s.h / 2 - g], [s.notchX - g, s.y - s.h / 2 - g], [s.notchX - g, s.y - s.notchH / 2 - g], [s.x1 + g, s.y - s.notchH / 2 - g],
    [s.x1 + g, s.y + s.notchH / 2 + g], [s.notchX - g, s.y + s.notchH / 2 + g], [s.notchX - g, s.y + s.h / 2 + g], [s.x0 - g, s.y + s.h / 2 + g],
  ];
  pts.forEach(([x, y], i) => (i ? target.lineTo(x, y) : target.moveTo(x, y)));
  target.closePath();
  return target;
}

// The disk's face, drawn with the end that goes in first at the top.
const DISK = { blue: '#1f4a73', paper: '#f1eee4', metal: '#b9bcc0' };
function drawDisk(x, w, h) {
  x.fillStyle = DISK.blue; x.fillRect(0, 0, w, h);
  x.fillStyle = DISK.metal; x.fillRect(w * 0.24, 0, w * 0.46, h * 0.3);
  x.fillStyle = '#16324d'; x.fillRect(w * 0.54, h * 0.04, w * 0.09, h * 0.21);
  x.fillStyle = DISK.paper; x.fillRect(w * 0.17, h * 0.42, w * 0.66, h * 0.58);
  x.fillStyle = '#9aa3a8';
  for (const at of [0.56, 0.68, 0.8]) x.fillRect(w * 0.47, h * at, w * 0.3, h * 0.014);
  x.drawImage(markCanvas(150), w * 0.2, h * 0.53);
}
// Its own canvas: the mark is painted with a blend that would clear the label.
function markCanvas(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  drawMark(c.getContext('2d'), size);
  return c;
}

/* The floppy that starts Lever jump. Out of sight until the stage moves it:
   go(0) is away to the right and clear, go(1) is in the drive with only its
   edge showing. One number for the whole trip, so the way out is the way in
   played backwards, from wherever it happens to be. */
function buildDisk({ group, renderer, dish }) {
  const s = SLOT, w = s.x1 - s.x0 - 0.1, h = 0.05, long = 1.2;
  const OUT = 1.44, SIDE = 1.25;     // how far in front of the drive, and to the side, it arrives from
  const paint = (extra) => new THREE.MeshStandardMaterial({ roughness: 0.9, transparent: true, ...extra });
  const top = paint({ map: decal(512, 488, drawDisk, renderer), color: '#8c8c8c' });
  const side = paint({ color: DISK.blue, roughness: 0.5 }), label = paint({ color: DISK.paper, roughness: 0.6 });
  const disk = new THREE.Group();
  disk.add(
    new THREE.Mesh(new THREE.BoxGeometry(w, h, long), [side, side, top, side, side, side]),
    // The paper label, folded over the front edge.
    new THREE.Mesh(new THREE.PlaneGeometry(w * 0.66, h).translate(0, 0, long / 2 + 0.002), label),
  );
  const x = (s.x0 + s.x1) / 2, home = dish + 0.04 - long / 2;
  function go(t) {
    const arrive = clamp(t / 0.5), enter = clamp((t - 0.4) / 0.6);
    const out = OUT * (1 - enter * enter), aside = (1 - arrive) ** 1.5;
    const tip = smoothstep(0.9, OUT, out);      // flat before its far end reaches the slot
    disk.visible = t > 0;
    disk.position.set(x + SIDE * aside, s.y - tip * 0.04, home + out);
    disk.rotation.set(tip * 1.1, 0, -0.22 * aside);
    for (const m of [top, side, label]) m.opacity = smoothstep(0, 0.4, t);
  }
  go(1);
  disk.visible = false;
  disk.userData.part = 'disk';
  group.add(disk);
  // Where to press: the slot's corners, in the cabinet's own coordinates.
  const area = [[s.x0, -1], [s.x1, -1], [s.x0, 1], [s.x1, 1]].map(([px, k]) => new THREE.Vector3(px, s.y + (k * s.notchH) / 2, dish));
  return { go, area };
}

export function compactBody(ctx) {
  const { group, spec, renderer, materials, CORE: c } = ctx;
  const b = spec.body, w = spec.window;
  const y0 = spec.base.height, y1 = y0 + b.height;          // the front shell, bottom and top
  const add = (geo, mat, part = 'body') => { const m = new THREE.Mesh(geo, mat); m.userData.part = part; group.add(m); return m; };
  const shell = materials.fascia, rear = materials.body;
  const tube = new THREE.MeshPhysicalMaterial({ color: '#0d0d0e', roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.2 });

  // The opening, front to back: shell edge, slope, black tube surround, hole.
  const hole = { hw: w.width / 2, hh: w.height / 2 };
  const lip = { hw: hole.hw + 0.035, hh: hole.hh + 0.07 };
  const rim = { hw: lip.hw + 0.075, hh: lip.hh + 0.095 };
  const front = c.plateFront, maskZ = front - 0.2, edge = 0.055, soft = 0.022;

  // Front shell. Its hole edges are rounded over by the bevel.
  const face = roundedRect(new THREE.Shape(), -b.width / 2 + edge, y0 + edge, b.width - edge * 2, b.height - edge * 2, b.fasciaRadius);
  face.holes.push(new THREE.Path(outline(0, c.winY, rim.hw + edge, rim.hh + edge, 0.17)));
  face.holes.push(slotShape(new THREE.Path(), edge + 0.035));
  // The flat front wears its own shade; the edges and hole walls do not.
  const faceMat = shell.clone();
  faceMat.map = faceMap(ctx, { plates: [[BADGE.x, BADGE.y, BADGE.size / 2 + 0.034]] });
  add(smooth(extrudeBetween(face, 0.72, front, edge, 12, 5)), [faceMat, shell]);

  // The slope down to the picture tube, and the black surround with bowed sides.
  const slope = skin(outline(0, c.winY, rim.hw + 0.004, rim.hh + 0.004, 0.115), front - edge + 0.004, outline(0, c.winY, lip.hw, lip.hh, 0.13), maskZ);
  add(slope, shadeSkin(slope, 0.62, shell));
  const surround = new THREE.Shape(outline(0, c.winY, lip.hw + 0.05, lip.hh + 0.05, 0.14));
  surround.holes.push(new THREE.Path(outline(0, c.winY, hole.hw - 0.02 + soft, hole.hh - 0.03 + soft, 0.16, 0.03)));
  add(smooth(extrudeBetween(surround, maskZ - 0.08, maskZ, soft, 8, 3)), tube);
  add(skin(outline(0, c.winY, hole.hw + 0.01, hole.hh, 0.14, 0.03), maskZ - 0.04, outline(0, c.winY, hole.hw + 0.01, hole.hh + 0.1, 0.14), 0.25), new THREE.MeshBasicMaterial({ color: '#070707', side: THREE.DoubleSide }));
  // Behind the reels: black, so the gaps between them read as depth.
  add(new THREE.PlaneGeometry(rim.hw * 2, rim.hh * 2).translate(0, c.winY, 0.24), new THREE.MeshBasicMaterial({ color: '#070707' }));

  // Rear case: a hollow tube, a step smaller than the shell. Its top falls
  // away towards the back; the vertices are moved after the extrusion.
  const back = c.faceZ - b.depth, step = 0.045, rw = b.width - step * 2, ry1 = y1 - step;
  const ringOut = roundedRect(new THREE.Shape(), -rw / 2 + 0.03, y0 + step + 0.03, rw - 0.06, ry1 - y0 - step - 0.06, 0.1);
  ringOut.holes.push(new THREE.Path(outline(0, c.winY, rim.hw, rim.hh, 0.1)));
  const ring = new THREE.ExtrudeGeometry(ringOut, { depth: 0.75 - back - 0.06, steps: 12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 10 });
  ring.translate(0, 0, back + 0.03);
  const p = ring.attributes.position, mid = c.winY + rim.hh;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), drop = Math.max(0, -0.3 - p.getZ(i)) * 0.55;
    if (y > mid) p.setY(i, y - drop * (y - mid) / (ry1 - mid));
  }
  ring.computeVertexNormals();
  add(smooth(ring), rear);

  // The disk slot: a shallow dish and a dark, empty mouth. The mouth can glow
  // (cabinet.disk.glow), which is how it says you can press it.
  const s = SLOT, dish = front - 0.07;
  const notch = { cx: (s.notchX + s.x1) / 2, hw: (s.x1 - s.notchX) / 2 - 0.018, hh: s.notchH / 2 - 0.018 }, slit = s.h / 2 - 0.006, deep = dish - 0.13;
  const floor = new THREE.Shape();
  roundedRect(floor, s.x0 - 0.15, s.y - s.notchH / 2 - 0.15, s.x1 - s.x0 + 0.3, s.notchH + 0.3, 0.02);
  floor.holes.push(new THREE.Path(outline(notch.cx, s.y, notch.hw, notch.hh, 0.035)));
  const dished = shell.clone();
  dished.color.multiplyScalar(0.9);
  add(new THREE.ShapeGeometry(floor), dished, 'slot').position.z = dish;
  // The finger notch: a scoop that falls away to the slit, darker as it goes.
  const scoop = skin(outline(notch.cx, s.y, notch.hw, notch.hh, 0.035), dish, outline(notch.cx, s.y, notch.hw - 0.03, slit, 0.02), deep);
  const lit = { emissive: new THREE.Color('#ff7a2e'), emissiveIntensity: 0 };
  const scoopMat = shadeSkin(scoop, 0.2, shell, 0.8);
  scoopMat.setValues(lit);
  add(scoop, scoopMat, 'slot');
  const mouth = new THREE.MeshStandardMaterial({ color: '#141311', roughness: 0.7, ...lit });
  const gap = (x0, x1, z) => add(new THREE.PlaneGeometry(x1 - x0, slit * 2).translate((x0 + x1) / 2, s.y, z), mouth, 'slot');
  gap(s.x0 + 0.018, notch.cx - notch.hw + 0.002, dish + 0.002);
  gap(notch.cx - notch.hw, notch.cx + notch.hw, deep - 0.001);
  ctx.disk = buildDisk({ group, renderer, dish });
  ctx.disk.glow = (v) => { mouth.emissiveIntensity = v * 0.22; scoopMat.emissiveIntensity = v * 0.3; };

  // The mark, printed on a small plate set into the lower left corner.
  const d = BADGE, k = d.size / 2 + 0.03;
  const plate = roundedRect(new THREE.Shape(), d.x - k, d.y - k, k * 2, k * 2, 0.03);
  add(extrudeBetween(plate, front - 0.01, front + 0.012, 0.006, 6, 2), shell, 'badge');
  add(new THREE.PlaneGeometry(d.size, d.size).translate(d.x, d.y, front + 0.0135),
    new THREE.MeshBasicMaterial({ map: decal(512, 512, drawMark, renderer), transparent: true, depthWrite: false, toneMapped: false }), 'badge');

  // Both sides of the rear case: joint, shade and cooling slots, in one print.
  // It stops where the top starts to fall away.
  const sideY = { y0: y0 + 0.12, y1: ry1 - 0.14 }, sideZ = { z0: back + 0.08, z1: 0.722 };
  const print = sidePrint(renderer, {
    ...sideY, ...sideZ,
    housing: { z: 0, y: c.lever.y, r: 0.42 },
    slots: { z: -0.72, y: y0 + 0.3, w: 0.52, gap: 0.088, rows: 7, cols: 2 },
  });
  for (const side of [-1, 1]) {
    const m = print(side);
    m.position.set(side * (rw / 2 + 0.002), (sideY.y0 + sideY.y1) / 2, (sideZ.z0 + sideZ.z1) / 2);
    group.add(m);
  }

  // The window reflected in the glass, a little in front of the reels.
  ctx.shine = new THREE.Mesh(new THREE.PlaneGeometry(hole.hw * 2 - 0.06, hole.hh * 2 - 0.08),
    new THREE.MeshBasicMaterial({ map: tubeShine(renderer), transparent: true, depthWrite: false, toneMapped: false }));
  ctx.shine.position.set(0, c.winY, c.reelFront + 0.03);
}

/* The foot: narrower than the body and set back, so the front shell hangs
   over it, with a small socket on the right, standing on rubber pads. */
export function compactFoot({ group, spec, renderer, materials, CORE: c }) {
  const b = spec.body, floor = -b.lift, top = spec.base.height + 0.08;
  const w = b.width - 0.26, zf = c.plateFront - 0.2, zb = c.faceZ - b.depth + 0.06, r = 0.05, pad = 0.035;
  const plan = roundedRect(new THREE.Shape(), -w / 2 + 0.02, floor + pad + 0.02, w - 0.04, top - floor - pad - 0.04, r);
  const faceMat = materials.body.clone();
  faceMat.map = footMap(renderer, { top: spec.base.height, floor: floor + pad, socket: [0.96, floor + 0.1, 0.2, 0.1] });
  const sides = materials.body.clone();
  sides.color.multiplyScalar(0.84);      // under the case, so a step darker than it
  group.add(new THREE.Mesh(smooth(extrudeBetween(plan, zb, zf, 0.02, 8, 3)), [faceMat, sides]));
  rubberPads({ group }, { xs: [-w / 2 + 0.4, w / 2 - 0.4], z0: zb + 0.1, z1: zf - 0.06, floor, height: pad });
}
