/*
 * Cabinet v2 lab, round 2: two directions on one page.
 *
 * Concept: baked lighting meets live materials. Each shell is a Blender
 * model (tools/blender/cabinet.py --style realistic|brutal) with its
 * ambient occlusion baked into a texture. Here the materials are rebuilt
 * by name from the locked palette: physically based for the realistic
 * cabinet, toon shading with outlines for the brutalist one. The same
 * kind of mesh reads as a different object depending on how light is drawn.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { studies } from './content.js';

/* ---------- numbers shared with tools/blender/cabinet.py ---------- */
const H0 = 3.4, W = 3.4, H = 3.7, D = 1.7, FEET = 0.07;
const FACE_Z = D / 2, PLATE_FRONT = FACE_Z - 0.02 + 0.28;
const R = 0.86, REEL_W = 0.8, GAP = 0.1;
const WIN_W = REEL_W * 3 + GAP * 2 + 0.12, WIN_H = 1.1;
const WIN_Y = FEET + H0 * 0.62 + (H - H0) * 0.5;
const REEL_Z = PLATE_FRONT - 0.05 - R;
const REEL_XS = [-(REEL_W + GAP), 0, REEL_W + GAP];
const CELLS = 8;
// Realistic topper marquee (same numbers as build_realistic).
const MQ = { cy: (3.14 + 0.14 + 4.1 - 0.14) / 2, w: W - 0.36 - 0.07, h: (4.1 - 3.14 - 0.28) + 0.07, z: FACE_Z + 0.13, r: 0.3 };

const PAL = {
  paper: '#f2f0ea', paper2: '#e4e0d5', ink: '#121212', ink2: '#57544c',
  volt: '#d7ff3a', ultra: '#2b3dff',
};

const params = new URLSearchParams(location.search);
// Motion experiments, each switchable on its own (?fx=lever,rumble,lights,zoom,idle; ?fx= for none).
const FX = { lever: true, rumble: true, lights: true, zoom: true, idle: true };
if (params.has('fx')) { const on = params.get('fx').split(','); for (const k in FX) FX[k] = on.includes(k); }
const STYLES = ['realistic', 'chrome', 'instrument', 'googie', 'brutal', 'tabletop', 'poster'];
let style = STYLES.includes(params.get('style')) ? params.get('style') : 'realistic';

/* Per-direction looks. Toon directions list a colour per Blender material name. */
const LOOK = {
  realistic: { kind: 'pbr', reel: { a: PAL.ultra, b: PAL.volt, paper: PAL.paper, ink: PAL.ink }, pay: PAL.volt,
    back: [PAL.paper, PAL.paper2, PAL.volt] },
  // The realistic shell after the chrome tabletop reference: brushed steel, warm black, oxblood red, old gold.
  chrome: { kind: 'paint', model: 'realistic', rig: 'realistic', dome: '#b8322a',
    reel: { a: '#b8322a', b: '#c8963e', c: '#2f6266', paper: '#f4ecdc', ink: '#1a1714' }, pay: '#d0473a',
    back: ['#4f9599', '#447f83', '#2f6266'],
    metal: { body: 0.14, plinth: 0.22, chrome: 0.06, lever_chrome: 0.06 },
    colors: { body: '#eceef2', plinth: '#c4c8ce', chrome: '#eeeef2', lever_chrome: '#eeeef2', door: '#1c1814', deck: '#1c1814',
      cavity: '#0b0b0c', knob: '#b8322a', button: '#b8322a' },
    art: { marquee: 'chrome-marquee', belly: 'chrome-belly' } },
  // The realistic shell in the first instrument cabinet's finish: graphite lacquer and brushed
  // aluminium, with volt lime as the one signal colour. Plain printed reels, no colour.
  instrument: { kind: 'paint', model: 'realistic', rig: 'realistic', cells: 'instrument', bulbs: false,
    reel: { a: PAL.ink, b: PAL.volt, paper: '#f2f0ea', ink: '#141414' }, pay: PAL.volt,
    back: [PAL.paper, PAL.paper2, PAL.volt],
    metal: { chrome: 0.34, lever_chrome: 0.08 },
    colors: { body: '#1d1e20', plinth: '#141516', door: '#2a2b2e', deck: '#26272a', chrome: '#deded9', lever_chrome: '#eeeef2',
      cavity: '#0b0b0c', knob: PAL.volt, button: PAL.volt },
    art: { marquee: 'instrument-marquee', belly: 'instrument-belly' } },
  // After the 1950s countertop reference: cream enamel front, teal body, chrome, a red-ball lever.
  // Reels carry one painted symbol per study (star, diamond, moon, sparkle) with its number.
  googie: { kind: 'paint', model: 'googie', rig: 'realistic', cells: 'symbols', glass: true,
    reel: { a: '#f29a1f', b: '#2a9a9c', c: '#e2187a', d: '#4a5bd6', paper: '#f4ead4', ink: '#1c1a17' }, pay: '#d0141c',
    back: ['#f6f2ea', '#ebe3d4', '#2a9a9c'],
    metal: { chrome: 0.06, lever_chrome: 0.06 },
    colors: { body: '#f7ecd4', side: '#2a9a9c', chrome: '#eeeef2', cavity: '#0b0b0c', fin: '#2fa3a2', badge: '#25888c',
      sticker_o: '#f26b1d', sticker_p: '#e2187a', sticker_w: '#fbfbf7', foot: '#1b1b1b', lever_chrome: '#eeeef2',
      knob: '#d0141c', button: '#f2a33a' } },
  brutal: { kind: 'toon', outline: 0.024, rig: 'hard', reel: { a: PAL.ultra, b: PAL.volt, paper: PAL.paper, ink: PAL.ink }, pay: PAL.volt,
    back: [PAL.paper, PAL.paper2, PAL.volt],
    colors: { slab: '#d9d4c8', mass: '#ece8df', frame: PAL.ultra, ledge: '#1a1a1a', bolt: '#1a1a1a', lever_ink: '#1a1a1a', cavity: '#0b0b0c', knob: PAL.volt, button: PAL.volt } },
  // After the fast-food tabletop reference: teal and slate body, orange and butter-yellow details.
  tabletop: { kind: 'paint', rig: 'realistic', metal: { lever_arm: 0.12 }, reel: { a: '#3e6e8e', b: '#f25a0f', c: '#ffcc5c', paper: '#fbeff4', ink: '#1a1a1a' }, pay: '#f25a0f',
    back: ['#f25a0f', '#e24f0a', '#ffcc5c'],
    colors: { teal: '#6cbccb', teal_lt: '#94d6e3', slate: '#3e6e8e', slate_dk: '#2f4a66', yellow: '#ffcc5c', orange: '#f25a0f', peach: '#ff9b6b',
      cavity: '#16202a', lever_arm: '#3e6e8e', knob: '#f25a0f', button: '#f25a0f', dome: '#ff7a3d' },
    art: { marquee: 'tabletop-marquee' }, glow: { dome: 0.5 } },
  // After the screen-print poster, re-coloured with a natural palette: forest, sand, terracotta, mustard, sky.
  poster: { kind: 'paint', rig: 'realistic', metal: { lever_arm: 0.12, stud: 0.2 }, reel: { a: '#2f6b57', b: '#c8553d', c: '#e3a83b', paper: '#f6efe0', ink: '#1b1b1b' }, pay: '#c8553d',
    back: ['#f3ead7', '#e9dcc0', '#8db8c9'],
    colors: { shell: '#2f6b57', frame: '#e9dcc0', accent: '#c8553d', trim: '#e3a83b', cream: '#f6efe0', stud: '#e3a83b', foot: '#1f3b33',
      cavity: '#14140f', lever_arm: '#d9d4c8', knob: '#c8553d', button: '#e3a83b' },
    art: { marquee: 'poster-marquee', info: 'poster-info' } },
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
renderer.autoClear = false;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

/* ---------- hero backdrop: an ordered-dither field, drawn first ---------- */
// A 4x4 Bayer matrix decides, per block of pixels, whether a tone rounds up
// or down, so a smooth noise field turns into a printed, three-ink pattern.
const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: {
    uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uDot: { value: 3 }, uOn: { value: 1 },
    uPaper: { value: new THREE.Color(PAL.paper) }, uMid: { value: new THREE.Color(PAL.paper2) }, uInk: { value: new THREE.Color(PAL.volt) },
  },
  vertexShader: 'void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }',
  fragmentShader: /* glsl */`
    uniform float uTime, uDot, uOn; uniform vec2 uRes; uniform vec3 uPaper, uMid, uInk;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
    }
    float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }
    float bayer(vec2 p) {
      ivec2 i = ivec2(mod(p, 4.0));
      int m[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
      return (float(m[i.y * 4 + i.x]) + 0.5) / 16.0;
    }
    void main() {
      vec2 uv = gl_FragCoord.xy / uRes;
      float aspect = uRes.x / uRes.y;
      vec2 p = vec2(uv.x * aspect, uv.y) * 2.2;
      float f = fbm(p + vec2(uTime * 0.025, -uTime * 0.015) + fbm(p * 0.7 - uTime * 0.02));
      float halo = 1.0 - smoothstep(0.15, 0.75, distance(vec2(uv.x * aspect, uv.y), vec2(0.5 * aspect, 0.55)));
      float level = clamp(f * 1.45 - 0.32 - halo * 0.5, 0.0, 1.0);    // calm behind the cabinet, busier at the edges
      float q = floor(level * 2.0 + bayer(floor(gl_FragCoord.xy / uDot)));
      vec3 c = q < 1.0 ? uPaper : (q < 2.0 ? uMid : uInk);
      gl_FragColor = vec4(mix(uPaper, c, uOn), 1.0);
      #include <colorspace_fragment>
    }`,
}));
backdrop.frustumCulled = false;
const backScene = new THREE.Scene();
backScene.add(backdrop);
const backCam = new THREE.Camera();

