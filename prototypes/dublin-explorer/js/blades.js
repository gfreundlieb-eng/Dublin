// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// Real blades of grass around the player, only with Graphics: beautiful. The meadow is cut into squares; the ones near the player are planted, each blade
// always in the same place. The shader draws every blade, lets the wind run over the field and presses it down where somebody stands.
import { rng } from './math.js';
import { COMMON } from './gl.js';

const CELL = 2.6, RING = 3, SIDE = RING * 2 + 1, FLOATS = 8, SEG = 3, VERTS = (SEG * 2 - 1) * 3; // squares of 2.6 m, 7 x 7 of them
const VS = `#version 300 es
precision highp float; layout(location=0) in vec4 aAt; layout(location=1) in vec4 aCol; // place and height | colour and a number for this blade
uniform mat4 uVP, uLightVP; uniform vec3 uCam, uGust, uMid; uniform vec4 uFeet[8]; uniform float uReach; out vec3 vW; out vec3 vN; out vec3 vC; out vec4 vSh; out float vY;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 9358.5); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y); }
void main(){ int t = gl_VertexID / 3, c = gl_VertexID % 3, row = t / 2; bool up = t % 2 == 1; // a strip of ${SEG} pieces that ends in a point
  float y = float(up ? (c == 0 ? row : row + 1) : (c == 2 ? row + 1 : row)) / ${SEG}.0, side = up ? (c == 1 ? 1.0 : c == 0 ? 1.0 : -1.0) : (c == 1 ? 1.0 : -1.0);
  float q = aCol.a * 255.0, a = q * 2.399, d = distance(aAt.xz, uCam.xz), away = distance(aAt.xz, uMid.xz), H = aAt.w * (1.0 - smoothstep(uReach * 0.45, uReach, away)) * step(away, uReach * (0.55 + 0.45 * h(vec2(q, 5.0)))); vec2 dir = vec2(cos(a), sin(a));
  float w = (0.011 + 0.0016 * d) * (1.0 - y); vec2 lean = vec2(-dir.y, dir.x) * (0.18 + 0.5 * h(vec2(q, 3.0)));
  float gust = n(aAt.xz * 0.2 - uGust.xy * 0.55); lean += normalize(uGust.xy + 1e-4) * uGust.z * (gust * 0.95 - 0.1 + 0.09 * sin(uGust.x * 6.0 + q) * gust); float press = 0.0;
  for (int i = 0; i < 8; i++) { vec2 o = aAt.xz - uFeet[i].xz; float k = (1.0 - smoothstep(uFeet[i].w * 0.3, uFeet[i].w, length(o))) * step(abs(aAt.y - uFeet[i].y), 0.7); lean += normalize(o + 1e-4) * k * 1.7; press = max(press, k); }
  float b = y * y; vec3 p = vec3(aAt.x + dir.x * w * side, aAt.y, aAt.z + dir.y * w * side); p.xz += lean * b * H; p.y += H * y * (1.0 - 0.6 * press) / sqrt(1.0 + dot(lean, lean) * b);
  vW = p; vY = y; vN = normalize(vec3(-dir.y * 0.5 + lean.x * 0.3, 1.0, dir.x * 0.5 + lean.y * 0.3)); vC = aCol.rgb * (0.86 + 0.3 * h(vec2(q, 9.0)) + 0.14 * gust); vSh = uLightVP * vec4(p, 1.0); gl_Position = H < 0.012 ? vec4(2.0, 2.0, 2.0, 1.0) : uVP * vec4(p, 1.0); }`;

