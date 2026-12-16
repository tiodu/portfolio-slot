/*
 * Cabinet v2 lab.
 *
 * Concept: baked lighting meets live materials. The shell is a Blender
 * model (tools/blender/cabinet.py) whose ambient occlusion was baked into
 * a texture once, offline. Here every material is rebuilt from the locked
 * palette by its name, and keeps that baked AO, so the seams and holes
 * get soft shadows for the price of one image. The reels stay live: a
 * shader draws each project through an ordered dither in ink and volt,
 * and the landed cell sharpens into full colour.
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
const IND_XS = [-0.54, -0.18, 0.18, 0.54], IND_Y = WIN_Y - WIN_H / 2 - 0.3;
const CELLS = 8;

const PAL = {
  paper: '#f2f0ea', paper2: '#e4e0d5', ink: '#121212', ink2: '#57544c',
  volt: '#d7ff3a', ultra: '#2b3dff', body: '#dcd7cb', steel: '#c4c4c8',
};

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(PAL.paper);
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

/* ---------- studio environment: softboxes rendered once into a PMREM ---------- */
function studio() {
  const env = new THREE.Scene();
  env.background = new THREE.Color('#77746c');
  const box = (w, h, x, y, z, ry, rx, intensity, color = '#ffffff') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m);
  };
  box(14, 6, 0, 9, 2, 0, Math.PI / 2, 2.2);          // overhead softbox
  box(2.2, 12, -8, 3, 3, Math.PI / 2.6, 0, 3.0);       // left strip: the long highlight on the shoulders
  box(1.4, 12, 8, 3, -1, -Math.PI / 2.2, 0, 2.2);      // right rim strip
  box(10, 3, 0, 1, 10, Math.PI, 0, 0.9, '#fff6e6');    // warm front fill
  box(30, 30, 0, -2, 0, 0, -Math.PI / 2, 0.35, PAL.paper); // floor bounce
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(env, 0.02).texture;
  pmrem.dispose();
  return tex;
}
scene.environment = studio();

const key = new THREE.DirectionalLight('#ffffff', 1.4);
key.position.set(-4, 9, 6);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 25 });
key.shadow.radius = 6;
key.shadow.bias = -0.0004;
scene.add(key);

const rig = new THREE.Group();            // the cabinet turns inside this
scene.add(rig);

// Contact shadow: a soft radial blob under the feet, plus the real shadow on a catcher.
const blob = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.6, D * 2.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.002;
  return m;
})();
rig.add(blob);
const catcher = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.12 }));
catcher.rotation.x = -Math.PI / 2;
catcher.receiveShadow = true;
scene.add(catcher);

/* ---------- materials, by the names the Blender script gave them ---------- */
function powderNormal() {
  // Fine speckle so the shell catches light like powder coat, not plastic.
  const s = 256, c = document.createElement('canvas'); c.width = c.height = s;
  const g = c.getContext('2d'), img = g.createImageData(s, s);
  for (let i = 0; i < s * s; i++) {
    const n = Math.random() * 30 - 15;
    img.data[i * 4] = 128 + n; img.data[i * 4 + 1] = 128 - n; img.data[i * 4 + 2] = 255; img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10);
  return t;
}
const powder = powderNormal();

function makeMaterial(name, ao) {
  const base = { aoMap: ao ?? null, aoMapIntensity: 1 };
  switch (name) {
    case 'body': return new THREE.MeshPhysicalMaterial({ ...base, color: PAL.body, roughness: 0.52, clearcoat: 0.35, clearcoatRoughness: 0.45,
      normalMap: powder, normalScale: new THREE.Vector2(0.08, 0.08) });
    case 'fascia': return new THREE.MeshPhysicalMaterial({ ...base, color: '#161618', metalness: 0.55, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.2 });
    case 'steel': return new THREE.MeshPhysicalMaterial({ ...base, color: PAL.steel, metalness: 1, roughness: 0.22 });
    case 'rubber': return new THREE.MeshStandardMaterial({ ...base, color: '#1a1a1a', roughness: 0.92 });
    case 'accent': return new THREE.MeshPhysicalMaterial({ ...base, color: PAL.volt, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08,
      emissive: PAL.volt, emissiveIntensity: 0.08 });
    case 'accent2': return new THREE.MeshPhysicalMaterial({ ...base, color: PAL.ultra, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 });
    case 'cavity': return new THREE.MeshStandardMaterial({ ...base, color: '#0b0b0c', roughness: 0.95 });
    case 'seam': return new THREE.MeshStandardMaterial({ ...base, color: '#101010', roughness: 0.8 });
    default: return null;
  }
}

