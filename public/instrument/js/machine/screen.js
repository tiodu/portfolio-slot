/*
 * Concept: a fragment shader that thinks in cells. It runs once per dot of
 * your display, but it works out its answer for the big square "pixel" that
 * dot falls in: when that pixel switches on, and if it is ink or paper.
 *
 * This is how a reel shows a case study's colour: its paper faces become a
 * small display that switches on from the top. The numeral is a bitmap
 * (js/pixel-digits.js), the same one the case study page has at its top.
 */
import * as THREE from 'three';
import { FACE, pixelRows } from '../pixel-digits.js';

const PRINT = 0.23;              // the foot of a face, with the small print: read from the paper face, it is too small for pixels
const MARKS = 0.85;              // the head of a face, with the printer's marks
const BESIDE = 0.38;             // ink of the faces above and below the one that landed

const vertexShader = /* glsl */`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

// Colours are mixed as sRGB, like the page does it, so the numeral keeps its weight at the handover.
const fragmentShader = /* glsl */`
  uniform sampler2D map, digits;
  uniform vec3 facePaper, faceInk, paper, ink;
  uniform vec2 cells;            // big pixels across and down one face
  uniform float place;           // 0 the face above, 1 the one that landed, 2 below, 3 round the back
  uniform float on, near;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  // How much ink is printed here, 0 to 1.
  float inkIn(vec3 texel) {
    vec3 span = faceInk - facePaper;
    return clamp(dot(sRGBTransferOETF(vec4(texel, 1.0)).rgb - facePaper, span) / dot(span, span), 0.0, 1.0);
  }
  float pixel(vec2 cell) { return texelFetch(digits, ivec2(clamp(cell, vec2(0.0), cells - 1.0)), 0).r; }

  void main() {
    // Switching on: a wave down the window, ragged by a few pixels.
    vec2 at = vUv * cells, cell = floor(at);
    float down = min(1.0, (place + 1.0 - (cell.y + 0.5) / cells.y) / 3.0);
    float age = on * 1.3 - (down * 0.86 + hash(cell + place * 57.0) * 0.14);
    if (age <= 0.0) discard;

    float inked;
    if (vUv.y < ${PRINT}) inked = inkIn(texture2D(map, vUv).rgb);
    else if (vUv.y > ${MARKS}) inked = inkIn(texture2D(map, vUv).rgb) * near;
    else {
      // Four neighbours, mixed only over the width of one display dot: square, but without jagged edges.
      vec2 p = at - 0.5, base = floor(p);
      vec2 f = clamp((p - base - 0.5) / fwidth(p) + 0.5, 0.0, 1.0);
      inked = mix(mix(pixel(base), pixel(base + vec2(1.0, 0.0)), f.x),
                  mix(pixel(base + vec2(0.0, 1.0)), pixel(base + 1.0), f.x), f.y);
    }
    // The faces above and below step back, and are gone in the close-up.
    if (place != 1.0) inked *= ${BESIDE} * (1.0 - smoothstep(0.0, 0.5, near));
    vec3 color = mix(paper, ink, inked);

    // The gaps between pixels. They fade where they are too small to draw.
    vec2 width = fwidth(at), edge = abs(fract(at) - 0.5);
    vec2 gap = smoothstep(0.43 - width, 0.43 + width, edge) * (1.0 - smoothstep(0.2, 0.6, width));
    color *= 1.0 - 0.2 * max(gap.x, gap.y) * (1.0 - smoothstep(0.0, 0.6, near));

    // A pixel that has just come on is brighter for a moment.
    color = mix(color, vec3(1.0), 0.8 * (1.0 - smoothstep(0.0, 0.12, age)) * step(on, 0.999));

    gl_FragColor = vec4(color, 1.0);
  }
`;

/* A reel face's worth of pixels with the numeral on it, bottom row first. */
export function digitTexture(n) {
  const { across, down, top } = FACE, rows = pixelRows(n), left = Math.floor((across - rows[0].length) / 2);
  const data = new Uint8Array(across * down * 4);
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') data[((down - 1 - top - y) * across + left + x) * 4] = 255; }));
  const t = new THREE.DataTexture(data, across, down);
  t.needsUpdate = true;
  return t;
}

/* The screens of one reel: a material per study, sharing what is the same for
   the whole reel. */
export function createScreens(textures, digits, colors) {
  const srgb = (c, v) => c.set(v).convertLinearToSRGB();
  const color = (v) => ({ value: srgb(new THREE.Color(), v) });
  const shared = {
    facePaper: color(colors.paper), faceInk: color(colors.ink), paper: color(colors.paper), ink: color(colors.ink),
    cells: { value: new THREE.Vector2(FACE.across, FACE.down) }, on: { value: 0 }, near: { value: 0 },
  };
  // In the transparent pass, so they draw after the paper faces they lie on.
  const faces = textures.map((map, k) => Object.assign(new THREE.ShaderMaterial({
    uniforms: { ...shared, map: { value: map }, digits: { value: digits[k] }, place: { value: 0 } },
    vertexShader, fragmentShader, transparent: true, depthWrite: false, toneMapped: false,
  }), { digits: digits[k] }));   // on the material too: that is where textures are looked for to upload and free them
  return {
    faces,
    print(landed, paint) {
      srgb(shared.paper.value, paint.paper);
      srgb(shared.ink.value, paint.ink);
      faces.forEach((m, k) => { m.uniforms.place.value = (k - landed + 1 + faces.length) % faces.length; });
    },
    show(on, near) { shared.on.value = on; shared.near.value = near; },
  };
}
