/*
 * Site preview: the current portfolio's hero with the first instrument
 * cabinet (unprinted, black and white) as the thing you play with. Pull, the reels land,
 * the lights go down, the stage grows to full screen while the camera dollies
 * into the reel window, and the case study page fades up.
 *
 * Concept: the URL is the state. #/work/<slug> means "inside this study",
 * no hash means "on the home page". Zooming in pushes a history entry, so the
 * browser's Back button is the zoom out.
 *
 * ?grid=machine|split|centred|columns picks the page grid to compare.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { studies } from './site-content.js';
import { buildCabinet, CORE } from './machine/cabinet.js';
import { createLever } from './machine/lever.js';

/* ---------- the core: reel window, reels and lever, from the first instrument cabinet ---------- */
const { R, reelW: REEL_W, winY: WIN_Y, plateFront: PLATE_FRONT, reelZ: REEL_Z, reelXs: REEL_XS, cells: CELLS } = CORE;

// Black and white only. These feed the machine the way the theme tokens did on the first build.
const COLORS = { paper: '#f2f0ea', ink: '#111111', accent: '#111111', graphite: '#1d1e20', alu: '#deded9' };
// The first instrument cabinet, unprinted: graphite lacquer body, brushed aluminium face, dot grille, no words.
const CABINET = { decals: { font: '"IBM Plex Mono", monospace', weight: 500, grille: 'dots', text: false } };

const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = (s) => document.querySelector(s);
const slot = $('#slot'), stage = $('#stage'), canvas = $('#scene');
const pullBtn = $('#pull'), result = $('#result');
const casePage = $('#case'), caseBody = $('#case-body');

/* ======================================================================
   Page: project rows, case pages, avatar
   ====================================================================== */
const CASE = '#/work/';

/* Three page grids to compare. Only CSS changes between them: data-grid on <html>. */
const GRIDS = ['machine', 'split', 'centred', 'columns'];
function setGrid(g) {
  document.documentElement.dataset.grid = g;
  document.querySelectorAll('[data-grid-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.gridPick === g)));
  const p = new URLSearchParams(location.search); p.set('grid', g);
  history.replaceState(history.state, '', `${location.pathname}?${p}${location.hash}`);
  if (typeof onGridChange === 'function') onGridChange();
}
let onGridChange = null;
setGrid(GRIDS.includes(params.get('grid')) ? params.get('grid') : 'machine');
document.querySelectorAll('[data-grid-pick]').forEach((b) => b.addEventListener('click', () => setGrid(b.dataset.gridPick)));
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function tile(t) {
  if (t.todo) return `<li class="tile tile--todo">[TODO] ${esc(t.todo)}</li>`;
  if (t.clip) {
    return `<li class="tile"><video src="${t.clip}" poster="${t.poster}" muted loop playsinline preload="none" data-auto aria-label="${esc(t.alt)}"></video></li>`;
  }
  return `<li class="tile"><img src="${t.src}" alt="${esc(t.alt)}" loading="lazy"></li>`;
}

$('#rows').innerHTML = studies.map((st, i) => `
  <article class="row">
    <ul class="thumbs">${st.thumbs.map(tile).join('')}</ul>
    <div class="row__meta"><span class="row__tag">${st.tag}</span><span class="row__date">${st.date}</span></div>
    <h2 class="row__title">${st.title}</h2>
    <p class="row__desc">${st.summary}</p>
    <a class="read" href="${CASE}${st.slug}" data-open="${i}">Read case study <span aria-hidden="true">→</span></a>
  </article>`).join('');

$('#index').innerHTML = studies.map((st, i) => `<li><a href="${CASE}${st.slug}" data-open="${i}"><span>${st.n}</span>${esc(st.title)}</a></li>`).join('');

// Clips only play while on screen (and never under reduced motion): the poster stands in.
const clipObserver = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const v = e.target;
    if (e.isIntersecting && !reduced) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }
}, { threshold: 0.25 });
const watchClips = (root) => root.querySelectorAll('video[data-auto]').forEach((v) => clipObserver.observe(v));
watchClips(document);