/* ---------- reels: one atlas per reel, eight cells, drawn on canvas ---------- */
const CELL_W = 420, CELL_H = Math.round(CELL_W * ((2 * Math.PI * R) / CELLS) / REEL_W);

function drawCell(g, x, y, s) {
  // Placeholder thumbnail: an abstract composition per study, until Eduardo's real ones land.
  const w = CELL_W, h = CELL_H;
  g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  const looks = [
    () => { g.fillStyle = PAL.ultra; g.fillRect(0, 0, w, h); g.fillStyle = PAL.volt; g.beginPath(); g.arc(w * 0.72, h * 0.62, h * 0.34, 0, 7); g.fill(); },
    () => { g.fillStyle = PAL.paper; g.fillRect(0, 0, w, h); g.fillStyle = PAL.ink;
      for (let k = 0; k < 6; k++) g.fillRect(w * 0.5 + k * 28, h * 0.18, 16, h * 0.64); g.fillStyle = PAL.ultra; g.fillRect(w * 0.5, h * 0.7, w * 0.45, 18); },
    () => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, PAL.volt); gr.addColorStop(1, PAL.ultra); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = PAL.ink; g.beginPath(); g.moveTo(w * 0.55, h * 0.85); g.lineTo(w * 0.95, h * 0.85); g.lineTo(w * 0.75, h * 0.2); g.fill(); },
    () => { g.fillStyle = PAL.ink; g.fillRect(0, 0, w, h); g.strokeStyle = PAL.volt; g.lineWidth = 10;
      for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(w * 0.78, h * 0.5, 24 + k * 26, 0, 7); g.stroke(); } },
  ];
  looks[s % looks.length]();
  const st = studies[s];
  const dark = s === 0 || s === 3;
  g.fillStyle = dark ? PAL.paper : PAL.ink;
  g.font = `800 ${Math.round(h * 0.42)}px Unbounded`;
  g.textBaseline = 'alphabetic';
  g.fillText(st?.n ?? String(s + 1).padStart(2, '0'), 22, h * 0.62);
  g.font = '500 22px "Geist Mono"';
  g.fillText((st?.reelLabel ?? '[TODO]').toUpperCase(), 24, h - 26);
  g.restore();
}

