/*
 * Fine detail for a moulded plastic cabinet: the grain of the plastic, the
 * soft shade where parts meet, the lever's housing and the shadow on the
 * floor. The pair to armour.js, which does the same for the night cabinet.
 *
 * Concept: ambient occlusion, painted. Light reaches a corner or a joint
 * from fewer directions, so it goes dark there. The eye reads that shade as
 * "these two parts touch". The parts never move against each other, so it is
 * drawn once into textures and costs nothing per frame.
 */
import * as THREE from 'three';
import { decal, grain } from './textures.js';
import { roundedRect, extrudeBetween } from './shapes.js';

/* Moulded plastic: matt, with a fine tooth that breaks up the highlights. */
export function mouldedPlastic(color, renderer) {
  const tooth = grain(renderer);
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.52, metalness: 0, bumpMap: tooth, bumpScale: 0.35 });
}

/* A canvas that is painted in world units. Extruded caps carry their shape's
   coordinates as UVs, so the texture lands exactly where it was drawn. */
function worldMap(renderer, { cx, cy, span, px = 1024 }, draw) {
  const k = px / span;
  const map = decal(px, px, (x) => draw(x, { k, X: (u) => (u - cx) * k + px / 2, Y: (v) => px / 2 - (v - cy) * k, px }), renderer);
  map.repeat.set(1 / span, 1 / span);
  map.offset.set(0.5 - cx / span, 0.5 - cy / span);
  return map;
}

/* The front panel's colour map, multiplied with the plastic: daylight from
   the upper left falling off, sockets for the case lamps, and shade round
   whatever sits on the panel. `plates`: [x, y, half width]. */
export function faceMap({ spec, renderer }, { plates = [] }) {
  const b = spec.body, mid = spec.base.height + b.height / 2;
  return worldMap(renderer, { cx: 0, cy: mid, span: 3.9, px: 2048 }, (x, { k, X, Y, px }) => {
    const fall = x.createLinearGradient(X(-1.2), Y(mid + 1.9), X(1.1), Y(mid - 1.9));
    fall.addColorStop(0, '#ffffff'); fall.addColorStop(0.5, '#f8f6f2'); fall.addColorStop(1, '#dcd7cc');
    x.fillStyle = fall; x.fillRect(0, 0, px, px);

    x.save();
    x.shadowColor = 'rgba(60,48,28,0.6)'; x.shadowBlur = 0.07 * k; x.shadowOffsetX = 0.012 * k; x.shadowOffsetY = 0.028 * k;
    x.fillStyle = '#cfc9bc';
    for (const [u, v, h] of plates) x.fillRect(X(u - h), Y(v + h), h * 2 * k, h * 2 * k);
    x.restore();

    // Lamp sockets: a dark ring, shaded at the top and lit along the lower lip.
    for (const u of spec.indicators.xs) {
      const at = [X(u), Y(spec.indicators.y)], r = 0.056 * k;
      const ring = x.createLinearGradient(0, at[1] - r, 0, at[1] + r);
      ring.addColorStop(0, '#3b352a'); ring.addColorStop(1, '#8b8373');
      x.beginPath(); x.arc(...at, r, 0, Math.PI * 2); x.fillStyle = ring; x.fill();
      x.beginPath(); x.arc(...at, r + 1.5, 0.15 * Math.PI, 0.85 * Math.PI); x.strokeStyle = '#ffffff'; x.lineWidth = 3; x.stroke();
    }
  });
}

/* The foot's front: in the shade of the shell that hangs over it, and a
   socket with a moulded rim. `socket`: [x, y, width, height]. */