/* ---------- light rigs ---------- */
function studio() {
  const env = new THREE.Scene();
  env.background = new THREE.Color('#77746c');
  const panel = (w, h, x, y, z, ry, rx, k, color = '#ffffff') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m);
  };
  panel(14, 6, 0, 9, 2, 0, Math.PI / 2, 2.2);
  panel(2.2, 12, -8, 3, 3, Math.PI / 2.6, 0, 3.2);
  panel(1.4, 12, 8, 3, -1, -Math.PI / 2.2, 0, 2.4);
  panel(10, 3, 0, 1, 10, Math.PI, 0, 0.9, '#fff6e6');
  panel(30, 30, 0, -2, 0, 0, -Math.PI / 2, 0.35, PAL.paper);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(env, 0.02).texture;
  pmrem.dispose();
  return tex;
}
const studioEnv = studio();

const key = new THREE.DirectionalLight('#ffffff', 1.4);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3, near: 1, far: 30 });
key.shadow.bias = -0.0004;
const ambient = new THREE.HemisphereLight('#ffffff', '#b9b4a8', 0);
scene.add(key, ambient);

const catcher = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.14 }));
catcher.rotation.x = -Math.PI / 2;
catcher.receiveShadow = true;
scene.add(catcher);

const rig = new THREE.Group();
scene.add(rig);

const blob = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,0.5)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.7, D * 2.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.002;
  return m;
})();
rig.add(blob);

