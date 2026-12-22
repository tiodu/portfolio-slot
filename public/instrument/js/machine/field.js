/*
 * The field: octagon rings that race outwards when something is struck.
 *
 * Concept: a distance field in a fragment shader. The rings are not
 * geometry. One flat square asks, for every pixel, "how far out am I,
 * measured in octagons?", and lights up where that distance matches a
 * ring's radius. Moving a ring is changing one number (the time), so it
 * costs one draw call and stays sharp at any size.
 *
 * Never more than three rings: a pixel they cross brightens and dims once
 * per ring, and WCAG 2.3.1 allows three flashes in any one second.
 */
import * as THREE from 'three';

const MAX_RINGS = 3;

const vertexShader = /* glsl */`
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const fragmentShader = /* glsl */`
  uniform vec3 uColor;
  uniform float uTime, uGap, uLife, uFrom, uTo, uBand, uOpacity, uEdge;
  uniform int uRings;
  varying vec2 vPos;

  void main() {
    // Octagon distance: the farthest of the flat sides and the cut corners.
    vec2 a = abs(vPos);
    float d = max(max(a.x, a.y), (a.x + a.y) * 0.70710678);
    float aa = fwidth(d);
    float light = 0.0;
    for (int i = 0; i < ${MAX_RINGS}; i++) {
      if (i >= uRings) break;
      float t = (uTime - float(i) * uGap) / uLife;
      if (t <= 0.0 || t >= 1.0) continue;
      float r = mix(uFrom, uTo, 1.0 - pow(1.0 - t, 2.2));   // fast off the hit, then slowing
      float w = uBand * mix(1.0, 0.45, t);                  // thins as it spreads
      float off = abs(d - r);
      float line = 1.0 - smoothstep(w - aa, w + aa, off);
      float glow = 0.3 * exp(-max(off - w, 0.0) / (uBand * 0.9));
      light = max(light, max(line, glow) * (1.0 - t * t));
    }
    light *= clamp(gl_FragCoord.y / uEdge, 0.0, 1.0);        // no hard cut at the canvas's bottom edge
    if (light < 0.004) discard;
    gl_FragColor = vec4(uColor, light * uOpacity);
    #include <colorspace_fragment>
  }`;

/* rings: how many. gap: seconds between them. life: seconds each one lives.
   from, to: the octagon's half-width at the start and the end.
   band: half the thickness of a ring. Sizes are in scene units.
   edge: drawing-buffer pixels over which it fades at the bottom of the canvas. */
export function createField({ rings = MAX_RINGS, gap = 0.09, life = 0.52, from, to, band, opacity = 0.9, edge = 1 }) {
  const count = Math.min(rings, MAX_RINGS);
  const total = life + gap * (count - 1);
  const size = (to + band * 4) * 2;
  const u = {
    uColor: { value: new THREE.Color() }, uTime: { value: 0 },
    uGap: { value: gap }, uLife: { value: life }, uFrom: { value: from }, uTo: { value: to },
    uBand: { value: band }, uOpacity: { value: opacity }, uRings: { value: count }, uEdge: { value: edge },
  };
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.ShaderMaterial({ uniforms: u, vertexShader, fragmentShader, transparent: true, depthWrite: false }),
  );
  mesh.visible = false;
  mesh.renderOrder = 1;   // over the floor's glow and contact shadow

  return {
    mesh,
    get live() { return mesh.visible; },
    fire(color) { u.uColor.value.set(color); u.uTime.value = 0; mesh.visible = true; },
    stop() { mesh.visible = false; },
    /** Returns true while the picture is changing, the last clearing frame included. */
    update(dt) {
      if (!mesh.visible) return false;
      u.uTime.value += dt;
      if (u.uTime.value >= total) mesh.visible = false;
      return true;
    },
  };
}
