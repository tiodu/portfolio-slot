/*
 * Concept: one camera, one number.
 * The whole home to case study move is driven by a single value, `blend`:
 * 0 is the machine framed on the home page, 1 is the camera nose to nose
 * with the middle reel. Every frame the camera, the machine's turn, the
 * glass and the payline are all derived from blend. Tweening one number
 * is easy to interrupt: start the next tween from wherever blend is now.
 *
 * Distance is interpolated in log space, so the dolly reads as a steady
 * push at every scale instead of rushing at the start.
 *
 * Concept: subscribe, do not copy.
 * The stage listens for "themechange" instead of keeping the colours it
 * read at start-up. When the machine is idle it loads the new theme's
 * assets, throws the old cabinet, reels and lever away (dispose), reads
 * the colours again and builds new ones from the theme's cabinet spec,
 * carrying the reels' positions and the lit indicator across.
 *
 * Concept: pay before the animation, not during it.
 * Building a cabinet means drawing textures, compiling shaders and
 * uploading both, far more than one frame's worth of work. A page that
 * flips between two cabinets (colorsOf) keeps both: prepare() builds the
 * second one in small steps while nothing moves, and draws it once into a
 * single hidden pixel, so the flip itself only swaps two finished objects.
 */
import * as THREE from 'three';
import { buildCabinet, cabinetFrame, CORE } from './cabinet.js';
import { createReels } from './reels.js';
import { pixelBox } from '../pixel-digits.js';
import { createLever } from './lever.js';
import { readColors, cellTextures, blurStrip, repaintAll } from './textures.js';
import { createStudio } from './studio.js';
import { createField } from './field.js';
import { ensureThemeAssets } from './assets.js';
import { themes, currentTheme } from '../themes.js';
import { addTick, tween, lerp, clamp, smoothstep, animate } from '../motion.js';
import { dur, easeFn } from '../tokens.js';

const FOV = 26;
const HOME_YAW = -0.3;    // three-quarter view, lever side towards you
const FLOOR_ROOM = 0.25;  // below the slot, in slot heights: the floor glow and the landing rings

/* canRebuild: the app can hold a theme rebuild back (say, while a landed
   case study is about to open). The stage also waits for its own idle. */
/* cabinet: per-page overrides on top of the theme's cabinet spec, slot by
   slot (the column home uses it to drop the printed text). Pass a function
   of the theme when the overrides belong to one cabinet only. */
/* initialTheme: a page can choose the cabinet itself (the column home picks
   one by light or dark mode) instead of the site theme switcher. */
/* canAttract: the app can hold the idle life (the shuffle nudge, the lever
   hint) back. Without it a landed result could shuffle one face on before
   its case study opens, so the reels and the page disagree. */
/* roomOf: (study) => { paper, ink }, the colour a case study brings along
   (setRoom). While it shows, the canvas is clear and the page paints behind. */
/* colorsOf: (theme) => colours. Pass it when each cabinet's colours are fixed
   and known up front: the stage then keeps every cabinet it builds, and
   prepare() can build one before it is needed. Without it a swap reads the
   page's colours at that moment and throws the old cabinet away. */