const toonRamp = (() => {
  const t = new THREE.DataTexture(new Uint8Array([70, 70, 70, 255, 170, 170, 170, 255, 255, 255, 255, 255]), 3, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  return t;
})();

const RIGS = {
  flat: () => {
    // Cel light: a high key for one clean shadow, a strong sky fill so colours stay flat and bright.
    scene.environment = null;
    key.color.set('#ffffff'); key.intensity = 2.4; key.position.set(-5, 10, 7);
    key.shadow.radius = 1; renderer.shadowMap.type = THREE.PCFShadowMap;
    ambient.color.set('#ffffff'); ambient.groundColor.set('#cfc8b8'); ambient.intensity = 1.9;
    catcher.material.opacity = 0.38; blob.visible = false;
    renderer.toneMappingExposure = 1.0;
  },
  realistic: () => {
    scene.environment = studioEnv;
    key.color.set('#ffffff'); key.intensity = 1.4; key.position.set(-4, 9, 6);
    key.shadow.radius = 6; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    ambient.intensity = 0; catcher.material.opacity = 0.14; blob.visible = true;
    renderer.toneMappingExposure = 0.95;
  },
  hard: () => {
    // Hard, low, warm key from the left; cool fill. One clean cast shadow.
    scene.environment = null;
    key.color.set('#fff1dc'); key.intensity = 3.2; key.position.set(-7, 8, 5);
    key.shadow.radius = 1; renderer.shadowMap.type = THREE.PCFShadowMap;
    ambient.color.set('#cfd6ff'); ambient.groundColor.set('#d9d4c8'); ambient.intensity = 1.4;
    catcher.material.opacity = 0.32; blob.visible = false;
    renderer.toneMappingExposure = 1.0;
  },
};

/* ---------- materials, by the names the Blender script gave them ---------- */
const lit = { buttons: [], marquee: null, belly: null };
const lean = { x: 0, y: 0 };
let keyBase = 1.4, backBase = [new THREE.Color(), new THREE.Color(), new THREE.Color()];

function posterArt(kind) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = kind === 'poster-info' ? 512 : 320;
  const g = c.getContext('2d'), w = c.width, h = c.height;
  if (kind === 'tabletop-marquee') {
    g.fillStyle = '#f25a0f'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffcc5c';
    for (let k = 0; k < 5; k++) { const x = 140 + k * 186; g.beginPath(); g.roundRect(x - 60, h * 0.25, 120, h * 0.5, 40); g.fill(); }
    g.fillStyle = '#ff9b6b'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(140 + k * 186, h / 2, 26, 0, 7); g.fill(); }
  } else if (kind === 'instrument-marquee' || kind === 'instrument-belly') {
    // Brushed aluminium with a punched speaker grille and one lime pilot lamp. No words.
    g.fillStyle = '#d6d6d1'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '255,255,255' : '0,0,0'},${Math.random() * 0.06})`; g.fillRect(0, y, w, 1); }
    const rows = kind === 'instrument-belly' ? 5 : 6, cols = 34, x0 = 230, y0 = h * 0.18, gx = (w - x0 - 60) / cols, gy = (h * 0.64) / (rows - 1);
    g.fillStyle = '#2a2b2e';
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { g.beginPath(); g.arc(x0 + x * gx, y0 + y * gy, 5, 0, 7); g.fill(); }
    g.fillStyle = '#1d1e20'; g.beginPath(); g.arc(110, h / 2, 46, 0, 7); g.fill();
    g.fillStyle = PAL.volt; g.beginPath(); g.arc(110, h / 2, 30, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(100, h / 2 - 10, 9, 0, 7); g.fill();
  } else if (kind === 'chrome-marquee') {
    // A dark board of warm lamps, a cream badge in the middle. No words.
    g.fillStyle = '#15120f'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 7; y++) for (let x = 0; x < 42; x++) {
      g.fillStyle = (x + y) % 3 ? '#e8b04a' : '#fff1c4';
      g.beginPath(); g.arc(18 + x * 24, 34 + y * 42, 7, 0, 7); g.fill();
    }
    g.fillStyle = '#f4ecdc'; g.beginPath(); g.ellipse(w / 2, h / 2, 150, 78, 0, 0, 7); g.fill();
    g.strokeStyle = '#b8322a'; g.lineWidth = 18; g.stroke();
    g.fillStyle = '#2f6266'; g.beginPath(); g.ellipse(w / 2, h / 2, 70, 30, 0, 0, 7); g.fill();
  } else if (kind === 'chrome-belly') {
    // Old-gold panel: a red starburst and a dark inset of project tiles.
    g.fillStyle = '#c8963e'; g.fillRect(0, 0, w, h);
    const cx = 150, cy = h / 2;
    g.fillStyle = '#b8322a'; g.beginPath();
    for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, r = k % 2 ? 70 : 130; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    g.closePath(); g.fill();
    g.fillStyle = '#f4ecdc'; g.beginPath(); g.arc(cx, cy, 52, 0, 7); g.fill();
    g.fillStyle = '#15120f'; g.beginPath(); g.roundRect(320, 40, 660, h - 80, 18); g.fill();
    const tiles = ['#b8322a', '#e8b04a', '#f4ecdc', '#2f6266'];
    for (let y = 0; y < 3; y++) for (let x = 0; x < 8; x++) {
      g.fillStyle = tiles[(x + y * 3) % 4]; g.beginPath(); g.roundRect(345 + x * 78, 62 + y * 68, 60, 50, 8); g.fill();
    }
  } else if (kind === 'poster-marquee') {
    g.fillStyle = '#8db8c9'; g.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h * 1.05;
    for (let k = 0; k < 28; k++) {
      g.fillStyle = k % 2 ? '#f6efe0' : '#c8553d';
      const a0 = Math.PI + (k / 28) * Math.PI, a1 = Math.PI + ((k + 1) / 28) * Math.PI;
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 1200, a0, a1); g.closePath(); g.fill();
    }
    g.fillStyle = '#e3a83b'; g.beginPath(); g.arc(cx, cy, 170, 0, 7); g.fill();
    g.strokeStyle = '#6b3d5a'; g.lineWidth = 16; g.beginPath(); g.arc(cx, cy, 200, Math.PI, 2 * Math.PI); g.stroke();
    g.fillStyle = '#f6efe0';
    for (const [x, r] of [[90, 70], [170, 55], [w - 90, 70], [w - 170, 55], [250, 40], [w - 250, 40]]) { g.beginPath(); g.arc(x, h - 10, r, 0, 7); g.fill(); }
  } else {
    g.fillStyle = '#f6efe0'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e3a83b'; for (let k = 0; k < 6; k++) g.fillRect(0, 40 + k * 80, w, 28);
    g.fillStyle = '#c8553d'; g.beginPath(); g.arc(w / 2, h / 2, 120, 0, 7); g.fill();
    g.fillStyle = '#2f6b57'; g.beginPath(); g.arc(w / 2, h / 2, 60, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.channel = 1;
  return t;
}

function artTexture(kind) {
  // Lit panel art, no text: a sunburst for the belly, stacked bands for the marquee.
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = PAL.volt; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = PAL.ultra;
  if (kind === 'belly') {
    const cx = c.width / 2, cy = c.height * 1.1;
    for (let k = 0; k < 24; k += 2) {
      const a0 = Math.PI + (k / 24) * Math.PI, a1 = Math.PI + ((k + 1) / 24) * Math.PI;
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 900, a0, a1); g.closePath(); g.fill();
    }
    g.fillStyle = PAL.ink; g.beginPath(); g.arc(cx, cy, 120, 0, 7); g.fill();
  } else {
    for (let k = 0; k < 7; k++) g.fillRect(0, 30 + k * 32, c.width, 12);
    g.fillStyle = PAL.ink;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(c.width / 2 + (k - 1) * 150, c.height / 2, 46, 0, 7); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Lit panels need their own front-on UVs: the baked UVs are an atlas island.
function planarUV1(geo) {
  geo.computeBoundingBox();
  const { min, max } = geo.boundingBox, pos = geo.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - min.x) / (max.x - min.x || 1);
    uv[i * 2 + 1] = (pos.getY(i) - min.y) / (max.y - min.y || 1);
  }
  geo.setAttribute('uv1', new THREE.BufferAttribute(uv, 2));
}

function realisticMaterial(name, ao) {
  const b = { aoMap: ao ?? null };
  switch (name) {
    case 'body': return new THREE.MeshPhysicalMaterial({ ...b, color: PAL.ultra, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06 });
    case 'door': case 'deck': return new THREE.MeshPhysicalMaterial({ ...b, color: '#141416', roughness: 0.32, metalness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.12 });
    case 'plinth': return new THREE.MeshPhysicalMaterial({ ...b, color: '#121212', roughness: 0.45, clearcoat: 0.4 });
    case 'chrome': case 'lever_chrome': return new THREE.MeshPhysicalMaterial({ ...b, color: '#eeeef2', metalness: 1, roughness: 0.07 });
    case 'cavity': return new THREE.MeshStandardMaterial({ ...b, color: '#0b0b0c', roughness: 0.95 });
    case 'knob': return new THREE.MeshPhysicalMaterial({ color: PAL.volt, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, emissive: PAL.volt, emissiveIntensity: 0.06 });
    case 'button': { const m = new THREE.MeshPhysicalMaterial({ color: PAL.volt, roughness: 0.3, clearcoat: 1, emissive: PAL.volt, emissiveIntensity: 0.05 }); lit.buttons.push(m); return m; }
    case 'marquee': case 'belly': {
      const map = artTexture(name);
      map.channel = 1;
      const m = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0.55, roughness: 0.5 });
      lit[name] = m; return m;
    }
    default: return null;
  }
}

function toonMaterial(name, look) {
  const ramp = { gradientMap: toonRamp };
  if (look.art?.[name]) {
    const map = posterArt(look.art[name]);
    return new THREE.MeshToonMaterial({ ...ramp, map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0.25 });
  }
  const color = look.colors[name];
  if (!color) return null;
  const m = new THREE.MeshToonMaterial({ ...ramp, color, emissive: color, emissiveIntensity: look.glow?.[name] ?? 0 });
  if (name === 'button') lit.buttons.push(m);
  return m;
}

// Studio-lit paint: the realistic renderer (env reflections, clearcoat, soft shadow)
// with a direction's own colours. Same material names, different surface model.
function paintMaterial(name, look, ao) {
  const b = { aoMap: ao ?? null };
  if (look.art?.[name]) {
    const map = posterArt(look.art[name]); map.channel = 1;
    const m = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0.45, roughness: 0.5 });
    if (name === 'marquee') lit.marquee = m;
    return m;
  }
  const color = look.colors[name];
  if (!color) return null;
  if (name === 'cavity') return new THREE.MeshStandardMaterial({ ...b, color, roughness: 0.95 });
  if (look.metal?.[name] !== undefined) return new THREE.MeshPhysicalMaterial({ ...b, color, metalness: 1, roughness: look.metal[name] });
  const glow = look.glow?.[name] ?? (name === 'button' || name === 'knob' ? 0.05 : 0);
  const m = new THREE.MeshPhysicalMaterial({ ...b, color, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.08, emissive: color, emissiveIntensity: glow });
  if (name === 'button') lit.buttons.push(m);
  return m;
}

// Inverted-hull outline: a back-face copy pushed out along the normals, in ink.
const outlineMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  uniforms: { uInk: { value: new THREE.Color(PAL.ink) }, uW: { value: 0.012 } },
  vertexShader: 'uniform float uW; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * uW, 1.0); }',
  fragmentShader: 'uniform vec3 uInk; void main() { gl_FragColor = vec4(uInk, 1.0); }',
});

/* ---------- reels: one atlas per reel, eight cells, drawn on canvas ---------- */
const CELL_W = 420, CELL_H = Math.round(CELL_W * ((2 * Math.PI * R) / CELLS) / REEL_W);

// The instrument reel face: printed paper, registration marks, one big numeral, a mono label.
// The numeral is the same type as the case page's hero, so the zoom can hand one to the other.
function drawPrintedCell(g, w, h, st, P) {
  g.fillStyle = P.paper; g.fillRect(0, 0, w, h);
  const img = g.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) { const n = (Math.random() - 0.5) * 6; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n; }
  g.putImageData(img, 0, 0);
  g.fillStyle = P.ink; g.globalAlpha = 0.2; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2);
  g.globalAlpha = 0.35;
  const m = w * 0.06, k = w * 0.02;
  for (const [px, py] of [[m, h * 0.12], [w - m, h * 0.12], [m, h * 0.88], [w - m, h * 0.88]]) { g.fillRect(px - k, py - 1, k * 2, 2); g.fillRect(px - 1, py - k, 2, k * 2); }
  g.globalAlpha = 1;
  g.textAlign = 'center';
  g.font = `800 ${Math.round(h * 0.46)}px Unbounded`; g.fillText(st.n, w / 2, h * 0.62);
  g.font = `500 ${Math.round(h * 0.06)}px "Geist Mono"`;
  if ('letterSpacing' in g) g.letterSpacing = '3px';
  g.fillText(st.reelLabel.toUpperCase(), w / 2, h * 0.84);
  if ('letterSpacing' in g) g.letterSpacing = '0px';
  g.textAlign = 'left';
}

// Painted symbols with a dark keyline, like enamel decals: one per study.
function drawSymbolCell(g, w, h, s, P) {
  g.fillStyle = P.paper; g.fillRect(0, 0, w, h);
  const sh = g.createLinearGradient(0, 0, 0, h);
  sh.addColorStop(0, 'rgba(0,0,0,0.08)'); sh.addColorStop(0.5, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,0.08)');
  g.fillStyle = sh; g.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.47, r = Math.min(w, h) * 0.3;
  g.beginPath();
  const kind = s % 4;
  if (kind === 0) { for (let k = 0; k < 16; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 8, rr = k % 2 ? r * 0.48 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fillStyle = P.a; }
  else if (kind === 1) { g.moveTo(cx, cy - r); g.quadraticCurveTo(cx + r * 0.15, cy - r * 0.15, cx + r * 0.85, cy); g.quadraticCurveTo(cx + r * 0.15, cy + r * 0.15, cx, cy + r);
    g.quadraticCurveTo(cx - r * 0.15, cy + r * 0.15, cx - r * 0.85, cy); g.quadraticCurveTo(cx - r * 0.15, cy - r * 0.15, cx, cy - r); g.fillStyle = P.b; }
  else if (kind === 2) { g.arc(cx, cy, r, Math.PI * 0.35, Math.PI * 1.65, true); g.arc(cx - r * 0.45, cy - r * 0.08, r * 0.82, Math.PI * 1.6, Math.PI * 0.42, false); g.closePath(); g.fillStyle = P.c; }
  else { g.arc(cx, cy, r * 0.55, 0, 7); g.fillStyle = P.d; g.fill(); g.lineWidth = r * 0.12; g.strokeStyle = P.ink; g.stroke();
    g.beginPath(); g.ellipse(cx, cy, r * 1.05, r * 0.3, -0.35, 0, 7); g.fillStyle = 'rgba(0,0,0,0)'; }
  g.fill(); g.lineJoin = 'round'; g.lineWidth = r * 0.1; g.strokeStyle = P.ink; g.stroke();
  g.fillStyle = P.ink; g.textAlign = 'left';
  g.font = `800 ${Math.round(h * 0.09)}px Unbounded`; g.fillText(studies[s].n, w * 0.07, h * 0.15);
  g.textAlign = 'center'; g.font = `500 ${Math.round(h * 0.055)}px "Geist Mono"`;
  g.fillText(studies[s].reelLabel.toUpperCase(), w / 2, h * 0.9); g.textAlign = 'left';
}

function drawCell(g, x, y, s, P) {
  // Placeholder thumbnail: an abstract composition per study, until Eduardo's real ones land.
  const w = CELL_W, h = CELL_H;
  g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  if (P.cells === 'instrument') { drawPrintedCell(g, w, h, studies[s], P); g.restore(); return; }
  if (P.cells === 'symbols') { drawSymbolCell(g, w, h, s, P); g.restore(); return; }
  const C = P.c ?? P.b;
  const looks = [
    () => { g.fillStyle = P.a; g.fillRect(0, 0, w, h); g.fillStyle = P.b; g.beginPath(); g.arc(w * 0.74, h * 0.6, h * 0.3, 0, 7); g.fill(); },
    () => { g.fillStyle = P.paper; g.fillRect(0, 0, w, h); g.fillStyle = P.ink;
      for (let k = 0; k < 6; k++) g.fillRect(w * 0.55 + k * 26, h * 0.2, 14, h * 0.6); },
    () => { g.fillStyle = C; g.fillRect(0, 0, w, h);
      g.fillStyle = P.ink; g.beginPath(); g.moveTo(w * 0.58, h * 0.82); g.lineTo(w * 0.94, h * 0.82); g.lineTo(w * 0.76, h * 0.22); g.fill(); },
    () => { g.fillStyle = P.ink; g.fillRect(0, 0, w, h); g.strokeStyle = P.b; g.lineWidth = 10;
      for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(w * 0.78, h * 0.5, 22 + k * 24, 0, 7); g.stroke(); } },
  ];
  looks[s % looks.length]();
  const st = studies[s];
  g.fillStyle = s === 0 || s === 3 ? P.paper : P.ink;
  g.font = `800 ${Math.round(h * 0.42)}px Unbounded`;
  g.fillText(st?.n ?? String(s + 1).padStart(2, '0'), 24, h * 0.62);
  g.font = '500 22px "Geist Mono"';
  g.fillText((st?.reelLabel ?? '[TODO]').toUpperCase(), 26, h - 26);
  g.restore();
}

function reelAtlas(P) {
  const c = document.createElement('canvas');
  c.width = CELL_W; c.height = CELL_H * CELLS;
  const g = c.getContext('2d');
  for (let k = 0; k < CELLS; k++) drawCell(g, 0, (CELLS - 1 - k) * CELL_H, k % studies.length, P);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}

const reelVert = /* glsl */`
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }`;
const reelFrag = /* glsl */`
  uniform sampler2D map; uniform float uSpeed, uSteps;
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main() {
    vec2 st = vec2(1.0 - vUv.y, vUv.x);
    vec3 col = vec3(0.0);
    for (int k = -2; k <= 2; k++) col += texture2D(map, st + vec2(0.0, float(k) * uSpeed * 0.012)).rgb;  // motion smear
    col /= 5.0;
    float facing = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
    float shade = mix(0.35, 1.0, pow(facing, 0.8));             // the drum curving away into shadow
    if (uSteps > 0.0) shade = 0.45 + floor(shade * uSteps) / uSteps * 0.6;   // toon bands for the brutalist rig
    gl_FragColor = vec4(col * shade, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

function cellAngle(k) { return (2 * Math.PI * (k + 0.5)) / CELLS; }
const reels = REEL_XS.map((x, i) => {
  const geo = new THREE.CylinderGeometry(R, R, REEL_W - 0.02, 96, 1, true);
  geo.rotateZ(Math.PI / 2);
  const mat = new THREE.ShaderMaterial({ vertexShader: reelVert, fragmentShader: reelFrag,
    uniforms: { map: { value: null }, uSpeed: { value: 0 }, uSteps: { value: 0 } } });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, WIN_Y, REEL_Z);
  const capMat = new THREE.MeshStandardMaterial({ color: '#0d0d0e', roughness: 0.6 });
  for (const side of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.CircleGeometry(R, 64), capMat);
    cap.rotation.y = side * Math.PI / 2; cap.position.x = side * (REEL_W / 2 - 0.01);
    mesh.add(cap);
  }
  rig.add(mesh);
  const angle = cellAngle(i);
  mesh.rotation.x = angle;
  return { mesh, mat, angle, from: angle, to: angle, t0: 0, dur: 1, spinning: false, stopT: 0 };
});

