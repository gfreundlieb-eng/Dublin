// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// The Luas, Dublin's tram: Dawson Street, the rails, the stops, two trams that run up and down the line, and the ride.
// The line follows the real Green Line through the centre, shortened like the rest of the city.
import { DAWSON, STREETS, P as PLACE } from './layout.js';
import { offset, along } from './world.js';
import { Builder, C, WHITE } from './builder.js';
import { L } from './textures.js';
import { signUV } from './festive.js';
import { rod } from './green.js';
import { m4, hang } from './math.js';

const SEG = 5.9, N = 5, LONG = SEG * N, UV = [[0, 1], [1, 1], [1, 0], [0, 0]], SIDE = 1.75;
const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

// ------------------------------------------------------------------ the line
/** An open way with round corners, a point every half metre. Points are [x, z, radius]. */
function way(pts) {
  const dense = [pts[0]]; for (let i = 1; i + 1 < pts.length; i++) { const a = pts[i - 1], b = pts[i], c = pts[i + 1], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(b[2] || 12, la * 0.49, lc * 0.49), p = lerp(b, a, k / la), q = lerp(b, c, k / lc); for (let t = 0; t <= 12; t++) dense.push(lerp(lerp(p, b, t / 12), lerp(b, q, t / 12), t / 12)); } dense.push(pts[pts.length - 1]);
  const out = []; let left = 0; for (let i = 0; i + 1 < dense.length; i++) { const p = dense[i], q = dense[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]); let d = left; while (d < l) { out.push(lerp(p, q, d / l)); d += 0.5; } left = d - l; }
  return { pts: out, len: (out.length - 1) * 0.5, at(s) { const f = Math.max(0, Math.min(out.length - 1.001, s / 0.5)), i = Math.floor(f); return lerp(out[i], out[i + 1], f - i); }, near(x, z) { let best = 1e9, at = 0; out.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < best) { best = d; at = i * 0.5; } }); return at; } };
}
const J = [-64, -268], JD = [0.8593, -0.5115], jones = (t, o) => [J[0] + JD[0] * t + JD[1] * o, J[1] + JD[1] * t - JD[0] * o]; // the northern end lies in Jones's Road
const daw = offset(DAWSON.pts, SIDE), dawW = offset(DAWSON.pts, -SIDE), last = a => a[a.length - 1];
const end = d => { const a = last(daw), b = daw[daw.length - 2], l = Math.hypot(a[0] - b[0], a[1] - b[1]); return lerp(a, b, d / l); };
const oc = offset([[-60, -222], PLACE.spire, [0, -18]], 10), ocW = offset([[-60, -222], PLACE.spire, [0, -18]], -10);
/** 0 = to St Stephen's Green, 1 = to O'Connell Upper; both begin and end on the same rails, where the driver changes ends. */
export const PATHS = [
  way([jones(66, SIDE), jones(34, SIDE), jones(15, -SIDE), [-61, -266.5, 7], [-60.3, -236, 14], lerp(oc[0], oc[1], 0.25), oc[1], oc[2], [8.3, 22.4], [1.6, 132, 16], [-8.2, 162, 16], ...daw.slice(0, -1), end(4)]),
  way([end(4), end(38), lerp(dawW[3], dawW[4], 0.55), ...dawW.slice(1, -2).reverse(), dawW[0], [-12.4, 164, 14], [-11.2, 132], [-4.3, 21.6], ocW[2], ocW[1], lerp(ocW[0], ocW[1], 0.25), [-64.2, -236, 14], [-66, -269.3, 6], jones(16, SIDE), jones(66, SIDE)]),
];
export const STOPS = [{ id: 'upper', name: "O'Connell Upper", at: jones(66, 0) }, { id: 'gpo', name: "O'Connell – GPO", at: [-32, -118] }, { id: 'trinity', name: 'Trinity', irish: 'Tríonóid', at: [-3, 118] }, { id: 'greenStop', name: "St Stephen's Green", irish: 'Faiche Stiabhna', at: last(DAWSON.pts) }];
const halt = (k, i) => i === (k ? 0 : 3) ? PATHS[k].len : i === (k ? 3 : 0) ? LONG : PATHS[k].near(...STOPS[i].at) + LONG / 2; // where the front of the tram stops

