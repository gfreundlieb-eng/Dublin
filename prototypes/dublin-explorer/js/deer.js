// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// The fallow deer of the Phoenix Park. They graze, lift their heads when somebody comes near, and run away when he comes too
// near; later they walk back. deer_shy, deer_flee and deer_back in config.js say how near and how long.
import { Builder, C } from './builder.js';
import { L } from './textures.js';
import { mul, at, rx, ry, pelts } from './animals.js';

const turn = a => Math.atan2(Math.sin(a), Math.cos(a)), sat = v => v < 0 ? 0 : v > 1 ? 1 : v;
/** Winter coats: back, belly, spots. */
const COATS = [['#6d5743', '#a89273', null], ['#9a7048', '#d6c2a0', '#e4d5b6'], ['#3b3029', '#5a4a3e', null], ['#dcd6c8', '#eeeadf', null]];

/** A soft body along a line of [x, y, z, half width, half height], coloured by top and belly. */
export const loft = (b, P, A, B, n = 18) => { const I = P.map(([x, y, z, w, h], i) => { const a = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], dy = c[1] - a[1], dz = c[2] - a[2], l = Math.hypot(dy, dz) || 1, U = [dz / l, -dy / l], g = (c[3] + c[4] - a[3] - a[4]) / 2 / l; return Array.from({ length: n + 1 }, (_, k) => { const t = k / n * 6.28318, s = Math.sin(t), q = Math.cos(t), N = [s, q * U[0] - g * dy / l, q * U[1] - g * dz / l], m = Math.hypot(...N); return b.v([x + s * w, y + q * h * U[0], z + q * h * U[1]], N.map(v => v / m), [0, 0], L.white, q < -0.55 ? B : A); }); }); for (let i = 0; i + 1 < I.length; i++) for (let k = 0; k < n; k++) { b.cur.idx.push(I[i][k], I[i + 1][k + 1], I[i][k + 1], I[i][k], I[i + 1][k], I[i + 1][k + 1]); b.tris += 2; } };