/* ---------- glass, payline, bulbs ---------- */
const glass = new THREE.Mesh(new THREE.PlaneGeometry(WIN_W, WIN_H),
  new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.04, transparent: true, opacity: 0.1, clearcoat: 1, envMapIntensity: 2.2 }));
glass.position.set(0, WIN_Y, PLATE_FRONT - 0.035);
rig.add(glass);

const sweepTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 4;
  const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 4);
  const t = new THREE.CanvasTexture(c);
  t.repeat.set(3, 1); t.center.set(0.5, 0.5); t.rotation = 0.35;
  return t;
})();
const sweep = new THREE.Mesh(new THREE.PlaneGeometry(WIN_W, WIN_H),
  new THREE.MeshBasicMaterial({ map: sweepTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5 }));
sweep.position.set(0, WIN_Y, PLATE_FRONT - 0.03);
rig.add(sweep);

const payline = new THREE.Mesh(new THREE.BoxGeometry(WIN_W - 0.04, 0.012, 0.004),
  new THREE.MeshStandardMaterial({ color: PAL.volt, emissive: PAL.volt, emissiveIntensity: 0.9 }));
payline.position.set(0, WIN_Y, PLATE_FRONT - 0.04);
rig.add(payline);

// Marquee bulbs round the realistic topper, chasing.
function roundedRectPoint(d, w, h, r, cy) {
  const straight = [w - 2 * r, h - 2 * r, w - 2 * r, h - 2 * r];
  const arc = (Math.PI * r) / 2;
  // walk: bottom edge (left to right), bottom-right arc, right edge, top-right arc, top, top-left arc, left, bottom-left arc
  const legs = [
    (t) => [-w / 2 + r + t, cy - h / 2], (t) => corner(w / 2 - r, cy - h / 2 + r, -Math.PI / 2, t),
    (t) => [w / 2, cy - h / 2 + r + t], (t) => corner(w / 2 - r, cy + h / 2 - r, 0, t),
    (t) => [w / 2 - r - t, cy + h / 2], (t) => corner(-w / 2 + r, cy + h / 2 - r, Math.PI / 2, t),
    (t) => [-w / 2, cy + h / 2 - r - t], (t) => corner(-w / 2 + r, cy - h / 2 + r, Math.PI, t),
  ];
  function corner(ox, oy, a0, t) { const a = a0 + t / r; return [ox + Math.cos(a) * r, oy + Math.sin(a) * r]; }
  const lens = [straight[0], arc, straight[1], arc, straight[2], arc, straight[3], arc];
  for (let i = 0; i < 8; i++) { if (d <= lens[i]) return legs[i](d); d -= lens[i]; }
  return legs[7](arc);
}
const bulbX = [];
const bulbs = (() => {
  const n = 30, { w, h, r, cy } = MQ;
  const per = 2 * (w + h - 4 * r) + 2 * Math.PI * r;
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 16, 8),
    new THREE.MeshStandardMaterial({ color: '#fffbe6', emissive: '#ffe9a8', emissiveIntensity: 1, roughness: 0.3 }), n);
  const m4 = new THREE.Matrix4();
  for (let k = 0; k < n; k++) {
    const [x, y] = roundedRectPoint((k / n) * per, w, h, r, cy);
    m4.makeTranslation(x, y, MQ.z); mesh.setMatrixAt(k, m4); bulbX.push(x / w + 0.5); mesh.setColorAt(k, new THREE.Color('#ffffff'));
  }
  rig.add(mesh);
  return mesh;
})();

