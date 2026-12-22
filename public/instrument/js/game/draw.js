/*
 * Lever jump, the picture. Two inks on the reel's own paper, drawn from
 * text sprites, so the game looks printed on the reels.
 * The runner is this machine's own small cousin: a box with a screen, a
 * disk slot, legs and a lever. Original art, no maker's marks.
 */
import { WORLD, RUNNER } from './run.js';

const BOX = [
  ' ############ ',
  '#............#',
  '#.##########.#',
  '#.#........#.#',
  '#.#........#.#',
  '#.#........#.#',
  '#.##########.#',
  '#............#',
  '#......#####.#',
  '#............#',
  ' ############ ',
];
const EYES = { open: ['', ' #  #', ' #  #'], shut: ['', '', ' #  #'], dazed: ['# #  # #', ' #    # ', '# #  # #'] };
const LEGS = {
  a: ['   ##    ##   ', '   ##    ##   ', '  ##      ##  ', '  ###     ### '],
  b: ['   ##    ##   ', '    ##  ##    ', '    ##  ##    ', '    ### ###   '],
  up: ['   ##    ##   ', '  ##    ##    ', '              ', '              '],
};
const LEVER = {
  up: ['##', '##', ' #', '# ', '# ', '# '],
  down: ['  ', '  ', '  ', '# ', '##', '##'],
};
const DISK = [
  '######### ',
  '##....#.##',
  '##....#.##',
  '##....#.##',
  '##########',
  '##......##',
  '##.####.##',
  '##......##',
  '##.###..##',
  '##########',
];
const FONT = {
  0: '###|# #|# #|# #|###', 1: ' # |## | # | # |###', 2: '###|  #|###|#  |###', 3: '###|  #|###|  #|###', 4: '# #|# #|###|  #|  #',
  5: '###|#  |###|  #|###', 6: '###|#  |###|# #|###', 7: '###|  #|  #|  #|  #', 8: '###|# #|###|# #|###', 9: '###|# #|###|  #|###',
  D: '## |# #|# #|# #|## ', E: '###|#  |## |#  |###', F: '###|#  |## |#  |#  ', H: '# #|# #|###|# #|# #', I: '###| # | # | # |###',
  K: '# #|# #|## |# #|# #', L: '#  |#  |#  |#  |###', O: '###|# #|# #|# #|###', P: '###|# #|###|#  |#  ', S: '###|#  |###|  #|###',
  T: '###| # | # | # | # ', U: '# #|# #|# #|# #|###',
};
// Something to run past: windows left open on a desktop, very faint.
const WINDOWS = [[0, 26, 18], [38, 18, 12], [66, 32, 24], [112, 20, 15], [142, 28, 20]];
const LOOP = 180;

const reelX = (i) => i * (WORLD.reel + WORLD.gap);

/** x: a 2D context scaled so that one unit is one game pixel. */
export function drawRun(x, run, { ink, paper }) {
  const { w, h, reel, gap, ground } = WORLD;
  const dot = (px, py, pw = 1, ph = 1) => x.fillRect(Math.round(px), Math.round(py), pw, ph);
  function sprite(rows, px, py) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ' ') { x.fillStyle = row[i] === '#' ? ink : paper; dot(px + i, py + j); } });
  }
  function text(s, reelIndex, y, size) {
    const width = (s.length * 4 - 1) * size;
    let px = reelX(reelIndex) + Math.round((reel - width) / 2);
    x.fillStyle = ink;
    for (const ch of s) {
      FONT[ch].split('|').forEach((row, j) => { for (let i = 0; i < 3; i++) if (row[i] === '#') dot(px + i * size, y + j * size, size, size); });
      px += 4 * size;
    }
  }

  x.globalAlpha = 1;
  x.fillStyle = paper;
  x.fillRect(0, 0, w, h);

  if (run.phase === 'score' || run.phase === 'over') {
    text(String(run.hopped), 0, 43, 4);
    text('OF', 1, 48, 2);
    text(String(run.total), 2, 43, 4);
    text('HOPPED', 0, 71, 1);
    text('DISKS', 2, 71, 1);
  } else {
    // Desk: windows far away, the ground line, and marks that pass by on it.
    x.fillStyle = ink;
    x.globalAlpha = 0.14;
    const far = run.beat ? 0 : (run.distance * 0.18) % LOOP;
    for (const [wx, ww, wh] of WINDOWS) {
      for (const at of [wx - far, wx - far + LOOP]) {
        if (at > w || at + ww < 0) continue;
        const y = ground - wh;
        dot(at, y, ww, 3); dot(at, y + 3, 1, wh - 3); dot(at + ww - 1, y + 3, 1, wh - 3);
      }
    }
    x.globalAlpha = 1;
    dot(0, ground, w, 1);
    const near = run.beat ? 0 : run.distance % 26;
    for (let i = 0; i < 7; i++) { dot(i * 26 - near, ground + 3, 6, 1); dot(i * 26 + 13 - near, ground + 6, 3, 1); }

    for (const d of run.disks) {
      if (d.kind === 'stack') sprite(DISK, d.x, ground - 15);
      sprite(DISK, d.x, ground - 10);
      if (d.kind === 'pair') sprite(DISK, d.x + 11, ground - 10);
    }

    // The runner. Its lever goes down as yours does.
    const top = ground - RUNNER.h - run.y + (run.up ? 2 : 0);
    const stride = run.beat ? run.ticks % 2 : Math.floor(run.distance / 9) % 2;
    const bob = !run.up && !run.beat && stride ? 1 : 0;
    sprite(run.up ? LEGS.up : stride ? LEGS.b : LEGS.a, RUNNER.x, top + 11);
    sprite(BOX, RUNNER.x, top + bob);
    const blink = !run.beat && run.distance % 260 < 9;
    sprite(EYES[run.dazed ? 'dazed' : blink ? 'shut' : 'open'], RUNNER.x + 3, top + 3 + bob);
    sprite(run.up ? LEVER.down : LEVER.up, RUNNER.x + 15, top + 1 + bob);
    x.fillStyle = ink; dot(RUNNER.x + 14, top + 6 + bob);

    if (run.phase === 'ready') ['PULL', 'TO', 'HOP'].forEach((s, i) => text(s, i, 30, 2));
    else {
      text(String(run.hopped), 0, 28, 2);
      // How much of the run is left, as a loading bar.
      const bx = reelX(2) + 5;
      x.fillStyle = ink; dot(bx, 30, 30, 6);
      x.fillStyle = paper; dot(bx + 1, 31, 28, 4);
      x.fillStyle = ink; dot(bx + 2, 32, Math.round(26 * run.progress), 2);
    }
  }
  // The gaps between the reels: nothing is printed there.
  for (let i = 1; i < 3; i++) x.clearRect(reelX(i) - gap, 0, gap, h);
}
