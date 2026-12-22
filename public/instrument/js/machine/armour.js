/*
 * Fine detail for an armoured cabinet: panel seams, vents, fasteners and
 * the soft shade where one part sits on another.
 *
 * Concept: paint what the light would do. Real-time shadows would cost
 * every frame. The parts never move against each other, so their shade is
 * drawn once into the front panel's colour texture. The shapes come from
 * the same spec that builds the parts, so the shade always lines up.
 */
import * as THREE from 'three';
import { decal, speckle } from './textures.js';
import { CORE } from './cabinet.js';

const SPAN = 3.2;      // world units across the panel texture
const PX = 1024;

/* The front panel's colour map: near white, multiplied with the paint.
   `seams`: polylines in cabinet (x, y); close a shape by repeating its
   first point. `vents`: [x, y, width], short slanted slots. */
export function panelMap({ spec, renderer }, { seams = [], vents = [] }) {
  const c = CORE, mid = spec.base.height + spec.body.height / 2, k = PX / SPAN;
  const map = decal(PX, PX, (x) => {
    const X = (u) => (u + SPAN / 2) * k, Y = (v) => PX / 2 - (v - mid) * k;
    const trace = (pts) => { x.beginPath(); pts.forEach(([u, v], i) => (i ? x.lineTo(X(u), Y(v)) : x.moveTo(X(u), Y(v)))); };

    // Light falls off down the panel.
    const fall = x.createLinearGradient(0, 0, 0, PX);
    fall.addColorStop(0, '#ffffff'); fall.addColorStop(0.55, '#f4f2f7'); fall.addColorStop(1, '#cfcad8');
    x.fillStyle = fall; x.fillRect(0, 0, PX, PX);

    // Contact shade: every part on the panel, blurred, a touch below itself.
    x.save();
    x.shadowColor = 'rgba(8,2,20,0.75)'; x.shadowBlur = 0.09 * k; x.shadowOffsetY = 0.035 * k; x.shadowOffsetX = 0.015 * k;
    x.fillStyle = '#6d6680';
    for (const p of spec.trim.plates ?? []) if (p.face === 'front' && p.on === undefined) { trace(p.points); x.closePath(); x.fill(); }
    if (spec.trim.bezel) {
      const t = spec.trim.bezel.to, w = c.winW + t * 2, h = c.winH + t * 2;
      x.fillRect(X(-w / 2), Y(c.winY + h / 2), w * k, h * k);
    }
    if (spec.trim.grille) { const g = spec.trim.grille; x.beginPath(); x.arc(X(g.x), Y(g.y), (g.r + 0.02) * k, 0, Math.PI * 2); x.fill(); }
    x.restore();

    // A seam is a dark cut with a lit lower lip.
    x.lineJoin = 'miter';
    for (const pts of seams) {
      x.save(); x.translate(1.5, 2.5); trace(pts); x.strokeStyle = '#ffffff'; x.lineWidth = 2.5; x.stroke(); x.restore();
      trace(pts); x.strokeStyle = '#2a2338'; x.lineWidth = 3.5; x.stroke();
    }
    for (const [u, v, w] of vents) {
      const slot = [[u, v], [u + w, v], [u + w + 0.03, v + 0.035], [u + 0.03, v + 0.035]];
      x.save(); x.translate(1, 3); trace(slot); x.closePath(); x.fillStyle = '#ffffff'; x.fill(); x.restore();
      trace(slot); x.closePath(); x.fillStyle = '#17111f'; x.fill();
    }
    // Sockets the case lamps sit in.
    for (const u of spec.indicators.xs) {
      x.beginPath(); x.arc(X(u), Y(spec.indicators.y), 0.062 * k, 0, Math.PI * 2); x.fillStyle = '#231b30'; x.fill();
      x.beginPath(); x.arc(X(u), Y(spec.indicators.y), 0.062 * k, 0.15 * Math.PI, 0.85 * Math.PI); x.strokeStyle = '#ffffff'; x.lineWidth = 2; x.stroke();
    }
  }, renderer);
  // Extruded faces carry their shape's coordinates as UVs, in world units.
  map.repeat.set(1 / SPAN, 1 / SPAN);
  map.offset.set(0.5, 0.5);
  return map;
}

/* Painted metal: the sheen breaks up a little, the way sprayed paint does. */
export function armourPaint(color, renderer) {
  return new THREE.MeshPhysicalMaterial({
    color, roughness: 0.62, roughnessMap: speckle(renderer), metalness: 0.25, clearcoat: 0.35, clearcoatRoughness: 0.3,
  });
}

/* Marker paint that holds its colour in the dark, like the strips on an exit
   route: a share of the colour is given off, not reflected. */
export function litPaint(color, renderer) {
  const m = armourPaint(color, renderer);
  m.emissive.set(color);
  m.emissiveIntensity = 0.3;
  return m;
}

/* Fasteners and cooling fins: two instanced meshes, so any number of them
   costs two draw calls. Bolts: { face, on, at: [[u, v], ...], r }, with the
   same faces and coordinates as the armour plates. Fins: { z, y, w, n, gap, out },
   on the right side. */
export function hardware({ group, spec }, { bolts = [], fins }) {
  // Taps go through to the panel behind: an instance's own turn is not in the hit's normal.
  const add = (mesh) => { mesh.raycast = () => {}; group.add(mesh); };
  const metal = new THREE.MeshPhysicalMaterial({ color: '#7d768c', metalness: 0.75, roughness: 0.42 });
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3();
  const FRONT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
  const RIGHT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 2);

  const places = bolts.flatMap((b) => b.at.map(([u, v]) => ({ ...b, u, v })));
  if (places.length) {
    // A hex head, narrower at the front, so its six flanks catch light one by one.
    const heads = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.72, 1, 1, 6), metal, places.length);
    heads.geometry = flat(heads.geometry);
    places.forEach((b, i) => {
      const r = b.r ?? 0.03;
      if (b.face === 'right') { p.set(spec.body.width / 2 + b.on, b.v, b.u); q.copy(RIGHT); } else { p.set(b.u, b.v, b.on); q.copy(FRONT); }
      heads.setMatrixAt(i, m.compose(p, q, s.set(r, r * 0.8, r)));
    });
    add(heads);
  }
  if (fins) {
    const blades = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 0.016, fins.w), metal, fins.n);
    q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), -0.6);
    for (let i = 0; i < fins.n; i++) {
      blades.setMatrixAt(i, m.compose(p.set(spec.body.width / 2 + fins.out, fins.y + i * fins.gap, fins.z), q, s.set(1, 1, 1)));
    }
    add(blades);
  }
}

// Hard edges: no smoothing across the hex head's flanks.
function flat(g) {
  const f = g.toNonIndexed();
  f.computeVertexNormals();
  g.dispose();
  return f;
}