// Glass dome lamp on top (chrome style): a chrome collar and a red cap that breathes.
const dome = (() => {
  const g = new THREE.Group();
  // A bright band in the emissive map: spin the cap and the band sweeps round like a beacon.
  const c = document.createElement('canvas'); c.width = 256; c.height = 8;
  const gg = c.getContext('2d'), gr = gg.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, '#5a1410'); gr.addColorStop(0.42, '#5a1410'); gr.addColorStop(0.5, '#ffffff'); gr.addColorStop(0.58, '#5a1410'); gr.addColorStop(1, '#5a1410');
  gg.fillStyle = gr; gg.fillRect(0, 0, 256, 8);
  const band = new THREE.CanvasTexture(c); band.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshPhysicalMaterial({ color: '#b8322a', roughness: 0.12, clearcoat: 1, emissive: '#ff4a36', emissiveMap: band, emissiveIntensity: 0.3 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.3, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat);
  cap.scale.y = 0.55; cap.position.y = 0.08;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.36, 0.09, 40),
    new THREE.MeshPhysicalMaterial({ color: '#eeeef2', metalness: 1, roughness: 0.08 }));
  collar.position.y = 0.045;
  cap.castShadow = collar.castShadow = true;
  g.add(collar, cap); g.userData.mat = mat; g.userData.cap = cap; g.visible = false;
  rig.add(g);
  return g;
})();

/* ---------- load a shell ---------- */
let shell = null, lever = null;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const fontsReady = Promise.all([document.fonts.load('800 40px Unbounded'), document.fonts.load('500 20px "Geist Mono"')]);
const atlasReady = fontsReady;

