import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PHASE, RUNNER, createRun } from "../public/instrument/js/game/run.js";

// A small seeded generator, so a failing run can be played again.
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 48271) % 2147483647;
    return s / 2147483647;
  };
}

function play({ beat = false, seed = 1, fps = 60, pilot = () => false }) {
  const run = createRun({ beat, random: seeded(seed) });
  let seconds = 0;
  while (run.phase !== "over" && seconds < 120) {
    if (pilot(run)) run.hop();
    run.step(1 / fps);
    seconds += 1 / fps;
  }
  return { ...run, seconds };
}

const nose = RUNNER.x + RUNNER.w;
// A player who hops when a disk is close.
const close = (run) => !run.up && run.disks.some((d) => !d.met && d.x - nose < 12);
const beside = (run) => !run.up && run.disks.some((d) => d.place === 2);

describe("lever jump", () => {
  it("can always be cleared, at any refresh rate", () => {
    for (const fps of [30, 60, 144]) {
      for (let seed = 1; seed <= 150; seed++) {
        const r = play({ seed, fps, pilot: close });
        assert.equal(r.hopped, r.total, `seed ${seed} at ${fps} fps`);
      }
    }
  });

  it("can always be cleared one step at a time (reduced motion)", () => {
    for (let seed = 1; seed <= 150; seed++) {
      const r = play({ beat: true, seed, pilot: beside });
      assert.equal(r.hopped, r.total, `seed ${seed}`);
    }
  });

  it("lasts about half a minute, however badly it goes", () => {
    for (const beat of [false, true]) {
      const r = play({ beat });
      assert.equal(r.hopped, 0);
      assert.ok(r.total >= 8);
      assert.ok(r.seconds > PHASE.run && r.seconds < 38, `${r.seconds}s`);
    }
  });

  it("does not reward hopping all the time", () => {
    const r = play({ pilot: () => true });
    assert.ok(r.hopped < r.total);
  });
});
