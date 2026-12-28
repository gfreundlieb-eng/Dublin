// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Particles: small things in the air. Breath in the cold, smoke above chimneys, steam at the chip stall, leaves that
// fall and turn, drops that splash on the street, water kicked up by running feet, dust in the light of a room and
// sparks over a fire. All live in one list and are drawn with one call, after everything solid.
import { rng } from './math.js';

const MAX = 520, GLOWS = 90, SIZE = 12; // numbers for each particle: place, size, colour, cover, kind, turn, stretch, glow
const PUFF = 0, LEAF = 1, DROP = 2, MOTE = 3;
const VS = `#version 300 es
precision highp float; layout(location=0) in vec4 aAt; layout(location=1) in vec4 aCol; layout(location=2) in vec4 aKind;
uniform mat4 uVP; uniform vec3 uCam; out vec2 vQ; out vec4 vCol; flat out vec4 vKind; out float vNear;
const vec2 Q[6] = vec2[6](vec2(-1, -1), vec2(1, -1), vec2(1, 1), vec2(-1, -1), vec2(1, 1), vec2(-1, 1));
void main(){ vec2 q = Q[gl_VertexID]; vQ = q; vCol = aCol; vKind = aKind;
  vec3 z = normalize(uCam - aAt.xyz), x = normalize(cross(vec3(0.0, 1.0, 0.0), z)), y = cross(z, x); float c = cos(aKind.y), s = sin(aKind.y);
  vec2 e = vec2(q.x * c - q.y * s * aKind.z, q.x * s + q.y * c * aKind.z); if (aKind.x == 2.0) e = vec2(q.x, q.y * aKind.z);
  vNear = aKind.x < 0.5 ? smoothstep(0.7, 1.5, length(uCam - aAt.xyz)) : smoothstep(0.35, 1.1, length(uCam - aAt.xyz)); // no cloud right in front of the eye
  gl_Position = uVP * vec4(aAt.xyz + (x * e.x + y * e.y) * aAt.w, 1.0); }`;
const FS = `#version 300 es
precision highp float; in vec2 vQ; in vec4 vCol; flat in vec4 vKind; in float vNear; out vec4 o;
float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 9358.5); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.0), f.x), f.y); }
void main(){ float r = length(vQ), a = 0.0; vec3 c = vCol.rgb;
  if (vKind.x < 0.5) a = smoothstep(1.0, 0.1, r + (n(vQ * 2.2 + vKind.w * 40.0) * 0.6 + n(vQ * 5.0 + vKind.w * 17.0) * 0.3 - 0.45) * 0.9); // a ragged cloud
  else if (vKind.x < 1.5) { float w = 0.55 * (1.0 - vQ.y * vQ.y) * (1.0 - 0.35 * vQ.y); a = smoothstep(w, w - 0.12, abs(vQ.x)); c *= 0.75 + 0.35 * smoothstep(0.02, 0.1, abs(vQ.x)) + 0.12 * vQ.x; } // a leaf with its rib
  else if (vKind.x < 2.5) a = smoothstep(1.0, 0.2, r);
  else a = exp(-r * r * 4.0) * smoothstep(1.0, 0.8, r);
  a *= vCol.a * vNear; if (a < 0.004) discard; o = vec4(c * a, a * (vKind.x > 2.5 ? 0.0 : 1.0)); } // motes and sparks only add light`;

