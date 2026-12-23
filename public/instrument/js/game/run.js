/*
 * Lever jump, the rules. A small computer runs across the three reels and
 * hops the floppy disks. No drawing and no DOM in here.
 *
 * Concept: a fixed timestep. The run moves in equal steps of 1/120 s,
 * however fast the screen refreshes, so a hop has the same height and
 * length on a 60 Hz phone and a 144 Hz monitor, and a test can play a
 * whole run in a millisecond.
 *
 * Two versions of time, one set of rules:
 * - smooth: disks glide in, slowly getting faster;
 * - beat (reduced motion): nothing glides. Disks step from place to place
 *   twice a second, like a handheld LCD game. Hop when one is next to you.
 *
 * Nothing ends a run early: a missed disk is swallowed and you carry on.
 * The score is disks hopped. Never money, never luck.
 */

// Game pixels. Three reels of 40, with the gaps between them.
export const WORLD = { w: 130, h: 113, reel: 40, gap: 5, ground: 84 };
export const PHASE = { ready: 1.8, run: 26, score: 3.2 };   // seconds; the last disks clear after `run`

const STEP = 1 / 120;
const HOP = { height: 28, time: 0.6 };
const G = (8 * HOP.height) / HOP.time ** 2, V0 = (4 * HOP.height) / HOP.time;
const BUFFER = 0.09;                          // a pull just before landing still counts
const SPEED = { from: 68, to: 100 };          // pixels a second
const DAZED = 0.55;                           // seconds of crossed eyes
export const RUNNER = { x: 10, w: 14, h: 16 };
const BODY = { x: RUNNER.x + 2, w: 10 };      // kinder than the drawing
const KINDS = {
  one: { w: 10, h: 10, disks: 1, from: 0 },
  stack: { w: 10, h: 15, disks: 2, from: 8 }, // from: seconds into the run
  pair: { w: 21, h: 10, disks: 2, from: 15 },
};
// Reduced motion: nine places, three to a reel. The runner stands on the second.
const BEAT = 0.52, HOME = 1, LAST = 8;
const placeX = (i) => Math.floor(i / 3) * (WORLD.reel + WORLD.gap) + 1 + (i % 3) * 14;

export function createRun({ beat = false, random = Math.random } = {}) {
  const run = {
    beat, phase: 'ready', t: 0,               // t: seconds into this phase
    y: 0, up: false, dazed: 0, distance: 0,
    disks: [], hopped: 0, total: 0, ticks: 0,
    get progress() { return run.phase === 'ready' ? 0 : run.phase === 'run' ? Math.min(1, run.t / PHASE.run) : 1; },
    hop, step,
  };
  let vy = 0, queued = 0, nextAt = 0.2, spare = 0, landAt = 0, nextTick = BEAT, nextDisk = 1;

  /** Pull. True if it made the runner jump. */
  function hop() {
    if (run.phase === 'score') return false;
    if (run.up) { queued = BUFFER; return false; }
    run.up = true;
    if (beat) { run.y = 18; landAt = run.ticks + 2; } else vy = V0;
    return true;
  }

  function add(kind, x) {
    const k = KINDS[kind];
    run.disks.push({ kind, x, w: k.w, h: k.h, disks: k.disks, place: LAST, met: false });
    run.total += k.disks;
  }
  const hit = (d) => { d.met = d.eaten = true; run.dazed = DAZED; };
  const clear = (d) => { d.met = true; run.hopped += d.disks; };

  function glide(h) {
    const speed = SPEED.from + (SPEED.to - SPEED.from) * run.progress;
    run.distance += speed * h;
    if (run.up) {
      run.y += vy * h; vy -= G * h;
      if (run.y <= 0) { run.y = 0; run.up = false; if (queued > 0) { queued = 0; hop(); } }
    }
    queued = Math.max(0, queued - h);
    if (run.phase !== 'run') return;
    if (run.t >= nextAt && run.t < PHASE.run) {
      const kinds = Object.keys(KINDS).filter((k) => run.t >= KINDS[k].from);
      add(kinds[Math.floor(random() * kinds.length)], WORLD.w);
      nextAt = run.t + 1.15 + random() * 0.75;
    }
    for (const d of run.disks) {
      d.x -= speed * h;
      if (d.met) continue;
      const over = d.x + 1 < BODY.x + BODY.w && d.x + d.w - 1 > BODY.x;
      if (over && run.y < d.h - 1) hit(d);
      else if (d.x + d.w - 1 <= BODY.x) clear(d);
    }
    run.disks = run.disks.filter((d) => d.x > -d.w && !d.eaten);
  }

  function tick() {
    run.ticks += 1;
    if (run.up && run.ticks >= landAt) { run.up = false; run.y = 0; }
    if (run.phase !== 'run') return;
    for (const d of run.disks) {
      d.place -= 1; d.x = placeX(d.place);
      if (d.place === HOME) { if (run.up) clear(d); else hit(d); }
    }
    run.disks = run.disks.filter((d) => d.place >= 0 && !d.eaten);
    if (--nextDisk <= 0 && run.t < PHASE.run) { add('one', placeX(LAST)); nextDisk = 3 + Math.floor(random() * 3); }
  }

  function advance(h) {
    run.t += h;
    run.dazed = Math.max(0, run.dazed - h);
    if (beat) { nextTick -= h; if (nextTick <= 0) { nextTick += BEAT; tick(); } } else glide(h);
    if (run.phase === 'ready' && run.t >= PHASE.ready) { run.phase = 'run'; run.t = 0; }
    else if (run.phase === 'run' && run.t >= PHASE.run && !run.disks.some((d) => !d.met) && !run.up) { run.phase = 'score'; run.t = 0; }
    else if (run.phase === 'score' && run.t >= PHASE.score) run.phase = 'over';
  }

  /** Move on by dt seconds. */
  function step(dt) {
    for (spare += dt; spare >= STEP && run.phase !== 'over'; spare -= STEP) advance(STEP);
  }
  return run;
}
