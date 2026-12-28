/*
 * Concept: velocity-matched easing.
 * A reel that is spinning at speed v must start to slow down at exactly
 * speed v, or you see a hitch. An ease-out curve 1 - (1 - t)^k starts with
 * slope k, so for a stop of distance d its duration must be k * d / v.
 * We pick the landing angle first (the outcome is decided, never random),
 * then solve for the time. Each reel uses a different k, so they settle
 * with slightly different characters, then bounce once and rest.
 *
 * Geometry: each reel is 8 cylinder segments (the four studies, twice),
 * so each face gets its own high resolution texture.
 */
import * as THREE from 'three';
import { CORE } from './cabinet.js';
import { WORLD } from '../game/run.js';
import { disposeAll } from './dispose.js';
import { dur } from '../tokens.js';
import { smoothstep } from '../motion.js';

const N = CORE.cells;
const STEP = (Math.PI * 2) / N;
const VMAX = 15;                 // rad/s at full spin
const K = [3, 3.6, 4.4];         // ease-out power per reel
const OVERSHOOT = 0.05;          // radians past the stop, then back

/* The reel group rotates around X by phi. Cell k faces the viewer when
   phi = -k * STEP. Cells k and k+4 carry the same study, so any phi that
   is -s * STEP modulo PI shows study s. */
function landingAngle(study, atLeast) {
  const base = -study * STEP;
  return base + Math.ceil((atLeast - base) / Math.PI) * Math.PI;
}

function segmentGeometry(k, r = CORE.R) {
  const g = new THREE.CylinderGeometry(r, r, CORE.reelW, 28, 1, true, k * STEP - STEP / 2, STEP);
  // Swap UVs so the texture runs around the reel, top of cell first.
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, v, 1 - u); }
  g.rotateZ(-Math.PI / 2);       // cylinder axis from Y to X
  return g;
}

