// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// The three friends, drawn after the person's own character pictures: Saoirse with long red waves and a fiddle, Tadhg
// the old fisherman with a full white beard and a heavy navy coat, Zuzia with loose knots of hair, round glasses and
// wide trousers. Here are their hair, clothes, faces, builds and gestures. Everything is computed when the game loads.
import { drinks } from './mrg.js';
import { SWAY } from './figures.js';

const mix = (a, b, t) => a + (b - a) * t, sat = v => v < 0 ? 0 : v > 1 ? 1 : v, sm = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Colours by place number, as in figures.js. */
export const CASTPAINT = {
  brass: ['#c79a3e'], lapels: ['#23305a'], rollneck: ['#e4d9be'], bigscarf: ['#d99a24', '#b87c18'], fiddlelow: ['#9a4e1c', '#1b120e', '#e8dcc0', '#c98a45'], roundglasses: ['#7a4a2a'], journal: ['#8a1f2e', '#efe6d2', '#c9a24a'], wideleg: ['#d8c49c'],
};

/** T = the tools of buildFigures; raw = the meshes of the model. */
export function buildCast(out, T, raw) {
  const { Net, on, dir, edge, cap, B, head, chest, male, neck, f, dy, jacket } = T;
  { // long waves: parted at one side, thick locks that fall over the shoulders and down the back
    const s = new Net(head), top = [0.45, 1.2]; cap(s, 0.6, 0.016, top, 21);
    const hang = (p, uv) => { const t = sm(0.42, 0.95, uv[1]); return [[head, 1 - t * 0.85], [SWAY.hair, t * 0.85]]; }, n = 30;
    for (let i = 0; i < n; i++) for (const row of [0, 1]) { if (row && i % 2) continue;
      const a = mix(0.98, Math.PI * 2 - 0.98, (i + row * 0.5) / (n - 1)), back = 0.5 - 0.5 * Math.cos(a), q = ((i * 7 + row * 3) % 5) / 4, len = mix(0.27, 0.41, back) + 0.05 * q - row * 0.05, w = 0.0185 + 0.004 * q, ph = i * 1.7 + row;
      const L = [on(a, 0.95, 0.004), on(a, 0.55, 0.013 + 0.008 * row), on(a, 0.18, 0.018 + 0.012 * row)], from = L[2], R = Math.hypot(from[0], from[2] + 0.009);
      for (let j = 1; j <= 7; j++) { const t = j / 7, y = from[1] - len * t, wide = R + (0.042 + 0.014 * row) * Math.sin(t * 1.9) + 0.045 * sm(1.56 + dy, 1.42 + dy, y) * (0.6 + 0.4 * back) + 0.02 * Math.sin(t * 11 + ph) * sm(0, 0.3, t), A = a + 0.2 * Math.sin(t * 10 + ph + 1.5) * sm(0, 0.35, t); L.push([Math.sin(A) * wide * 1.02, y, -0.009 + Math.cos(A) * wide + (Math.cos(a) > 0.2 ? 0.02 * t : 0)]); }
      s.lock(L, t => { const k = w * (0.55 + 0.6 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62)) * (1 - 0.86 * sm(0.72, 1, t)); return [k, k * 0.6]; }, { n: 6, more: 2, side: [Math.cos(a), 0, -Math.sin(a)], bone: hang }); }
    for (const [l, w] of [[[[0.42, 1.1, 0.012], [0.05, 0.92, 0.024], [-0.4, 0.68, 0.026], [-0.8, 0.38, 0.022], [-1.05, 0.05, 0.018], [-1.16, -0.3, 0.02]], 0.021], [[[0.42, 1.14, 0.012], [0, 1.02, 0.024], [-0.55, 0.84, 0.024], [-1.05, 0.5, 0.02], [-1.3, 0.1, 0.018]], 0.022], [[[0.4, 1.06, 0.012], [0.62, 0.8, 0.023], [0.86, 0.46, 0.022], [1.04, 0.08, 0.018], [1.14, -0.3, 0.02]], 0.019], [[[0.38, 1.14, 0.012], [0.8, 0.96, 0.022], [1.2, 0.55, 0.02], [1.36, 0.1, 0.018]], 0.021]]) // the fringe, swept to both sides
      s.lock(l.map(p => on(...p)), t => { const k = w * (0.5 + 0.6 * Math.sin(Math.min(1, t * 1.2) * Math.PI * 0.6)) * (1 - 0.8 * sm(0.75, 1, t)); return [k, k * 0.42]; }, { n: 7, more: 3, side: [0.3, 1, 0] });
    out.hair_waves = s.mesh(); }
  { // two loose knots high on the head, a soft fringe and strands that have come undone
    const s = new Net(head), K = [[1.95, 0.96, 1.55], [-2.1, 0.9, 1.3]]; cap(s, 0.6, 0.015, [Math.PI, 0.95], 25);
    for (const [a, e, size] of K) { const c = on(a, e, 0.026 * size), d = dir(a, e), U = T.unit(T.cross(d, [0, 0, 1])), V = T.cross(d, U);
      s.pillow(c, U.map(v => v * 0.028 * size), V.map(v => v * 0.028 * size), d.map(v => v * 0.028 * size), 2, 12, 8);
      for (let i = 0; i < 6; i++) { const tilt = i * 0.55, n = T.unit(d.map((v, k) => v * Math.cos(tilt) + U[k] * Math.sin(tilt) * (i % 2 ? 1 : -1))), u = T.unit(T.cross(n, V)), v = T.cross(n, u), R = (0.031 - 0.0015 * i) * size; s.lock(Array.from({ length: 9 }, (_, j) => { const g = i * 1.1 + j / 8 * 5.6, r = R + 0.004 * Math.sin(g * 2 + i); return c.map((q, k) => q + (u[k] * Math.cos(g) + v[k] * Math.sin(g)) * r + n[k] * 0.006 * Math.sin(g * 1.5 + i)); }), t => { const k = 0.0115 * size * (0.35 + 0.65 * Math.sin(Math.max(0.05, t * 0.95) * Math.PI) ** 0.5); return [k, k]; }, { n: 6, more: 1, side: n }); }
      for (let i = 0; i < 3; i++) { const g = i * 2.1 + 0.6 + size * 5, r = 0.028 * size, p = c.map((q, k) => q + (U[k] * Math.cos(g) + V[k] * Math.sin(g)) * r + d[k] * 0.006), o = U.map((q, k) => q * Math.cos(g) + V[k] * Math.sin(g)); s.lock([p, p.map((q, k) => q + o[k] * 0.014 + d[k] * 0.01), p.map((q, k) => q + o[k] * 0.027 + d[k] * 0.004), p.map((q, k) => q + o[k] * 0.034 - (k === 1 ? 0.014 : 0))], t => { const k = 0.0075 * (1 - 0.85 * t); return [k, k]; }, { n: 5, more: 2 }); } }
    for (const [l, w] of [[[[0.1, 1.05, 0.01], [-0.15, 0.84, 0.021], [-0.5, 0.6, 0.023], [-0.82, 0.3, 0.019], [-0.98, 0.02, 0.014]], 0.02], [[[0.1, 1.1, 0.01], [-0.3, 0.95, 0.02], [-0.85, 0.7, 0.019], [-1.25, 0.35, 0.014]], 0.02], [[[0.1, 1.05, 0.01], [0.32, 0.84, 0.021], [0.6, 0.58, 0.023], [0.86, 0.28, 0.019], [1.0, 0, 0.014]], 0.02], [[[0.1, 1.1, 0.01], [0.45, 0.94, 0.02], [0.95, 0.68, 0.019], [1.3, 0.33, 0.014]], 0.02], [[[0.12, 1.0, 0.012], [0.12, 0.76, 0.022], [0.0, 0.5, 0.024], [-0.2, 0.34, 0.016]], 0.011]])
      s.lock(l.map(p => on(...p)), t => { const k = w * (0.5 + 0.6 * Math.sin(Math.min(1, t * 1.2) * Math.PI * 0.6)) * (1 - 0.88 * sm(0.62, 1, t)); return [k, k * 0.4]; }, { n: 7, more: 3, side: [0.3, 1, 0] });
    for (const d of [1, -1]) for (const [a, l, z] of [[1.12, 0.15, 0.012], [1.9, 0.09, -0.01]]) { const p = on(d * a, 0.1, 0.009); s.lock([0, 0.25, 0.5, 0.75, 1].map((t, i) => [p[0] + d * 0.009 * Math.sin(t * 7), p[1] - l * t, p[2] + z * Math.sin(t * 4)]), t => { const k = 0.0066 * (1 - 0.85 * sm(0.3, 1, t)); return [k, k]; }, { n: 5, more: 2, bone: (q, uv) => { const t = 0.5 * sm(0.2, 1, uv[1]); return [[head, 1 - t], [SWAY.hair, t]]; } }); }
    out.hair_topknots = s.mesh(); }
  { // short white hair that looks out from under the cap
    const s = new Net(head); cap(s, 0.5, 0.004, [Math.PI, 1.2], 19); for (const d of [1, -1]) for (let i = 0; i < 12; i++) { const a = mix(1.2, 3.1, i / 11), e = mix(0.2, -0.05, i / 11), p = on(d * a, e, 0.006), q = on(d * a, e - 0.2, 0.015 + 0.004 * (i % 3)), r = on(d * (a + 0.08), Math.max(-0.62, e - 0.42), 0.017), z = on(d * (a + 0.16), Math.max(-0.68, e - 0.56), 0.024); s.lock([p, q, r, z], t => { const k = 0.0145 * (1 - 0.8 * sm(0.45, 1, t)); return [k, k * 0.55]; }, { n: 6, more: 2, side: [Math.cos(a), 0, -d * Math.sin(a)] }); }
    out.hair_silver = s.mesh(); }
  if (raw.hair_beard) { // a full beard: a tuft grows out of every part of the short one
    const s = new Net(head), b = raw.hair_beard, used = [], X = 1.0; for (let i = 0; i < b.P.length; i += 3) { const p = [b.P[i], b.P[i + 1], b.P[i + 2]], n = T.unit([b.N[i], b.N[i + 1], b.N[i + 2]]), h = p[1] - dy, lip = h > 1.632 && Math.abs(p[0]) < 0.036 && p[2] > 0.06, gap = lip ? 0.0085 : 0.0115; if (used.some(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < gap)) continue; used.push(p);
      const w = Math.sin(used.length * 2.4) * 0.004, sx = Math.sign(p[0]) || 1, side = sat(Math.abs(p[0]) / 0.07); if (lip) { s.lock([p, [p[0] + sx * 0.01, p[1] - 0.001, p[2] + 0.008], [p[0] + sx * 0.022, p[1] - 0.007, p[2] + 0.004], [p[0] + sx * 0.03, p[1] - 0.016, p[2] - 0.003]], t => { const k = 0.0068 * (1 - 0.7 * sm(0.5, 1, t)); return [k, k]; }, { n: 6, more: 1, side: [0, 1, 0] }); continue; }
      const l = mix(0.05, 0.022, side) * sat((1.7 - h) / 0.05) + 0.006, o = 0.013 * sat((1.71 - h) / 0.03); s.lock([p, p.map((v, k) => v + n[k] * o * 0.8 - (k === 1 ? l * 0.25 : 0)), [p[0] * 0.97 * X + n[0] * o * 1.1 + w, p[1] - l * 0.68, p[2] + n[2] * o + 0.004], [p[0] * 0.86 + w * 2, p[1] - l * 1.08, p[2] + n[2] * o * 0.6 + 0.004]], t => { const k = 0.0105 * (0.8 + 0.35 * Math.sin(t * Math.PI)) * (1 - 0.8 * sm(0.55, 1, t)); return [k, k * 0.8]; }, { n: 6, more: 1 }); }
    out.beard_full = s.mesh(); }
  // a point that lies on the jacket: from in front (a = 2)
  const J = jacket.P, grid = {}, high = (i, j) => { const k = i + ',' + j; if (grid[k] === undefined) { let z = -1; for (let n = 0; n < J.length; n += 3) if (Math.hypot(J[n] - i * 0.02, J[n + 1] - j * 0.02) < 0.034 && J[n + 2] > z) z = J[n + 2]; grid[k] = z < 0 ? 0.08 : z; } return grid[k]; },
    front = (x, y, off) => { const u = x / 0.02, v = y / 0.02, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return [x, y, mix(mix(high(i, j), high(i + 1, j), a), mix(high(i, j + 1), high(i + 1, j + 1), a), b) + off]; };
  { // the navy coat: broad lapels, a collar that stands up, two rows of brass buttons
    const s = new Net(chest), open = y => mix(0.052, 0.078, sm(1.0, 1.42, y)); for (const d of [1, -1]) for (const thick of [0.017, 0.006]) { const top = neck - 0.045, low = 1.2; s.grid((u, v) => { const y = mix(low, top, v), w = 0.012 + 0.062 * sm(0, 0.55, v) - 0.012 * sm(0.8, 1, v) + (v > 0.6 && v < 0.72 ? -0.012 : 0), x = open(y) - 0.004 + w * u, p = front(x, y, thick + 0.004 - 0.004 * u); return [d > 0 ? [p[0], p[1], p[2]] : [-p[0], p[1], p[2]]]; }, 6, 16); }
    s.grid((u, v) => { const a = mix(0.75, Math.PI * 2 - 0.75, u), t = v * 2, up = t < 1 ? t : 2 - t, r = t < 1 ? 0 : 0.02 + 0.026 * (t - 1); return [[Math.sin(a) * (0.092 + r + 0.012 * (1 - up)), neck - 0.035 + 0.068 * Math.sin(up * Math.PI / 2) - (t > 1 ? 0.022 * (t - 1) : 0), -0.04 + Math.cos(a) * (0.092 + r)]]; }, 30, 8); out.lapels = s.mesh();
    const t = new Net(chest); for (const [r, y, th] of [[0.078, neck + 0.03, 0.017], [0.083, neck + 0.006, 0.018], [0.09, neck - 0.02, 0.02]]) t.lock(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI * 2; return [Math.sin(a) * r, y - Math.cos(a) * 0.012, -0.042 + Math.cos(a) * r]; }), () => [th, th * 0.8], { n: 8, more: 1, side: [0, 1, 0] }); out.rollneck = t.mesh();
    const b = new Net(p => p[1] > 1.02 ? [[chest, 0.5], [B('spine_02'), 0.5]] : [[B('pelvis'), 1]]); for (const y of [1.19, 1.07, 0.95]) for (const d of [1, -1]) { const p = y > 1.0 ? front(0.125, y, 0.012) : [0.13, y, 0.118 + (male ? 0.008 : 0)]; b.pillow([d * p[0], y, p[2]], [0.0145, 0, 0], [0, 0.0145, 0], [d * 0.003, 0, 0.007], 2, 12, 6); } out.brass = b.mesh(); }
  { // a long knitted scarf, twice round the neck, with a fringe
    const s = new Net(chest), ring = (r, y, tilt, th) => s.lock(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI * 2; return [Math.sin(a) * r * 1.02, y - Math.cos(a) * tilt, -0.036 + Math.cos(a) * r]; }), () => th, { n: 8, more: 1, side: [0, 1, 0] }); ring(0.104, neck - 0.004, 0.02, [0.03, 0.02]); ring(0.118, neck - 0.042, 0.034, [0.026, 0.019]);
    const end = (x, y1, off) => { const L = [[x * 0.7, neck - 0.03, 0.075], [x * 0.85, neck - 0.065, 0.104], ...[0.1, 0.18, 0.27, y1].map((d, i) => front(x + 0.004 * i, neck - d, off))]; s.reg = 0; s.lock(L, t => [0.034 + 0.006 * t, 0.0095], { n: 8, more: 2 }); const e = L[L.length - 1]; s.reg = 1; for (let i = 0; i < 8; i++) { const q = e[0] - 0.036 + i * 0.0103; s.lock([[q, e[1] + 0.004, e[2]], [q + 0.002, e[1] - 0.022, e[2] + 0.003], [q - 0.001 + (i % 3) * 0.002, e[1] - 0.046, e[2]]], t => [0.0036 * (1 - 0.4 * t), 0.0036], { n: 5, more: 0 }); } }; end(0.058, 0.35, 0.012); end(0.02, 0.24, 0.02); out.bigscarf = s.mesh(); }
  { // round glasses with thin wire
    const s = new Net(head), h = 1.7 + dy + (male ? 0 : 0.002), z = male ? 0.106 : 0.102, r = 0.0265; for (const d of [1, -1]) { s.lock(Array.from({ length: 13 }, (_, i) => { const t = i / 12 * Math.PI * 2, x = d * 0.034 + Math.cos(t) * r; return [x, h + Math.sin(t) * r * 0.95, z - x * x * 4.5]; }), () => [0.0016, 0.0016], { n: 5, more: 1, side: [0, 0, 1] }); s.lock([[d * 0.0605, h + 0.004, z - 0.0165], [d * 0.074, h + 0.006, 0.05], [d * 0.08, h + 0.004, -0.004]], () => [0.0014, 0.0014], { n: 5, more: 2 }); } s.lock([[-0.008, h + 0.004, z], [0, h + 0.008, z + 0.002], [0.008, h + 0.004, z]], () => [0.0015, 0.0015], { n: 5, more: 2 }); out.roundglasses = s.mesh(); }
  { // wide trousers of corduroy: they hang straight from the hip and swing a little
    const s = new Net(p => { const d = p[0] < 0 ? 'r' : 'l', k = sm(0.62, 0.42, p[1]), h = sm(0.98, 0.84, p[1]), w = 0.16 * sm(0.5, 0.1, p[1]); return [[B('pelvis'), 1 - h], [B('thigh_' + d), h * (1 - k)], [B('calf_' + d), h * k * (1 - w)], [SWAY.hem, h * k * w]]; }); s.reg = 0;
    for (const d of [1, -1]) s.grid((u, v) => { const a = u * Math.PI * 2, y = mix(0.035, 0.93, v), t = 1 - v, fold = 0.006 * Math.sin(a * 5 + d) * t, rx = 0.088 + 0.058 * t ** 1.3 + fold, rz = 0.108 + 0.05 * t ** 1.3 + fold, cx = 0.092 + 0.028 * t; let x = cx + Math.sin(a) * rx; if (x < 0.006) x = 0.006; return [[d * x, y, -0.036 - 0.014 * t + Math.cos(d * a) * rz]].map(p => d > 0 ? p : [p[0], p[1], p[2]]); }, 26, 16, true); out.wideleg = s.mesh(); }
  { // a red notebook held in both arms
    const s = new Net(0), at = (x, y, z) => [0.02 + x * 0.94 - y * 0.3, 1.2 + (y * 0.94 + x * 0.3), 0.215 + z]; const box = (z, w, h, t) => s.pillow(at(0, 0, z), [w * 0.94, w * 0.3, 0], [-h * 0.3, h * 0.94, 0], [0, 0, t], 9, 24, 8); s.reg = 0; box(0.014, 0.079, 0.108, 0.0035); box(-0.014, 0.079, 0.108, 0.0035); s.reg = 1; box(0, 0.074, 0.103, 0.012); s.reg = 2; s.lock([at(0.055, 0.108, 0.019), at(0.055, 0, 0.0195), at(0.055, -0.108, 0.019)], () => [0.003, 0.0015], { n: 5, more: 1 }); out.journal = s.mesh(); }
  { // the fiddle carried by its neck in the left hand, the bow in the right
    const hx = male ? 0.79 : 0.71, hy = male ? 1.42 : 1.385, L = B('hand_l'), R = B('hand_r'), s = new Net(L), P = (t, w, n) => [hx + 0.02 + t, hy - 0.012 + n * 0.5 + w * 0.866, -0.03 + n * 0.866 - w * 0.5], prof = t => 0.1 * (Math.exp(-(((t - 0.46) / 0.085) ** 2)) + 0.86 * Math.exp(-(((t - 0.25) / 0.07) ** 2)) + 0.5 * Math.exp(-(((t - 0.35) / 0.05) ** 2)));
    for (const n of [0.021, -0.021]) s.grid((u, v) => { const t = mix(0.155, 0.555, v), w = prof(t) * (t < 0.157 || t > 0.553 ? 0 : 1); return [P(t, mix(-w, w, n > 0 ? u : 1 - u), n * (1 + 0.35 * (1 - (2 * u - 1) ** 2)))]; }, 10, 22);
    for (const e of [1, -1]) s.grid((u, v) => { const t = mix(0.155, 0.555, v); return [P(t, e * prof(t) * (t < 0.157 || t > 0.553 ? 0 : 1), mix(-0.021, 0.021, e > 0 ? 1 - u : u))]; }, 2, 22);
    s.reg = 1; s.lock([P(-0.1, 0, 0.012), P(0.1, 0, 0.02), P(0.34, 0, 0.036)], () => [0.0115, 0.0055], { n: 7, more: 2, side: [0, 0, 1] }); s.lock([P(-0.1, 0, 0.012), P(-0.13, 0, 0.0), P(-0.145, 0, -0.018), P(-0.125, 0, -0.03)], () => [0.0085, 0.0085], { n: 6, more: 2 }); for (const [t, d] of [[-0.12, 1], [-0.11, -1], [-0.135, 1], [-0.128, -1]]) s.lock([P(t, 0, 0), P(t, d * 0.03, 0)], () => [0.004, 0.004], { n: 5, more: 0 }); s.lock([P(0.44, 0, 0.034), P(0.5, 0, 0.034), P(0.55, 0, 0.026)], t => [0.011 + 0.006 * t, 0.004], { n: 6, more: 1, side: [0, 0, 1] }); for (const d of [1, -1]) s.lock([P(0.33, d * 0.034, 0.0285), P(0.355, d * 0.04, 0.0285), P(0.385, d * 0.034, 0.0285)], () => [0.0022, 0.0012], { n: 4, more: 2, side: [0, 0, 1] });
    s.reg = 2; for (const w of [-0.006, -0.002, 0.002, 0.006]) s.lock([P(-0.1, w, 0.018), P(0.4, w * 1.4, 0.046), P(0.5, w, 0.038)], () => [0.0006, 0.0006], { n: 3, more: 0 });
    s.bone = () => [[R, 1]]; s.reg = 3; const Q = (t, n) => [-(hx + t), hy - 0.012 + n, -0.03]; s.lock([Q(-0.05, 0), Q(0.2, 0.004), Q(0.62, 0)], () => [0.0042, 0.0042], { n: 5, more: 2 }); s.reg = 2; s.lock([Q(-0.02, -0.016), Q(0.6, -0.012)], () => [0.0035, 0.0012], { n: 4, more: 1, side: [0, 0, 1] }); s.reg = 1; s.lock([Q(-0.05, -0.008), Q(-0.01, -0.01)], () => [0.006, 0.009], { n: 6, more: 1 }); out.fiddlelow = s.mesh(); }
}