async function loadStyle(name) {
  const gltf = await new Promise((res, rej) => loader.load(`models/cabinet-${LOOK[name].model ?? name}.glb`, res, undefined, rej));
  if (shell) {
    rig.remove(shell);
    shell.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose?.(); } });
  }
  lit.buttons = []; lit.marquee = lit.belly = null;
  const look = LOOK[name];
  const outlines = [];
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const ao = o.material.aoMap;
    if (ao) ao.colorSpace = THREE.NoColorSpace;
    const src = o.material.name;
    o.userData.src = src;
    if (['marquee', 'belly', 'info'].includes(src)) planarUV1(o.geometry);
    const m = look.kind === 'toon' ? toonMaterial(src, look) : look.kind === 'paint' ? paintMaterial(src, look, ao) : realisticMaterial(src, ao);
    if (m) o.material = m;
    o.castShadow = true; o.receiveShadow = true;
    if (look.kind === 'toon' && src !== 'cavity') outlines.push(o);
  });
  // Hulls go beside their mesh (not inside it): gltfpack puts a dequantisation
  // scale on mesh nodes, and a child would get that scale twice.
  gltf.scene.updateMatrixWorld(true);
  for (const o of outlines) {
    const mat = outlineMat.clone();
    const ws = new THREE.Vector3(); o.getWorldScale(ws);
    mat.uniforms.uW.value = look.outline / ws.x;            // push in local units, so divide out the node scale
    const hull = new THREE.Mesh(o.geometry, mat);
    hull.position.copy(o.position); hull.quaternion.copy(o.quaternion); hull.scale.copy(o.scale);
    o.parent.add(hull);
  }
  shell = gltf.scene;
  shell.updateMatrixWorld(true);
  // Measure before parenting, so the box is in cabinet space, not turned with the rig.
  const shellBox = new THREE.Box3().setFromObject(shell);
  rig.add(shell);
  lever = shell.getObjectByName('lever');
  RIGS[look.rig ?? name]();
  bulbs.visible = glass.visible = sweep.visible = (look.model ?? name) === 'realistic';
  if (look.bulbs === false) bulbs.visible = false;
  if (look.glass) glass.visible = true;
  dome.visible = !!look.dome;
  if (look.dome) {
    const box = shellBox;
    dome.position.set((box.min.x + box.max.x) / 2 - 0.1, box.max.y - 0.04, (box.min.z + box.max.z) / 2);
    dome.userData.mat.color.set(look.dome);
  }
  await fontsReady;
  reels.forEach((r) => {
    r.mat.uniforms.map.value?.dispose();
    r.mat.uniforms.map.value = reelAtlas({ ...look.reel, cells: look.cells });
    r.mat.uniforms.uSteps.value = look.kind === 'toon' ? 3 : 0;
  });
  payline.material.color.set(look.pay); payline.material.emissive.set(look.pay);
  const bu = backdrop.material.uniforms;
  bu.uPaper.value.set(look.back[0]); bu.uMid.value.set(look.back[1]); bu.uInk.value.set(look.back[2]);
  backBase = look.back.map((c) => new THREE.Color(c)); keyBase = key.intensity;
  style = name;
  document.documentElement.dataset.style = name;
  document.querySelectorAll('[data-style]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.style === name)));
  const p = new URLSearchParams(location.search); p.set('style', name); history.replaceState(history.state, '', `?${p}${location.hash}`);
}

document.querySelectorAll('[data-style]').forEach((b) => b.addEventListener('click', () => loadStyle(b.dataset.style)));

/* ---------- framing ---------- */
const target = new THREE.Vector3(0.15, 2.15, 0);
const camBase = new THREE.Vector3(), lookBase = new THREE.Vector3();
// Stand-in zoom end point: just in front of the reel window, square on.
const camNear = new THREE.Vector3(0, WIN_Y, PLATE_FRONT + 1.1), lookNear = new THREE.Vector3(0, WIN_Y, 0);
const camTmp = new THREE.Vector3(), lookTmp = new THREE.Vector3();
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const fitH = 6.0, fitW = camera.aspect < 0.8 ? 4.6 : 5.2;
  const vfov = THREE.MathUtils.degToRad(camera.fov);
  const dist = Math.max(fitH / 2 / Math.tan(vfov / 2), fitW / 2 / (Math.tan(vfov / 2) * camera.aspect)) * 1.1;
  camBase.set(target.x + dist * 0.18, target.y + dist * 0.12, dist);
  lookBase.set(target.x, target.y - 0.25, 0);
  camera.position.copy(camBase);
  camera.lookAt(lookBase);
  // The zoom ends with the reel window filling the frame, whatever the screen shape.
  const t = Math.tan(vfov / 2);
  camNear.z = PLATE_FRONT + Math.max((WIN_H * 1.5) / 2 / t, (WIN_W * 1.08) / 2 / (t * camera.aspect));
  camera.updateProjectionMatrix();
  const pr = renderer.getPixelRatio();
  backdrop.material.uniforms.uRes.value.set(w * pr, h * pr);
  backdrop.material.uniforms.uDot.value = 3 * pr;
}
addEventListener('resize', resize);
resize();

/* ---------- drag to turn ---------- */
let yaw = -0.32, yawVel = 0, dragging = false, lastX = 0, idle = 0;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function hit(e, obj) {
  if (!obj?.visible) return false;
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray.intersectObject(obj, true).length > 0;
}
const pointer = { x: 0, y: 0, t: -1e9 };
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  if (FX.lever && !reduced && hit(e, lever)) { lv.held = true; lv.y0 = e.clientY; lv.fired = false; canvas.style.cursor = 'grabbing'; return; }
  dragging = true; lastX = e.clientX;
});
canvas.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; pointer.t = performance.now();
  if (lv.held) {
    // Drag down to pull. Past 80% of the travel the machine fires, like a real catch.
    lv.a = THREE.MathUtils.clamp((e.clientY - lv.y0) * 0.0065, 0, 1.0); lv.v = 0;
    if (!lv.fired && lv.a > 0.8) { lv.fired = true; pull(true); }
    return;
  }
  if (dragging) { yawVel = (e.clientX - lastX) * 0.006; yaw += yawVel; lastX = e.clientX; idle = 0; return; }
  if (e.pointerType === 'mouse') canvas.style.cursor = FX.lever && hit(e, lever) ? 'grab' : '';
});
const release = () => { dragging = false; if (lv.held) { lv.held = false; canvas.style.cursor = ''; } };
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);

/* ---------- the pull ---------- */
const ease = (t) => 1 - Math.pow(1 - t, 3);
const pullBtn = document.getElementById('pull');
const result = document.getElementById('result');
let busy = false, last = -1, leverT = -1, landed = -1;
// 1. Lever with weight: a damped spring (angle a, velocity v) instead of a fixed tween.
const lv = { a: 0, v: 0, held: false, y0: 0, fired: false, kick: -1 };
const squash = { x: 0, v: 0 };
const rock = { x: 0, v: 0 };              // the cabinet rocking on its feet (rotation about x)
// The landing sequence: lights down, then a stand-in for the site's zoom into the reel window.
const seq = { dim: 0, dimTarget: 0, zoom: 0, zoomTarget: 0, timers: [], pending: -1 };
function clearSeq() { seq.timers.forEach(clearTimeout); seq.timers = []; }