export async function createStage({ mount, slot, studies, onLeverPull, onReelStop, canRebuild = () => true, canAttract = canRebuild, cabinet: overrides = {}, initialTheme = null, colorsOf = null, roomOf = null }) {
  let theme = initialTheme ?? themes[currentTheme()];
  await ensureThemeAssets(theme);
  let colors = colorsOf?.(theme) ?? readColors();
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  // The page's paper behind the machine: painted, or left clear when the paper has a texture.
  let room = null;             // { study, on: how lit each reel is } while a case study's colour shows
  const clearTo = (c) => renderer.setClearColor(c.bg, room ? 0 : c.bgAlpha);
  clearTo(colors);
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  mount.appendChild(canvas);

  const scene = new THREE.Scene();
  // The reflections and lamps, chosen by the theme (theme.studio).
  const studio = createStudio(renderer, scene);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 80);

  // Octagon rings across the floor, for a cabinet that lands hard (theme.field).
  // In the scene, not on the machine: the floor stays put while the cabinet rocks.
  const impact = createField({ from: 1.5, to: 5.4, band: 0.17, edge: 90 * renderer.getPixelRatio() });
  impact.mesh.rotation.order = 'YXZ';   // lie flat first, then turn with the cabinet
  impact.mesh.rotation.x = -Math.PI / 2;
  impact.mesh.position.y = 0.006;
  scene.add(impact.mesh);

  // Build the object.
  const machine = new THREE.Group();
  scene.add(machine);
  // The same rings, small and upright, where you tap the cabinet's body. On
  // the machine, so they turn with it, and drawn over it like a barrier.
  const barrier = createField({ rings: 2, gap: 0.12, life: 0.5, from: 0.12, to: 0.85, band: 0.06 });
  barrier.mesh.material.depthTest = false;
  barrier.mesh.renderOrder = 2;
  machine.add(barrier.mesh);
  if (studies.length * 2 !== CORE.cells) {
    throw new Error(`The reels have ${CORE.cells} cells (each study twice), so they show ${CORE.cells / 2} studies, not ${studies.length}.`);
  }
  let cabinet, cells, reels, lever;
  // One cabinet from the theme's spec, with the core's reels and lever on it.
  function specOf(theme) {
    const spec = { ...theme.cabinet };
    const extra = typeof overrides === 'function' ? overrides(theme) : overrides;
    for (const [k, v] of Object.entries(extra)) spec[k] = { ...spec[k], ...v };
    return spec;
  }
  const frameOf = (theme) => cabinetFrame(specOf(theme));
  // A rig: one finished cabinet with its reels and lever, not on the machine yet.
  // `cells` can be drawn beforehand, a face at a time (prepare).
  function buildRig(theme, colors, cells = cellTextures(studies, renderer, colors, CORE.reelW / CORE.cellArc)) {
    const spec = specOf(theme);
    const cabinet = buildCabinet(renderer, spec, colors, studies.length);
    const reels = createReels({
      textures: cells.textures,
      numbers: studies.map((s) => s.n),
      blur: blurStrip(cells.canvases, renderer, CORE.cells),
      colors,
      onStop: (i) => { kickVel += 0.12; onReelStop?.(i); },
    });
    cabinet.group.add(reels.root);
    const lever = createLever({ materials: cabinet.materials, accent: cabinet.knobColor, spec: spec.lever });
    cabinet.group.add(lever.pivot);
    return { cabinet, cells, reels, lever, colors, dispose() { lever.dispose(); reels.dispose(); cabinet.dispose(); } };
  }
  function partsOf(rig) {
    const meshes = [], textures = new Set();
    rig.cabinet.group.traverse((o) => {
      if (!o.isMesh) return;
      meshes.push(o);
      for (const m of [].concat(o.material)) for (const v of Object.values(m)) if (v?.isTexture) textures.add(v);
    });
    return { meshes, textures };
  }
  let rig;
  const kept = new Map();      // theme name -> promise of a ready rig (only with colorsOf)
  function mountRig(next) {
    rig = next;
    studio.use(theme.studio);
    ({ cabinet, cells, reels, lever, colors } = rig);
    machine.add(cabinet.group);
  }
  function assemble() {
    mountRig(buildRig(theme, colors));
    // Upload every texture now, so the first spin or flip never stalls on the GPU.
    renderer.compile(scene, camera);
    partsOf(rig).textures.forEach((t) => renderer.initTexture(t));
  }
  assemble();
  if (colorsOf) kept.set(theme.name, Promise.resolve(rig));
  reels.show([3, 0, 1]);
  let study = 0;                       // the study on the middle reel, for framing

  // ------------------------------------------------------------------ view
  const view = {
    blend: 0,          // 0 home framing, 1 inside the middle reel
    centred: 0,        // 0 framed in the hero slot, 1 centred in the viewport
    yaw: 0, pitch: 0,  // pointer drift, smoothed
    play: 0,           // 1 while Lever jump is on: the cabinet squares up to you
  };
  const pointer = { x: 0, y: 0 };
  let kick = 0, kickVel = 0;   // a small thunk when the lever bottoms out
  let frame = cabinet.frame;   // what the camera frames; eased from one cabinet's to the next in a flip
  const hop = { y: 0, turn: 0 };   // the cabinet swap: a jump and a turn (setCabinet)
  let size = { w: 1, h: 1, drawH: 1 };   // the view (h, what the camera is framed for) and how far down it is drawn
  let slotRect = null;
  let pageScroll = 0;          // how far the page is scrolled under a fixed canvas (setPageScroll)
  let dirty = true;

  function measure() {
    size.w = mount.clientWidth || innerWidth;
    size.h = mount.clientHeight || innerHeight;
    camera.aspect = size.w / size.h;
    const r = slot?.getBoundingClientRect();
    if (r && r.width > 0) {
      // Store the slot at scroll 0: the machine is fixed, the page scrolls over it.
      slotRect = { left: r.left, top: r.top + scrollY, width: r.width, height: r.height };
    }
    // On a short window the slot runs past the bottom of the first screen, and
    // a canvas one screen tall would slice the cabinet's base off. Draw down to
    // the slot's bottom plus room for the floor. Only the drawing grows: the
    // camera still frames size.h, so the picture is the same, just not cut.
    size.drawH = slotRect ? Math.max(size.h, Math.ceil(slotRect.top + slotRect.height * (1 + FLOOR_ROOM))) : size.h;
    canvas.style.height = `${size.drawH}px`;
    renderer.setSize(size.w, size.drawH, false);
    dirty = true;
  }

  const tanHalf = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpDir = new THREE.Vector3();

  function homePose(centred) {
    const s = slotRect && !centred
      // Scrolled further than the slot's own bottom edge: it is just off screen.
      ? { ...slotRect, top: slotRect.top - Math.min(pageScroll, slotRect.top + slotRect.height) }
      : { left: size.w * 0.08, top: size.h * 0.1, width: size.w * 0.84, height: size.h * 0.8 };
    const f = frame;
    const dH = f.h / (2 * tanHalf * (s.height * 0.94 / size.h));
    const dW = f.w / (2 * tanHalf * camera.aspect * (s.width * 0.96 / size.w));
    return {
      target: tmpA.set(f.cx, f.cy, 0),
      dist: Math.max(dH, dW),
      offX: size.w / 2 - (s.left + s.width / 2),
      offY: size.h / 2 - (s.top + s.height / 2),
    };
  }

  // Close enough that the reel face covers the screen, but never so close
  // that the numeral crops (that happens first in portrait).
  function insidePose() {
    const box = cells.boxes[study];
    const numW = box.w * CORE.reelW, numH = box.h * CORE.cellArc;
    const cover = Math.min(CORE.cellArc / (2 * tanHalf), CORE.reelW / (2 * tanHalf * camera.aspect)) * 0.98;
    const fit = Math.max(numH / (2 * tanHalf * 0.86), numW / (2 * tanHalf * camera.aspect * 0.86));
    const faceY = cabinet.lift + CORE.winY + CORE.cellArc * (0.5 - (box.y + box.h / 2));
    return { target: tmpB.set(0, faceY, CORE.reelFront), dist: Math.max(cover, fit) };
  }

  function applyCamera() {
    const b = view.blend;
    const home = homePose(false);
    const homeTarget = home.target.clone();
    const homeDist = home.dist, offX0 = home.offX, offY0 = home.offY;
    const c = homePose(true);
    // Mix the hero framing with the centred framing used between case studies.
    const startTarget = homeTarget.lerp(c.target, view.centred);
    const startDist = lerp(homeDist, c.dist, view.centred);
    const offX = lerp(offX0, c.offX, view.centred) * (1 - smoothstep(0, 0.85, b));
    const offY = lerp(offY0, c.offY, view.centred) * (1 - smoothstep(0, 0.85, b));
    const ins = insidePose();

    machine.rotation.y = HOME_YAW * (1 - smoothstep(0, 0.8, b)) * (1 - 0.7 * view.play) + view.yaw * 0.6 * (1 - b) + hop.turn;
    machine.position.y = -kick + hop.y;
    const dist = Math.exp(lerp(Math.log(startDist), Math.log(ins.dist), b));
    const target = startTarget.lerp(ins.target, smoothstep(0, 1, b));
    const lift = 0.07 * (1 - b) + view.pitch * 0.05 * (1 - b);
    tmpDir.set(0, lift, 1).normalize();
    camera.position.copy(target).addScaledVector(tmpDir, dist);
    camera.lookAt(target);
    camera.setViewOffset(size.w, size.h, offX, offY, size.w, size.drawH);
    camera.updateProjectionMatrix();

    // Glass, payline and shading leave as the camera passes through them.
    const through = 1 - smoothstep(0.55, 0.9, b);
    cabinet.glass.material.opacity = 0.12 * through;
    cabinet.payline.material.opacity = through * (1 - view.play);
    cabinet.shades.forEach((m) => { m.visible = through > 0.01; m.material.opacity = through; });
    cabinet.sweep.visible = through > 0.01;
    if (room) reels.lightRoom(room.on, smoothstep(0.3, 0.85, b));
  }

  // ----------------------------------------------------------- interaction
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  let drag = null;
  let leverUsed = false;
  /* A hand near the lever. style: 'react' (the lever leans and lights up),
     'badge' or 'label' (drawn by the page, told through onHover). */
  let over = false, hovering = false, hoverStyle = 'react', onHover = null;
  function syncHover() {
    const near = over && canAttract() && !swapping && !sketch;
    lever.lean(near && hoverStyle === 'react');
    lever.hit.scale.setScalar(near ? 1.35 : 1);     // the lever moves under the cursor: do not lose it at the edge
    const on = near && !drag;
    if (on === hovering) return;
    hovering = on;
    const p = lever.knobWorld(0).project(camera), r = canvas.getBoundingClientRect();
    onHover?.(on, { x: r.left + (p.x * 0.5 + 0.5) * size.w, y: r.top + (-p.y * 0.5 + 0.5) * size.drawH });
  }
  let lastInput = performance.now();

  function aim(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
  }

  function hitLever(e) {
    aim(e);
    return raycaster.intersectObjects([lever.hit, lever.knob], false).length > 0;
  }

  function screenY(v) {
    const p = v.clone().project(camera);
    return (-p.y * 0.5 + 0.5) * size.drawH;
  }

  /* Touch the field: a tap on the body raises the barrier at that spot.
     Pure decoration: nothing depends on it, so it has no keyboard twin.
     One flare a second at most, which keeps it under the three-flash limit,
     and none close to the lever, where a tap was meant for the lever. */
  const LEVER_CLEAR = 36, FLARE_EVERY = 1000;   // px, ms
  let press = null;
  let lastFlare = -Infinity;

  function nearLever(e) {
    const top = canvas.getBoundingClientRect();
    const px = (v) => { v.project(camera); return new THREE.Vector2(top.left + (v.x * 0.5 + 0.5) * size.w, top.top + (-v.y * 0.5 + 0.5) * size.drawH); };
    const a = px(lever.pivot.getWorldPosition(new THREE.Vector3())), ab = px(lever.knobWorld(0)).sub(a);
    const p = new THREE.Vector2(e.clientX, e.clientY).sub(a);
    const t = clamp(p.dot(ab) / ab.lengthSq());
    return p.distanceTo(ab.multiplyScalar(t)) < LEVER_CLEAR;
  }

  function touchField(e) {
    if (!theme.field || reducedMotion.matches || swapping || impact.live || view.blend > 0.001) return;
    if (pulling || reels.busy || performance.now() - lastFlare < FLARE_EVERY || nearLever(e)) return;
    aim(e);
    // The floor glow and shadows are part of the group but lie flat: skip them.
    const hit = raycaster.intersectObject(cabinet.group, true)
      .find((h) => h.face && h.object.material.visible !== false && h.point.y > 0.03);
    if (!hit) return;
    // Face the way the struck side faces: front, side or top, never a small bevel.
    const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld)
      .transformDirection(machine.matrixWorld.clone().invert());
    const { x, y, z } = n, ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z);
    if (az >= ax && az >= ay) n.set(0, 0, 1); else if (ax >= ay) n.set(Math.sign(x), 0, 0); else n.set(0, 1, 0);
    barrier.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    barrier.mesh.position.copy(machine.worldToLocal(hit.point.clone())).addScaledVector(n, 0.08);
    barrier.fire(colors[theme.field.color] ?? theme.field.color);
    lastFlare = performance.now();
  }

  /* Lever jump: a press anywhere on the machine pulls at once, because
     waiting for the release would make every hop late. Keep hold of the lever
     and each new pull of it hops again. */
  let game = null;             // { onPull, led, rolled } while a run is on the reels
  let gameTexture = null;      // the game's canvas, on the GPU from the first run on
  function gamePress(e) {
    const s = slot.getBoundingClientRect(), onLever = hitLever(e);
    const inside = e.clientX > s.left && e.clientX < s.right && e.clientY > s.top && e.clientY < s.bottom;
    if (!e.isPrimary || e.button !== 0 || !(onLever || inside)) return;
    if (onLever) {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, travel: screenY(lever.knobWorld(1)) - screenY(lever.knobWorld(0)), startY: e.clientY, game: true, held: false, low: false };
      leverUsed = true;
    }
    game.onPull();
  }
  function gameDrag(e) {
    if (!drag.held && Math.abs(e.clientY - drag.startY) < 8) return;
    drag.held = true;
    const t = clamp((e.clientY - drag.startY) / drag.travel, 0, 1.04);
    lever.drag(t);
    // The press was the first pull. After that: up again, then down.
    if (t > 0.6 && !drag.low) { drag.low = true; if (drag.raised) game?.onPull(); }
    else if (t < 0.3 && drag.low) { drag.low = false; drag.raised = true; }
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (sketch && hitLever(e)) sketch.end();       // grabbed before it was finished: finish it now
    if (view.blend > 0.05 || swapping) return;
    if (game) { gamePress(e); return; }
    if (!hitLever(e)) { press = e.isPrimary && e.button === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now() } : null; return; }
    press = null;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    const top = canvas.getBoundingClientRect().top;   // the canvas may scroll with the page; clientY does not
    drag = { id: e.pointerId, y0: top + screenY(lever.knobWorld(0)), y1: top + screenY(lever.knobWorld(1)), startY: e.clientY, fired: false };
    leverUsed = true;
    if (e.pointerType === 'mouse') canvas.style.cursor = 'grabbing';
  });
  canvas.addEventListener('pointermove', (e) => {
    lastInput = performance.now();
    if (!drag) {
      if (e.pointerType === 'mouse' && view.blend < 0.05) {
        over = hitLever(e);
        canvas.style.cursor = over ? (hoverStyle === 'badge' && canAttract() ? 'none' : 'grab') : '';
      }
      return;
    }
    if (drag.game) { gameDrag(e); return; }
    const t = clamp((e.clientY - drag.y0) / (drag.y1 - drag.y0), 0, 1.04);
    lever.drag(t);
    canvas.style.cursor = 'grabbing';
    if (!drag.fired && t > 0.88) { drag.fired = true; onLeverPull?.({ manual: true }); }
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (drag.game) { if (drag.held) lever.release(); drag = null; return; }
    const tap = e.type === 'pointerup' && Math.abs(e.clientY - drag.startY) < 8;   // however slow the click
    const fired = drag.fired;
    drag = null;
    canvas.style.cursor = '';
    lever.release();
    if (tap && !fired) onLeverPull?.({ manual: false });   // a click or tap pulls it for you
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('pointerleave', () => { over = false; });
  // A tap, not a scroll or a drag: short, and it stays put.
  canvas.addEventListener('pointerup', (e) => {
    const p = press;
    press = null;
    if (p?.id === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 8 && performance.now() - p.t < 400) touchField(e);
  });
  canvas.addEventListener('pointercancel', () => { press = null; });
  // Touch: stop the page scrolling only when the touch starts on the lever.
  canvas.addEventListener('touchstart', (e) => { if (view.blend < 0.05 && hitLever(e.touches[0])) e.preventDefault(); }, { passive: false });

  addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  // ---------------------------------------------------------------- sketch
  /* On a first visit the cabinet is drawn and put together (sketch.js).
     Prepared before the canvas shows: the draws below compile and upload what
     it needs, and only the last one, the empty page, is ever seen. */
  let sketch = null;
  async function prepareSketch() {
    const { createSketch } = await import('./sketch.js');
    kick = kickVel = 0;
    let last = 0;
    const show = createSketch({
      cabinet, reels, lever, spec: specOf(theme),
      render(before) { applyCamera(); before?.(); renderer.render(scene, camera); },
    });
    sketch = {
      ms: show.ms,
      draw(t) { last = t; show.draw(t); },
      redraw() { show.draw(last); },
      end() { sketch = null; show.end(); dirty = true; },
    };
    for (const t of [700, 1050, 1600, 0]) sketch.draw(t);
    return sketch;
  }
  // True if it ran to its end, false if it was skipped.
  async function playSketch() {
    const mine = sketch;
    if (!mine) return false;
    await tween(mine.ms, (t) => t, (p) => { if (sketch === mine) mine.draw(p * mine.ms); });
    if (sketch !== mine) return false;
    mine.end();
    return true;
  }

  // ----------------------------------------------------------------- loop
  let active = false;
  let stopTick = null;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let clock = 0, nextSweep = dur.sweepEvery * 0.4, nextNudge = dur.nudgeEvery, nextHint = dur.hintEvery * 0.6;
  let sweepT = -1;
  // Lever jump's floppy: 0 away and out of sight, 1 in the drive (compact.js).
  let diskAt = 0;
  let diskFound = false;       // played once: the slot stops blinking
  let inserting = null;        // AbortController while the disk goes in: aborting skips it
  let glow = 0, offered = false, blinkT = -1, nextBlink = dur.blinkEvery * 0.5;   // the empty slot's light
  function moveDisk(t) { diskAt = t; cabinet.disk?.go(t); dirty = true; }
  // Shorter if it is already part of the way there.
  const slideDisk = (to, signal) => {
    const from = diskAt;
    return tween(dur.disk * Math.abs(to - from), (t) => t, (t) => moveDisk(lerp(from, to, t)), signal);
  };
  async function insertDisk(signal) {
    inserting = new AbortController();
    const skip = inserting.signal, stop = new AbortController();
    for (const s of [signal, skip]) s.addEventListener('abort', () => stop.abort(), { once: true });
    await slideDisk(1, stop.signal);
    inserting = null;
    if (signal.aborted) return;          // leaveGame takes it back out from wherever it is
    moveDisk(1);
    kickVel += 0.3;
  }

  function tick(dt) {
    if (sketch) return;          // it draws every frame itself
    clock += dt * 1000;
    let moving = false;
    const idle = view.blend < 0.001 && !reels.busy && !drag;

    // Pointer drift, smoothed. Settles to zero during transitions.
    const drift = idle && !game;     // a run needs a steady picture
    const ty = drift ? pointer.x * 0.1 + Math.sin(clock / 4000) * 0.012 : 0;
    const tp = drift ? -pointer.y : 0;
    const k = 1 - Math.exp(-dt * 3);
    const dy = (ty - view.yaw) * k, dp = (tp - view.pitch) * k;
    view.yaw += dy; view.pitch += dp;
    if (Math.abs(dy) + Math.abs(dp) > 1e-5) moving = true;

    // The thunk: a spring on the machine's height.
    // Substepped, or a slow frame makes a stiff spring explode.
    for (let i = 0, h = dt / 6; i < 6; i++) {
      kickVel += (-600 * kick - 30 * kickVel) * h;
      kick += kickVel * h;
    }
    if (Math.abs(kick) > 1e-5 || Math.abs(kickVel) > 1e-4) moving = true;

    syncHover();
    if (reels.update(dt)) moving = true;
    if (lever.update(dt)) moving = true;
    if (impact.update(dt)) moving = true;
    if (barrier.update(dt)) moving = true;
    // The empty slot glows while pointed at, and blinks now and then (below).
    if (cabinet.disk) {
      if (blinkT >= 0) { blinkT += (dt * 1000) / dur.blink; if (blinkT >= 1) blinkT = -1; }
      const want = game ? 0 : offered ? 1 : blinkT >= 0 ? 0.7 * Math.sin(blinkT * Math.PI) ** 2 : 0;
      if (Math.abs(want - glow) > 1e-3) {
        glow += (want - glow) * (1 - Math.exp(-dt * 16));
        cabinet.disk.glow(glow);
        moving = true;
      }
    }
    // The cabinet's own life (a bulb chase, say). Only redraws when it changes.
    if (cabinet.tick(dt, !reducedMotion.matches, lever.theta)) moving = true;

    // Idle life: light across the glass, a shuffle, a nudge at the lever.
    if (idle && canAttract()) {
      if (clock > nextSweep && sweepT < 0) { sweepT = 0; nextSweep = clock + dur.sweepEvery; }
      if (cabinet.disk && !diskFound && clock > nextBlink) { blinkT = 0; nextBlink = clock + dur.blinkEvery; }
      if (clock > nextNudge) { reels.nudge(); nextNudge = clock + dur.nudgeEvery; }
      if (!leverUsed && clock > nextHint && performance.now() - lastInput > 1500) { lever.hint(); nextHint = clock + dur.hintEvery; }
    }
    if (sweepT >= 0) {
      sweepT += (dt * 1000) / dur.sweep;
      const p = Math.min(1, sweepT);
      cabinet.sweep.material.map.offset.x = lerp(0.75, -0.75, easeFn.standard(p));
      cabinet.sweep.material.opacity = Math.sin(p * Math.PI) * 0.6;
      if (p >= 1) { sweepT = -1; cabinet.sweep.material.opacity = 0; }
      moving = true;
    }

    if (moving || dirty) {
      applyCamera();
      renderer.render(scene, camera);
      dirty = false;
    }
    trySwap();
  }

  function setActive(on) {
    if (on === active) return;
    active = on;
    if (on) { dirty = true; stopTick = addTick(tick); } else { stopTick?.(); stopTick = null; }
  }

  // Resizing clears the canvas, so draw at once: no blank frame.
  const ro = new ResizeObserver(() => { measure(); if (sketch) { sketch.redraw(); return; } applyCamera(); renderer.render(scene, camera); });
  ro.observe(mount);
  if (slot) ro.observe(slot);
  measure();
  applyCamera();
  renderer.render(scene, camera);

  async function spinNow(target, { signal, manual, onSpin, onSettle }) {
    cabinet.setLed(-1);
    if (!manual) await lever.pull(dur.leverHold);
    if (signal?.aborted) return false;
    kickVel += 0.45;
    onSpin?.();
    let settled = false;
    study = target;
    const done = reels.spin(target);
    const onAbort = () => reels.snap(target);
    signal?.addEventListener('abort', onAbort, { once: true });
    const off = addTick(() => { if (!settled && reels.firstStopped()) { settled = true; onSettle?.(); } });
    const ok = await done;
    off();
    signal?.removeEventListener('abort', onAbort);
    if (ok) cabinet.setLed(target);
    return ok && !signal?.aborted;
  }

  /* Concept: a lost context. The browser may take the GPU back at any time
     (iPhones do, when memory is short or the page was in the background) and
     hand over an empty one later. Three.js uploads geometry, shaders and
     canvases again by itself, but not what was drawn on the GPU, nor the
     clear colour. Without this the cabinet came back with no reflections
     (dark and grey), or with a black panel where a canvas was wiped too. */
  const contextBack = () => new Promise((resolve) => canvas.addEventListener('webglcontextrestored', resolve, { once: true }));
  function onContextRestored() {
    sketch?.end();
    repaintAll(renderer);
    studio.restore();
    clearTo(readColors());
    applyCamera();
    renderer.render(scene, camera);
    dirty = true;
    // The cabinet waiting for the flip lost its place on the GPU as well.
    kept.forEach((ready) => ready.then((r) => { if (r && r !== rig && !gone) return warm(r); }).catch(() => {}));
  }
  canvas.addEventListener('webglcontextrestored', onContextRestored);   // after Three.js's own listener

  // ------------------------------------------------------------ public API
  function tweenView(prop, to, duration, easing, signal) {
    const from = view[prop];
    if (Math.abs(from - to) < 1e-4) { view[prop] = to; return Promise.resolve(true); }
    // Shorter if we are already part of the way there (interrupted).
    const d = duration * Math.max(0.35, Math.abs(to - from));
    dirty = true;
    tweening++;
    return tween(d, easing, (e) => { view[prop] = lerp(from, to, e); dirty = true; }, signal)
      .finally(() => { tweening--; trySwap(); });
  }

  // ---------------------------------------------------------- live theme
  let pending = null;      // the newest theme asked for: the latest one wins
  let swapping = null;     // the rebuild in flight
  let pulling = false;     // inside pullAndSpin
  let tweening = 0;        // camera tweens running
  const waiters = [];

  // Home view, reels not spinning, no camera move, nobody on the lever.
  const idle = () => !sketch && view.blend < 0.001 && !pulling && tweening === 0 && !drag
    && !reels.busy && !lever.busy && canRebuild();

  function onThemeChange(e) {
    pending = e.detail.theme;
    trySwap();
  }
  document.addEventListener('themechange', onThemeChange);

  function trySwap() {
    if (pending && !swapping && idle()) {
      const next = pending;
      pending = null;
      swapping = swap(next).finally(() => { swapping = null; trySwap(); });
    }
    if (!pending && !swapping) waiters.splice(0).forEach((resolve) => resolve());
  }

  // ----------------------------------------------- the next cabinet, early
  let hurry = false;       // a flip is waiting for the rig: stop being polite
  let gone = false;        // destroyed while preparing

  // The next quiet moment: the browser is idle and nothing on the stage moves.
  async function quiet() {
    do {
      await new Promise((resolve) => {
        if (hurry || !window.requestIdleCallback) setTimeout(resolve, hurry ? 0 : 60);
        else requestIdleCallback(resolve, { timeout: 150 });
      });
    } while (!hurry && !gone && (sketch || swapping || pulling || tweening || drag || reels.busy || lever.busy));
  }

  /* Draw some of a rig's meshes into one pixel, then the real picture over
     it in the same task, so nothing shows. Compiling is not enough: buffers
     upload, and some drivers finish a shader, only at the first draw. */
  function drawUnseen(next, meshes) {
    const only = new Set(meshes), hidden = [];
    next.cabinet.group.traverse((o) => { if (o.isMesh && o.visible && !only.has(o)) { o.visible = false; hidden.push(o); } });
    meshes.forEach((o) => { o.frustumCulled = false; });   // parts off screen now may show in the flip
    const viewport = renderer.getViewport(new THREE.Vector4());
    const fields = [impact.mesh, barrier.mesh], shown = fields.map((m) => m.visible);
    fields.forEach((m) => { m.visible = true; });      // the rings' first draw counts too
    machine.remove(cabinet.group);
    machine.add(next.cabinet.group);
    renderer.setViewport(0, 0, 1, 1);
    renderer.render(scene, camera);
    renderer.setViewport(viewport);
    machine.remove(next.cabinet.group);
    machine.add(cabinet.group);
    fields.forEach((m, i) => { m.visible = shown[i]; });
    hidden.forEach((o) => { o.visible = true; });
    meshes.forEach((o) => { o.frustumCulled = true; });
    renderer.render(scene, camera);
  }

  // Everything a rig needs on the GPU, a little per quiet moment.
  async function warm(next) {
    // Off the main thread where the browser can. A context lost meanwhile never
    // answers: then go on, and the draws below compile what is missing.
    await Promise.race([renderer.compileAsync(next.cabinet.group, camera, scene), contextBack()]);
    const { meshes, textures } = partsOf(next);
    // One big texture (a reel face, a print) per quiet moment; the small ones ride along.
    for (const t of textures) {
      if (t.image.width * t.image.height > 5e5) await quiet();
      if (!gone) renderer.initTexture(t);
    }
    // Not while it is the one on show: it has been drawn already.
    for (let i = 0; i < meshes.length; i += 12) { await quiet(); if (!gone && next !== rig) drawUnseen(next, meshes.slice(i, i + 12)); }
  }

  async function prepareRig(theme) {
    await ensureThemeAssets(theme);
    const colors = colorsOf(theme);
    const faces = [];
    for (const s of studies) { await quiet(); faces.push(cellTextures([s], renderer, colors, CORE.reelW / CORE.cellArc)); }
    await quiet();
    if (gone) return null;
    studio.prepare(theme.studio);
    await quiet();
    if (gone) return null;
    const next = buildRig(theme, colors, {
      textures: faces.flatMap((f) => f.textures), canvases: faces.flatMap((f) => f.canvases), boxes: faces.flatMap((f) => f.boxes),
    });
    next.cabinet.setLed(0);      // one lamp lit, so the lit shader is warmed too; swap() sets the real one
    await warm(next);
    if (gone) { next.dispose(); return null; }
    return next;
  }

  // A cabinet ready to go on the machine: kept from before, or built now.
  function readyRig(theme) {
    if (!kept.has(theme.name)) {
      const ready = prepareRig(theme);
      ready.catch(() => kept.delete(theme.name));      // let the next flip try again
      kept.set(theme.name, ready);
    }
    return kept.get(theme.name);
  }

  let flipNext = false;
  async function swap(next) {
    if (next.name === theme.name) return;
    await ensureThemeAssets(next);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const flip = flipNext && !calm;
    flipNext = false;
    impact.stop(); barrier.stop();
    // Get the next cabinet before anything moves. Usually it has been ready for a while.
    let nextRig = null;
    if (colorsOf) {
      hurry = true;
      try { nextRig = await readyRig(next); } finally { hurry = false; }
      if (gone) return;
    }
    // The flip: hop up and turn a quarter, swap the cabinet while it is
    // edge-on to the camera, then turn the last quarter and land with a thunk.
    // The camera's frame eases across both halves, so a change of framing
    // reads as part of the jump and nothing snaps at the swap.
    const HOP_UP = 320, HOP_DOWN = 520, from = frame;
    const reframe = (ms) => {
      const t = smoothstep(0, HOP_UP + HOP_DOWN, ms), to = frameOf(next);
      frame = Object.fromEntries(Object.keys(to).map((k) => [k, lerp(from[k], to[k], t)]));
    };
    if (flip) {
      await tween(HOP_UP, easeFn.exit ?? ((t) => t * t), (e, p) => {
        hop.y = Math.sin(p * Math.PI / 2) * 0.45;
        hop.turn = e * Math.PI / 2;
        reframe(p * HOP_UP);
        dirty = true;
      });
    }
    // Otherwise a short canvas fade hides the rebuild. Reduced motion: an instant swap.
    const fade = !flip && !calm;
    if (fade) await animate(canvas, [{ opacity: 1 }, { opacity: 0 }], { duration: dur.canvasFade / 2, easing: 'ease-out', fill: 'forwards' });

    const keep = { angles: reels.pose(), led: cabinet.led };
    machine.remove(cabinet.group);
    theme = next;
    if (nextRig) {
      cabinet.sweep.material.opacity = 0;     // it comes back later: do not freeze a sweep on its glass
      mountRig(nextRig);
    } else {
      rig.dispose();
      colors = readColors();
      assemble();
    }
    clearTo(colors);
    if (!flip) frame = cabinet.frame;
    reels.restore(keep.angles);
    cabinet.setLed(keep.led);
    applyCamera();
    renderer.render(scene, camera);
    dirty = true;

    if (flip) {
      const out = (t) => 1 - (1 - t) ** 3;
      await tween(HOP_DOWN, out, (e, p) => {
        hop.turn = -Math.PI / 2 * (1 - e);
        // Most cabinets settle down softly. One with a field falls and hits.
        hop.y = 0.45 * (next.field ? 1 - p * p * p : (1 - p) * (1 - p));
        reframe(HOP_UP + p * HOP_DOWN);
        dirty = true;
      });
      hop.turn = 0; hop.y = 0; frame = cabinet.frame;
      kickVel += next.field ? 0.8 : 0.35;   // land
      if (next.field) {
        impact.mesh.rotation.y = machine.rotation.y;
        impact.fire(colors[next.field.color] ?? next.field.color);
      }
      dirty = true;
    }
    if (fade) await animate(canvas, [{ opacity: 0 }, { opacity: 1 }], { duration: dur.canvasFade / 2, easing: 'ease-in' });
    canvas.getAnimations().forEach((a) => a.cancel());
  }

  return {
    canvas,
    setActive,
    prepareSketch,
    playSketch,
    skipSketch() { sketch?.end(); },
    get sketching() { return !!sketch; },

    // ------------------------------------------------------ the room colour
    /* Study i's colour is on (null: off). lit: the reels wear it already. */
    setRoom(i, { lit = false } = {}) {
      if (!roomOf || (i === null && !room)) return;
      if (i !== null) reels.printRoom(i, roomOf(studies[i]));
      room = i === null ? null : { study: i, on: [0, 0, 0].fill(lit ? 1 : 0) };
      if (!room) reels.lightRoom([0, 0, 0]);
      clearTo(readColors());
      dirty = true;
    },
    // Reel k has stopped: it switches on.
    lightReel(k) {
      const mine = room;
      if (mine) tween(dur.screenOn, (t) => t, (e) => { if (room === mine) { mine.on[k] = Math.max(mine.on[k], e); dirty = true; } });
    },
    // The way back: the reels switch off, once the camera is far enough out to see it.
    dimRoom() {
      const mine = room;
      return mine ? tween(dur.pullBack, (t) => clamp(t * 2 - 1, 0, 1), (e) => { if (room === mine) { mine.on.fill(1 - e); dirty = true; } }) : Promise.resolve(true);
    },
    get blend() { return view.blend; },
    get theme() { return theme.name; },
    get fits() { return cabinet.fits; },
    setLed: (i) => { cabinet.setLed(i); dirty = true; },

    // ---------------------------------------------------------- Lever jump
    /* Where the disk slot is on the page with the cabinet at rest, for the
       button that lies over it. Null when this cabinet has none. */
    diskRect() {
      if (!cabinet.disk) return null;
      const was = { ...view };
      Object.assign(view, { blend: 0, centred: 0, yaw: 0, pitch: 0, play: 0 });
      applyCamera();
      machine.updateMatrixWorld(true);
      camera.updateMatrixWorld();
      const pts = cabinet.disk.area.map((v) => cabinet.group.localToWorld(v.clone()).project(camera));
      const xs = pts.map((p) => (p.x * 0.5 + 0.5) * size.w), ys = pts.map((p) => (-p.y * 0.5 + 0.5) * size.drawH);
      Object.assign(view, was);
      applyCamera();
      const left = Math.min(...xs), top = Math.min(...ys);
      return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
    },
    // How the lever answers a hand near it.
    setLeverHover(style, fn) { hoverStyle = style; onHover = fn; },

    // Pointed at, or focused: the slot lights up.
    offerDisk(on) { offered = on; },

    // The disk goes in and the reels roll round to the game.
    async enterGame(source, { onPull, signal }) {
      setActive(true);
      if (!gameTexture) {
        gameTexture = new THREE.CanvasTexture(source);
        gameTexture.colorSpace = THREE.SRGBColorSpace;
        gameTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      }
      gameTexture.needsUpdate = true;
      game = { onPull, led: cabinet.led, rolled: false };
      canvas.style.touchAction = 'manipulation';   // quick taps must not zoom the page
      diskFound = true;
      cabinet.setLed(-1);
      tweenView('play', 1, 700, easeFn.standard, signal);
      await insertDisk(signal);
      if (signal.aborted) return false;
      // Stopped on the way in: do not wait for the reels, leaveGame turns them on.
      const stopped = new Promise((resolve) => signal.addEventListener('abort', () => resolve(false), { once: true }));
      game.rolled = true;
      return Promise.race([reels.rollToGame(gameTexture), stopped]);
    },
    // A pull while the disk goes in: straight to the game. True if it did.
    skipInsert() { inserting?.abort(); return !!inserting; },
    gameFrame() { if (game) { gameTexture.needsUpdate = true; dirty = true; } },
    gamePull() { if (!drag?.held) lever.pull(0); },
    // And back to the case studies. instant: the page has already moved on.
    async leaveGame({ instant = false } = {}) {
      if (!game) return;
      const { led, rolled } = game;
      game = null;
      if (drag?.game) drag = null;
      lever.release();
      canvas.style.touchAction = '';
      if (instant) { reels.hideGame(); view.play = 0; moveDisk(0); dirty = true; return; }
      // Quit while the disk was going in: the reels never turned, so they stay put.
      await Promise.all([slideDisk(0), rolled && reels.rollFromGame(), tweenView('play', 0, 700, easeFn.standard)]);
      cabinet.setLed(led);
      dirty = true;
    },

    // Light or dark: re-read the page tokens so the canvas background
    // matches the paper behind it. The cabinet keeps its own finish.
    refreshColors() { colors = readColors(); clearTo(colors); dirty = true; },

    // Swap to another cabinet; with flip, it jumps and turns into the new one.
    // Waits, like a theme switch, until nothing else is moving.
    setCabinet(next, { flip = false } = {}) {
      clearTo(readColors()); dirty = true;
      pending = next; flipNext = flip; trySwap();
    },

    // Build a cabinet now, in quiet moments, so a later setCabinet is instant.
    prepare(next) { return colorsOf ? readyRig(next) : Promise.resolve(null); },

    // Resolves once no theme switch is waiting or rebuilding.
    settled() { return new Promise((resolve) => { waiters.push(resolve); trySwap(); }); },

    // What the GPU holds, for the dev panel's leak test.
    stats() {
      const { render, memory, programs } = renderer.info;
      return { calls: render.calls, triangles: render.triangles, geometries: memory.geometries, textures: memory.textures, programs: programs?.length ?? 0 };
    },

    async pullAndSpin(target, { signal, manual, onSpin, onSettle } = {}) {
      setActive(true);
      pulling = true;
      try {
        if (swapping) await swapping;       // never spin a cabinet that is being thrown away
        return await spinNow(target, { signal, manual, onSpin, onSettle });
      } finally {
        pulling = false;
        trySwap();
      }
    },

    pushIn(signal) {
      setActive(true);
      return tweenView('blend', 1, dur.dolly, easeFn.push, signal);
    },


    async pullOut(signal, { centred = false } = {}) {
      setActive(true);
      const a = tweenView('blend', 0, dur.pullBack, easeFn.pull, signal);
      const b = tweenView('centred', centred ? 1 : 0, dur.pullBack, easeFn.pull, signal);
      const [ra, rb] = await Promise.all([a, b]);
      return ra && rb;
    },

    // A canvas that scrolls with the page goes fixed for the zoom. Give the
    // camera the page's scroll at that moment (0 when it scrolls again) and the
    // cabinet stays where it was. Draws now, so the two change in one frame.
    setPageScroll(y) {
      if (y === pageScroll) return;
      pageScroll = y;
      applyCamera();
      renderer.render(scene, camera);
    },

    // Jump without animation: used on direct loads and before collapses.
    jump({ blend, centred, study: s }) {
      if (blend !== undefined) view.blend = blend;
      if (centred !== undefined) view.centred = centred;
      if (s !== undefined) { study = s; reels.show([s, s, s]); cabinet.setLed(s); }
      applyCamera();
      renderer.render(scene, camera);
    },

    // Screen rectangle of the middle reel's numeral: the shared element.
    heroRect() {
      applyCamera();
      machine.updateMatrixWorld(true);
      camera.updateMatrixWorld();      // project() reads matrixWorldInverse
      // A lit reel shows the pixel numeral, a paper one the printed numeral.
      const b = room ? pixelBox(studies[study].n) : cells.boxes[study];
      const R = CORE.R;
      // Top-left and bottom-right of the numeral's line box, on the curved face.
      const a0 = (0.5 - b.y) * CORE.cellArc / R, a1 = (0.5 - b.y - b.h) * CORE.cellArc / R;
      const pts = [
        [-CORE.reelW / 2 + b.x * CORE.reelW, a0], [-CORE.reelW / 2 + (b.x + b.w) * CORE.reelW, a1],
      ].map(([x, a]) => {
        const v = new THREE.Vector3(x, CORE.winY + R * Math.sin(a), CORE.reelZ + R * Math.cos(a));
        cabinet.group.localToWorld(v);
        v.project(camera);
        return { x: (v.x * 0.5 + 0.5) * size.w, y: (-v.y * 0.5 + 0.5) * size.drawH };
      });
      return { left: pts[0].x, top: pts[0].y, width: pts[1].x - pts[0].x, height: pts[1].y - pts[0].y };
    },

    destroy() {
      setActive(false);
      gone = true;
      // Cabinets kept off the machine are not in the scene: free them here.
      kept.forEach((ready) => ready.then((r) => { if (r && r !== rig) r.dispose(); }, () => {}));
      document.removeEventListener('themechange', onThemeChange);
      ro.disconnect();
      scene.traverse((o) => {
        o.geometry?.dispose();
        const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
        mats.forEach((m) => { Object.values(m).forEach((v) => v?.isTexture && v.dispose()); m.dispose(); });
      });
      studio.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