export class Herds {
  /** list = [{ id, home: [x, z], room: metres they may run, deer: [{ coat, buck, lies }] }]; ground(x, z) = height. */
  constructor(r, R, tune, ground, list) {
    this.r = r; this.R = R; this.tune = tune; this.ground = ground; this.t = 0; this.art(r, R);
    this.list = list.map(h => ({ ...h, at: [...h.home], state: 'calm', wait: 0, deer: h.deer.map((d, i) => { const a = i * 2.4 + 0.5, q = 2 + Math.sqrt(i / h.deer.length) * 7.5, off = [Math.sin(a) * q, Math.cos(a) * q * 0.75]; return { ...d, off, pos: [h.home[0] + off[0], h.home[1] + off[1]], yaw: R() * 6.28, v: 0, step: R() * 6, up: 0, w: R() * 9, k: d.buck ? 1.06 : 0.86 + R() * 0.1, slow: 0.8 + R() * 0.4 }; }) }));
  }
  art(r, R) {
    const { e } = pelts(R), black = C('#0c0d10', 0.8), hoof = C('#1c1714'), mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; };
    const body = (b, [c, p, s]) => { const A = C(c), B = C(p), G = [[-0.5, 0.94, 0.012, 0.02], [-0.47, 0.92, 0.1, 0.12], [-0.38, 0.9, 0.148, 0.18], [-0.24, 0.89, 0.158, 0.19], [-0.05, 0.875, 0.15, 0.178], [0.12, 0.865, 0.152, 0.187], [0.27, 0.87, 0.148, 0.2], [0.38, 0.9, 0.115, 0.175], [0.45, 0.93, 0.06, 0.1], [0.48, 0.94, 0.01, 0.02]]; loft(b, G.map(([z, y, w, h]) => [0, y, z, w, h]), A, B, 22);
      for (const z of [0.27, -0.3]) for (const e2 of [-1, 1]) e(b, [e2 * 0.085, 0.75, z], [0.062, 0.17, 0.095], A, 14, 10); e(b, [0, 0.92, -0.485], [0.07, 0.095, 0.03], C('#f4efe2'), 12, 8); e(b, [0, 0.92, -0.52], [0.018, 0.09, 0.02], hoof, 8, 6);
      if (s) for (let i = 0; i < 34; i++) { const a = (R() - 0.5) * 2.3, z = (R() - 0.5) * 0.72; e(b, [Math.sin(a) * 0.147, 0.875 + Math.cos(a) * 0.178, z], [0.016, 0.013, 0.02], C(s), 6, 4); } };
    const head = (b, [c, p], buck) => { const A = C(c), B = C(p); loft(b, [[0, -0.1, -0.1, 0.1, 0.15], [0, 0.03, 0.0, 0.085, 0.13], [0, 0.15, 0.06, 0.066, 0.1], [0, 0.27, 0.1, 0.055, 0.08], [0, 0.35, 0.13, 0.055, 0.07], [0, 0.39, 0.15, 0.02, 0.03]], A, B); loft(b, [[0, 0.385, 0.07, 0.015, 0.02], [0, 0.38, 0.1, 0.058, 0.055], [0, 0.375, 0.17, 0.066, 0.066], [0, 0.36, 0.24, 0.052, 0.053], [0, 0.342, 0.32, 0.034, 0.036], [0, 0.332, 0.375, 0.028, 0.029], [0, 0.33, 0.395, 0.01, 0.012]], A, B); e(b, [0, 0.342, 0.392], [0.02, 0.014, 0.014], black, 9, 6);
      for (const s of [-1, 1]) { e(b, [s * 0.058, 0.385, 0.215], [0.012, 0.016, 0.018], black, 9, 6); e(b, [s * 0.105, 0.43, 0.1], [0.06, 0.024, 0.036], A, 12, 8); e(b, [s * 0.11, 0.433, 0.112], [0.045, 0.014, 0.024], B, 10, 6); if (!buck) continue; const H = C('#b89f78'); let P = [s * 0.03, 0.42, 0.14]; for (let i = 0; i < 9; i++) { P = [P[0] + s * 0.027, P[1] + 0.038, P[2] - 0.026 + i * 0.005]; e(b, P, [0.014, 0.034, 0.016], H, 8, 6); if (i === 1) for (let j = 1; j < 7; j++) e(b, [P[0], P[1] + 0.011 * j, P[2] + 0.022 * j], [0.009, 0.013, 0.015], H, 7, 5); } e(b, [P[0] + s * 0.015, P[1] + 0.1, P[2] - 0.02], [0.02, 0.13, 0.08], H, 12, 9); for (let j = 0; j < 5; j++) e(b, [P[0] + s * 0.02, P[1] + 0.05 + j * 0.045, P[2] - 0.09], [0.01, 0.012, 0.036], H, 7, 5); } };
    const legs = (b, [c], z, x = 0.085) => { const A = C(c); for (const s of [-1, 1]) { b.cyl(s * x, z, -0.38, 0.06, 0.026, 0.05, 9, L.white, A); b.cyl(s * x, z, -0.7, -0.36, 0.018, 0.024, 9, L.white, A); b.cyl(s * x, z, -0.74, -0.69, 0.027, 0.022, 9, L.white, hoof); } };
    this.M = COATS.map(c => ({ body: mesh(b => body(b, c)), head: mesh(b => head(b, c, false)), buck: mesh(b => head(b, c, true)), leg: mesh(b => legs(b, c, 0)) })); this.all = this.M.flatMap(m => Object.values(m));
  }
  /** Are they all at home and in peace, so that one can count them? */
  calm(id) { const h = this.list.find(q => q.id === id); return h.state === 'calm' && Math.hypot(h.at[0] - h.home[0], h.at[1] - h.home[1]) < 1 && h.deer.every(d => d.v < 2); }
  /** p = the player, fast = somebody who runs or rides: heard from further away; fled(herd) is called when they run. */
  update(dt, p, fast, fled) {
    const T = this.tune, ear = fast ? 1.35 : 1; this.t += dt;
    for (const h of this.list) {
      const near = Math.min(...h.deer.map(d => Math.hypot(d.pos[0] - p[0], d.pos[1] - p[2]))), far = Math.hypot(h.home[0] - p[0], h.home[1] - p[2]); h.near = near;
      if (near > 90 && h.state === 'calm') continue; h.wait -= dt;
      if (near < T.deer_flee * ear && h.state !== 'run') { let dx = h.at[0] - p[0], dz = h.at[1] - p[2]; const l = Math.hypot(dx, dz) || 1; h.at = [h.home[0] + dx / l * h.room, h.home[1] + dz / l * h.room]; h.state = 'run'; h.wait = T.deer_back; fled?.(h); }
      else if (h.state === 'run' && h.deer.every(d => d.v < 0.5)) h.state = 'away';
      else if (h.state === 'away' && h.wait <= 0 && far > T.deer_shy) { h.state = 'calm'; h.at = [...h.home]; }
      const alert = h.state !== 'calm' || near < T.deer_shy * ear;
      for (const [i, d] of h.deer.entries()) {
        const g = h.state === 'calm' ? 1 : 0, X = h.at[0] + d.off[0] + g * Math.sin(this.t * 0.05 + d.w) * 1.4, Z = h.at[1] + d.off[1] + g * Math.cos(this.t * 0.04 + d.w * 2) * 1.4, dx = X - d.pos[0], dz = Z - d.pos[1], l = Math.hypot(dx, dz), run = h.state === 'run', want = run ? (l > 0.6 ? 8.5 * d.slow : 0) : l > (alert ? 3 : 2) || d.v > 0.2 && l > 0.5 ? Math.min(1.3, l) * d.slow : 0;
        d.v += (want - d.v) * Math.min(1, dt * (run ? 4 : 2)); if (d.v < 0.05) d.v = 0; if (d.v) { d.pos[0] += dx / (l || 1) * Math.min(l, d.v * dt); d.pos[1] += dz / (l || 1) * Math.min(l, d.v * dt); d.step += d.v * dt * (run ? 2.3 : 4.2); }
        const face = d.v > 0.1 ? Math.atan2(dx, dz) : alert && i % 3 !== 1 ? Math.atan2(p[0] - d.pos[0], p[2] - d.pos[1]) + (i % 2 ? 0.5 : -0.4) : d.yaw; d.yaw += turn(face - d.yaw) * Math.min(1, dt * (run ? 6 : 1.4));
        const up = alert || d.v > 0.6 ? 1 : sat(Math.sin(this.t * 0.23 + d.w * 3) * 3 - 1.6); d.up += (up - d.up) * Math.min(1, dt * 3.5); const lie = d.lies && h.state === 'calm' && l < 3 ? 1 : 0; d.lie = (d.lie ?? lie) + (lie - (d.lie ?? lie)) * Math.min(1, dt * 1.6);
      }
    }
  }
  draw(cam, small) {
    const r = this.r, t = this.t;
    for (const h of this.list) for (const d of h.deer) {
      const far = Math.hypot(d.pos[0] - cam[0], d.pos[1] - cam[2]); if (far > (small ? 45 : 150)) continue; const M = this.M[d.coat], run = sat((d.v - 2) / 4), go = sat(d.v / 0.8), s = d.step, hop = run * Math.abs(Math.sin(s)) * 0.3, low = (d.lie || 0) * 0.56, k = d.k;
      const m = mul(at(d.pos[0], this.ground(...d.pos) + hop - low * k, d.pos[1]), mul(ry(d.yaw), new Float32Array([k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1]))), B = mul(m, mul(at(0, 0.8, 0), mul(rx(run * Math.cos(s) * 0.2), at(0, -0.8, 0)))); r.drawMesh(M.body, B);
      const nod = d.lie > 0.5 ? 0.15 : 0.1 + (1 - d.up) * 1.9; r.drawMesh(d.buck ? M.buck : M.head, mul(B, mul(at(0, 1.0, 0.36), mul(ry(Math.sin(t * 0.4 + d.w) * 0.35 * d.up * (1 - run)), rx(nod + run * 0.35)))));
      for (const [i, z] of [0.27, -0.29].entries()) { const a = run ? Math.sin(s * 2 + i * 1.9) * 0.95 : Math.sin(s + i * 2.2) * 0.34 * go; r.drawMesh(M.leg, mul(B, mul(at(0, 0.76, z), rx(d.lie > 0.3 ? (i ? -1.42 : 1.42) * d.lie : a)))); }
    }
  }
}
