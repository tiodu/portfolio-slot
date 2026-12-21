/*
 * Concept: bend a flat plane, don't model a curve.
 * A sticker is a flat, finely divided plane with a die-cut picture on it.
 * Each vertex is moved by a small function: one wraps the plane over the
 * fascia's top edge (part of the sticker runs onto the top), the other
 * curls a corner up off the surface, as if it is starting to peel. The
 * picture rides along because the UVs never change. The front of the
 * sticker is printed vinyl, the back is plain backing paper, so the curled
 * corner shows paper.
 *
 * Both icons are drawn here on a canvas (no brand files are downloaded).
 */
import * as THREE from 'three';
import { decal } from './textures.js';

// ------------------------------------------------------------- pictures

const CREAM = '#faf6ee';
const BACKING = '#efece6';

// A round sticker: terracotta disc, a cream spark of tapered rays.
function drawSpark(x, s) {
  const c = s / 2;
  x.fillStyle = '#ffffff';                       // die-cut white border
  x.beginPath(); x.arc(c, c, s * 0.49, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#d97757';
  x.beginPath(); x.arc(c, c, s * 0.445, 0, Math.PI * 2); x.fill();
  // Rays: hand-set lengths and angles so it reads drawn, not generated.
  const rays = [[0.29, -90], [0.25, -58], [0.3, -27], [0.24, 4], [0.29, 33], [0.26, 63],
    [0.3, 94], [0.23, 124], [0.29, 152], [0.25, 183], [0.3, 213], [0.24, 241]];
  x.fillStyle = CREAM;
  for (const [len, deg] of rays) {
    const a = (deg * Math.PI) / 180, l = len * s, w0 = s * 0.034, w1 = s * 0.015;
    x.save();
    x.translate(c, c);
    x.rotate(a);
    x.beginPath();
    x.moveTo(0, -w0);
    x.lineTo(l, -w1);
    x.arc(l, 0, w1, -Math.PI / 2, Math.PI / 2);
    x.lineTo(0, w0);
    x.closePath();
    x.fill();
    x.restore();
  }
  x.beginPath(); x.arc(c, c, s * 0.05, 0, Math.PI * 2); x.fill();
}

// A rounded-square sticker: near-black card, the five-piece mark in its colours.
function drawFigma(x, w, h) {
  const r = w * 0.2;
  x.fillStyle = '#ffffff';
  x.beginPath(); x.roundRect(w * 0.02, h * 0.02, w * 0.96, h * 0.96, r); x.fill();
  x.fillStyle = '#1e1e1e';
  x.beginPath(); x.roundRect(w * 0.065, h * 0.065, w * 0.87, h * 0.87, r * 0.8); x.fill();
  const u = w * 0.215, ox = w / 2 - u, oy = h / 2 - u * 1.5, half = u / 2;
  const piece = (col, row, color, radii) => {
    x.fillStyle = color;
    x.beginPath();
    x.roundRect(ox + col * u, oy + row * u, u, u, radii.map((k) => k * half));
    x.fill();
  };
  piece(0, 0, '#f24e1e', [1, 0, 0, 1]);     // [top-left, top-right, bottom-right, bottom-left]
  piece(1, 0, '#ff7262', [0, 1, 1, 0]);
  piece(0, 1, '#a259ff', [1, 0, 0, 1]);
  piece(1, 1, '#1abcfe', [1, 1, 1, 1]);
  piece(0, 2, '#0acf83', [1, 0, 1, 1]);
}

// The silhouette alone, for the paper back (white where there is sticker).
function silhouette(kind) {
  return (x, w, h) => {
    x.fillStyle = '#ffffff';
    x.beginPath();
    if (kind === 'round') x.arc(w / 2, h / 2, w * 0.49, 0, Math.PI * 2);
    else x.roundRect(w * 0.02, h * 0.02, w * 0.96, h * 0.96, w * 0.2);
    x.fill();
  };
}

// --------------------------------------------------------------- shapes

/* Fold the far side of the sticker over an edge at y = edge, with radius r,
   onto a face that runs back along -z. Input and output are in fascia
   coordinates (x, y on the front face, z out of it). */
function wrapOverTop(edge, r) {
  return (p) => {
    const s = p.y - edge;
    if (s <= 0) return p;
    const a = s / r;
    if (a <= Math.PI / 2) return p.set(p.x, edge + r * Math.sin(a), p.z - r * (1 - Math.cos(a)));
    return p.set(p.x, edge + r, p.z - r - (s - (r * Math.PI) / 2));
  };
}

/* Curl the part of the sticker past a fold line up off the surface. `dir`
   points at the corner (sticker coordinates); `at` is how far along dir the
   fold starts; the curl has radius r and stops turning at angle `max`.
   Past 90 degrees the corner shows its back; at 180 it lies flat, folded over. */
function peelCorner(dir, at, r, max) {
  const d = new THREE.Vector2(dir[0], dir[1]).normalize();
  return (p) => {
    const t = p.x * d.x + p.y * d.y - at;
    if (t <= 0) return p;
    const a = Math.min(t / r, max), rest = t - a * r;
    const along = r * Math.sin(a) + rest * Math.cos(max);
    const lift = r * (1 - Math.cos(a)) + rest * Math.sin(max);
    p.x += d.x * (along - t);
    p.y += d.y * (along - t);
    p.z += lift;
    return p;
  };
}

/* A sticker plane of w x h, bent in its own coordinates (`local`), then
   turned by `angle` and moved to (cx, cy) on the face, then bent again in
   face coordinates (`face`). */
function stickerGeometry({ w, h, cx, cy, angle = 0, local, face }) {
  const geo = new THREE.PlaneGeometry(w, h, 48, 48);
  const pos = geo.attributes.position, p = new THREE.Vector3();
  const cos = Math.cos(angle), sin = Math.sin(angle);
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    if (local) local(p);
    p.set(cx + p.x * cos - p.y * sin, cy + p.x * sin + p.y * cos, p.z);
    if (face) face(p);
    pos.setXYZ(i, p.x, p.y, p.z);
  }
  geo.computeVertexNormals();
  return geo;
}

