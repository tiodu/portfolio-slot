/*
 * Shape helpers shared by the cabinet bodies: 2D outlines, and the ways
 * they become solid (extrude between two depths, or stretch a skin between
 * two outlines).
 */
import * as THREE from 'three';

export function roundedRect(shape, x, y, w, h, r) {
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

// An extruded shape whose back and front faces land exactly on zBack and zFront.
export function extrudeBetween(shape, zBack, zFront, bevel, curveSegments = 24, bevelSegments = 3) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.001, zFront - zBack - bevel * 2), curveSegments,
    bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments,
  });
  g.translate(0, 0, zBack + bevel);
  return g;
}

/* A rounded rectangle as a list of points, always the same number of them,
   so two outlines can be joined point to point (skin). `bulge` bows the
   sides outwards, like the face of a picture tube. */
export function outline(cx, cy, hw, hh, r, bulge = 0) {
  const pts = [], CORNER = 10, SIDE = 8;
  const corners = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  corners.forEach(([sx, sy], i) => {
    for (let k = 0; k <= CORNER; k++) {
      const a = (i / 2 + k / (CORNER * 2)) * Math.PI;
      pts.push([sx * (hw - r) + Math.cos(a) * r, sy * (hh - r) + Math.sin(a) * r]);
    }
    const [x0, y0] = pts[pts.length - 1], [nx, ny] = corners[(i + 1) % 4];
    const a1 = ((i + 1) / 2) * Math.PI, x1 = nx * (hw - r) + Math.cos(a1) * r, y1 = ny * (hh - r) + Math.sin(a1) * r;
    for (let k = 1; k < SIDE; k++) pts.push([x0 + (x1 - x0) * k / SIDE, y0 + (y1 - y0) * k / SIDE]);
  });
  return pts.map(([x, y]) => new THREE.Vector2(
    cx + x * (1 + (bulge / hw) * (1 - (y / hh) ** 2)),
    cy + y * (1 + (bulge / hh) * (1 - (x / hw) ** 2)),
  ));
}

/* The skin between two outlines at two depths: a sloped wall facing the
   inside of the opening. */
export function skin(outer, zOuter, inner, zInner) {
  const n = outer.length, pos = [], idx = [];
  for (let i = 0; i < n; i++) pos.push(outer[i].x, outer[i].y, zOuter, inner[i].x, inner[i].y, zInner);
  for (let i = 0; i < n; i++) {
    const a = i * 2, b = ((i + 1) % n) * 2;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 4), 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