function block(b) {
  const [k, a, c, d] = b;
  switch (k) {
    case 'label': return `<h2>${esc(a)}</h2>`;
    case 'p': return `<p>${esc(a)}</p>`;
    case 'rule': return '<hr>';
    case 'img': return `<figure><img src="${a}" alt="${esc(c)}" loading="lazy"></figure>`;
    case 'clip': return `<figure><video src="${a}" poster="${c}" muted loop playsinline preload="none" data-auto aria-label="${esc(d)}"></video></figure>`;
    case 'pair': return `<div class="case__pair">${a.map(([src, alt]) => `<img src="${src}" alt="${esc(alt)}" loading="lazy">`).join('')}</div>`;
    case 'phases': case 'personas':
      return `<div class="case__grid" style="--cols:${a.length}">${a.map(([h, p]) => `<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('')}</div>`;
    case 'list': return `<ul class="case__list">${a.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`;
    case 'close': return `<p class="case__close">${esc(a)}</p>`;
    default: return '';
  }
}

function renderCase(i) {
  const st = studies[i], n = studies.length, next = studies[(i + 1) % n];
  caseBody.innerHTML = `
    <div class="case__bar">
      <div class="case__who"><img src="media/site/info/avatar.webp" alt="" width="32" height="32"><span>Eduardo de Souza</span></div>
      <a class="case__back" href="#top" data-back>← Work</a>
    </div>
    <p class="case__kicker">Case study ${st.n} of ${String(n).padStart(2, '0')}</p>
    <p class="case__numeral" data-flip aria-hidden="true">${st.n}</p>
    <h1 id="case-title" tabindex="-1">${esc(st.title)}</h1>
    <p class="case__meta">${esc(st.meta)}</p>
    <ul class="case__strip" aria-label="Project media">${st.thumbs.map(tile).join('')}</ul>
    <hr>
    ${st.body.map(block).join('\n')}
    <a class="case__cta" href="mailto:eduardo.freire.souza@gmail.com">Get in touch →</a>
    <nav class="case__next" aria-label="Next case study">
      <p class="case__kicker">Next project</p>
      <a href="${CASE}${next.slug}" data-go="${(i + 1) % n}">${esc(next.title)} →</a>
    </nav>`;
  watchClips(caseBody);
  document.title = `${st.title}, Eduardo de Souza`;
}

// Magnetic avatar, as on the live site: a spring pulls it towards the cursor.
(() => {
  const box = $('#avatar'), img = box.querySelector('img');
  if (reduced) return;
  const p = { x: 0, y: 0, tx: 0, ty: 0 };
  let raf = 0;
  const step = () => {
    p.x += (p.tx - p.x) * 0.18; p.y += (p.ty - p.y) * 0.18;     // eased follow, settles in ~a third of a second
    img.style.transform = `translate(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px)`;
    raf = Math.abs(p.x - p.tx) + Math.abs(p.y - p.ty) > 0.05 ? requestAnimationFrame(step) : 0;
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
  box.addEventListener('mousemove', (e) => {
    const r = box.getBoundingClientRect();
    p.tx = (e.clientX - r.left - r.width / 2) * 0.4; p.ty = (e.clientY - r.top - r.height / 2) * 0.4; kick();
  });
  box.addEventListener('mouseleave', () => { p.tx = 0; p.ty = 0; kick(); });
})();

/* ======================================================================
   The cabinet
   ====================================================================== */
let gl = null;
try { gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { gl = null; }
const renderer = gl;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, 1, 0.05, 100);
const BG = new THREE.Color('#ffffff');
const rig = new THREE.Group();
scene.add(rig);

let key;
if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  scene.background = BG.clone();
  // The first build's studio: a room environment for reflections, a warm key and a cool rim.
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 1.05;
  pmrem.dispose();
  key = new THREE.DirectionalLight('#fff6ec', 1.5);
  key.position.set(-4, 6, 7);
  const rim = new THREE.DirectionalLight('#e9f0ff', 2.6);
  rim.position.set(5, 4, -6);
  scene.add(key, rim, new THREE.AmbientLight('#ffffff', 0.15));
}

/* ---------- reels: printed paper, one big numeral per study, nothing else ---------- */
const CELL_W = 420, CELL_H = Math.round(CELL_W * ((2 * Math.PI * R) / CELLS) / REEL_W);
const numeralBoxes = studies.map(() => ({ x: 0.3, y: 0.23, w: 0.4, h: 0.6 }));
function drawCell(g, y, st) {
  const w = CELL_W, h = CELL_H;
  g.save(); g.translate(0, y); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  g.fillStyle = '#f2f0ea'; g.fillRect(0, 0, w, h);
  const img = g.getImageData(0, y, w, h);
  for (let i = 0; i < img.data.length; i += 4) { const n = (Math.random() - 0.5) * 6; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n; }
  g.putImageData(img, 0, y);
  g.fillStyle = '#141414'; g.globalAlpha = 0.18; g.fillRect(0, 0, w, 2); g.fillRect(0, h - 2, w, 2);
  g.globalAlpha = 0.3;
  const m = w * 0.06, k = w * 0.02;
  for (const [px, py] of [[m, h * 0.12], [w - m, h * 0.12], [m, h * 0.88], [w - m, h * 0.88]]) { g.fillRect(px - k, py - 1, k * 2, 2); g.fillRect(px - 1, py - k, 2, k * 2); }
  g.globalAlpha = 1;
  // The numeral is set by its line box (size = line height, like the page's line-height: 1),
  // so the box measured here is the same box the case page numeral has: the shared element.
  const size = Math.round(h * 0.6), cy = h * 0.53;
  g.font = `600 ${size}px "Cal Sans"`;
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const mt = g.measureText(st.n);
  const asc = mt.fontBoundingBoxAscent ?? size * 0.8, desc = mt.fontBoundingBoxDescent ?? size * 0.2;
  const top = cy - size / 2;
  g.fillText(st.n, w / 2, top + (size - (asc + desc)) / 2 + asc);
  numeralBoxes[studies.indexOf(st)] = { x: (w / 2 - mt.width / 2) / w, y: top / h, w: mt.width / w, h: size / h };
  g.restore();
}
function reelAtlas() {
  const c = document.createElement('canvas');
  c.width = CELL_W; c.height = CELL_H * CELLS;
  const g = c.getContext('2d', { willReadFrequently: true });
  for (let k = 0; k < CELLS; k++) drawCell(g, (CELLS - 1 - k) * CELL_H, studies[k % studies.length]);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (renderer) t.anisotropy = renderer.capabilities.getMaxAnisotropy();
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
  uniform sampler2D map; uniform float uSpeed, uGlow;
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main() {
    vec2 st = vec2(1.0 - vUv.y, vUv.x);
    vec3 col = vec3(0.0);
    for (int k = -2; k <= 2; k++) col += texture2D(map, st + vec2(0.0, float(k) * uSpeed * 0.012)).rgb;
    col /= 5.0;
    float facing = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
    float shade = mix(0.35, 1.0, pow(facing, 0.8));
    gl_FragColor = vec4(col * shade * uGlow, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const cellAngle = (k) => (2 * Math.PI * (k + 0.5)) / CELLS;
const reels = REEL_XS.map((x, i) => {
  const geo = new THREE.CylinderGeometry(R, R, REEL_W - 0.02, 96, 1, true);
  geo.rotateZ(Math.PI / 2);
  const mat = new THREE.ShaderMaterial({ vertexShader: reelVert, fragmentShader: reelFrag,
    uniforms: { map: { value: null }, uSpeed: { value: 0 }, uGlow: { value: 1 } } });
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
  return { mesh, mat, angle, from: angle, to: angle, t0: 0, dur: 1, spinning: false, stopT: 0, vEnd: 0 };
});

/* ---------- the shell and lever: the first instrument cabinet's builder ---------- */
let cabinet = null, lever = null, ready = false;
const fontReady = document.fonts.load('600 80px "Cal Sans"').catch(() => {});
async function loadShell() {
  await fontReady;
  cabinet = buildCabinet(renderer, CABINET, COLORS, studies.length);
  rig.add(cabinet.group);
  lever = createLever({ materials: cabinet.materials, accent: COLORS.accent, spec: { knob: 'ball', guard: 'none' } });
  rig.add(lever.pivot);
  reels.forEach((r) => { r.mat.uniforms.map.value = reelAtlas(); });
  ready = true;
}
const setLed = (i) => cabinet?.setLed(i);

/* ---------- framing ---------- */
const target = new THREE.Vector3(CORE.frame.cx, CORE.frame.cy, 0);
const camBase = new THREE.Vector3(), lookBase = new THREE.Vector3();
let lastW = 0, lastH = 0;
let restYaw = -0.32;
onGridChange = () => { if (renderer) { resize(true); yaw = restYaw; } };
function resize(force = false) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h || (!force && w === lastW && h === lastH)) return;
  lastW = w; lastH = h;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
  if (document.documentElement.dataset.grid === 'machine') {
    // The hero is the machine: nearly front-on, big, its feet near the bottom edge,
    // so the name and intro float over the upper face. Phone and desktop frame it differently.
    const phone = camera.aspect < 0.9;
    const fitH = phone ? 0 : 4.15, fitW = phone ? 3.95 : 0;
    const dist = Math.max(fitH / 2 / t, fitW / 2 / (t * camera.aspect));
    const viewH = 2 * t * dist;
    const floor = phone ? -0.05 : 0.3;                // world y that sits at the bottom edge
    const cy = floor + viewH / 2;
    camBase.set(CORE.frame.cx + dist * 0.07, cy + dist * 0.03, dist);
    lookBase.set(CORE.frame.cx, cy, 0);
    restYaw = -0.14;
  } else {
    // Fit the cabinet and lever with a little air, turned to show its side.
    const fitH = CORE.frame.h + 0.75, fitW = CORE.frame.w + (camera.aspect < 0.8 ? 0.5 : 1.1);
    const dist = Math.max(fitH / 2 / t, fitW / 2 / (t * camera.aspect)) * 1.08;
    camBase.set(target.x + dist * 0.18, target.y + dist * 0.12, dist);
    lookBase.set(target.x, target.y - 0.12, 0);
    restYaw = -0.32;
  }
  camera.updateProjectionMatrix();
}

/* ---------- drag to turn, drag the lever to pull ---------- */
let yaw = -0.32, yawVel = 0, dragging = false, lastX = 0, idle = 0;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function hitLever(e) {
  if (!lever) return false;
  const r = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray.intersectObject(lever.hit, false).length > 0 || ray.intersectObject(lever.knob, false).length > 0;
}
const lv = { held: false, y0: 0, fired: false };
const pointer = { x: 0, y: 0, t: -1e9 };
if (renderer) {
  canvas.addEventListener('pointerdown', (e) => {
    if (view.blend > 0.001) return;
    canvas.setPointerCapture(e.pointerId);
    if (!reduced && hitLever(e)) { lv.held = true; lv.y0 = e.clientY; lv.fired = false; return; }
    dragging = true; lastX = e.clientX;
  });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1; pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1; pointer.t = performance.now();
    if (lv.held) {
      // Drag down to pull. Past 80% of the travel it fires, like a real catch.
      lever.drag(THREE.MathUtils.clamp((e.clientY - lv.y0) * 0.0065, 0, 1));
      if (!lv.fired && lever.theta > 0.8) { lv.fired = true; pull(true); }
      return;
    }
    if (dragging) { yawVel = (e.clientX - lastX) * 0.006; yaw += yawVel; lastX = e.clientX; idle = 0; return; }
    if (e.pointerType === 'mouse') canvas.style.cursor = hitLever(e) ? 'ns-resize' : '';
  });
  const release = () => { dragging = false; if (lv.held) { lv.held = false; lever.release(); } };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('dblclick', () => pull());
}

/* ======================================================================
   The sequence: the first instrument zoom, as it was.
   Pull, the reels land, a beat, the words fade, the camera dollies square
   into the middle reel (one number, `blend`, distance in log space), then
   the canvas fades while the reel numeral flies to the case page's numeral.
   No shake, no lights down, no camera roll.
   ====================================================================== */
let busy = false, last = -1, landed = -1, openStudy = -1, openedFromMachine = false;
const seq = { timers: [] };
const clearSeq = () => { seq.timers.forEach(clearTimeout); seq.timers = []; };
const later = (fn, ms) => seq.timers.push(setTimeout(fn, ms));

// Motion tokens from the first build (js/tokens.js).
const DUR = { holdOnWin: 620, heroOut: 220, dolly: 1300, pullBack: 1050, canvasFade: 260, flip: 820, stagger: 70, reveal: 680, pageOut: 280 };
const EASE = { push: [0.72, 0, 0.16, 1], pull: [0.3, 0, 0.12, 1], flip: [0.6, 0, 0.18, 1], standard: [0.2, 0, 0, 1], settle: [0.16, 1, 0.3, 1], exit: [0.5, 0, 0.75, 0] };
const css = (e) => `cubic-bezier(${e.join(',')})`;
function bezier([x1, y1, x2, y2]) {
  // CSS cubic-bezier as a function of time: solve x(u) = t by Newton, return y(u).
  const cx = (u) => 3 * x1 * u * (1 - u) ** 2 + 3 * x2 * u * u * (1 - u) + u ** 3;
  const cy = (u) => 3 * y1 * u * (1 - u) ** 2 + 3 * y2 * u * u * (1 - u) + u ** 3;
  const dx = (u) => 3 * x1 * (1 - u) ** 2 + 6 * (x2 - x1) * u * (1 - u) + 3 * (1 - x2) * u * u;
  return (t) => { let u = t; for (let i = 0; i < 6; i++) { const d = dx(u); if (Math.abs(d) < 1e-6) break; u -= (cx(u) - t) / d; u = Math.min(1, Math.max(0, u)); } return cy(u); };
}
const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// blend: 0 is the machine framed in the hero, 1 is nose to nose with the middle reel.
const view = { blend: 0, tween: null };
function tweenBlend(to, dur, ease) {
  return new Promise((resolve) => {
    if (reduced) { view.blend = to; view.tween = null; resolve(true); return; }
    view.tween = { from: view.blend, to, t0: performance.now(), dur, fn: bezier(ease), resolve };
  });
}

function pull(byHand = false) {
  if (busy || !ready || openStudy >= 0 || view.blend > 0.001) return;
  busy = true; pullBtn.disabled = true; result.textContent = ''; landed = -1;
  clearSeq();
  setLed(-1);
  if (!byHand) lever.pull();
  let s; do { s = Math.floor(Math.random() * studies.length); } while (s === last && studies.length > 1);
  last = s;
  const now = performance.now();
  reels.forEach((r, i) => {
    const base = cellAngle(s + (Math.random() < 0.5 ? 0 : studies.length));
    const turns = reduced ? 1 : 3 + i;
    r.from = r.angle; r.to = base + Math.PI * 2 * Math.ceil((r.angle - base) / (Math.PI * 2) + turns);
    r.t0 = now + (reduced ? 0 : 160); r.dur = reduced ? 300 : 1300 + i * 380;
    r.spinning = true; r.stopT = 0;
    r.vEnd = 0.15 * (r.to - r.from) / (r.dur / 1000);
  });
  later(() => {
    const st = studies[s];
    result.textContent = `Landed on ${st.n}, ${st.title}. Opening the case study.`;
    landed = s; busy = false;
    later(() => zoomIn(s), reduced ? 150 : DUR.holdOnWin);
  }, reduced ? 350 : 1300 + 2 * 380 + 300);
}

/* The stage leaves the page: fixed at its own rect, then eased out to the full viewport. */
function expandStage() {
  const r = slot.getBoundingClientRect();
  Object.assign(stage.style, { top: `${r.top}px`, left: `${r.left}px`, width: `${r.width}px`, height: `${r.height}px` });
  stage.classList.add('is-fixed');
  document.body.classList.add('is-locked');
  stage.getBoundingClientRect();                       // commit the start rect before the transition
  stage.classList.add('is-full');
  Object.assign(stage.style, { top: '0px', left: '0px', width: '100vw', height: '100dvh' });
}
function collapseStage(done) {
  const r = slot.getBoundingClientRect();
  Object.assign(stage.style, { top: `${r.top}px`, left: `${r.left}px`, width: `${r.width}px`, height: `${r.height}px` });
  const end = () => {
    stage.classList.remove('is-fixed', 'is-full');
    stage.removeAttribute('style');
    done?.();
  };
  if (reduced) end(); else setTimeout(end, 720);
}

const heroBits = [...document.querySelectorAll('.hero__intro, .machine-bar')];
const fadeHero = (show) => heroBits.map((el) => el.animate(show
  ? [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }]
  : [{ opacity: 1 }, { opacity: 0 }], { duration: show ? DUR.reveal : DUR.heroOut, easing: css(show ? EASE.settle : EASE.exit), fill: show ? 'none' : 'forwards' }).finished);

async function zoomIn(i) {
  openedFromMachine = true;
  if (reduced) { showCase(i); return; }
  fadeHero(false);
  expandStage();
  await tweenBlend(1, DUR.dolly, EASE.push);
  if (view.blend >= 1) showCase(i, { fromMachine: true });
}

function setReelsTo(i) {
  reels.forEach((r) => { r.spinning = false; r.angle = cellAngle(i); r.stopT = 0; r.mat.uniforms.uSpeed.value = 0; });
  setLed(i);
  landed = i; last = i;
}

// Screen rectangle of the middle reel's numeral: the shared element.
const tmpV = new THREE.Vector3();
function heroRect(i) {
  applyCamera();
  rig.updateMatrixWorld(true);
  camera.updateMatrixWorld();
  const b = numeralBoxes[i], { cellArc } = CORE;
  const a0 = (0.5 - b.y) * cellArc / R, a1 = (0.5 - b.y - b.h) * cellArc / R;
  const r = canvas.getBoundingClientRect();
  const pts = [[-REEL_W / 2 + b.x * REEL_W, a0], [-REEL_W / 2 + (b.x + b.w) * REEL_W, a1]].map(([x, a]) => {
    tmpV.set(x, WIN_Y + R * Math.sin(a), REEL_Z + R * Math.cos(a));
    rig.localToWorld(tmpV).project(camera);
    return { x: r.left + (tmpV.x * 0.5 + 0.5) * r.width, y: r.top + (-tmpV.y * 0.5 + 0.5) * r.height };
  });
  return { left: pts[0].x, top: pts[0].y, width: pts[1].x - pts[0].x, height: pts[1].y - pts[0].y };
}
function flipTransform(from, to) {
  const k = from.height / to.height;
  const dx = from.left + from.width / 2 - (to.left + to.width / 2), dy = from.top + from.height / 2 - (to.top + to.height / 2);
  return `translate(${dx}px, ${dy}px) scale(${k})`;
}

let caseCovers = false;
function showCase(i, { push = true, swap = false, quick = false, fromMachine = false } = {}) {
  const url = `${location.pathname}${location.search}${CASE}${studies[i].slug}`;
  if (push && (swap || openStudy >= 0)) history.replaceState({ study: i }, '', url);
  else if (push) history.pushState({ study: i }, '', url);
  const go = () => {
    renderCase(i); openStudy = i;
    casePage.hidden = false; casePage.scrollTop = 0;
    document.body.classList.add('is-locked');
    casePage.querySelector('#case-title').focus({ preventScroll: true });
    if (renderer && !fromMachine) setReelsTo(i);
    if (fromMachine && renderer) {
      // The page arrives over the machine: the background fades in, the numeral flies from the reel, the rest settles.
      casePage.classList.add('is-in', 'is-quick');
      const numeral = caseBody.querySelector('[data-flip]');
      numeral.animate([{ transform: flipTransform(heroRect(i), numeral.getBoundingClientRect()) }, { transform: 'none' }],
        { duration: DUR.flip, easing: css(EASE.flip) });
      casePage.animate([{ backgroundColor: 'rgba(255,255,255,0)' }, { backgroundColor: '#ffffff' }],
        { duration: DUR.canvasFade, easing: css(EASE.standard) }).finished.then(() => { caseCovers = true; });
      [...caseBody.children].filter((el) => !el.hasAttribute('data-flip')).forEach((el, k) => el.animate(
        [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
        { duration: DUR.reveal, delay: DUR.canvasFade + Math.min(k, 6) * DUR.stagger, easing: css(EASE.settle), fill: 'backwards' }));
      return;
    }
    casePage.classList.toggle('is-quick', quick || reduced);
    requestAnimationFrame(() => requestAnimationFrame(() => { casePage.classList.add('is-in'); caseCovers = true; }));
  };
  if (swap && !reduced) { casePage.classList.remove('is-in'); setTimeout(go, 200); } else go();
}

let restoreFocus = null;
async function closeCase() {
  if (openStudy < 0) return;
  const i = openStudy, fromMachine = openedFromMachine && renderer && !reduced && view.blend >= 1;
  openStudy = -1; openedFromMachine = false; caseCovers = false;
  document.title = 'Eduardo de Souza, Product Design Manager';
  const done = () => { casePage.hidden = true; casePage.classList.remove('is-in'); caseBody.innerHTML = ''; };
  if (fromMachine) {
    // Reverse: the words leave, the numeral flies back onto the reel, the canvas shows again, the camera pulls out.
    casePage.scrollTop = 0;
    const numeral = caseBody.querySelector('[data-flip]');
    [...caseBody.children].filter((el) => el !== numeral).forEach((el) => el.animate([{ opacity: 1 }, { opacity: 0 }],
      { duration: DUR.pageOut, easing: css(EASE.exit), fill: 'forwards' }));
    const fly = numeral.animate([{ transform: 'none' }, { transform: flipTransform(heroRect(i), numeral.getBoundingClientRect()) }],
      { duration: DUR.flip, easing: css(EASE.flip), fill: 'forwards' }).finished;
    await casePage.animate([{ backgroundColor: '#ffffff' }, { backgroundColor: 'rgba(255,255,255,0)' }],
      { duration: DUR.canvasFade, delay: DUR.pageOut, easing: css(EASE.standard), fill: 'forwards' }).finished;
    await fly;
    done();
    await tweenBlend(0, DUR.pullBack, EASE.pull);
    collapseStage(() => {
      document.body.classList.remove('is-locked');
      pullBtn.disabled = false;
      fadeHero(true);
      heroBits.forEach((el) => el.getAnimations().forEach((a) => { if (a.effect?.getComputedTiming().fill === 'forwards') a.cancel(); }));
      pullBtn.focus({ preventScroll: true });
    });
    return;
  }
  casePage.classList.add('is-quick');
  casePage.classList.remove('is-in');
  setTimeout(done, 220);
  view.blend = 0; view.tween = null;
  if (stage.classList.contains('is-fixed')) collapseStage();
  heroBits.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
  document.body.classList.remove('is-locked');
  pullBtn.disabled = false;
  (restoreFocus ?? pullBtn).focus({ preventScroll: true });
}

document.addEventListener('click', (e) => {
  const open = e.target.closest('[data-open]');
  if (open) { e.preventDefault(); restoreFocus = open; openedFromMachine = false; showCase(Number(open.dataset.open), { quick: true }); return; }
  const go = e.target.closest('[data-go]');
  if (go) { e.preventDefault(); openedFromMachine = false; showCase(Number(go.dataset.go), { swap: true }); if (renderer) { view.blend = 0; collapseStage(); } return; }
  if (e.target.closest('[data-back]')) {
    e.preventDefault();
    if (history.state?.study !== undefined) history.back();
    else { history.replaceState(null, '', location.pathname + location.search); closeCase(); }
  }
});

addEventListener('popstate', () => {
  const slug = location.hash.startsWith(CASE) ? location.hash.slice(CASE.length) : null;
  const i = slug ? studies.findIndex((s) => s.slug === slug) : -1;
  if (i >= 0) showCase(i, { push: false, swap: openStudy >= 0, quick: true });
  else closeCase();
});

pullBtn.addEventListener('click', () => pull());
const stageInView = { on: false };
new IntersectionObserver(([e]) => { stageInView.on = e.intersectionRatio > 0.6; }, { threshold: [0, 0.6, 1] }).observe(slot);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && openStudy >= 0) { casePage.querySelector('[data-back]')?.click(); return; }
  // Space pulls only while the machine fills the view and nothing else has focus, so it still scrolls elsewhere.
  if (e.key === ' ' && e.target === document.body && stageInView.on && openStudy < 0) { e.preventDefault(); pull(); }
});

/* ---------- camera from blend ---------- */
const dir0 = new THREE.Vector3(), dir1 = new THREE.Vector3(0, 0, 1), dirT = new THREE.Vector3();
const inTarget = new THREE.Vector3(), tgt = new THREE.Vector3();
function insidePose(i) {
  // Close enough that the reel face covers the screen, never so close that the numeral crops.
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2), b = numeralBoxes[Math.max(0, i)];
  const { cellArc } = CORE, reelFront = PLATE_FRONT - 0.05;
  const cover = Math.min(cellArc / (2 * t), REEL_W / (2 * t * camera.aspect)) * 0.98;
  const fit = Math.max((b.h * cellArc) / (2 * t * 0.86), (b.w * REEL_W) / (2 * t * camera.aspect * 0.86));
  inTarget.set(0, WIN_Y + cellArc * (0.5 - (b.y + b.h / 2)), reelFront);
  return Math.max(cover, fit);
}
function applyCamera() {
  const b = view.blend;
  const d0 = camBase.distanceTo(lookBase), d1 = insidePose(landed);
  dir0.subVectors(camBase, lookBase).normalize();
  const k = smoothstep(0, 1, b);
  const dist = Math.exp(Math.log(d0) + (Math.log(d1) - Math.log(d0)) * b);
  tgt.lerpVectors(lookBase, inTarget, k);
  dirT.lerpVectors(dir0, dir1, k).normalize();
  camera.position.copy(tgt).addScaledVector(dirT, dist);
  camera.lookAt(tgt);
  // The machine squares up to the camera on the way in.
  rig.rotation.y = (yaw + (rig.userData.leanY ?? 0)) * (1 - smoothstep(0, 0.8, b));
  // Glass, payline and shading leave as the camera passes through them.
  if (cabinet) {
    const through = 1 - smoothstep(0.55, 0.9, b);
    cabinet.glass.material.opacity = 0.12 * through;
    cabinet.payline.material.opacity = through;
    cabinet.marks.forEach((m) => { m.visible = through > 0.01; });
    cabinet.shades.forEach((m) => { m.visible = through > 0.01; m.material.opacity = through; });
    cabinet.sweep.visible = through > 0.01;
  }
}

/* ---------- loop ---------- */
const clock = new THREE.Clock();
let stageVisible = true;
new IntersectionObserver(([e]) => { stageVisible = e.isIntersecting; }, { threshold: 0 }).observe(stage);

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (view.tween) {
    const tw = view.tween, t = Math.min(1, (now - tw.t0) / tw.dur);
    view.blend = tw.from + (tw.to - tw.from) * tw.fn(t);
    if (t >= 1) { view.tween = null; tw.resolve(true); }
  }
  // Nothing to draw: the machine is scrolled away, or a case page covers it.
  if ((!stageVisible && !stage.classList.contains('is-fixed')) || (caseCovers && !view.tween && !busy)) return;
  resize();

  if (!dragging) {
    yawVel *= 0.92; yaw += yawVel; idle += dt;
    if (!reduced && idle > 2.5) yaw += (restYaw + Math.sin(now / 3200) * (restYaw > -0.2 ? 0.05 : 0.12) - yaw) * 0.01;
    yaw = THREE.MathUtils.clamp(yaw, -1.1, 1.1);
  }
  // Pointer drift: the machine leans a touch towards the cursor at rest.
  const leanOn = !reduced && now - pointer.t < 4000 && !dragging && view.blend === 0;
  rig.userData.leanY = (rig.userData.leanY ?? 0) + ((leanOn ? pointer.x * 0.1 : 0) - (rig.userData.leanY ?? 0)) * Math.min(1, dt * 3);
  if (lever) lever.update(dt);

  for (const r of reels) {
    if (r.spinning) {
      const t = (now - r.t0) / r.dur;
      if (t >= 0) {
        const k = Math.min(t, 1), prev = r.angle;
        const ek = reduced ? 1 - Math.pow(1 - k, 3.2) : 0.85 * (1 - Math.pow(1 - k, 3.2)) + 0.15 * k;
        r.angle = r.from + (r.to - r.from) * ek;
        r.mat.uniforms.uSpeed.value = Math.min(Math.abs(r.angle - prev) * 6, 1.2);
        if (k >= 1) { r.spinning = false; r.mat.uniforms.uSpeed.value = 0; r.stopT = now; }
      }
    }
    // Each reel settles on its stop with a small bounce.
    const e = r.stopT ? (now - r.stopT) / 1000 : 9;
    r.mesh.rotation.x = r.angle + (!reduced && e < 1.5 ? (r.vEnd / 22) * Math.exp(-e * 6) * Math.sin(e * 22) : 0);
  }

  // The lamps run while spinning; the landed one holds.
  const lamp = busy && !reduced ? Math.floor(now / 110) % CORE.indicators.xs.length : landed;
  if (cabinet && cabinet.led !== lamp) setLed(lamp);
  if (!reduced && cabinet && view.blend === 0) { const t = (now % 7400) / 1800; cabinet.sweep.material.opacity = t < 1 ? 0.5 : 0; cabinet.sweep.material.map.offset.x = t < 1 ? 0.8 - t * 1.6 : 0; }

  applyCamera();
  renderer.render(scene, camera);
}

/* ---------- start ---------- */
function deepLink() {
  const slug = location.hash.startsWith(CASE) ? location.hash.slice(CASE.length) : null;
  const i = slug ? studies.findIndex((s) => s.slug === slug) : -1;
  if (i >= 0) { history.replaceState(null, '', location.pathname + location.search); showCase(i, { quick: true }); }
}
if (renderer) {
  loadShell().then(() => { resize(); yaw = restYaw; requestAnimationFrame(frame); deepLink(); }).catch((err) => {
    console.error(err); stage.hidden = true; pullBtn.disabled = true; deepLink();
  });
} else {
  // No WebGL: the machine steps aside and the work list carries the site.
  slot.hidden = true; pullBtn.closest('.machine-bar').hidden = true; deepLink();
}
