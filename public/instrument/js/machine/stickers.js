/*
 * Concept: bend a flat plane, don't model a curve.
 * A sticker is a flat, finely divided plane with a die-cut picture on it.
 * Each vertex is moved by a small function that curls a corner up off the
 * surface and folds it back, as if it is starting to peel. The picture
 * rides along because the UVs never change. The front of the sticker is
 * printed vinyl, the back is plain backing paper, so the folded corner
 * shows paper.
 *
 * The art is Eduardo's own logo files (media/stickers/), loaded before the
 * cabinet is built so building stays synchronous. The white die-cut edge
 * is drawn here: the logo's silhouette, grown by a few pixels.
 */
import * as THREE from 'three';
import { decal } from './textures.js';

const BACKING = '#efece6';

/* Load the sticker art. Resolves to null if a file fails, and the page
   then builds the cabinet without stickers. */
export async function loadStickerArt() {
  const load = (name) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = new URL(`../../media/stickers/${name}.webp`, import.meta.url).href;
  });
  try {
    const [figma, claude] = await Promise.all([load('figma'), load('claude')]);
    return { figma, claude };
  } catch {
    return null;
  }
}

// ------------------------------------------------------------- pictures

/* The logo's silhouette, grown by `r` pixels: stamp it round a circle,
   then paint everything it covered one colour. */
function grown(img, box, w, h, r, color) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    x.drawImage(img, box.x + Math.cos(a) * r, box.y + Math.sin(a) * r, box.w, box.h);
  }
  x.drawImage(img, box.x, box.y, box.w, box.h);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color;
  x.fillRect(0, 0, w, h);
  return c;
}

/* A die-cut sticker canvas: a faint edge so the white reads on light metal,
   the white border, then the logo. `art: false` draws the silhouette only. */
function dieCut(img, stroke, art = true) {
  return (x, w, h) => {
    const pad = stroke + 4;
    const s = Math.min((w - pad * 2) / img.width, (h - pad * 2) / img.height);
    const box = { w: img.width * s, h: img.height * s };
    box.x = (w - box.w) / 2; box.y = (h - box.h) / 2;
    if (!art) { x.drawImage(grown(img, box, w, h, stroke, '#ffffff'), 0, 0); return; }
    x.drawImage(grown(img, box, w, h, stroke + 2, 'rgba(0,0,0,0.16)'), 0, 0);
    x.drawImage(grown(img, box, w, h, stroke, '#ffffff'), 0, 0);
    x.drawImage(img, box.x, box.y, box.w, box.h);
  };
}

// --------------------------------------------------------------- shapes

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

/* A sticker plane of w x h, bent in its own coordinates (`bend`), then
   turned by `angle` and moved to (cx, cy, z) on the face. */
function stickerGeometry({ w, h, cx, cy, z, angle = 0, bend }) {
  const geo = new THREE.PlaneGeometry(w, h, 48, 48);
  const pos = geo.attributes.position, p = new THREE.Vector3();
  const cos = Math.cos(angle), sin = Math.sin(angle);
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    if (bend) bend(p);
    pos.setXYZ(i, cx + p.x * cos - p.y * sin, cy + p.x * sin + p.y * cos, z + p.z);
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
function fasciaFace(CORE, body, baseHeight) {
  const bodyY = baseHeight + body.height / 2;
  const inset = body.fasciaInset + CORE.bevel;
  return { z: CORE.plateFront, bottom: bodyY - body.height / 2 + inset, right: body.width / 2 - inset };
}

const STROKE = 22, MARGIN = 32;     // die-cut edge and canvas margin, in canvas pixels

export const STICKERS = {
  none: () => {},
  // Two laptop-lid stickers in the spare room bottom right: Figma with its
  // top corner starting to lift, and Claude stuck on later, overlapping it.
  laptop({ group, spec, renderer, CORE }) {
    const art = spec.stickers.art;
    if (!art) return;
    const face = fasciaFace(CORE, spec.body, spec.base.height);
    const sticker = (img, { h, cx, cy, layer, angle, bend }) => {
      const ch = 512 + MARGIN * 2, cw = Math.round((512 * img.width) / img.height) + MARGIN * 2;
      const w = (h * cw) / ch;
      const geo = stickerGeometry({ w, h, cx, cy, z: face.z + 0.003 * layer, angle, bend });
      group.add(stickerMesh(geo, decal(cw, ch, dieCut(img, STROKE), renderer),
        decal(cw, ch, dieCut(img, STROKE, false), renderer)));
    };
    const fh = 0.5;
    sticker(art.figma, {
      h: fh, cx: face.right - 0.36, cy: face.bottom + 0.5, layer: 1, angle: -0.09,
      bend: peelCorner([1, 1], fh * 0.42, 0.012, Math.PI),   // a dog-ear: the corner folds back on itself
    });
    sticker(art.claude, { h: 0.4, cx: face.right - 0.63, cy: face.bottom + 0.4, layer: 2, angle: 0.22 });
  },
};