export function createReels({ textures, blur, colors, onStop }) {
  const root = new THREE.Group();
  root.position.set(0, CORE.winY, CORE.reelZ);

  const faces = textures.map((map) => new THREE.MeshStandardMaterial({
    map, color: '#c4c4c4', roughness: 0.6, metalness: 0, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.12,
  }));
  const geos = Array.from({ length: N }, (_, k) => segmentGeometry(k));
  const blurGeo = (() => {
    const g = new THREE.CylinderGeometry(CORE.R * 1.003, CORE.R * 1.003, CORE.reelW, 64, 1, true, -STEP / 2, Math.PI * 2);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, v, 1 - u); }
    return g.rotateZ(-Math.PI / 2);
  })();
  const capMat = new THREE.MeshStandardMaterial({ color: colors.graphite, roughness: 0.5, metalness: 0.4 });
  const capGeo = new THREE.CircleGeometry(CORE.R * 0.995, 48);

  const reels = CORE.reelXs.map((x, i) => {
    const g = new THREE.Group();
    g.position.x = x;
    geos.forEach((geo, k) => g.add(new THREE.Mesh(geo, faces[k % faces.length])));
    const blurMat = new THREE.MeshBasicMaterial({ map: blur, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
    const blurMesh = new THREE.Mesh(blurGeo, blurMat);
    blurMesh.renderOrder = 1;
    g.add(blurMesh);
    for (const side of [-1, 1]) {
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.rotation.y = side * Math.PI / 2;
      cap.position.x = side * CORE.reelW / 2;
      g.add(cap);
    }
    root.add(g);
    return { i, g, blurMat, phi: 0, prev: 0, speed: 0, mode: 'rest', t: 0, from: 0, to: 0, dist: 0, duration: 0, target: 0, stopAt: 0 };
  });

  /* Lever jump is printed on the back of the reels: a patch per reel, half a
     turn from the face you see. Opposite faces carry the same study, so half
     a turn brings the game round and another half brings the same case back.
     Made on the first game, freed with the reels. */
  let patches = null;
  function printGame(map) {
    const r = CORE.R * 1.006, pixel = CORE.reelW / WORLD.reel, span = (WORLD.h * pixel) / r;
    const mat = new THREE.MeshStandardMaterial({ map, color: '#c4c4c4', roughness: 0.6, metalness: 0, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.12 });
    patches = reels.map((reel, i) => {
      const g = new THREE.CylinderGeometry(r, r, CORE.reelW, 40, 1, true, -span / 2, span);
      const uv = g.attributes.uv, x0 = i * (WORLD.reel + WORLD.gap);
      for (let k = 0; k < uv.count; k++) { const u = uv.getX(k), v = uv.getY(k); uv.setXY(k, (x0 + v * WORLD.reel) / WORLD.w, 1 - u); }
      const m = new THREE.Mesh(g.rotateZ(-Math.PI / 2), mat);
      m.visible = false;
      reel.g.add(m);
      return m;
    });
  }

  /* Half a turn, one reel after the other. True when all have stopped. */
  function roll() {
    resolveSpin?.(false);            // a roll cut short by the next one
    reels.forEach((r) => { const rest = r.mode === 'nudge' || r.mode === 'roll' ? r.to : r.phi; r.mode = 'roll'; r.t = -r.i * 0.13; r.from = r.phi; r.to = rest + Math.PI; });
    return new Promise((res) => { resolveSpin = res; });
  }
  function rollToGame(map) {
    if (!patches) printGame(map);
    const done = roll();
    patches.forEach((m, i) => { m.rotation.x = -reels[i].to; m.visible = true; });
    return done;
  }
  async function rollFromGame() { if (await roll()) hideGame(); }
  function hideGame() {
    patches?.forEach((m) => { m.visible = false; });
    reels.forEach((r) => { if (r.mode === 'roll') { r.phi = r.to; r.mode = 'rest'; r.g.rotation.x = r.phi; r.blurMat.opacity = 0; } });
    if (resolveSpin) { const r = resolveSpin; resolveSpin = null; r(false); }
  }

  /* A case study's own colour (css/rooms.css) on the reels: the face that
     landed lights up in it, on both sides of the reel. `paper` is a plain
     sheet all the way round, for the close-up, where a tall screen would
     show the pale faces above and below. Made on the first pull. */
  let lit = null;
  function printRoom(map, study, color) {
    if (!lit) {
      const sheet = new THREE.CylinderGeometry(CORE.R * 1.0012, CORE.R * 1.0012, CORE.reelW, 64, 1, true).rotateZ(-Math.PI / 2);
      const basic = () => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
      const paper = basic();
      lit = {
        paper, geos: [], sheets: reels.map((r) => { const m = new THREE.Mesh(sheet, paper); m.renderOrder = 0.4; r.g.add(m); return m; }),
        faces: reels.map((r) => {
          const mat = basic();
          return { mat, meshes: [0, 1].map(() => { const m = new THREE.Mesh(undefined, mat); m.renderOrder = 0.5; r.g.add(m); return m; }) };
        }),
      };
    }
    lit.geos.forEach((g) => g.dispose());
    lit.geos = [study, study + N / 2].map((k) => segmentGeometry(k, CORE.R * 1.0024));
    lit.paper.color.set(color);
    lit.faces.forEach(({ mat, meshes }) => {
      mat.map = map;
      mat.needsUpdate = true;
      meshes.forEach((m, k) => { m.geometry.dispose(); m.geometry = lit.geos[k]; });
    });
    lightRoom([0, 0, 0], 0);
  }
  /* on: how lit each reel's face is. sheet: the same for the paper round it. */
  function lightRoom(on, sheet) {
    if (!lit) return;
    lit.paper.opacity = sheet;
    lit.sheets.forEach((m) => { m.visible = sheet > 0; });
    lit.faces.forEach(({ mat, meshes }, i) => { mat.opacity = on[i]; meshes.forEach((m) => { m.visible = on[i] > 0; }); });
  }

  let elapsed = 0;
  let resolveSpin = null;
  let study = 0;

  function show(indices) {
    reels.forEach((r, i) => { r.phi = r.prev = landingAngle(indices[i], 0) - Math.PI; r.mode = 'rest'; r.g.rotation.x = r.phi; });
  }

  function spin(target) {
    study = target;
    elapsed = 0;
    reels.forEach((r) => {
      r.mode = 'accel'; r.t = 0;
      r.stopAt = dur.spinMin + r.i * dur.reelGap;
    });
    return new Promise((res) => { resolveSpin = res; });
  }

  // Interrupt: snap every reel to the outcome, keep the promise contract.
  function snap(target = study) {
    reels.forEach((r) => { r.phi = landingAngle(target, r.phi); r.mode = 'rest'; r.speed = 0; r.blurMat.opacity = 0; r.g.rotation.x = r.phi; });
    if (resolveSpin) { const r = resolveSpin; resolveSpin = null; r(false); }
  }

  // Idle attract: every reel steps forward one face, staggered.
  function nudge() {
    if (reels.some((r) => r.mode !== 'rest')) return;
    reels.forEach((r) => { r.mode = 'nudge'; r.t = -r.i * 0.12; r.from = r.phi; r.to = r.phi + STEP; });
  }

  function update(dt) {
    elapsed += dt * 1000;
    let moving = false;
    for (const r of reels) {
      r.prev = r.phi;
      if (r.mode === 'accel') {
        r.t += dt;
        const v = VMAX * smoothstep(0, 0.28, r.t);
        r.phi += (r.t < 0.07 ? -2.5 : v) * dt;   // a tiny kick back before it goes
        if (elapsed >= r.stopAt && r.t > 0.28) beginStop(r);
      } else if (r.mode === 'stop') {
        r.t += dt;
        const p = Math.min(1, r.t / r.duration);
        r.phi = r.from + r.dist * (1 - Math.pow(1 - p, K[r.i]));
        if (p >= 1) { r.mode = 'bounce'; r.t = 0; onStop?.(r.i); }
      } else if (r.mode === 'bounce') {
        r.t += dt;
        // Critically shaped wobble: starts at rest, decays back to target.
        const tau = 0.075, w = (Math.PI * 2) / 0.3;
        const s = OVERSHOOT * Math.exp(-r.t / tau) * (Math.cos(w * r.t) + Math.sin(w * r.t) / (w * tau));
        r.phi = r.target + s;
        if (r.t * 1000 >= dur.settle) { r.phi = r.target; r.mode = 'rest'; }
      } else if (r.mode === 'nudge') {
        r.t += dt;
        const p = Math.min(1, Math.max(0, r.t / 0.7));
        const back = 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2); // ease-out-back
        r.phi = r.from + (r.to - r.from) * back;
        if (p >= 1) { r.phi = r.to; r.mode = 'rest'; }
      } else if (r.mode === 'roll') {
        r.t += dt;
        const p = Math.min(1, Math.max(0, r.t / 0.8));
        const back = 1 + 1.9 * Math.pow(p - 1, 3) + 0.9 * Math.pow(p - 1, 2);
        r.phi = r.from + (r.to - r.from) * back;
        if (p >= 1) { r.phi = r.to; r.mode = 'rest'; onStop?.(r.i); }
      }
      r.speed = Math.abs(r.phi - r.prev) / Math.max(dt, 1e-4);
      r.blurMat.opacity = smoothstep(5, 13, r.speed);
      r.g.rotation.x = r.phi;
      if (r.mode !== 'rest') moving = true;
    }
    if (resolveSpin && reels.every((r) => r.mode === 'rest')) { const res = resolveSpin; resolveSpin = null; res(true); }
    return moving;
  }

  function beginStop(r) {
    const v = VMAX;
    const minDist = (v * (dur.reelStop + r.i * 60) / 1000) / K[r.i];
    r.target = landingAngle(study, r.phi + minDist * 0.7);
    r.from = r.phi;
    r.dist = r.target + OVERSHOOT - r.phi;
    r.duration = (K[r.i] * r.dist) / v;
    r.mode = 'stop'; r.t = 0;
  }

  return {
    root, update, spin, snap, show, nudge, rollToGame, rollFromGame, hideGame, printRoom, lightRoom,
    // Where each reel rests (a nudge in flight counts as done), and back again.
    pose: () => reels.map((r) => (r.mode === 'nudge' ? r.to : r.phi)),
    restore(phis) { reels.forEach((r, i) => { r.phi = r.prev = phis[i]; r.mode = 'rest'; r.g.rotation.x = r.phi; }); },
    dispose() { disposeAll([root]); },
    get busy() { return reels.some((r) => r.mode !== 'rest' && r.mode !== 'nudge'); },
    firstStopped: () => reels.some((r) => r.mode === 'bounce' || (r.mode === 'rest' && r.speed === 0)),
  };
}