/** Broader or narrower parts of the body, by bone (a pair: across, and from front to back); the length stays as it is. reach: how far apart the shoulders are, hands: how much further out the hands hang, front: how far the belly comes forward. */
export const GIRTH = {
  broad: { pelvis: 1.13, spine_01: 1.16, spine_02: 1.15, spine_03: 1.1, neck_01: 1.12, upperarm_l: 1.14, upperarm_r: 1.14, lowerarm_l: 1.14, lowerarm_r: 1.14, thigh_l: 1.12, thigh_r: 1.12, calf_l: 1.14, calf_r: 1.14 },
  strong: { pelvis: 1.14, spine_01: 1.09, spine_02: [1.14, 1.18], spine_03: [1.2, 1.24], neck_01: 1.18, upperarm_l: 1.34, upperarm_r: 1.34, lowerarm_l: 1.26, lowerarm_r: 1.26, thigh_l: 1.13, thigh_r: 1.13, calf_l: 1.17, calf_r: 1.17, reach: 1.16, hands: 0.04 },
  round: { pelvis: [1.28, 1.36], spine_01: [1.34, 1.56], spine_02: [1.26, 1.42], spine_03: [1.12, 1.18], neck_01: 1.16, upperarm_l: 1.24, upperarm_r: 1.24, lowerarm_l: 1.16, lowerarm_r: 1.16, thigh_l: 1.26, thigh_r: 1.26, calf_l: 1.18, calf_r: 1.18, reach: 1.1, hands: 0.055, front: { pelvis: 0.022, spine_01: 0.062, spine_02: 0.045, spine_03: 0.012 } },
  slim: { pelvis: 0.92, spine_01: 0.89, spine_02: 0.9, spine_03: 0.93, neck_01: 0.95, upperarm_l: 0.86, upperarm_r: 0.86, lowerarm_l: 0.88, lowerarm_r: 0.88, thigh_l: 0.86, thigh_r: 0.86, calf_l: 0.84, calf_r: 0.84, reach: 0.96, hands: -0.01 },
  fine: { pelvis: 0.95, spine_01: 0.93, spine_02: 0.94, spine_03: 0.96, upperarm_l: 0.92, upperarm_r: 0.92, lowerarm_l: 0.92, lowerarm_r: 0.92, thigh_l: 0.9, thigh_r: 0.9, calf_l: 0.88, calf_r: 0.88 },
};