export class Blades {
  /** r is the Renderer. */
  constructor(r) {
    this.r = r; const gl = r.gl; this.pr = r.prog(VS, `#version 300 es
precision highp float; ${COMMON}
in vec3 vW; in vec3 vN; in vec3 vC; in vec4 vSh; in float vY; out vec4 o;
void main(){ vec3 v = normalize(uCam - vW), n = normalize(vN); vec3 base = vC * mix(0.5, 1.12, vY); float sh = uShadowOn > 0.5 ? shadowAt(vSh, true) : 1.0; vec3 c = light(base, n, vW, sh, 0.0);
  c += base * uSunCol * pow(max(dot(-v, uSun), 0.0), 4.0) * vY * 0.8 * sh; // the low sun shines through the tips
  o = vec4(film(haze(c, -v, 1.0 / gl_FragCoord.w) + (uEve.x > 0.0 ? lampHalos(uCam, -v, length(vW - uCam)) : vec3(0.0))), 1.0); }`);
    this.vao = gl.createVertexArray(); this.buf = gl.createBuffer(); this.size = 0; this.at = new Array(SIDE * SIDE).fill(''); this.count = new Int32Array(SIDE * SIDE); this.feet = new Float32Array(32); this.drawn = 0; this.time = 0;
  }
  room(n) { // how many blades fit into one square; all is planted again when that changes
    const gl = this.r.gl; this.size = n; this.data = new ArrayBuffer(n * 20); this.f = new Float32Array(this.data); this.u = new Uint8Array(this.data); this.at.fill(''); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, SIDE * SIDE * n * 20, gl.DYNAMIC_DRAW);
    for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null);
  }
  /** Plant one square. sward(x, z) = null or [ground, colour, height, exact ground(x, z)]; s0 = out in the country, where the ground is darker than its colour. */
  plant(k, i, j, sward, s0) {
    const R = rng((i * 73856093 ^ j * 19349663) >>> 0), n = this.size, f = this.f, u = this.u; let m = 0; const dim = s0 ? 0.8 : 1, cache = new Map(); // the ground is asked for every 40 cm
    for (let q = 0; q < n; q++) { const x = (i + R()) * CELL, z = (j + R()) * CELL, s = R(), id = R() * 255 | 0, key = Math.floor(x * 2.5) * 4096 + Math.floor(z * 2.5); let g = cache.get(key); if (g === undefined) cache.set(key, g = sward(x, z)); if (!g) continue; const y = g[3] ? g[3](x, z) : g[0]; f[m * 5] = x; f[m * 5 + 1] = y - 0.015; f[m * 5 + 2] = z; f[m * 5 + 3] = g[2] * this.tall * (0.5 + 0.8 * s); u.set([g[1][0] * dim, g[1][1] * dim, g[1][2] * dim, id], m * 20 + 16); m++; }
    this.count[k] = m; if (m) { const gl = this.r.gl; gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferSubData(gl.ARRAY_BUFFER, k * n * 20, this.u, 0, m * 20); }
  }
  /**
   * s = { density (blades on a square metre), sward, key (which place this is), feet: [x, y, z, reach] of everybody near, wind: [x, z, strength], dt }
   */
  draw(cam, eye, s) {
    this.drawn = 0; if (!(s.density > 0) || !s.sward) return; const r = this.r, gl = r.gl, n = Math.round(s.density * CELL * CELL); if (n !== this.size || s.tall !== this.tall) { this.tall = s.tall; this.room(n); } const ci = Math.floor(eye[0] / CELL), cj = Math.floor(eye[2] / CELL); let left = 5; // a few squares in each picture, the nearest first
    const todo = []; for (let i = ci - RING; i <= ci + RING; i++) for (let j = cj - RING; j <= cj + RING; j++) { const k = ((i % SIDE) + SIDE) % SIDE * SIDE + ((j % SIDE) + SIDE) % SIDE, id = s.key + ':' + i + ':' + j; if (this.at[k] !== id) todo.push([Math.hypot(i - ci, j - cj), k, i, j, id]); }
    todo.sort((a, b) => a[0] - b[0]); for (const [, k, i, j, id] of todo) if (left-- > 0) { this.plant(k, i, j, s.sward, s.key !== 'city'); this.at[k] = id; } else if (!this.at[k].startsWith(s.key + ':')) this.count[k] = 0;
    if (!this.count.some(v => v)) return; this.time += s.dt; const p = this.pr; gl.useProgram(p.p); r.setEnv(p); this.feet.fill(-999); s.feet.slice(0, 8).forEach((q, i) => this.feet.set(q, i * 4)); gl.uniform4fv(p.u.uFeet, this.feet); const [wx, wz, ws] = s.wind; gl.uniform3f(p.u.uGust, wx * this.time, wz * this.time, ws); gl.uniform1f(p.u.uReach, CELL * RING); gl.uniform3fv(p.u.uMid, eye);
    gl.disable(gl.CULL_FACE); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf);
    for (let k = 0; k < SIDE * SIDE; k++) { const m = this.count[k]; if (!m) continue; const o = k * this.size * 20; gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, o); gl.vertexAttribPointer(1, 4, gl.UNSIGNED_BYTE, true, 20, o + 16); gl.drawArraysInstanced(gl.TRIANGLES, 0, VERTS, m); this.drawn += m; }
    gl.bindVertexArray(null);
  }
}
