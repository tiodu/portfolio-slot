/*
 * Concept: image-based lighting. Metal and paint look like whatever they
 * reflect, so the room matters more than the lamps. Each studio is a tiny
 * scene nobody sees: it is photographed once into an environment map, and
 * every material on the cabinet reflects that map.
 *
 * 'room' is Three's neutral grey room. 'hangar' is a dark one with a few
 * strip lights: bevels pick up thin bright lines, the flat faces between
 * them stay deep in colour. 'daylight' is a white studio with one big window
 * high on the left and a dim right wall, so each side of a pale object gets
 * its own tone.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// A scene to be photographed, and a way to add glowing boxes to it.
function set() {
  const scene = new THREE.Scene();
  const box = new THREE.BoxGeometry();
  const add = (color, power, size, at, side = THREE.FrontSide) => {
    const m = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side }));
    m.scale.set(...size);
    m.position.set(...at);
    scene.add(m);
  };
  return { scene, add };
}

function hangar() {
  const { scene, add } = set();
  add('#a9a4c4', 0.62, [24, 14, 24], [0, 4, 0], THREE.BackSide);   // the walls: dim, a little cool
  add('#fff4e6', 9, [7, 0.2, 3], [-3, 10, 4]);                     // softbox overhead, front left
  add('#ffffff', 7, [0.2, 9, 1], [-11, 4, 5]);                     // tall strip, left
  add('#cfd8ff', 9, [0.2, 8, 1.6], [11, 5, 2]);                    // tall strip, right: the lever side
  add('#dfe4ff', 5, [9, 0.6, 0.2], [2, 8, -11]);                   // long strip behind
  add('#ff7a2a', 0.8, [12, 0.2, 2.5], [0, -2.6, 7]);                // floor glow, bounced up
  return scene;
}

function daylight() {
  const { scene, add } = set();
  add('#f3efe8', 0.6, [26, 16, 26], [0, 5, 0], THREE.BackSide);    // the walls
  add('#ffffff', 6, [9, 0.2, 7], [-3, 12, 5]);                     // skylight, front left
  add('#fffaf0', 5, [0.2, 8, 6], [-12, 5, 6]);                     // the window, left
  add('#8f887c', 0.5, [0.2, 14, 22], [12.4, 5, 0]);                // the right wall, in shade
  add('#ffffff', 5, [0.2, 9, 1.2], [12, 5, 6]);                    // one strip on it: the edge light
  add('#fff6e4', 0.9, [24, 0.2, 14], [0, -2.8, 6]);                // white floor, bounced up
  return scene;
}

const STUDIOS = {
  room: { scene: () => new RoomEnvironment(), env: 1.05, key: ['#fff6ec', 1.5], rim: ['#e9f0ff', 2.6], ambient: 0.15 },
  hangar: { scene: hangar, env: 1.12, key: ['#fffaf4', 3.0], rim: ['#d6ccff', 1.7], ambient: 0.4 },
  daylight: { scene: daylight, env: 1.12, key: ['#fffaf2', 2.0], rim: ['#eaf1ff', 1.2], ambient: 0.1 },
};

/* The scene's lights. use(name) switches studio; each map is made the first
   time it is asked for and kept. The number of lights never changes, so a
   switch is only new numbers for the shaders, not new shaders. */
export function createStudio(renderer, scene) {
  const maps = new Map();
  const key = new THREE.DirectionalLight();
  key.position.set(-4, 6, 7);
  const rim = new THREE.DirectionalLight();
  rim.position.set(5, 4, -6);
  const ambient = new THREE.AmbientLight('#ffffff');
  scene.add(key, rim, ambient);

  let current = 'room';
  function photograph(name) {
    const pmrem = new THREE.PMREMGenerator(renderer), room = STUDIOS[name].scene();
    maps.set(name, pmrem.fromScene(room, 0.04));
    pmrem.dispose();
    room.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  }
  function prepare(name = 'room') { if (!maps.has(name)) photograph(name); }
  return {
    prepare,
    use(name = 'room') {
      prepare(name);
      current = name;
      const s = STUDIOS[name];
      scene.environment = maps.get(name).texture;
      scene.environmentIntensity = s.env;
      key.color.set(s.key[0]); key.intensity = s.key[1];
      rim.color.set(s.rim[0]); rim.intensity = s.rim[1];
      ambient.intensity = s.ambient;
    },
    /* The maps were drawn on the GPU, so nothing can upload them again after
       a lost context: photograph every room anew. The old maps went with it. */
    restore() {
      [...maps.keys()].forEach(photograph);
      scene.environment = maps.get(current).texture;
    },
    dispose() { maps.forEach((rt) => rt.dispose()); },
  };
}