function reelAtlas() {
  const c = document.createElement('canvas');
  c.width = CELL_W; c.height = CELL_H * CELLS;
  const g = c.getContext('2d');
  for (let k = 0; k < CELLS; k++) drawCell(g, 0, (CELLS - 1 - k) * CELL_H, k % studies.length);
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

// Ordered dither: a 4x4 Bayer matrix picks, per screen pixel block, whether a
// tone rounds up or down. Three inks only: ink, volt, paper.
const reelFrag = /* glsl */`
  uniform sampler2D map; uniform float uResolve, uLandU, uSpeed, uDither, uDot;
  uniform vec3 uInk, uVolt, uPaper;
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  float bayer(vec2 p) {
    ivec2 i = ivec2(mod(p, 4.0));
    int m[16] = int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);
    return (float(m[i.y * 4 + i.x]) + 0.5) / 16.0;
  }
  void main() {
    vec2 st = vec2(1.0 - vUv.y, vUv.x);
    vec3 col = vec3(0.0);
    for (int k = -2; k <= 2; k++) col += texture2D(map, st + vec2(0.0, float(k) * uSpeed * 0.012)).rgb; // motion smear
    col /= 5.0;
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    lum = pow(clamp(lum, 0.0, 1.0), 0.75);
    float t = bayer(floor(gl_FragCoord.xy / uDot));
    float q = floor(lum * 2.0 + t);
    vec3 dith = q < 1.0 ? uInk : (q < 2.0 ? uVolt : uPaper);
    float du = abs(fract(vUv.x - uLandU + 0.5) - 0.5) * ${CELLS.toFixed(1)};
    float mask = 1.0 - smoothstep(0.42, 0.52, du);
    vec3 outc = mix(col, dith, uDither * (1.0 - uResolve * mask));
    float facing = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
    outc *= mix(0.35, 1.0, pow(facing, 0.8));           // the drum curving away into shadow
    gl_FragColor = vec4(outc, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const reels = REEL_XS.map((x) => {
  const geo = new THREE.CylinderGeometry(R, R, REEL_W - 0.02, 96, 1, true);
  geo.rotateZ(Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    vertexShader: reelVert, fragmentShader: reelFrag,
    uniforms: {
      map: { value: reelAtlas() }, uResolve: { value: 0 }, uLandU: { value: 0 }, uSpeed: { value: 0 },
      uDither: { value: 1 }, uDot: { value: 2 * renderer.getPixelRatio() },
      uInk: { value: new THREE.Color(PAL.ink) }, uVolt: { value: new THREE.Color(PAL.volt) }, uPaper: { value: new THREE.Color(PAL.paper) },
    },
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, WIN_Y, REEL_Z);
  const capMat = new THREE.MeshStandardMaterial({ color: '#0d0d0e', roughness: 0.6 });
  for (const side of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.CircleGeometry(R, 64), capMat);
    cap.rotation.y = side * Math.PI / 2; cap.position.x = side * (REEL_W / 2 - 0.01);
    mesh.add(cap);
  }
  rig.add(mesh);
  return { mesh, mat, angle: cellAngle(0), from: 0, to: 0, t0: 0, dur: 1, spinning: false, resolveT: 0 };
});
function cellAngle(k) { return (2 * Math.PI * (k + 0.5)) / CELLS; }
reels.forEach((r, i) => { r.angle = cellAngle(i); r.mesh.rotation.x = r.angle; r.mat.uniforms.uLandU.value = (i + 0.5) / CELLS; });

/* ---------- glass, payline, indicators, print ---------- */
const glass = new THREE.Mesh(new THREE.PlaneGeometry(WIN_W, WIN_H),
  new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.04, metalness: 0, transparent: true, opacity: 0.1, clearcoat: 1, envMapIntensity: 2.2 }));
glass.position.set(0, WIN_Y, PLATE_FRONT - 0.035);
rig.add(glass);

// Light sweep across the glass: an additive gradient band that crosses now and then.
const sweepTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 4;
  const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 256, 0);
  gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 4);
  return new THREE.CanvasTexture(c);
})();
sweepTex.wrapS = sweepTex.wrapT = THREE.ClampToEdgeWrapping;
sweepTex.repeat.set(3, 1);
sweepTex.center.set(0.5, 0.5);
sweepTex.rotation = 0.35;
const sweep = new THREE.Mesh(new THREE.PlaneGeometry(WIN_W, WIN_H),
  new THREE.MeshBasicMaterial({ map: sweepTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.5 }));
sweep.position.set(0, WIN_Y, PLATE_FRONT - 0.03);
rig.add(sweep);

const voltGlow = new THREE.MeshStandardMaterial({ color: PAL.volt, emissive: PAL.volt, emissiveIntensity: 0.9, roughness: 0.4 });
const payline = new THREE.Mesh(new THREE.BoxGeometry(WIN_W - 0.04, 0.012, 0.004), voltGlow);
payline.position.set(0, WIN_Y, PLATE_FRONT - 0.04);
rig.add(payline);
for (const side of [-1, 1]) {
  const tri = new THREE.Mesh(new THREE.CircleGeometry(0.06, 3), voltGlow);
  tri.rotation.z = side > 0 ? 0 : Math.PI;
  tri.position.set(side * (WIN_W / 2 + 0.11), WIN_Y, PLATE_FRONT + 0.002);
  rig.add(tri);
}

const leds = IND_XS.map((x) => {
  const m = new THREE.MeshPhysicalMaterial({ color: '#1c1d17', emissive: PAL.volt, emissiveIntensity: 0, roughness: 0.15, clearcoat: 1 });
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.052, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), m);
  led.rotation.x = Math.PI / 2;
  led.position.set(x, IND_Y, PLATE_FRONT - 0.045);
  rig.add(led);
  return m;
});

function printDecal() {
  // Everything printed on the fascia, in one transparent texture.
  const pxPerUnit = 420, fw = W - 0.28, fh = H - 0.28;
  const c = document.createElement('canvas'); c.width = Math.round(fw * pxPerUnit); c.height = Math.round(fh * pxPerUnit);
  const g = c.getContext('2d');
  const X = (x) => (x + fw / 2) * pxPerUnit, Y = (y) => (FEET + 0.14 + fh - y) * pxPerUnit;
  g.fillStyle = PAL.paper2;
  g.font = '500 44px "Geist Mono"'; g.textBaseline = 'middle';
  g.textAlign = 'left'; g.fillText('EDUARDO DE SOUZA', X(-WIN_W / 2), Y(WIN_Y + WIN_H / 2 + 0.26));
  g.textAlign = 'right'; g.fillStyle = '#8b887f'; g.fillText('ED-01', X(WIN_W / 2), Y(WIN_Y + WIN_H / 2 + 0.26));
  g.font = '800 40px Unbounded'; g.textAlign = 'center'; g.fillStyle = PAL.paper2;
  IND_XS.forEach((x, i) => g.fillText(String(i + 1).padStart(2, '0'), X(x), Y(IND_Y - 0.17)));
  g.font = '500 30px "Geist Mono"'; g.textAlign = 'left'; g.fillStyle = '#8b887f';
  g.fillText('A UI METAPHOR, NOT A CASINO.', X(-WIN_W / 2), Y(FEET + 0.78));
  g.fillText('NO REAL MONEY. NO ODDS.', X(-WIN_W / 2), Y(FEET + 0.66));
  g.fillStyle = PAL.volt; g.fillRect(X(-WIN_W / 2), Y(FEET + 1.0) - 3, 60, 6);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.position.set(0, FEET + 0.14 + fh / 2, PLATE_FRONT + 0.001);
  rig.add(m);
}

/* ---------- load the Blender shell ---------- */
let lever = null;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const ready = Promise.all([
  new Promise((res, rej) => loader.load('models/cabinet-v2.glb', res, undefined, rej)),
  document.fonts.load('800 40px Unbounded'), document.fonts.load('500 20px "Geist Mono"'),
]).then(([gltf]) => {
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const ao = o.material.aoMap;
    if (ao) ao.colorSpace = THREE.NoColorSpace;
    const m = makeMaterial(o.material.name, ao);
    if (m) o.material = m;
    o.castShadow = true; o.receiveShadow = true;
  });
  rig.add(gltf.scene);
  lever = gltf.scene.getObjectByName('lever');
  reels.forEach((r) => { r.mat.uniforms.map.value.dispose(); r.mat.uniforms.map.value = reelAtlas(); });
  printDecal();
  document.documentElement.classList.add('is-ready');
});

/* ---------- framing ---------- */
const target = new THREE.Vector3(0.15, 1.7, 0);
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // Fit a 4.6 x 4.4 box (cabinet plus lever) in view, with room for the HUD.
  const fitH = 5.4, fitW = camera.aspect < 0.8 ? 4.3 : 5.0;
  const vfov = THREE.MathUtils.degToRad(camera.fov);
  const dist = Math.max(fitH / 2 / Math.tan(vfov / 2), fitW / 2 / (Math.tan(vfov / 2) * camera.aspect)) * 1.12;
  camera.position.set(target.x + dist * 0.18, target.y + dist * 0.14, dist);
  camera.lookAt(target.x, target.y - 0.12, 0);
  camera.updateProjectionMatrix();
  reels.forEach((r) => (r.mat.uniforms.uDot.value = 2 * renderer.getPixelRatio()));
}
addEventListener('resize', resize);
resize();

/* ---------- drag to turn ---------- */
let yaw = -0.32, yawVel = 0, dragging = false, lastX = 0, idle = 0;
canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (!dragging) return; yawVel = (e.clientX - lastX) * 0.006; yaw += yawVel; lastX = e.clientX; idle = 0; });
canvas.addEventListener('pointerup', () => { dragging = false; });

/* ---------- the pull ---------- */
const ease = (t) => 1 - Math.pow(1 - t, 3);
const pullBtn = document.getElementById('pull');
const result = document.getElementById('result');
let busy = false, last = -1, leverT = -1, sweepT = 0;

function pull() {
  if (busy || !lever) return;
  busy = true; pullBtn.disabled = true; result.textContent = '';
  let s; do { s = Math.floor(Math.random() * studies.length); } while (s === last && studies.length > 1);
  last = s;
  leds.forEach((m) => (m.emissiveIntensity = 0));
  leverT = 0;
  const now = performance.now();
  reels.forEach((r, i) => {
    const cell = s + (Math.random() < 0.5 ? 0 : studies.length);
    const base = cellAngle(cell);
    const turns = reduced ? 1 : 3 + i;
    let to = base + Math.PI * 2 * Math.ceil((r.angle - base) / (Math.PI * 2) + turns);
    r.from = r.angle; r.to = to; r.t0 = now + (reduced ? 0 : 160); r.dur = reduced ? 300 : 1300 + i * 380;
    r.spinning = true; r.resolveT = 0;
    r.mat.uniforms.uResolve.value = 0;
    r.mat.uniforms.uLandU.value = (cell + 0.5) / CELLS;
  });
  setTimeout(() => {
    const st = studies[s];
    result.textContent = `Landed: ${st.n} ${st.title}`;
    leds[s].emissiveIntensity = 2.4;
    busy = false; pullBtn.disabled = false;
  }, reduced ? 350 : 1300 + 2 * 380 + 300);
}
pullBtn.addEventListener('click', pull);
addEventListener('keydown', (e) => {
  if ((e.key === ' ' || e.key === 'Enter') && e.target === document.body) { e.preventDefault(); pull(); }
});
canvas.addEventListener('dblclick', pull);

const ditherBtn = document.getElementById('dither');
ditherBtn.addEventListener('click', () => {
  const on = ditherBtn.getAttribute('aria-pressed') !== 'true';
  ditherBtn.setAttribute('aria-pressed', String(on));
  reels.forEach((r) => (r.mat.uniforms.uDither.value = on ? 1 : 0));
});

/* ---------- loop ---------- */
const clock = new THREE.Clock();
function frame(now) {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (!dragging) {
    yawVel *= 0.92; yaw += yawVel;
    idle += dt;
    if (!reduced && idle > 2.5) yaw += (-0.32 + Math.sin(now / 3200) * 0.12 - yaw) * 0.01; // drift home, breathe
    yaw = THREE.MathUtils.clamp(yaw, -1.1, 1.1);
  }
  rig.rotation.y = yaw;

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
      if (t < 0) continue;
      const k = Math.min(t, 1);
      const e = k < 1 ? 1 - Math.pow(1 - k, 3.2) : 1;
      const prev = r.angle;
      r.angle = r.from + (r.to - r.from) * e + (k < 1 ? 0 : 0);
      r.mat.uniforms.uSpeed.value = Math.min(Math.abs(r.angle - prev) * 6, 1.2);
      if (k >= 1) { r.spinning = false; r.mat.uniforms.uSpeed.value = 0; r.resolveT = now; }
    } else if (r.resolveT) {
      const t = reduced ? 1 : Math.min((now - r.resolveT) / 600, 1);
      r.mat.uniforms.uResolve.value = ease(t);
    }
    // a small overshoot settle after the stop
    const settle = r.resolveT && !reduced ? Math.sin(Math.min((now - r.resolveT) / 380, 1) * Math.PI) * 0.035 * (1 - Math.min((now - r.resolveT) / 380, 1)) : 0;
    r.mesh.rotation.x = r.angle - settle;
  }

  // glass sweep every 7 seconds
  if (!reduced) {
    sweepT = (now % 7000) / 1800;                       // 0..1 while crossing, then rests off-glass
    sweepTex.offset.x = sweepT < 1 ? 1.6 - sweepT * 3.2 : 9;
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
ready.then(() => requestAnimationFrame(frame)).catch((e) => { result.textContent = 'The cabinet failed to load.'; console.error(e); });