// ------------------------------------------------------------------ rails, stops and poles
/** The bed and the rails, a metre at a time on the ground as measured (feet.js), so that they never dip under the road. */
export function layRails(b, g) {
  const strip = (w, o, y, layer, col, uv) => { for (const p of PATHS) { const m = p.pts, e = i => { const a = m[Math.max(0, i - 1)], c = m[Math.min(m.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [(c[1] - a[1]) / l, -(c[0] - a[0]) / l]; }, P = (i, q) => { const n = e(i), x = m[i][0] + n[0] * q, z = m[i][1] + n[1] * q; return [x, Math.max(0, Math.min(g.smooth(x, z), g.smooth(m[i][0], m[i][1]) + 0.02)) + y, z]; }; // beside a kerb the bed stays level
    for (let i = 0; i + 2 < m.length; i += 2) { b.at(m[i][0], m[i][1]); b.quad(P(i, o - w), P(i + 2, o - w), P(i + 2, o + w), P(i, o + w), uv || [[0, 0], [1, 0], [1, 1], [0, 1]], layer, col, [0, 1, 0]); } } };
  strip(1.25, 0, 0.022, L.paving, C('#a9a69c')); for (const o of [-0.72, 0.72]) strip(0.055, o, 0.036, L.white, C('#3a3f46', 0.75));
}
export function buildLuas(b, g, W) {
  W.luas = []; for (const k of [0, 1]) STOPS.forEach((s, i) => { if (i === (k ? 3 : 0)) return; const p = PATHS[k], d = halt(k, i) - LONG / 2, a = p.at(d - 1), c = p.at(d + 1), l = Math.hypot(c[0] - a[0], c[1] - a[1]), t = [(c[0] - a[0]) / l, (c[1] - a[1]) / l], o = [3.7, 3.4, 3.4, 3.2][i], [x, z] = g.nearestWalkable(a[0] + t[1] * o, a[1] - t[0] * o, 8), yaw = Math.atan2(-t[1], t[0]), y = g.ground(x, z), cs = Math.cos(yaw), sn = Math.sin(yaw);
    b.at(x, z); b.cyl(x, z, y, y + 3.2, 0.06, 0.05, 8, L.white, C('#c9ccd2', 0.5)); b.block(x, z, 1.7, 0.1, y + 2.55, y + 3.0, yaw + Math.PI / 2, L.white, C('#5a2d82')); // the sign stands across the pavement, readable for walkers on both sides
    for (const e of [1, -1]) { const w = yaw + Math.PI / 2 * e, q = Math.cos(w), r = Math.sin(w), X = x + r * 0.06, Z = z + q * 0.06, P = (u, h) => [X + u * q, y + h, Z - u * r]; b.quad(P(-0.82, 2.57), P(0.82, 2.57), P(0.82, 2.98), P(-0.82, 2.98), signUV('luas'), L.town, WHITE); }
    b.block(x - sn * 0.25, z - cs * 0.25, 0.5, 0.18, y, y + 1.35, yaw, L.white, C('#c9ccd2', 0.4)); b.lights.push([x, y + 3, z, 0.8]); g.fillCircle(x, z, 0.35, q => { g.walk[q] = 0; }); W.luas.push({ stop: i, path: k, pos: [x, z], yaw }); });
  wires(b, g, W);
}

// ------------------------------------------------------------------ the wires above the rails
export const WIRE = 4.72, TOP = 5.75, SPAN = 27; // metres: the wire the tram touches, the rope that carries it, from mast to mast
/** Masts beside the rails, a rope from mast to mast that hangs as a rope hangs, and under it the straight wire on short droppers. */
function wires(b, g, W) {
  const COL = C('#3b4048', 0.35), DARK = C('#23262b', 0.2), masts = W.masts = []; const kerb = (x, z) => { for (let i = 0; i < 8; i++) { const a = i * 0.785, q = g.idx(x + Math.cos(a) * 0.45, z + Math.sin(a) * 0.45); if (q < 0 || !g.walk[q] || g.occ[q] || g.h[q] < 8 || g.h[q] > 60) return false; } return g.canStand(x, z, 0.5); };
  for (const path of PATHS) {
    const at = s => path.at(Math.max(0, Math.min(path.len, s))), side = s => { const a = at(s - 0.6), c = at(s + 0.6), l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [(c[1] - a[1]) / l, -(c[0] - a[0]) / l]; }, y0 = s => { const p = at(s); return Math.max(0, g.ground(...p)); };
    const find = s => { const p = at(s), n = side(s); const old = masts.find(m => { const d = Math.hypot(m[0] - p[0], m[1] - p[1]); return d > 1.9 && d < 6.5; }); if (old) return old; for (let o = 2.1; o < 6.2; o += 0.25) for (const e of [1, -1]) { const x = p[0] + n[0] * o * e, z = p[1] + n[1] * o * e; if (!kerb(x, z) || PATHS.some(q => { const c = q.at(q.near(x, z)); return Math.hypot(c[0] - x, c[1] - z) < 1.9; }) || W.luas.some(q => Math.hypot(q.pos[0] - x, q.pos[1] - z) < 2)) continue; const m = [x, z, g.ground(x, z)]; masts.push(m); b.at(x, z); b.cyl(x, z, m[2], m[2] + 0.5, 0.15, 0.13, 10, L.white, DARK); b.cyl(x, z, m[2] + 0.5, y0(s) + TOP + 0.45, 0.085, 0.06, 10, L.white, COL); b.ball(x, y0(s) + TOP + 0.47, z, 0.08, L.white, COL, 1, 8, 5); g.fillCircle(x, z, 0.2, q => { g.walk[q] = 0; }); return m; } return null; };
    const hold = [0]; for (let s = 4; s < path.len - 6;) { let best = null; for (const d of [0, 1.5, -1.5, 3, -3, 5, -5, 7, -7]) { const m = s + d > hold[hold.length - 1] + 8 && find(s + d); if (m) { best = [s + d, m]; break; } } if (best) { const [q, m] = best, p = at(q), Y = y0(q); hold.push(q); b.at(...p); rod(b, [m[0], Y + TOP, m[1]], [p[0], Y + TOP, p[1]], 0.03, COL, 5); rod(b, [m[0], Y + WIRE + 0.12, m[1]], [p[0], Y + WIRE + 0.12, p[1]], 0.022, COL, 5); rod(b, [m[0], Y + TOP + 0.4, m[1]], [p[0], Y + TOP, p[1]], 0.012, COL, 4); s = q + SPAN; } else s += 6; } hold.push(path.len);
    for (let i = 0; i + 1 < hold.length; i++) { const [s0, s1] = [hold[i], hold[i + 1]], n = Math.max(2, Math.ceil((s1 - s0) / 2.2)), sag = Math.min(0.78, 0.18 + (s1 - s0) * 0.022), P = (k, up) => { const t = k / n, q = s0 + (s1 - s0) * t, p = at(q); return [p[0], up ? (y0(s0) * (1 - t) + y0(s1) * t) + TOP - hang(t) * sag : y0(q) + WIRE, p[1]]; };
      for (let k = 0; k < n; k++) { const p = P(k, false); b.at(p[0], p[2]); rod(b, p, P(k + 1, false), 0.014, DARK, 3); rod(b, P(k, true), P(k + 1, true), 0.014, DARK, 3); if (k && k % 2 === 0) rod(b, p, P(k, true), 0.007, DARK, 3); } }
  }
}
/** The frame on the roof that presses against the wire. */
function pantograph(b) { const S = C('#4a4f58', 0.4), R = C('#7a2f2a', 0.2); for (const x of [-0.38, 0.38]) { rod(b, [x, 3.5, 0.55], [x * 0.7, 4.08, -0.5], 0.028, S, 6); rod(b, [x * 0.7, 4.08, -0.5], [x * 0.55, WIRE - 0.06, 0.3], 0.022, S, 6); } rod(b, [-0.27, 4.08, -0.5], [0.27, 4.08, -0.5], 0.024, S, 6); for (const z of [0.2, 0.42]) { rod(b, [-0.62, WIRE - 0.035, z], [0.62, WIRE - 0.035, z], 0.022, DARKBAR, 6); for (const e of [-1, 1]) rod(b, [e * 0.62, WIRE - 0.035, z], [e * 0.82, WIRE - 0.16, z], 0.02, S, 5); } b.block(0, 0.1, 1.1, 1.3, 3.5, 3.56, 0, L.white, R); }
const DARKBAR = C('#1d1f23', 0.2);

// ------------------------------------------------------------------ the tram (front = +z)
function cab(b, first, end) {
  const silver = C('#c3c7cc', 0.35), dark = C('#15171d', 0.15), glass = C('#1c222d', 0.35), warm = C('#ffe3b0'), purple = C('#5a2d82', 0.2), h = SEG / 2 - 0.12, W = 1.2, f = first ? h - 1.1 : h, q = (p, col, layer = L.white, uv = UV) => b.quad(p[0], p[1], p[2], p[3], uv, layer, col);
  const wall = (z0, z1, y0, y1, col, out = 0) => { for (const s of [1, -1]) { const x = (W + out) * s, p = [[x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]]; q(s > 0 ? p : [p[1], p[0], p[3], p[2]], col); } };
  wall(-h, f, 0.22, 1.05, silver); wall(-h, f, 1.05, 2.5, dark); wall(-h, f, 2.5, 3.0, silver); wall(-h, f, 0.92, 1.0, purple, 0.012); wall(-h, f, 2.52, 2.6, C('#f2c230'), 0.012); // body, windows, coloured lines
  for (let z = -h + 0.12; z + 1.1 < f; z += 1.22) wall(z, z + 1.1, 1.15, 2.42, warm, 0.012); for (const z of first ? [-0.9] : [-1.6, 0.7]) { wall(z - 0.02, z + 1.32, 0.28, 2.45, C('#8f959d', 0.4), 0.016); wall(z + 0.06, z + 0.62, 0.95, 2.35, warm, 0.024); wall(z + 0.68, z + 1.24, 0.95, 2.35, warm, 0.024); }
  // passengers behind the windows: rounded shoulders, neck, face and hair, shaded as if they had volume
  let k = first ? 1 : 0; for (let z = -h + 0.45; z + 0.5 < f; z += 0.61) { k++; if (k % 3 === 0) continue; const y = 1.15 + (k * 7 % 5) * 0.06;
    const coat = C(['#5a3230', '#33415e', '#4d5a3a', '#5b4a68', '#2f5a58'][k * 3 % 5]), skin = C(['#c99a78', '#8d5a3c', '#e0b392', '#a8714d'][k * 5 % 4]), hair = C(['#2a1c16', '#5a3a22', '#1b1a1e', '#8a5a2c', '#9a948c'][k * 2 % 5]), turn = (k * 11 % 7 - 3) * 0.012;
    for (const s of [1, -1]) { const x = (W + 0.026) * s;
      const oval = (cz, cy, rz, ry, col, out, a0 = 0, a1 = 6.2832, flat = 1) => { const n = 18, m = b.v([x + out * s, cy, cz], [s, 0, 0], [0, 0], L.white, col); let last = -1; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, u = Math.cos(a), v = Math.sin(a), l = Math.hypot(1, 0.8), p = b.v([x + out * s, Math.max(1.15, cy + v * ry * (v < 0 ? flat : 1)), cz + u * rz], [s / l, v * 0.8 / l, u * 0.8 / l], [0, 0], L.white, col); if (last >= 0) { b.cur.idx.push(...(s > 0 ? [m, p, last] : [m, last, p])); b.tris++; } last = p; } };
      oval(z, y + 0.16, 0.225, 0.285, coat, 0, 0, 6.2832, 3); oval(z + turn, y + 0.42, 0.06, 0.09, skin, 0.002); oval(z + turn, y + 0.55, 0.092, 0.125, skin, 0.004); oval(z + turn, y + 0.575, 0.104, 0.12, hair, 0.006, -0.1, 3.2416); if (k % 4 === 1) for (const e of [1, -1]) oval(z + turn + e * 0.085, y + 0.515, 0.028, 0.13, hair, 0.006); } }
  q([[-W, 3.0, f], [W, 3.0, f], [W * 0.85, 3.22, f], [-W * 0.85, 3.22, f]], silver); b.quad([-W, 3, f], [-W * 0.85, 3.22, f], [-W * 0.85, 3.22, -h], [-W, 3, -h], UV, L.white, silver); b.quad([W, 3, -h], [W * 0.85, 3.22, -h], [W * 0.85, 3.22, f], [W, 3, f], UV, L.white, silver); q([[-W * 0.85, 3.22, f], [W * 0.85, 3.22, f], [W * 0.85, 3.22, -h], [-W * 0.85, 3.22, -h]], C('#8b9097')); b.block(0, 0, 1.3, 2.4, 3.22, 3.5, 0, L.white, C('#9aa0a7'));
  q([[W, 0.22, -h], [-W, 0.22, -h], [-W, 3, -h], [W, 3, -h]], dark); if (!first) q([[-W, 0.22, h], [W, 0.22, h], [W, 3, h], [-W, 3, h]], dark); b.block(0, 0, 1.9, SEG - 1.4, 0.02, 0.24, 0, L.white, C('#0e0f12')); // the dark ends are the bellows
  if (first) { // a round nose: low bumper, large window, number plate and lamps
    const R = [[0.22, 1.1, 1.0], [1.05, 1.2, 1.1], [2.5, 1.12, 0.62], [3.0, 1.02, 0.2], [3.22, 0.9, 0.02]], cols = [silver, glass, dark, silver]; for (let i = 0; i < 4; i++) { const [y0, w0, d0] = R[i], [y1, w1, d1] = R[i + 1], n = 6; for (let k = 0; k < n; k++) { const P = (y, w, d, j) => { const a = (j / n - 0.5) * Math.PI, u = Math.sin(a); return [w * Math.sign(u) * Math.abs(u) ** 0.8, y, f + d * Math.cos(a) ** 0.5]; }; q([P(y0, w0, d0, k), P(y0, w0, d0, k + 1), P(y1, w1, d1, k + 1), P(y1, w1, d1, k)], cols[i]); } }
    const z = f + 1.1; for (const s of [1, -1]) { const p = [[s * 0.75 - 0.17, 0.66, z], [s * 0.75 + 0.17, 0.66, z], [s * 0.75 + 0.17, 0.86, z], [s * 0.75 - 0.17, 0.86, z]]; q(p, end ? C('#c81e1e', 0.6) : C('#fff3c4')); }
    b.block(0, z - 0.12, 1.2, 0.3, 2.5, 2.88, 0, L.white, dark); b.quad([-0.58, 2.52, z + 0.04], [0.58, 2.52, z + 0.04], [0.58, 2.86, z + 0.04], [-0.58, 2.86, z + 0.04], signUV('luas'), L.town, WHITE); }
}

// ------------------------------------------------------------------ driving
export class Luas {
  constructor({ r, crowd, grid, W, tune, traffic }) {
    Object.assign(this, { r, crowd, grid, tune, traffic, paths: PATHS }); const mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; }; this.mesh = { front: mesh(b => cab(b, true, false)), back: mesh(b => cab(b, true, true)), mid: mesh(b => cab(b, false)), power: mesh(b => { cab(b, false); pantograph(b); }) }; this.model = m4.create();
    this.trams = [0, 1].map(i => ({ path: i, s: PATHS[i].len * 0.55, v: 0, wait: 0, next: 0, stuck: 0, kind: 'tram', cars: Array.from({ length: N }, () => ({ pos: [0, 0, 0], yaw: 0, pitch: 0 })), pos: [0, 0, 0], ahead: [], lamp: [0, -9, 0, 0.7] })); for (const t of this.trams) { this.aim(t); this.place(t); W.lights.push(t.lamp); } traffic.trams = this; const old = crowd.solid; crowd.solid = (x, z) => old(x, z) || this.solid(x, z);
  }
  /** Index of the next stop on the way. */
  aim(t) { const o = t.path ? [3, 2, 1, 0] : [0, 1, 2, 3]; t.next = o.find(i => halt(t.path, i) > t.s + 0.6) ?? o[3]; }
  place(t) {
    const p = PATHS[t.path], g = this.grid; t.cars.forEach((c, i) => { const m = t.s - SEG * (i + 0.5), a = p.at(m + SEG * 0.42), q = p.at(m - SEG * 0.42), ya = Math.max(0, g.ground(a[0], a[1])), yq = Math.max(0, g.ground(q[0], q[1])); c.pos[0] = (a[0] + q[0]) / 2; c.pos[2] = (a[1] + q[1]) / 2; c.pos[1] = (ya + yq) / 2; c.yaw = Math.atan2(a[0] - q[0], a[1] - q[1]); c.pitch = Math.atan2(ya - yq, SEG * 0.84); });
    const m = t.cars[2]; t.pos[0] = m.pos[0]; t.pos[1] = m.pos[1]; t.pos[2] = m.pos[2]; t.yaw = m.yaw; const f = p.at(t.s + 2.5); t.lamp[0] = f[0]; t.lamp[1] = 1; t.lamp[2] = f[1];
    t.body = []; for (let d = 0.6; d < LONG; d += 1.3) { const q = p.at(t.s - d); t.body.push({ pos: [q[0], 0, q[1]], r: 1.25 }); } t.ahead = []; if (t.v > 0.1 || t.wait < 1.5) for (let d = 1; d < 4 + t.v * 2.2; d += 1.3) { const q = p.at(t.s + d); if (t.s + d < p.len) t.ahead.push({ pos: [q[0], 0, q[1]], r: 1.25 }); }
  }
  /** The places a car has to keep free: the tram, and the rails in front of it unless the car already stands on them. */
  block(c) { const out = [], f = c.half[1], x = c.pos[0] + Math.sin(c.yaw) * f, z = c.pos[2] + Math.cos(c.yaw) * f; for (const t of this.trams) { if (Math.abs(t.pos[0] - x) + Math.abs(t.pos[2] - z) > 90) continue; out.push(...t.body); if (!t.ahead.some(p => Math.hypot(p.pos[0] - x, p.pos[2] - z) < 2.3 || Math.hypot(p.pos[0] - c.pos[0], p.pos[2] - c.pos[2]) < f + 0.6)) out.push(...t.ahead); } return out; }
  solid(x, z) { for (const t of this.trams) { if (Math.hypot(x - t.pos[0], z - t.pos[2]) > 40) continue; for (const p of t.body) if (Math.hypot(p.pos[0] - x, p.pos[2] - z) < 1.75) return true; if (t.v > 0.5) for (const p of t.ahead) if (Math.hypot(p.pos[0] - x, p.pos[2] - z) < 1.7) return true; } return false; }
  /** Free rails in front of the tram, in metres. */
  free(t, player) {
    const p = PATHS[t.path], look = 14, who = []; let d = look; const add = (x, z, r) => { if (Math.hypot(x - t.lamp[0], z - t.lamp[2]) < 24) who.push([x, z, r]); };
    if (this.rider?.tram !== t) add(player.pos[0], player.pos[2], 1.65); if (t.stuck < 6) for (const q of this.crowd.near) if (!q.ride) add(q.pos[0], q.pos[2], 1.5);
    for (const c of this.traffic.cars) { const s = Math.sin(c.yaw), k = Math.cos(c.yaw); for (const e of [-1, 0, 1]) add(c.pos[0] + s * c.half[1] * 0.8 * e, c.pos[2] + k * c.half[1] * 0.8 * e, 1.3 + c.half[0]); }
    for (let q = 0; q < look; q += 0.7) { const [x, z] = p.at(t.s + q); if (who.some(w => Math.hypot(w[0] - x, w[1] - z) < w[2])) { d = Math.max(0, q - 0.7); break; } }
    // the last rails belong to one tram at a time
    const o = this.trams[1 - this.trams.indexOf(t)], gate = p.len - LONG - 32; if (t.s <= gate + 0.5 && ((o.path !== t.path && o.s < LONG + 52) || (o.path === t.path && o.s > gate))) d = Math.min(d, Math.max(0, gate - t.s)); if (o.path === t.path && o.s > t.s) d = Math.min(d, Math.max(0, o.s - LONG - t.s - 4)); return d;
  }
  update(dt, player) {
    dt = Math.min(dt, 0.05); const top = this.tune.tram_speed;
    for (const t of this.trams) { const p = PATHS[t.path]; if (top <= 0 && !this.rider) { t.v = 0; continue; }
      if (t.wait > 0) { t.wait -= dt; t.v = 0; if (t.wait <= 0) { if (t.s >= p.len - 0.7) { t.path = 1 - t.path; t.s = LONG; } this.aim(t); t.rang = true; } this.place(t); if (this.near(t, player) < 1.6) this.push(t, player); continue; }
      const goal = halt(t.path, t.next) - t.s, free = this.free(t, player); t.stuck = free < 0.8 ? t.stuck + dt : Math.max(0, t.stuck - dt); const want = free < 0.8 ? 0 : Math.min(Math.max(top, this.rider ? 4 : 0), Math.sqrt(2 * 1.3 * Math.max(0.02, goal)), 0.4 + free * 0.62); if (free < 6 && t.v > 1 && !(t.bell > 0)) { t.bell = 5; t.rang = true; } t.bell = (t.bell || 0) - dt;
      t.v += Math.max(-7 * dt, Math.min(1.5 * dt, want - t.v)); if (t.v < 0.01) t.v = 0; t.s = Math.min(p.len, t.s + t.v * dt); if (goal < 0.12) { t.wait = this.tune.tram_wait; t.v = 0; t.at = t.next; } this.place(t); if (this.rider?.tram !== t && this.near(t, player) < 1.6) this.push(t, player); }
  }
  near(t, player) { let d = 1e9; for (const p of t.body) d = Math.min(d, Math.hypot(p.pos[0] - player.pos[0], p.pos[2] - player.pos[2])); return d; }
  /** Nobody can walk through a tram. */
  push(t, player) { if (this.rider?.tram === t) return; for (const p of t.body) { const x = player.pos[0] - p.pos[0], z = player.pos[2] - p.pos[2], d = Math.hypot(x, z) || 1; if (d < 1.6) { const nx = p.pos[0] + x / d * 1.6, nz = p.pos[2] + z / d * 1.6; if (this.grid.canStand(nx, nz, 0.2)) { player.pos[0] = nx; player.pos[2] = nz; } } } }
  /** Get on at stop a, leave at stop b. The nearer tram comes at once, the other one goes to the far side of the line. */
  board(a, b, player) {
    const path = b > a ? 0 : 1, s = halt(path, a), t = [...this.trams].sort((u, v) => this.near(u, player) - this.near(v, player))[0], o = this.trams.find(q => q !== t); Object.assign(t, { path, s, v: 0, wait: 1.8, stuck: 0, at: a }); if (Math.abs(o.s - s) < 120 || o.path === path || o.s < LONG + 40) Object.assign(o, { path: 1 - path, s: PATHS[1 - path].len * 0.5, v: 0, wait: 0, stuck: 0 }); this.aim(o); this.place(o); this.place(t); this.rider = { tram: t, to: b, from: a };
  }
  /** Moves the passenger along; true when the tram has reached the stop. */
  carry(player) { const { tram: t, to } = this.rider; player.pos[0] = t.pos[0]; player.pos[1] = t.pos[1] + 0.4; player.pos[2] = t.pos[2]; player.yaw = t.yaw; return t.at === to && t.wait > 0; }
  /** The place beside the stop where the passenger gets off. */
  leave(W, to = this.rider.to) { const k = this.rider.to > this.rider.from ? 0 : 1, s = W.luas.find(q => q.stop === to && q.path === k); this.rider = null; return s; }
  draw(r, cam, reach = 170) {
    for (const t of this.trams) { if (Math.hypot(t.pos[0] - cam[0], t.pos[2] - cam[2]) > reach + LONG / 2) continue; t.cars.forEach((c, i) => { const back = i === N - 1, s = Math.sin(c.yaw) * (back ? -1 : 1), k = Math.cos(c.yaw) * (back ? -1 : 1), p = c.pitch * (back ? -1 : 1), cp = Math.cos(p), sp = Math.sin(p); this.model.set([k, 0, -s, 0, -s * sp, cp, -k * sp, 0, s * cp, sp, k * cp, 0, c.pos[0], c.pos[1], c.pos[2], 1]); r.drawMesh(back ? this.mesh.back : i === 2 ? this.mesh.power : i ? this.mesh.mid : this.mesh.front, this.model); }); }
  }
}
