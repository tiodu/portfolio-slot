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
const { R, reelW: REEL_W, winW: WIN_W, winH: WIN_H, winY: WIN_Y, plateFront: PLATE_FRONT, reelZ: REEL_Z, reelXs: REEL_XS, cells: CELLS } = CORE;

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
const BG = new THREE.Color('#ffffff'), BG_DARK = new THREE.Color('#111111');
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
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `600 ${Math.round(h * 0.6)}px "Cal Sans"`;
  g.fillText(st.n, w / 2, h * 0.53);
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
const camNear = new THREE.Vector3(0, WIN_Y, PLATE_FRONT + 1.1), lookNear = new THREE.Vector3(0, WIN_Y, 0);
const camTmp = new THREE.Vector3(), lookTmp = new THREE.Vector3();
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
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
  // The zoom ends with the reel window filling the frame, whatever the screen shape.
  camNear.z = PLATE_FRONT + Math.max((WIN_H * 1.5) / 2 / t, (WIN_W * 1.08) / 2 / (t * camera.aspect));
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
const squash = { x: 0, v: 0 }, rock = { x: 0, v: 0 };
const pointer = { x: 0, y: 0, t: -1e9 };
if (renderer) {
  canvas.addEventListener('pointerdown', (e) => {
    if (seq.zoomTarget) return;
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
   The sequence: pull, rumble, clunk x3, lights down, zoom, page
   ====================================================================== */
let busy = false, last = -1, landed = -1, openStudy = -1, openedFromMachine = false;
const seq = { dim: 0, dimTarget: 0, zoom: 0, zoomTarget: 0, timers: [], pending: -1 };
const clearSeq = () => { seq.timers.forEach(clearTimeout); seq.timers = []; };
const later = (fn, ms) => seq.timers.push(setTimeout(fn, ms));

function pull(byHand = false) {
  if (busy || !ready || openStudy >= 0) return;
  busy = true; pullBtn.disabled = true; result.textContent = ''; landed = -1;
  clearSeq(); seq.dimTarget = 0; seq.zoomTarget = 0;
  setLed(-1);
  if (!byHand) lever.pull();
  if (!reduced) { squash.v = -2.2; rock.v = -0.7; }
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
    later(() => { seq.dimTarget = 1; }, reduced ? 0 : 250);
    later(() => zoomIn(s), reduced ? 150 : 1000);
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

function zoomIn(i) {
  openedFromMachine = true;
  expandStage();
  seq.zoomTarget = 1; seq.pending = i;
}

function setReelsTo(i) {
  reels.forEach((r) => { r.spinning = false; r.angle = cellAngle(i); r.stopT = 0; r.mat.uniforms.uSpeed.value = 0; });
  setLed(i);
  landed = i; last = i;
}

function showCase(i, { push = true, swap = false, quick = false } = {}) {
  const url = `${location.pathname}${location.search}${CASE}${studies[i].slug}`;
  if (push && (swap || openStudy >= 0)) history.replaceState({ study: i }, '', url);
  else if (push) history.pushState({ study: i }, '', url);
  const go = () => {
    renderCase(i); openStudy = i;
    casePage.hidden = false; casePage.scrollTop = 0;
    casePage.classList.toggle('is-quick', quick || reduced);
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => requestAnimationFrame(() => casePage.classList.add('is-in')));
    casePage.querySelector('#case-title').focus({ preventScroll: true });
    if (renderer) setReelsTo(i);
  };
  if (swap && !reduced) { casePage.classList.remove('is-in'); setTimeout(go, 200); } else go();
}

let restoreFocus = null;
function closeCase() {
  if (openStudy < 0) return;
  const fromMachine = openedFromMachine;
  openStudy = -1; openedFromMachine = false;
  casePage.classList.add('is-quick');
  casePage.classList.remove('is-in');
  document.title = 'Eduardo de Souza, Product Design Manager';
  setTimeout(() => { casePage.hidden = true; caseBody.innerHTML = ''; }, 220);
  if (fromMachine && renderer) {
    // Reverse the trip: dolly out of the window, lights up, then the stage settles back into the page.
    seq.zoomTarget = 0; seq.dimTarget = 0;
    later(() => collapseStage(() => { document.body.classList.remove('is-locked'); pullBtn.disabled = false; pullBtn.focus({ preventScroll: true }); }), reduced ? 0 : 700);
  } else {
    document.body.classList.remove('is-locked');
    pullBtn.disabled = false;
    (restoreFocus ?? pullBtn).focus({ preventScroll: true });
  }
}

document.addEventListener('click', (e) => {
  const open = e.target.closest('[data-open]');
  if (open) { e.preventDefault(); restoreFocus = open; openedFromMachine = false; showCase(Number(open.dataset.open), { quick: true }); return; }
  const go = e.target.closest('[data-go]');
  if (go) { e.preventDefault(); showCase(Number(go.dataset.go), { swap: true }); return; }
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
  if (e.key === 'Escape' && (seq.dimTarget || seq.zoomTarget) && openStudy < 0) { clearSeq(); seq.dimTarget = 0; if (seq.zoomTarget) { seq.zoomTarget = 0; seq.pending = -1; collapseStage(() => document.body.classList.remove('is-locked')); } return; }
  // Space pulls only while the machine fills the view and nothing else has focus, so it still scrolls elsewhere.
  if (e.key === ' ' && e.target === document.body && stageInView.on && openStudy < 0) { e.preventDefault(); pull(); }
});

/* ---------- loop ---------- */
const clock = new THREE.Clock();
let stageVisible = true;
new IntersectionObserver(([e]) => { stageVisible = e.isIntersecting; }, { threshold: 0 }).observe(stage);

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05);
  // Nothing to draw: the machine is scrolled away, or a case page covers it fully.
  if ((!stageVisible && !stage.classList.contains('is-fixed')) || (openStudy >= 0 && casePage.classList.contains('is-in') && seq.zoom >= 1 && !busy)) return;
  resize();

  if (!dragging) {
    yawVel *= 0.92; yaw += yawVel; idle += dt;
    if (!reduced && idle > 2.5) yaw += (restYaw + Math.sin(now / 3200) * (restYaw > -0.2 ? 0.05 : 0.12) - yaw) * 0.01;
    yaw = THREE.MathUtils.clamp(yaw, -1.1, 1.1);
  }
  if (seq.zoomTarget) yaw += (0 - yaw) * Math.min(1, dt * 3);
  const leanOn = !reduced && now - pointer.t < 4000 && !dragging && seq.zoom === 0;
  const lean = rig.userData.lean ?? (rig.userData.lean = { x: 0, y: 0 });
  lean.y += ((leanOn ? pointer.x * 0.14 : 0) - lean.y) * Math.min(1, dt * 3);
  lean.x += ((leanOn ? pointer.y * 0.03 : 0) - lean.x) * Math.min(1, dt * 3);
  rig.rotation.y = yaw + lean.y;
  if (!reduced) { rock.v += (-120 * rock.x - 9 * rock.v) * dt; rock.x += rock.v * dt; } else rock.x = 0;
  rig.rotation.x = lean.x + rock.x;
  const hum = reduced ? 0 : reels.reduce((a, r) => a + r.mat.uniforms.uSpeed.value, 0) * 0.006;
  rig.position.x = hum * Math.sin(now * 0.091) + hum * 0.6 * Math.sin(now * 0.153);
  rig.position.z = hum * 0.7 * Math.sin(now * 0.117);
  rig.rotation.z = hum * 0.5 * Math.sin(now * 0.083);

  if (lever) {
    lever.update(dt);
  }
  if (!reduced) {
    squash.v += (-260 * squash.x - 13 * squash.v) * dt; squash.x += squash.v * dt;
    const q = THREE.MathUtils.clamp(squash.x * 0.22, -0.05, 0.05);
    rig.scale.set(1 - q * 0.5, 1 + q, 1 - q * 0.5);
  }

  for (const r of reels) {
    if (r.spinning) {
      const t = (now - r.t0) / r.dur;
      if (t >= 0) {
        const k = Math.min(t, 1), prev = r.angle;
        const ek = reduced ? 1 - Math.pow(1 - k, 3.2) : 0.85 * (1 - Math.pow(1 - k, 3.2)) + 0.15 * k;
        r.angle = r.from + (r.to - r.from) * ek;
        r.mat.uniforms.uSpeed.value = Math.min(Math.abs(r.angle - prev) * 6, 1.2);
        if (k >= 1) {
          r.spinning = false; r.mat.uniforms.uSpeed.value = 0; r.stopT = now;
          if (!reduced) { const lastReel = reels.indexOf(r) === reels.length - 1; squash.v -= lastReel ? 1.6 : 0.9; rock.v += lastReel ? 0.45 : 0.25; }
        }
      }
    }
    const e = r.stopT ? (now - r.stopT) / 1000 : 9;
    r.mesh.rotation.x = r.angle + (!reduced && e < 1.5 ? (r.vEnd / 22) * Math.exp(-e * 6) * Math.sin(e * 22) : 0);
  }

  // Lamps flicker while spinning; the landed one holds.
  const lamp = busy && !reduced ? Math.floor(now / 110) % CORE.indicators.xs.length : landed;
  if (cabinet && cabinet.led !== lamp) setLed(lamp);

  // Lights down: the room goes dark and only the reels stay lit.
  seq.dim += (seq.dimTarget - seq.dim) * (reduced ? 1 : Math.min(1, dt * 5));
  const lightK = 1 - 0.9 * seq.dim;
  scene.environmentIntensity = 1.05 * lightK; key.intensity = 1.5 * lightK;
  scene.background.copy(BG).lerp(BG_DARK, seq.dim);
  reels.forEach((r) => (r.mat.uniforms.uGlow.value = 1 + seq.dim * 0.15));
  if (!reduced && cabinet) { const t = (now % 7000) / 1800; cabinet.sweep.material.opacity = t < 1 ? 0.5 : 0; cabinet.sweep.material.map.offset.x = t < 1 ? 0.8 - t * 1.6 : 0; }

  // Zoom: dolly into the window with a slight (~16 deg) twist; the page fades up near the end.
  const zStep = dt / (reduced ? 0.3 : 1.5);
  seq.zoom = seq.zoomTarget ? Math.min(1, seq.zoom + zStep) : Math.max(0, seq.zoom - zStep * 1.4);
  const ze = reduced ? 0 : easeInOut(seq.zoom);
  camTmp.lerpVectors(camBase, camNear, ze); lookTmp.lerpVectors(lookBase, lookNear, ze);
  camera.position.copy(camTmp); camera.lookAt(lookTmp); camera.rotateZ(ze * 0.28);
  if (seq.zoomTarget && seq.zoom > 0.82 && openStudy < 0 && seq.pending >= 0) { const i = seq.pending; seq.pending = -1; showCase(i); }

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
