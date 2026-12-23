/*
 * Lever jump: one run, from the reels rolling round to the score.
 * It drives whichever machine is on the page through the same four calls
 * (enterGame, gameFrame, setLed, leaveGame), so the 3D cabinet and the 2D
 * one play the same game.
 */
import { createRun, WORLD, PHASE } from './run.js';
import { drawRun } from './draw.js';
import { addTick } from '../motion.js';

const SCALE = 4;           // canvas pixels per game pixel, so the edges stay crisp

export function createLeverJump({ machine, lamps, beat }) {
  const canvas = document.createElement('canvas');
  canvas.width = WORLD.w * SCALE; canvas.height = WORLD.h * SCALE;
  const x = canvas.getContext('2d');
  let run = null;          // the run on the reels, or null

  /** The lever, the button, a tap or a key: they all come here. */
  function hop() {
    if (!run || machine.skipInsert?.()) return;
    if (run.phase === 'score') { if (run.t > 0.5) run.phase = 'over'; return; }   // seen enough
    if (run.hop()) machine.gamePull();
  }

  /* Resolves with { hopped, total }, or null if it was stopped.
     visible(): false holds the run still, for when the machine is off screen. */
  async function play({ signal, visible, onScore }) {
    const cs = getComputedStyle(document.documentElement);
    const inks = { ink: cs.getPropertyValue('--machine-ink').trim(), paper: cs.getPropertyValue('--machine-paper').trim() };
    x.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    run = createRun({ beat });
    const me = run;
    drawRun(x, me, inks);
    let lamp = -1;
    const finished = await machine.enterGame(canvas, { onPull: hop, signal }) && await new Promise((resolve) => {
      let scored = false;
      const off = addTick((dt) => {
        if (signal.aborted) { off(); resolve(false); return; }
        if (!visible()) return;
        me.step(dt);
        if (me.phase === 'over') { off(); resolve(true); return; }
        if (me.phase === 'score' && !scored) { scored = true; onScore?.(me); }
        // The case lamps count the quarters of the run.
        const now = me.phase === 'run' ? Math.min(lamps - 1, Math.floor((me.t / PHASE.run) * lamps)) : -1;
        if (now !== lamp) { lamp = now; machine.setLed(lamp); }
        drawRun(x, me, inks);
        machine.gameFrame();
      });
    });
    run = null;
    return finished ? { hopped: me.hopped, total: me.total } : null;
  }

  return { play, hop, get run() { return run; } };
}