/** Looks. self: face = width, jaw, nose, length; mood = corners of the mouth, brows; eye = size; lid = how far the eyes are closed. */
export const FRIENDLOOK = {
  saoirse: { top: 'jumper', topCol: '#6a2450', pattern: 5, bottom: 'trousers', bottomCol: '#33323a', shoeCol: '#5a3222', hair: 'waves', hairCol: '#b8481a', skin: '#e9c0a4', hat: 'none', beard: false, freckles: true, rings: true, cuffs: true, girth: 'fine', tall: 1.03, extra: ['bigscarf'], prop: 'fiddlelow', self: { face: [-0.02, -0.12, -0.006, -0.05], mood: [2.4, 1.8], eye: 1.75, lid: 0 }, manner: 'saoirse' },
  tadhg: { top: 'peacoat', topCol: '#23305a', shirt: '#e9dfc6', pattern: 0, bottom: 'trousers', bottomCol: '#565049', shoeCol: '#4a3020', hair: 'silver', hairCol: '#b9b5ac', skin: '#cf9272', hat: 'cap', hatCol: '#4a4c55', beard: 'full', wrinkles: true, cuffs: true, girth: 'broad', tall: 1.02, extra: ['rollneck', 'lapels', 'brass'], self: { face: [0.07, 0.1, 0.013, 0.02], mood: [2.6, 0.4], eye: 0.75, lid: 0.12 }, manner: 'tadhg' },
  zuzia: { top: 'pullover', topCol: '#1f5a66', shirt: '#efe4cf', pattern: 0, bottom: 'wide', bottomCol: '#b39d74', shoeCol: '#a3242e', hair: 'topknots', hairCol: '#c0914a', skin: '#e6bb9c', hat: 'none', beard: false, pack: 'plain', rings: true, tall: 0.96, extra: ['roundglasses'], self: { face: [0.03, -0.04, -0.008, -0.12], mood: [2.0, 2.6], eye: 1.95, lid: 0 }, manner: 'zuzia' },
};