export function footMap(renderer, { top, floor, socket: [sx, sy, sw, sh] }) {
  return worldMap(renderer, { cx: 0, cy: (top + floor) / 2, span: 3.6, px: 2048 }, (x, { k, X, Y, px }) => {
    const g = x.createLinearGradient(0, Y(top), 0, Y(floor));
    g.addColorStop(0, '#7d7566'); g.addColorStop(0.3, '#b9b2a4'); g.addColorStop(0.62, '#f0ece3'); g.addColorStop(1, '#d9d3c6');
    x.fillStyle = g; x.fillRect(0, 0, px, px);
    const box = (grow, r, fill, dy = 0) => {
      x.fillStyle = fill; x.beginPath();
      x.roundRect(X(sx - grow), Y(sy + sh + grow) + dy, (sw + grow * 2) * k, (sh + grow * 2) * k, r * k); x.fill();
    };
    box(0.028, 0.03, '#ffffff', 3);
    box(0.028, 0.03, '#a79f8f');
    box(0, 0.014, '#14110c');
    x.fillStyle = '#b8903f';                                      // four contacts
    for (let i = 0; i < 4; i++) x.fillRect(X(sx + sw * (0.2 + i * 0.17)), Y(sy + sh * 0.95), sw * 0.08 * k, sh * 0.42 * k);
  });
}

/* One see-through print per side of the rear case: the parting line where it
   meets the front shell, shade under the edges and round the lever housing,
   and the cooling slots. Canvas x runs from the back of the case to the front. */
export function sidePrint(renderer, { z0, z1, y0, y1, housing, slots }) {
  const w = 1024, h = Math.round(w * (y1 - y0) / (z1 - z0)), k = w / (z1 - z0);
  return (side) => {
    const flip = side > 0;       // seen from the right, the front is on the left
    const map = decal(w, h, (x) => {
      if (flip) { x.translate(w, 0); x.scale(-1, 1); }
      const X = (z) => (z - z0) * k, Y = (y) => (y1 - y) * k;
      const band = (gx0, gy0, gx1, gy1, a) => {
        const g = x.createLinearGradient(gx0, gy0, gx1, gy1);
        for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `rgba(48,38,22,${a * (1 - i / 6) ** 2.2})`);
        x.fillStyle = g; x.fillRect(0, 0, w, h);
      };
      band(w, 0, w - 0.34 * k, 0, 0.55);          // under the front shell's edge
      band(0, h, 0, h - 0.6 * k, 0.28);           // towards the floor
      x.fillStyle = 'rgba(30,24,14,0.7)'; x.fillRect(w - 0.022 * k, 0, 0.022 * k, h);

      if (flip && housing) {
        x.save();
        x.shadowColor = 'rgba(48,38,22,0.75)'; x.shadowBlur = 0.16 * k; x.shadowOffsetX = -0.03 * k; x.shadowOffsetY = 0.07 * k;
        x.fillStyle = 'rgba(48,38,22,0.5)';
        x.beginPath(); x.arc(X(housing.z), Y(housing.y), housing.r * k, 0, Math.PI * 2); x.fill();
        x.restore();
      }

      // Slots: dark, darker under the top lip, with light on the lower one.
      const { z, y, w: sw, gap, rows, cols } = slots, sh = gap * 0.5;
      for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
        const px = X(z + c * (sw + 0.07)), py = Y(y + r * gap), hh = sh * k;
        x.fillStyle = 'rgba(255,250,238,0.75)'; x.beginPath(); x.roundRect(px, py + 3.5, sw * k, hh, hh / 2); x.fill();
        const g = x.createLinearGradient(0, py, 0, py + hh);
        g.addColorStop(0, '#15110b'); g.addColorStop(1, '#40382a');
        x.fillStyle = g; x.beginPath(); x.roundRect(px, py, sw * k, hh, hh / 2); x.fill();
      }
    }, renderer);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, y1 - y0),
      new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false, roughness: 0.9 }));
    m.rotation.y = side * Math.PI / 2;
    return m;
  };
}

/* The lever's housing: a round boss that grows out of the case, turned on
   the lever's own axis, with a dark joint where the hub goes in. */
