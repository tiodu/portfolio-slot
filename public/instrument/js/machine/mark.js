/*
 * The machine's own mark: two cherries on a forked stem, filled with five
 * flat stripes. The slot-machine fruit, dressed like an 80s computer badge.
 * Drawn once here, for both the 3D cabinet's plate and the 2D machine.
 */
const STRIPES = ['#d8402f', '#ec8a2c', '#f0bf3a', '#5a9e4b', '#3577ad'];

export function drawMark(x, size) {
  x.save();
  x.scale(size / 100, size / 100);
  // The silhouette, one filled part at a time.
  const part = (draw) => { x.beginPath(); draw(); x.fill(); };
  part(() => x.arc(27, 68, 23, 0, Math.PI * 2));
  part(() => x.arc(74, 72, 23, 0, Math.PI * 2));
  part(() => { x.moveTo(55, 17); x.quadraticCurveTo(68, 2, 90, 12); x.quadraticCurveTo(78, 31, 55, 17); });
  part(() => { x.moveTo(52, 13); x.quadraticCurveTo(32, 26, 25, 50); x.lineTo(33, 50); x.quadraticCurveTo(40, 32, 57, 20); });
  part(() => { x.moveTo(52, 15); x.quadraticCurveTo(68, 32, 70, 54); x.lineTo(78, 54); x.quadraticCurveTo(77, 28, 57, 11); });
  // The stripes, only where the silhouette is. One gradient with hard stops,
  // because source-in clears everything outside the shape being painted.
  const g = x.createLinearGradient(0, 6, 0, 95);
  STRIPES.forEach((c, i) => { g.addColorStop(i / STRIPES.length, c); g.addColorStop((i + 1) / STRIPES.length, c); });
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = g;
  x.fillRect(0, 0, 100, 100);
  x.restore();
}