/** Gestures: how long, right hand, left hand (metres from the feet, x to the person's left), elbows, head [nod, tilt, turn], [smile, brows]. null = the arm hangs or does what the clip does. */
const POCKET = { r: [-0.205, 0.94, 0.03], l: [0.205, 0.94, 0.03] }, HUG = { r: [0.105, 1.17, 0.245], l: [-0.085, 1.24, 0.25] };
const G = {
  saoirse: { rest: [
    { s: 5, r: null, l: null, h: [0.02, 0.12, 0.25], m: [0.4, 0.2] }, { s: 3.4, r: [-0.13, 1.5, 0.14], l: null, h: [0.06, -0.14, 0.1], m: [0.1, 0.8] }, { s: 4, r: null, l: null, h: [-0.08, -0.08, -0.35], m: [0.7, 0] }],
  talk: [{ s: 1.7, r: [-0.3, 1.2, 0.32], l: null, h: [-0.04, 0.12, 0], m: [0.8, 0.9] }, { s: 1.5, r: [-0.38, 1.34, 0.26], l: null, h: [0.03, -0.12, 0.05], m: [1.2, 1.5] }, { s: 1.9, r: [-0.06, 1.28, 0.2], l: null, h: [0.05, 0.16, 0], m: [1.4, 0.4] }, { s: 1.5, r: null, l: null, h: [-0.02, 0.05, 0], m: [0.6, 0.6] }] },
  tadhg: { rest: [
    { s: 6, ...POCKET, h: [0.06, 0.05, 0.3], m: [0, 0] }, { s: 3.8, r: [-0.03, 1.5, 0.17], l: POCKET.l, h: [0.02, -0.06, -0.1], m: [0.2, 0.6] }, { s: 4.5, ...POCKET, h: [0.12, 0.08, -0.4], m: [0.3, -0.3] }],
  talk: [{ s: 2.2, ...POCKET, h: [0.05, 0.1, 0], m: [0.8, 0.5] }, { s: 1.9, r: [-0.28, 1.18, 0.36], l: POCKET.l, h: [-0.02, 0.02, 0], m: [0.4, 1.4] }, { s: 2.4, r: [-0.03, 1.5, 0.17], l: POCKET.l, h: [0.08, -0.08, 0], m: [0.3, -0.4] }, { s: 1.8, r: [-0.1, 1.26, 0.2], l: POCKET.l, h: [0.1, 0.12, 0], m: [1.3, 0.8] }] },
  zuzia: { rest: [
    { s: 4.5, r: null, l: null, h: [0.02, -0.12, 0.35], m: [0.2, 0.3] }, { s: 2.2, r: [-0.15, 1.55, 0.13], l: null, h: [0.08, 0, 0], m: [0, 0.8] }, { s: 3.6, r: null, l: null, h: [-0.1, 0.1, -0.3], m: [0.6, 1] }],
  talk: [{ s: 1.2, r: [-0.3, 1.26, 0.3], l: [0.3, 1.26, 0.3], h: [-0.03, -0.12, 0], m: [1.2, 1.6] }, { s: 1.4, r: [-0.15, 1.55, 0.13], l: null, h: [0.05, 0.05, 0], m: [0.4, 0.8] }, { s: 1.3, r: [-0.2, 1.36, 0.32], l: null, h: [0, 0.16, 0], m: [1.5, 1.2] }, { s: 1.2, r: null, l: null, h: [0.04, -0.06, 0], m: [0.7, 0.4] }] },
};
const near = (o, k, to, q) => { o[k] += (to - o[k]) * q; };
/** Moves arms, head and face of one of the friends; called after the pose of the clip. ch.talks = speaks with the player just now. */
export function manner(ch, dt) {
  if (ch.look.manner === 'mrg') { if (ch.bar) drinks(ch, dt); return; }
  if (ch.look.prop === 'fiddle') { ch.act = null; ch.own.turn = -0.3; ch.chin(-0.1, 0.18); return; } // she is playing
  const g = G[ch.look.manner], m = ch.m, W = ch.world, M = ch.act ||= { i: 0, t: 0, list: null, r: { w: 0, p: null }, l: { w: 0, p: null }, h: [0, 0, 0], m: [0, 0], j: 0 }, talk = ch.cur.clip === 'talk', list = talk ? g.talk : g.rest; if (M.list !== list) { M.list = list; M.i = 0; M.t = 0; }
  M.t += dt; let c = list[M.i]; if (M.t > c.s) { M.t = 0; M.i = (M.i + 1) % list.length; c = list[M.i]; } const q = Math.min(1, dt * 4.5), book = ch.look.prop === 'journal', beat = talk ? Math.sin(M.t * 5.2) * 0.018 : 0;
  for (const [e, d] of [['r', -1], ['l', 1]]) { const A = M[e]; let to = book && !(e === 'r' && c.r) ? HUG[e] : c[e]; if (ch.look.prop === 'fiddlelow' && e === 'l') to = [0.27, 0.86, 0.06]; if (to && !A.p) A.p = [...to]; near(A, 'w', to ? 1 : 0, q); if (to) for (let k = 0; k < 3; k++) near(A.p, k, to[k] * (m.kind === 'm' || k !== 1 ? 1 : 0.985) + (k === 1 && to !== HUG[e] && to !== POCKET[e] ? beat : 0), Math.min(1, dt * 6)); if (A.w < 0.02 || !A.p) { if (!to) A.p = null; continue; }
    const h = m.arms[e][2] * 16, w = A.w; (ch.pocket ||= {})[e] = to === POCKET[e] && w > 0.8 && Math.hypot(A.p[0] - to[0], A.p[1] - to[1], A.p[2] - to[2]) < 0.07; ch.reach(m.arms[e], A.p.map((v, k) => W[h + 12 + k] + (v - W[h + 12 + k]) * w), [d * 0.42, -0.7, -0.6]); }
  for (let k = 0; k < 3; k++) near(M.h, k, c.h[k], Math.min(1, dt * 3)); for (let k = 0; k < 2; k++) near(M.m, k, c.m[k], Math.min(1, dt * 5));
  ch.chin(-M.h[0] - (talk ? 0.05 * Math.max(0, Math.sin(M.t * 3.1)) : 0), M.h[1]); ch.own.turn = M.h[2]; ch.own.mood = [ch.look.self.mood[0] + M.m[0], ch.look.self.mood[1] + M.m[1]];
  near(M, 'j', ch.talks ? 0.12 + 0.16 * Math.abs(Math.sin(M.t * 9) * Math.sin(M.t * 5.3)) : 0, Math.min(1, dt * 14)); const F = ch.look.self.face; ch.own.face = [F[0] + 0.012 * Math.max(0, M.m[0]), F[1], F[2], F[3] + M.j]; // the jaw moves with the words
}