/* ---------- pages: the zoom lands on a real case study page ---------- */
// Concept: the URL is the state. #/work/<slug> means "inside this study"; no hash means
// "at the machine". Zooming in pushes a history entry, so the browser's Back button zooms out.
const page = document.getElementById('page');
const pageBody = page.querySelector('.page__body');
const CASE = '#/work/';
let openStudy = -1;
const todo = (t = '') => `<span class="todo">[TODO]${t ? ` ${t}` : ''}</span>`;
function renderStudy(i) {
  const st = studies[i], n = studies.length;
  const prev = studies[(i - 1 + n) % n], next = studies[(i + 1) % n];
  const fact = (k, v) => `<div><dt>${k}</dt><dd>${v ?? todo()}</dd></div>`;
  pageBody.innerHTML = `
    <p class="page__kicker">Case study ${st.n} of ${String(n).padStart(2, '0')}</p>
    <p class="page__numeral" aria-hidden="true">${st.n}</p>
    <h1 class="page__title" id="page-title" tabindex="-1">${st.title}</h1>
    <p class="page__summary">${st.summary ?? todo()}</p>
    <ul class="page__strip" aria-label="Project media">
      ${st.images.map((im) => `<li><div class="page__ph" role="img" aria-label="Image placeholder: ${im}"></div><span>${im} ${todo()}</span></li>`).join('')}
    </ul>
    <dl class="page__facts">${fact('Role', st.role)}${fact('Year', st.year)}${fact('Team', st.team)}${fact('Platform', st.platform)}${fact('Scope', st.scope)}</dl>
    <section class="page__section"><h2>The problem</h2><p>${todo('What was broken, for whom, and how you knew.')}</p></section>
    <section class="page__section"><h2>What I did</h2><p>${todo('Your role, the team around you, and the work in order.')}</p></section>
    <nav class="page__pager" aria-label="Case studies">
      <a href="${CASE}${prev.slug}" data-go="${(i - 1 + n) % n}"><span>Previous</span>${prev.n} ${prev.title}</a>
      <a href="${CASE}${next.slug}" data-go="${(i + 1) % n}"><span>Next</span>${next.n} ${next.title}</a>
    </nav>`;
  document.title = `${st.title}: cabinet v2 lab`;
}
function setReelsTo(i) {
  // Leave the machine showing the study you were last reading, so zooming out matches.
  reels.forEach((r) => { r.spinning = false; r.angle = cellAngle(i); r.stopT = 0; r.mat.uniforms.uSpeed.value = 0; });
  landed = i; last = i;
}
function showPage(i, { push = true, swap = false } = {}) {
  const go = () => {
    renderStudy(i); openStudy = i;
    page.hidden = false; page.scrollTop = 0;
    requestAnimationFrame(() => page.classList.add('is-in'));
    page.querySelector('#page-title').focus({ preventScroll: true });
    setReelsTo(i);
    result.textContent = `Opened ${studies[i].n} ${studies[i].title}`;
  };
  // Opening from the machine pushes an entry; moving between studies replaces it, so Back always returns to the machine.
  const url = `${location.search}${CASE}${studies[i].slug}`;
  if (push && swap) history.replaceState({ study: i }, '', url);
  else if (push) history.pushState({ study: i }, '', url);
  if (swap && !reduced) { page.classList.remove('is-in'); setTimeout(go, 200); } else go();
}
function closePage() {
  page.classList.remove('is-in'); page.hidden = true; openStudy = -1;
  document.title = 'Cabinet v2: lab';
}
page.addEventListener('click', (e) => {
  const a = e.target.closest('[data-go]');
  if (a) { e.preventDefault(); showPage(Number(a.dataset.go), { swap: true }); return; }
  if (e.target.closest('[data-back]')) { e.preventDefault(); if (history.state?.study !== undefined) history.back(); else { history.replaceState(null, '', location.search || location.pathname); goBack(); } }
});
addEventListener('popstate', () => {
  const slug = location.hash.startsWith(CASE) ? location.hash.slice(CASE.length) : null;
  const i = slug ? studies.findIndex((s) => s.slug === slug) : -1;
  if (i >= 0) { showPage(i, { push: false, swap: openStudy >= 0 }); seq.zoom = 1; seq.zoomTarget = 1; seq.dimTarget = 1; }
  else if (openStudy >= 0 || seq.zoomTarget) goBack();
});
function goBack() {
  clearSeq(); seq.zoomTarget = 0; seq.dimTarget = 0;
  closePage();
  pullBtn.focus();
}

function pull(byHand = false) {
  if (busy || !lever) return;
  busy = true; pullBtn.disabled = true; result.textContent = ''; landed = -1;
  clearSeq(); seq.dimTarget = 0; seq.zoomTarget = 0;
  if (FX.lever && !reduced) { if (!byHand) lv.kick = 0; squash.v = -2.2; rock.v = -0.7; }
  let s; do { s = Math.floor(Math.random() * studies.length); } while (s === last && studies.length > 1);
  last = s;
  if (!FX.lever || reduced) leverT = 0;
  const now = performance.now();
  reels.forEach((r, i) => {
    const cell = s + (Math.random() < 0.5 ? 0 : studies.length);
    const base = cellAngle(cell);
    const turns = reduced ? 1 : 3 + i;
    r.from = r.angle; r.to = base + Math.PI * 2 * Math.ceil((r.angle - base) / (Math.PI * 2) + turns);
    r.t0 = now + (reduced ? 0 : 160); r.dur = reduced ? 300 : 1300 + i * 380;
    r.spinning = true; r.stopT = 0;
    r.vEnd = 0.15 * (r.to - r.from) / (r.dur / 1000);   // speed it still has when it hits the stop
  });
  setTimeout(() => {
    const st = studies[s];
    result.textContent = `Landed: ${st.n} ${st.title}`;
    landed = s;
    busy = false; pullBtn.disabled = false;
    // Beat after the last clunk, then lights down, then the zoom.
    if (FX.lights) seq.timers.push(setTimeout(() => { seq.dimTarget = 1; }, reduced ? 0 : 250));
    if (FX.zoom) seq.timers.push(setTimeout(() => {
      seq.zoomTarget = 1; seq.pending = s;
    }, reduced ? 200 : FX.lights ? 1000 : 300));
  }, reduced ? 350 : 1300 + 2 * 380 + 300);
}
pullBtn.addEventListener('click', () => pull());
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && openStudy >= 0) { page.querySelector('[data-back]').click(); return; }
  if (e.key === 'Escape' && (seq.zoomTarget || seq.dimTarget)) { goBack(); return; }
  if (openStudy >= 0) return;
  if ((e.key === ' ' || e.key === 'Enter') && e.target === document.body) { e.preventDefault(); pull(); }
});
canvas.addEventListener('dblclick', () => pull());

document.querySelectorAll('[data-fx]').forEach((b) => {
  b.setAttribute('aria-pressed', String(FX[b.dataset.fx]));
  b.addEventListener('click', () => {
    FX[b.dataset.fx] = !FX[b.dataset.fx];
    b.setAttribute('aria-pressed', String(FX[b.dataset.fx]));
    if (!FX.zoom || !FX.lights) goBack();
    const p = new URLSearchParams(location.search); p.set('fx', Object.keys(FX).filter((k) => FX[k]).join(','));
    history.replaceState(history.state, '', `?${p}${location.hash}`);
  });
});

const ditherBtn = document.getElementById('dither');
ditherBtn.addEventListener('click', () => {
  const on = ditherBtn.getAttribute('aria-pressed') !== 'true';
  ditherBtn.setAttribute('aria-pressed', String(on));
  backdrop.material.uniforms.uOn.value = on ? 1 : 0;
});