export function leverBoss({ spec, CORE: c }, material) {
  const x0 = spec.body.width / 2 - 0.08, x1 = c.lever.x + spec.lever.out - 0.085, d = x1 - x0;
  const profile = [
    [0, d], [0.2, d], [0.225, d - 0.008], [0.24, d - 0.03], [0.265, 0.12], [0.28, 0.095], [0.3, 0.085],
    [0.38, 0.08], [0.4, 0.072], [0.41, 0.055], [0.41, 0],
  ].reverse().map(([r, z]) => new THREE.Vector2(r, z));
  const boss = new THREE.Mesh(new THREE.LatheGeometry(profile, 56).rotateZ(-Math.PI / 2), material);
  const joint = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.006, 40).rotateZ(Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#2a251b', roughness: 0.9 }));
  boss.position.set(x0, c.lever.y, 0);
  joint.position.set(x1 + 0.002, c.lever.y, 0);
  return [boss, joint];
}

/* The shadow on the floor, for light from the upper left: near black where
   the foot touches, wider and softer under the case, and drawn out to the
   right. Three blurred copies of the footprint, each softer than the last. */
export function castShadow(renderer, { w, d, span }) {
  const px = 1024, k = px / span;
  return decal(px, px, (x) => {
    const pass = (grow, blur, dx, dz, a) => {
      // Draw the shape off the canvas, so only its shadow lands on it.
      x.save();
      x.shadowColor = `rgba(54,44,28,${a})`; x.shadowBlur = blur * k;
      x.shadowOffsetX = px * 2 + dx * k; x.shadowOffsetY = dz * k;
      x.fillStyle = '#000';
      const W = (w + grow) * k, D = (d + grow) * k;
      x.beginPath(); x.roundRect(px / 2 - W / 2 - px * 2, px / 2 - D / 2, W, D, 0.08 * k); x.fill();
      x.restore();
    };
    pass(0.2, 1.5, 0.34, -0.05, 0.34);
    pass(0.1, 0.5, 0.12, 0.04, 0.42);
    pass(0, 0.14, 0.02, 0.1, 0.9);
  }, renderer);
}

/* Light in the picture tube: a soft window reflected in the upper left of
   the glass, following its curve. White, and mostly clear. */
export function tubeShine(renderer) {
  return decal(512, 512, (x, w, h) => {
    // Drawn off the canvas: only the blurred copy lands on it.
    x.shadowColor = '#ffffff'; x.shadowBlur = 26; x.shadowOffsetX = w * 2;
    x.beginPath();
    x.moveTo(-w * 1.93, h * 0.09); x.quadraticCurveTo(-w * 1.7, h * 0.06, -w * 1.42, h * 0.07);
    x.lineTo(-w * 1.62, h * 0.9); x.quadraticCurveTo(-w * 1.85, h * 0.9, -w * 1.93, h * 0.87);
    x.closePath(); x.fill();
    x.shadowColor = 'transparent';
    x.globalCompositeOperation = 'source-in';
    const g = x.createLinearGradient(0, 0, w * 0.55, h * 0.75);
    g.addColorStop(0, 'rgba(255,255,255,0.2)'); g.addColorStop(0.55, 'rgba(255,255,255,0.09)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
  }, renderer);
}

/* Shade a skin (shapes.js) from its outer edge to its inner one: its points
   alternate outer, inner. Returns the material that shows it. */
export function shadeSkin(geometry, inner, material, outer = 1) {
  const n = geometry.attributes.position.count, colors = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) colors.fill(i % 2 ? inner : outer, i * 3, i * 3 + 3);
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const m = material.clone();
  m.vertexColors = true;
  return m;
}

/* Rubber pads: the machine stands on them, so a line of dark shows under it. */
export function rubberPads({ group }, { xs, z0, z1, floor, height }) {
  const rubber = new THREE.MeshStandardMaterial({ color: '#1c1a17', roughness: 0.95 });
  for (const cx of xs) {
    const pad = roundedRect(new THREE.Shape(), cx - 0.26, floor, 0.52, height + 0.02, 0.008);
    group.add(new THREE.Mesh(extrudeBetween(pad, z0, z1, 0, 4), rubber));
  }
}
