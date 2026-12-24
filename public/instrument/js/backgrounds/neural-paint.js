/*
 * Neural paint. A real, very small neural network (3 layers of 8 neurons,
 * untrained) runs once per pixel on the GPU: position and time go in, a mix
 * of five paper tints comes out. Random weights are the whole design, so a
 * tap blends to a new set and the picture changes completely.
 * The technique is known as a CPPN, a pattern-producing network.
 */
import { canvasIn, tints } from './kit.js';

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uSize; uniform float uTime; uniform vec2 uPointer;
uniform mat4 uW[12]; uniform vec4 uB[6]; uniform vec3 uTint[5];
out vec4 colour;
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uSize) / min(max(uSize.x, 700.0), uSize.y) * 2.1;
  float near = exp(-3.0 * dot(p - uPointer, p - uPointer));
  vec4 a = vec4(p, length(p), 0.7 * sin(uTime * 0.11));
  vec4 b = vec4(0.7 * cos(uTime * 0.083), near * 0.8, sin(p.x * 1.4 + uTime * 0.05), 1.0);
  for (int l = 0; l < 3; l++) {
    vec4 na = uW[l * 4] * a + uW[l * 4 + 1] * b + uB[l * 2];
    vec4 nb = uW[l * 4 + 2] * a + uW[l * 4 + 3] * b + uB[l * 2 + 1];
    a = l == 1 ? sin(na * 1.3) : tanh(na);
    b = tanh(nb);
  }
  vec4 k = exp(a * 4.2); float k5 = exp(b.x * 4.2);
  vec3 c = (uTint[0] * k.x + uTint[1] * k.y + uTint[2] * k.z + uTint[3] * k.w + uTint[4] * k5) / (k.x + k.y + k.z + k.w + k5);
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  colour = vec4(c + grain * 0.012, 1.0);
}`;
const VERT = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const N = 12 * 16 + 6 * 4;
/* Seeded, so the first picture is the same one for everybody. */
function weights(seed) {
  let s = seed;
  const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
  return Float32Array.from({ length: N }, () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r()) * 0.9);
}

export default function neuralPaint(ctx) {
  const canvas = canvasIn(ctx, Math.min(ctx.dpr, 1));   // it is all soft shapes: one sample a pixel is plenty
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) throw new Error('needs WebGL 2');
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const at = (n) => gl.getUniformLocation(prog, n);
  const u = { size: at('uSize'), time: at('uTime'), pointer: at('uPointer'), w: at('uW'), b: at('uB'), tint: at('uTint') };
  gl.uniform3fv(u.tint, tints(ctx).flat().map((v) => v / 255));
  gl.uniform2f(u.size, canvas.width, canvas.height);
  gl.viewport(0, 0, canvas.width, canvas.height);

  let seed = 11, from = weights(seed * 7919), to = from, mix = 1;
  const now = new Float32Array(N);
  const soft = { x: 3, y: 3 };
  function draw(t) {
    const e = mix * mix * (3 - 2 * mix);
    for (let i = 0; i < N; i++) now[i] = from[i] + (to[i] - from[i]) * e;
    gl.uniformMatrix4fv(u.w, false, now.subarray(0, 192));
    gl.uniform4fv(u.b, now.subarray(192));
    gl.uniform1f(u.time, t);
    gl.uniform2f(u.pointer, soft.x, soft.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  draw(0);
  return {
    fps: 30,
    frame(t, dt) {
      mix = Math.min(1, mix + dt / 1.6);
      const unit = Math.min(Math.max(ctx.w, 700), ctx.h) / 2.1;
      if (ctx.pointer.x > -1e3) {
        soft.x += ((ctx.pointer.x - ctx.w / 2) / unit - soft.x) * 0.06;
        soft.y += ((ctx.h / 2 - ctx.pointer.y) / unit - soft.y) * 0.06;
      }
      draw(t);
    },
    press() { from = now.slice(); to = weights(++seed * 7919); mix = ctx.reduced ? 1 : 0; if (ctx.reduced) draw(0); },
    destroy() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}