/* ---------- loop ---------- */
const clock = new THREE.Clock();
const tmpC = new THREE.Color();
function frame(now) {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (!reduced) backdrop.material.uniforms.uTime.value = now / 1000;
  if (!dragging) {
    yawVel *= 0.92; yaw += yawVel;
    idle += dt;
    if (!reduced && FX.idle && idle > 2.5) yaw += (-0.32 + Math.sin(now / 3200) * 0.12 - yaw) * 0.01;
    yaw = THREE.MathUtils.clamp(yaw, -1.1, 1.1);
  }
  // 3. Idle: lean a little towards the cursor (eased), back to rest when it goes quiet.
  const leanOn = FX.idle && !reduced && now - pointer.t < 4000 && !dragging && seq.zoom === 0;
  if (seq.zoomTarget) yaw += (0 - yaw) * Math.min(1, dt * 3);
  lean.y += ((leanOn ? pointer.x * 0.16 : 0) - lean.y) * Math.min(1, dt * 3);
  lean.x += ((leanOn ? pointer.y * 0.035 : 0) - lean.x) * Math.min(1, dt * 3);
  rig.rotation.y = yaw + lean.y;
  if (!reduced) { rock.v += (-120 * rock.x - 9 * rock.v) * dt; rock.x += rock.v * dt; } else rock.x = 0;
  rig.rotation.x = lean.x + rock.x;
  // Rumble: the cabinet hums in proportion to how fast the reels are going.
  const hum = FX.rumble && !reduced ? reels.reduce((a, r) => a + r.mat.uniforms.uSpeed.value, 0) * 0.006 : 0;
  rig.position.x = hum * Math.sin(now * 0.091) + hum * 0.6 * Math.sin(now * 0.153);
  rig.position.z = hum * 0.7 * Math.sin(now * 0.117);
  rig.rotation.z = hum * 0.5 * Math.sin(now * 0.083);

  // 1. Lever spring and the cabinet's squash, both integrated per frame.
  if (lever && FX.lever && !reduced) {
    if (lv.kick >= 0) {
      lv.kick += dt * 1000; lv.a += (1 - lv.a) * Math.min(1, dt * 24);
      if (lv.kick > 170) lv.kick = -1;
    } else if (!lv.held) {
      lv.v += (-150 * lv.a - 7 * lv.v) * dt; lv.a += lv.v * dt;
    }
    lever.rotation.x = lv.a * 0.95;
  }
  if (FX.lever && !reduced) {
    squash.v += (-260 * squash.x - 13 * squash.v) * dt; squash.x += squash.v * dt;
    const q = THREE.MathUtils.clamp(squash.x * 0.22, -0.05, 0.05);
    rig.scale.set(1 - q * 0.5, 1 + q, 1 - q * 0.5);
  } else rig.scale.set(1, 1, 1);

  if (lever && leverT >= 0) {
    leverT += dt * 1000;
    const down = 220, hold = 90, up = 520;
    const a = leverT < down ? ease(leverT / down) : leverT < down + hold ? 1 : 1 - ease(Math.min((leverT - down - hold) / up, 1));
    lever.rotation.x = a * 0.95;
    if (leverT > down + hold + up) leverT = -1;
  }

  for (const r of reels) {
    if (r.spinning) {
      const t = (now - r.t0) / r.dur;
      if (t >= 0) {
        const k = Math.min(t, 1);
        const prev = r.angle;
        const ek = FX.lever && !reduced ? 0.85 * (1 - Math.pow(1 - k, 3.2)) + 0.15 * k : 1 - Math.pow(1 - k, 3.2);
        r.angle = r.from + (r.to - r.from) * ek;
        r.mat.uniforms.uSpeed.value = Math.min(Math.abs(r.angle - prev) * 6, 1.2);
        if (k >= 1) {
          r.spinning = false; r.mat.uniforms.uSpeed.value = 0; r.stopT = now;
          // Clunk: each stop knocks the cabinet. The last one lands hardest.
          if (FX.rumble && !reduced) { const last = reels.indexOf(r) === reels.length - 1; squash.v -= last ? 1.6 : 0.9; rock.v += last ? 0.45 : 0.25; }
        }
      }
    }
    if (FX.lever && !reduced) {
      // The reel hits its stop still moving, overshoots and settles: a damped sine.
      const e = r.stopT ? (now - r.stopT) / 1000 : 9;
      r.mesh.rotation.x = r.angle + (e < 1.5 ? (r.vEnd / 22) * Math.exp(-e * 6) * Math.sin(e * 22) : 0);
    } else {
      const st = r.stopT && !reduced ? Math.min((now - r.stopT) / 380, 1) : 1;
      r.mesh.rotation.x = r.angle - Math.sin(st * Math.PI) * 0.035 * (1 - st);
    }
  }

  // Buttons are the case indicators: the landed one glows, all of them flicker while spinning.
  lit.buttons.forEach((m, i) => {
    const spin = busy && !reduced ? 0.4 + 0.4 * Math.sin(now / 90 + i * 1.3) : 0;
    m.emissiveIntensity = i === landed ? 1.6 : spin + (LOOK[style].kind !== 'toon' ? 0.05 : 0);
  });
  // Lights down: the cabinet's lights and the room fade, the reels (unlit) are left glowing.
  seq.dim += (seq.dimTarget - seq.dim) * (reduced ? 1 : Math.min(1, dt * 5));
  const lightK = 1 - 0.88 * seq.dim;
  scene.environmentIntensity = lightK; key.intensity = keyBase * lightK;
  const bu = backdrop.material.uniforms, dk = 1 - 0.85 * seq.dim;
  bu.uPaper.value.copy(backBase[0]).multiplyScalar(dk); bu.uMid.value.copy(backBase[1]).multiplyScalar(dk); bu.uInk.value.copy(backBase[2]).multiplyScalar(dk);
  payline.material.emissiveIntensity = 0.9 + seq.dim * 2;
  if (bulbs.visible) {
    const speed = busy ? 45 : 140;
    for (let k = 0; k < bulbs.count; k++) {
      let on;
      if (reduced) on = 1;
      else if (busy || FX.idle) on = (Math.floor(now / speed) + k) % 3 === 0 ? 1 : 0.25;
      else on = 0.8;
      bulbs.setColorAt(k, tmpC.setScalar(on * lightK));
    }
    bulbs.instanceColor.needsUpdate = true;
  }
  if (lit.marquee) lit.marquee.emissiveIntensity = 0.45 * lightK;
  if (dome.visible) {
    const cap = dome.userData.cap;
    let glow;
    if (reduced) glow = 0.4;
    else if (busy) glow = 0.6 + 0.5 * Math.sin(now / 70);
    else glow = FX.idle ? 0.3 + 0.15 * Math.sin(now / 900) : 0.35;
    if (busy && !reduced) cap.rotation.y += dt * 9;   // beacon spins while the reels run
    dome.userData.mat.emissiveIntensity = glow * lightK;
  }
  if (sweep.visible && !reduced) {
    const t = (now % 7000) / 1800;
    sweepTex.offset.x = t < 1 ? 1.6 - t * 3.2 : 9;
  }

  // Zoom: dolly into the window with a slight (~16 deg) twist, then the case page fades up.
  const zStep = dt / (reduced ? 0.3 : 1.5);
  seq.zoom = seq.zoomTarget ? Math.min(1, seq.zoom + zStep) : Math.max(0, seq.zoom - zStep * 1.4);
  const ze = reduced ? 0 : easeInOut(seq.zoom);
  camTmp.lerpVectors(camBase, camNear, ze); lookTmp.lerpVectors(lookBase, lookNear, ze);
  camera.position.copy(camTmp); camera.lookAt(lookTmp); camera.rotateZ(ze * 0.28);
  if (seq.zoomTarget && seq.zoom > 0.82 && openStudy < 0 && seq.pending >= 0) { const i = seq.pending; seq.pending = -1; showPage(i); }

  renderer.clear();
  renderer.render(backScene, backCam);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

Promise.all([loadStyle(style), atlasReady]).then(() => {
  document.documentElement.classList.add('is-ready');
  const slug = location.hash.startsWith(CASE) ? location.hash.slice(CASE.length) : null;
  const i = slug ? studies.findIndex((st) => st.slug === slug) : -1;
  if (i >= 0) { history.replaceState({ study: i }, '', location.href); seq.zoom = seq.zoomTarget = seq.dim = seq.dimTarget = 1; showPage(i, { push: false }); }
  requestAnimationFrame(frame);
}).catch((e) => { result.textContent = 'The cabinet failed to load.'; console.error(e); });