/** r is the Renderer. */
export class Particles {
  constructor(r) {
    this.r = r; const gl = r.gl; this.pr = r.prog(VS, FS); this.live = []; this.R = rng(9001); this.data = new Float32Array((MAX + GLOWS) * SIZE); this.glows = []; this.due = {}; this.vao = gl.createVertexArray(); this.buf = gl.createBuffer(); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, SIZE * 4, i * 16); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null);
  }
  /** One new particle: kind, place, speed, seconds, size from and to, colour, cover, extras. */
  add(kind, p, v, life, s0, s1, col, a, o = {}) { if (this.live.length < MAX) this.live.push({ kind, x: p[0], y: p[1], z: p[2], vx: v[0], vy: v[1], vz: v[2], t: 0, life, s0, s1, col, a, seed: this.R(), turn: this.R() * 6.28, spin: 0, fall: 0, wind: 0, ...o }); }
  /** How many are due after dt seconds at n a second. */
  tick(key, n, dt) { const v = (this.due[key] || 0) + n * dt, k = Math.floor(v); this.due[key] = v - k; return Math.min(k, 40); }
  clear() { this.live.length = 0; this.glows = []; }
  /**
   * s = what is going on: { amount, room, grid, cam, look (yaw of the camera), player, people, cold, rain, wet, smoke (places), steam (places), glows (flames of candles), park(x, z), env }
   */
  update(dt, s) {
    const R = this.R, P = s.cam, n = s.amount, fog = s.env.fogCol; if (n <= 0) return this.clear(); if (s.room !== this.room) { this.clear(); this.room = s.room; }
    const near = (d0, d1, spread) => { const a = s.look + Math.PI + (R() - 0.5) * spread, d = d0 + (d1 - d0) * Math.sqrt(R()); return [P[0] + Math.sin(a) * d, P[2] + Math.cos(a) * d]; };
    this.time = (this.time || 0) + dt; this.glows = s.room ? [] : (s.glows || []).filter(q => Math.abs(q[0] - P[0]) < 80 && Math.abs(q[2] - P[2]) < 80).map(q => [(q[0] - P[0]) ** 2 + (q[2] - P[2]) ** 2, q]).sort((a, b) => a[0] - b[0]).slice(0, GLOWS).map(q => q[1]);
    if (s.room) {
      const m = s.room; while (this.live.length < 70 * n) this.add(MOTE, [(R() - 0.5) * m.w, 0.3 + R() * (Math.min(m.h, 4) - 0.4), (R() - 0.5) * m.d], [(R() - 0.5) * 0.05, (R() - 0.4) * 0.03, (R() - 0.5) * 0.05], 5 + R() * 9, 0.013, 0.016, [1, 0.8, 0.5], 0.75, { sway: 0.05 });
      for (const [i] of m.fires || []) for (let l = m.lights[i], k = this.tick('fire' + i, 5 * n, dt); k > 0; k--) this.add(MOTE, [l[0] + (R() - 0.5) * 0.4, 0.3, l[2] + (R() - 0.5) * 0.15], [(R() - 0.5) * 0.12, 0.5 + R() * 0.5, (R() - 0.5) * 0.08], 0.5 + R() * 0.7, 0.022, 0.008, [1.8, 0.75, 0.2], 1, { sway: 0.35 });
    } else {
      if (s.cold) for (const c of s.people) { if (c.far > 14 || c.pose === 'swim' || (c === s.player && s.speed > 3)) continue; const k = 'b' + c.uid; const old = this.due[k] ?? R() * 3; this.due[k] = old - dt; if (this.due[k] > 0) continue; this.due[k] = 2.6 + R() * 1.6;
        const a = c.yaw + (c.head || 0), h = 1.56 * (c.scale || 1) - (c.clip === 'sit' ? 0.45 : 0), f = [Math.sin(a), Math.cos(a)]; for (let i = 0; i < 3; i++) this.add(PUFF, [c.pos[0] + f[0] * 0.2, c.pos[1] + h, c.pos[2] + f[1] * 0.2], [f[0] * (0.45 + R() * 0.3), -0.04 + R() * 0.06, f[1] * (0.45 + R() * 0.3)], 0.9 + R() * 0.5, 0.03, 0.15, [fog[0] * 0.6 + 0.2, fog[1] * 0.6 + 0.2, fog[2] * 0.6 + 0.22], 0.17, { drag: 2.2 }); } // thin enough to see the face behind it
      for (const q of s.smoke) { const d = Math.hypot(q[0] - P[0], q[2] - P[2]); if (d > 110) continue; for (let k = this.tick('s' + q[0].toFixed(1) + q[2].toFixed(1), 1.1 * n * s.chimneys, dt); k > 0; k--) this.add(PUFF, q, [0.25, 0.75 + R() * 0.25, 0.1], 6 + R() * 2, 0.3, 2.1, [fog[0] * 0.55 + 0.2, fog[1] * 0.55 + 0.19, fog[2] * 0.55 + 0.21], Math.min(0.85, 0.42 * s.chimneys), { wind: 0.16 }); }
      for (const q of s.steam) { if (Math.hypot(q[0] - P[0], q[2] - P[2]) > 40) continue; for (let k = this.tick('v' + q[0].toFixed(1), 5 * n, dt); k > 0; k--) this.add(PUFF, [q[0] + (R() - 0.5) * 1.6, q[1], q[2] + (R() - 0.5) * 0.4], [0.05, 0.5 + R() * 0.3, 0.05], 1.6 + R(), 0.1, 0.55, [0.95, 0.88, 0.8], 0.17, { wind: 0.1 }); }
      for (let k = this.tick('leaf', (s.park(P[0], P[2]) ? 9 : 1.6) * n, dt); k > 0; k--) { const [x, z] = near(3, 17, 2.4), c = [[0.78, 0.42, 0.1], [0.65, 0.22, 0.08], [0.85, 0.62, 0.18], [0.45, 0.3, 0.12]][Math.floor(R() * 4)], l = s.rain ? 0.55 : 1; this.add(LEAF, [x, P[1] + 1.5 + R() * 4, z], [0.35, -0.55 - R() * 0.35, 0.15], 9, 0.055 + R() * 0.03, 0.06, c.map(v => v * l), 1, { spin: (R() - 0.5) * 5, sway: 0.75, ground: true }); }
      if (s.rain) for (let k = this.tick('splash', 170 * s.rain * n, dt); k > 0; k--) { const [x, z] = near(1.2, 11, 2), i = s.grid.idx(x, z); if (i < 0 || !s.grid.walk[i] || s.grid.h[i] === 7) continue; const y = s.grid.ground(x, z) + 0.02; for (let j = 0; j < 3; j++) { const a = R() * 6.28; this.add(DROP, [x, y, z], [Math.sin(a) * 0.45, 1.0 + R() * 0.6, Math.cos(a) * 0.45], 0.24 + R() * 0.1, 0.013, 0.009, [0.95, 0.88, 0.92], 0.8, { fall: 9 }); } }
      if (s.wet && s.speed > 3 && !s.air) for (let k = this.tick('kick', s.speed * 5 * n, dt); k > 0; k--) { const a = s.player.yaw + Math.PI + (R() - 0.5) * 1.6, v = 0.6 + R() * 1.1; this.add(DROP, [s.player.pos[0] + (R() - 0.5) * 0.3, s.player.pos[1] + 0.05, s.player.pos[2] + (R() - 0.5) * 0.3], [Math.sin(a) * v, 1 + R() * 1.3, Math.cos(a) * v], 0.3 + R() * 0.2, 0.022, 0.012, [0.95, 0.87, 0.9], 0.75, { fall: 9.8 }); }
      if (s.speed > 3 && !s.air && s.soil) { const g = s.soil(s.player.pos[0], s.player.pos[2]), f = s.player.pos, back = s.player.yaw + Math.PI; // running over a meadow or a path: bits of grass, little stones, dust where it is dry
        for (let k = g ? this.tick('soil', s.speed * (g === 'grass' ? 2.2 : 3) * n, dt) : 0; k > 0; k--) { const a = back + (R() - 0.5) * 1.8, v = 0.5 + R() * 1.2, l = 0.8 + R() * 0.4, c = g === 'grass' && R() < 0.7 ? [0.24, 0.34, 0.1] : [0.3, 0.23, 0.15]; this.add(g === 'grass' ? LEAF : DROP, [f[0] + (R() - 0.5) * 0.3, f[1] + 0.04, f[2] + (R() - 0.5) * 0.3], [Math.sin(a) * v, 1 + R() * 1.4, Math.cos(a) * v], 0.35 + R() * 0.25, g === 'grass' ? 0.028 : 0.015, 0.014, c.map(q => q * l), 0.95, { fall: 9.8, spin: (R() - 0.5) * 14 }); }
        if (g === 'path' && s.rain < 0.05) for (let k = this.tick('dust', s.speed * 2.4 * n, dt); k > 0; k--) this.add(PUFF, [f[0] + (R() - 0.5) * 0.3, f[1] + 0.08, f[2] + (R() - 0.5) * 0.3], [Math.sin(back) * 0.4 + (R() - 0.5) * 0.3, 0.25 + R() * 0.2, Math.cos(back) * 0.4 + (R() - 0.5) * 0.3], 0.9 + R() * 0.6, 0.08, 0.5, [0.62, 0.54, 0.42], 0.22, { drag: 1.5 }); }
    }
    let k = 0; for (const q of this.live) { q.t += dt; if (q.t >= q.life) continue;
      const w = q.wind * q.t; q.vy -= q.fall * dt; if (q.drag) { const e = Math.exp(-q.drag * dt); q.vx *= e; q.vz *= e; } const sw = q.sway ? Math.sin(q.t * 2.1 + q.seed * 40) * q.sway : 0;
      if (!q.down) { q.x += (q.vx + w + sw) * dt; q.y += (q.vy + sw * 0.3) * dt; q.z += (q.vz + w * 0.4 + (q.sway ? Math.cos(q.t * 1.7 + q.seed * 60) * q.sway : 0)) * dt; q.turn += q.spin * dt; if (q.ground && q.y < s.grid.ground(q.x, q.z) + 0.05) q.down = true; }
      this.live[k++] = q; }
    this.live.length = k;
  }
  draw() {
    const r = this.r, gl = r.gl, D = this.data, c = r.cam; if (!this.live.length && !this.glows.length) return; const N = this.live.length + this.glows.length; const far = q => (q.x - c[0]) ** 2 + (q.y - c[1]) ** 2 + (q.z - c[2]) ** 2; for (const q of this.live) q.d = far(q); this.live.sort((a, b) => b.d - a.d); // the far ones first
    this.live.forEach((q, i) => { const k = q.t / q.life, fade = q.kind === LEAF ? Math.min(1, (1 - k) * 5, q.t * 3) : q.kind === MOTE ? Math.sin(k * Math.PI) : q.kind === DROP ? 1 - k * 0.6 : Math.min(1, k * 6) * (1 - k) ** 1.4;
      D.set([q.x, q.y, q.z, q.s0 + (q.s1 - q.s0) * (q.kind === PUFF ? Math.sqrt(k) : k), q.col[0], q.col[1], q.col[2], q.a * fade, q.kind, q.turn, q.kind === LEAF ? 0.35 + 0.65 * Math.abs(Math.cos(q.turn * 1.3 + q.seed * 9)) : q.kind === DROP ? 1.8 : 1, q.seed], i * SIZE); });
    this.glows.forEach((q, i) => { const d = c.map((v, k) => v - q[k]), l = Math.hypot(...d) || 1, e = Math.min(0.3, l * 0.3), f = 0.72 + Math.sin(this.time * 9 + i * 2.4) * 0.05 + Math.sin(this.time * 23 + i) * 0.03; D.set([q[0] + d[0] / l * e, q[1] + d[1] / l * e, q[2] + d[2] / l * e, 0.9, 1.5, 0.72, 0.22, f, MOTE, 0, 1, 0], (this.live.length + i) * SIZE); });
    gl.useProgram(this.pr.p); gl.uniformMatrix4fv(this.pr.u.uVP, false, r.vp); gl.uniform3fv(this.pr.u.uCam, c); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, D, 0, N * SIZE);
    gl.disable(gl.CULL_FACE); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, N); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
  }
}