function stickerMesh(geo, front, back) {
  const vinyl = new THREE.MeshStandardMaterial({
    map: front, alphaTest: 0.5, roughness: 0.38, metalness: 0,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  const paper = new THREE.MeshStandardMaterial({
    map: back, color: BACKING, alphaTest: 0.5, roughness: 0.9, side: THREE.BackSide,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  });
  const group = new THREE.Group();
  group.add(new THREE.Mesh(geo, vinyl), new THREE.Mesh(geo, paper));
  return group;
}

// ---------------------------------------------------------------- sets

/* Where the fascia's flat front face is, for a body of the given size.
   The fascia is the raised plate around the reel window (see buildCabinet). */
export function fasciaFace(CORE, body, baseHeight) {
  const bodyY = baseHeight + body.height / 2;
  const inset = body.fasciaInset + CORE.bevel;
  return {
    z: CORE.plateFront,
    top: bodyY + body.height / 2 - inset,
    bottom: bodyY - body.height / 2 + inset,
    left: -body.width / 2 + inset,
    right: body.width / 2 - inset,
  };
}

export const STICKERS = {
  none: () => {},
  // Two laptop-lid stickers in the spare room: a spark over the top edge, a
  // Figma card bottom right with a corner starting to lift.
  laptop({ group, spec, renderer, CORE }) {
    const face = fasciaFace(CORE, spec.body, spec.base.height);
    const gap = 0.003;                               // off the surface, so it never flickers
    const r = CORE.bevel + gap;                      // bend round the fascia's bevel

    const spark = 0.44;
    const sparkGeo = stickerGeometry({
      w: spark, h: spark, cx: face.left + 0.62, cy: face.top - spark * 0.3, angle: 0.16,
      face: (p) => { p.z += face.z + gap; return wrapOverTop(face.top, r)(p); },
    });
    group.add(stickerMesh(sparkGeo, decal(512, 512, (x, s) => drawSpark(x, s), renderer),
      decal(256, 256, silhouette('round'), renderer)));

    const fw = 0.36, fh = 0.36;
    const figmaGeo = stickerGeometry({
      w: fw, h: fh, cx: face.right - 0.48, cy: face.bottom + 0.5, angle: -0.1,
      local: peelCorner([1, -1], fw * 0.48, 0.012, Math.PI),   // a dog-ear: the corner folds back on itself
      face: (p) => { p.z += face.z + gap; return p; },
    });
    group.add(stickerMesh(figmaGeo, decal(512, 512, drawFigma, renderer),
      decal(256, 256, silhouette('square'), renderer)));
  },
};
