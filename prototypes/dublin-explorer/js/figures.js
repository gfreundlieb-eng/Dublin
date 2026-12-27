// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Robin and Alex: hair in thick locks, an open parka with a big hood, rolled-up trousers and a backpack, drawn after the
// person's own character pictures (warm faces and small details, clear shapes and lines). Hair, parka and backpack hang on
// three bones of their own and swing after the body. Everything is computed when the game loads; no extra files.
import { m4 } from './math.js';
import { buildCast } from './cast.js';
import { buildMrG } from './mrg.js';

const MID = [0, 1.715, -0.009]; // middle of the skull, as in hats.js
const mix = (a, b, t) => a + (b - a) * t, sat = v => v < 0 ? 0 : v > 1 ? 1 : v, sm = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

/** Bones that are added to the 23 of the skeleton. */
export const SWAY = { hair: 23, pack: 24, hem: 25 }, BONES = 26;
export const NEWHAIR = ['ponytail', 'curls', 'waves', 'topknots'];

/** Smooth surfaces out of nets of points. bone(p) gives [[bone, weight], …]. */
class Net {
  constructor(bone) { this.o = { P: [], N: [], UV: [], R: [], J: [], W: [], I: [] }; this.bone = typeof bone === 'number' ? () => [[bone, 1]] : bone; this.reg = 0; }
  /** f(u, v) = [place, [s, t]]; round = the two ends in u meet. s, t: where on the lock (for the strands). */
  grid(f, n, m, round = false, bone = this.bone) {
    const o = this.o, base = o.R.length, P = [], UV = [], N = [], w = n + 1; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const [p, uv] = f(i / n, j / m); P.push(p); UV.push(uv || [0, 0]); N.push([0, 0, 0]); }
    const I = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * w + i; I.push([a, a + 1, a + w + 1], [a, a + w + 1, a + w]); }
    for (const t of I) { const c = cross(sub(P[t[1]], P[t[0]]), sub(P[t[2]], P[t[0]])); for (const i of t) for (let k = 0; k < 3; k++) N[i][k] += c[k]; }
    if (round) for (let j = 0; j <= m; j++) { const a = N[j * w], b = N[j * w + n]; for (let k = 0; k < 3; k++) a[k] = b[k] = a[k] + b[k]; }
    for (const j of [0, m]) { const row = Array.from({ length: w }, (_, i) => j * w + i), d = Math.hypot(...sub(P[row[0]], P[row[n >> 1]])); if (d > 1e-5) continue; const s = [0, 0, 0]; for (const i of row) for (let k = 0; k < 3; k++) s[k] += N[i][k]; for (const i of row) N[i] = [...s]; } // the tip of a round thing
    P.forEach((p, i) => { o.P.push(...p); const l = unit(N[i]); o.N.push(...l.map(v => Math.round(v * 127))); o.UV.push(...UV[i]); o.R.push(this.reg); const b = bone(p, UV[i]); let left = 255; for (let k = 0; k < 4; k++) { const e = b[k], v = e ? (k === b.length - 1 ? left : Math.round(e[1] * 255)) : 0; left -= v; o.J.push(e ? e[0] : 0); o.W.push(v); } });
    for (const t of I) o.I.push(t[0] + base, t[1] + base, t[2] + base);
  }
  /** A lock of hair, a strap or a cord: a soft line through points; r(t) = [half width, half thickness]; side = where its width points. */
  lock(pts, r, { n = 7, more = 3, side = [1, 0, 0], turn = 0, bone } = {}) {
    const L = line(pts, more), m = L.length - 1;
    const F = L.map((p, i) => { const w = unit(sub(L[Math.min(m, i + 1)], L[Math.max(0, i - 1)])); let v = cross(w, side); if (Math.hypot(...v) < 0.2) v = cross(w, [0, 0.3, 1]); v = unit(v); const u = unit(cross(v, w)), c = Math.cos(turn), s = Math.sin(turn); return [p, u.map((q, k) => q * c + v[k] * s), v.map((q, k) => q * c - u[k] * s)]; });
    this.grid((a, t) => { const i = Math.round(t * m), [p, u, v] = F[i], [rx, ry] = r(t), g = -a * Math.PI * 2, c = Math.cos(g) * rx, s = Math.sin(g) * ry; return [p.map((q, k) => q + u[k] * c + v[k] * s), [a, t]]; }, n, m, true, bone);
  }
  /** A soft block: middle, three half sides as vectors, how square it is (2 = round, 5 = nearly a box). */
  pillow(c, x, y, z, q = 4, n = 14, m = 10) {
    const pw = v => Math.sign(v) * Math.abs(v) ** (2 / q);
    this.grid((a, t) => { const A = a * Math.PI * 2, E = (t - 0.5) * Math.PI, ce = pw(Math.cos(E)), i = pw(Math.cos(A)) * ce, j = pw(Math.sin(E)), k = -pw(Math.sin(A)) * ce; return [c.map((v, e) => v + x[e] * i + y[e] * j + z[e] * k)]; }, n, m, true);
  }
  mesh() { const o = this.o; return { P: new Float32Array(o.P), N: new Int8Array(o.N), UV: new Float32Array(o.UV), R: new Uint8Array(o.R), J: new Uint8Array(o.J), W: new Uint8Array(o.W), I: new Uint32Array(o.I) }; }
}
/** A smooth line through points (Catmull-Rom). */
function line(L, more) {
  const out = []; for (let j = 0; j + 1 < L.length; j++) { const a = L[Math.max(0, j - 1)], b = L[j], c = L[j + 1], d = L[Math.min(L.length - 1, j + 2)]; for (let k = 0; k <= more; k++) { const t = k / (more + 1), t2 = t * t, t3 = t2 * t; out.push(b.map((v, i) => 0.5 * (2 * v + (c[i] - a[i]) * t + (2 * a[i] - 5 * v + 4 * c[i] - d[i]) * t2 + (3 * v - a[i] - 3 * c[i] + d[i]) * t3))); } }
  out.push(L[L.length - 1]); return out;
}

/** Colours by place number; null = the first colour is the one the person chose. */
export const FIGPAINT = {
  pack_clover: ['#c4501f', '#a53e17', '#7a4526', '#d9b25a', '#f2efe2', '#2c7a45'], pack_gull: ['#26305c', '#1d2548', '#b5733a', '#d9b25a', '#f4f2ea', '#9aa3ad', '#e0912a'], pack_plain: ['#6d5a48', '#57473a', '#3a2c22', '#b9b2a2'],
  cuffs: ['#8fa6c4'], laces: ['#efe6d2'], earrings: ['#e0b04a'], trims: ['#3b5a44', '#d9b25a', '#efe6d2'],
};

/** Extra meshes for one character model. far = distance of the skin of the head (hats.js), jacket = mesh of the jacket (straps lie on it), dy = how much lower this body is. */
export function buildFigures(k, bones, far, dy, jacket, raw) {
  const B = n => bones.indexOf(n), out = {}, head = B('Head'), chest = B('spine_03'), male = k === 'm', neck = male ? 1.535 : 1.49, f = male ? 1 : 0.95;
  const dir = (a, e) => [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
  const on = (a, e, off) => { const d = dir(a, e), r = (far(d) || 0.085) + off; return [MID[0] + d[0] * r, MID[1] + dy + d[1] * r, MID[2] + d[2] * r]; }, path = l => l.map(p => on(...p));
  // where the hair begins, as an angle above the middle of the skull: a = 0 forehead, 1.57 over the ear, 3.14 neck
  const edge = (a, front) => { const x = Math.abs(a); return x < 0.9 ? mix(front, front - 0.1, x / 0.9) : x < 1.35 ? mix(front - 0.1, 0.12, sm(0.9, 1.35, x)) : x < 1.95 ? 0.12 : mix(0.12, -0.6, sm(1.95, 2.5, x)); };
  /** The hair that lies on the skull; its strands run towards a point (the ponytail or the crown). */
  const cap = (s, front, thick, [ta, te], grooves) => { const T = dir(ta, te), U = unit(cross([1, 0, 0], T)), V = cross(T, U);
    s.grid((u, v) => { const a = (u * 2 - 1) * Math.PI, e0 = edge(a, front), e = mix(e0, Math.PI / 2, v), d = dir(a, e), w = Math.atan2(d[0] * V[0] + d[1] * V[1] + d[2] * V[2], d[0] * U[0] + d[1] * U[1] + d[2] * U[2]) / Math.PI / 2, near = Math.acos(Math.max(-1, Math.min(1, d[0] * T[0] + d[1] * T[1] + d[2] * T[2])));
      const t = sm(0, 0.14, v), g = Math.abs(Math.sin(w * Math.PI * grooves)); return [on(a, e, mix(0.001, thick * (0.8 + 0.2 * g), t)), [w * 5, near]]; }, 72, 14, true); };

  { // ponytail: combed back into a band high on the head, a thick bunch of wavy locks, a fringe to one side and loose strands
    const s = new Net(head), T = [Math.PI, 0.72], from = on(T[0], T[1], 0.008); cap(s, 0.62, 0.017, T, 23);
    const sway = (p, uv) => { const t = sm(0.05, 0.5, uv[1]); return [[head, 1 - t], [SWAY.hair, t]]; }, spine = [[0, 0, 0], [0, 0.03, -0.045], [0, 0.012, -0.098], [0, -0.06, -0.13], [0, -0.14, -0.132], [0, -0.215, -0.112], [0, -0.285, -0.105]];
    for (let i = 0; i < 11; i++) { const a = i * 2.4, q = i === 0 ? 0 : 0.35 + 0.65 * Math.sqrt(i / 11), len = 0.8 + 0.2 * ((i * 7) % 5) / 4;
      s.lock(spine.map((p, j) => { const t = j / 6, spread = q * [0.004, 0.02, 0.036, 0.046, 0.05, 0.044, 0.03][j], w = 0.014 * Math.sin(t * 7.5 + i * 1.9) * t; return [from[0] + Math.cos(a) * spread + w, from[1] + (p[1] > 0 ? p[1] : p[1] * len) + Math.sin(a) * spread * 0.55, from[2] + p[2] + Math.sin(a) * spread * 0.8 + 0.01 * Math.cos(t * 6 + i) * t]; }), t => { const w = 0.012 + 0.016 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.62); const e = 1 - sm(0.72, 1, t) * 0.93; return [w * e, w * 0.75 * e]; }, { n: 7, more: 2, bone: sway }); }
    s.reg = 1; s.lock(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI * 2, d = dir(...T), U = [1, 0, 0], V = cross(d, U); return from.map((v, c) => v + d[c] * 0.012 + (U[c] * Math.cos(a) + V[c] * Math.sin(a)) * 0.02); }), () => [0.0085, 0.0085], { n: 6, more: 1, side: dir(...T) }); s.reg = 0;
    for (const [l, w] of [ // the fringe, parted on one side
      [[[0.35, 1.05, 0.012], [0.05, 0.86, 0.02], [-0.35, 0.68, 0.022], [-0.72, 0.42, 0.02], [-1.0, 0.12, 0.014], [-1.12, -0.16, 0.012]], 0.02], [[[0.35, 1.1, 0.012], [-0.05, 0.98, 0.021], [-0.5, 0.82, 0.021], [-0.95, 0.56, 0.017], [-1.3, 0.3, 0.01]], 0.021],
      [[[0.35, 1.0, 0.012], [0.14, 0.78, 0.02], [-0.1, 0.56, 0.024], [-0.38, 0.32, 0.024], [-0.62, 0.12, 0.018], [-0.8, -0.04, 0.012]], 0.0115], [[[0.32, 1.02, 0.012], [0.6, 0.76, 0.02], [0.82, 0.46, 0.02], [1.0, 0.14, 0.014], [1.12, -0.14, 0.012]], 0.017], [[[0.3, 1.1, 0.012], [0.78, 0.92, 0.018], [1.15, 0.62, 0.015], [1.4, 0.34, 0.009]], 0.019]]) s.lock(path(l), t => { const e = (0.55 + 0.45 * sm(0, 0.25, t)) * (1 - 0.9 * sm(0.6, 1, t)); return [w * e, 0.0075 * e + 0.001]; }, { n: 6, more: 2, side: [0, 0.4, 1], bone: head === -1 ? undefined : () => [[head, 1]] });
    for (const d of [1, -1]) { const p = on(d * 1.2, 0.12, 0.008); s.lock([p, [p[0] + d * 0.006, p[1] - 0.035, p[2] + 0.008], [p[0] - d * 0.004, p[1] - 0.07, p[2] + 0.012], [p[0] + d * 0.008, p[1] - 0.105, p[2] + 0.006], [p[0], p[1] - 0.135, p[2] + 0.01]], t => { const e = 0.0065 * (1 - 0.85 * sm(0.4, 1, t)); return [e, e]; }, { n: 5, more: 2, bone: (q, uv) => [[head, 1 - 0.6 * uv[1]], [SWAY.hair, 0.6 * uv[1]]] }); }
    out.hair_ponytail = s.mesh(); }
  { // curls: short at the sides, a thick crown of ringlets that falls a little over the forehead
    const s = new Net(head); cap(s, 0.52, 0.012, [2.6, 1.25], 31);
    for (let i = 0, made = 0; i < 210 && made < 110; i++) { const e = Math.asin(1 - (i + 0.5) / 210 * 1.45), a = ((i * 2.39996) % (Math.PI * 2)) - Math.PI, low = edge(a, 0.5) + 0.02 + 0.1 * sm(0.9, 1.5, Math.abs(a)); if (e < low) continue; made++;
      const d = dir(a, e), c = on(a, e, 0.006), top = sm(0.45, 1.15, e) * (0.8 + 0.2 * Math.cos(a)), U = unit(cross(d, [0.3, 1, 0.2])), V = cross(d, U), R = 0.0092 + 0.003 * ((i * 13) % 7) / 6, h = 0.009 + 0.037 * top, spin = i % 2 ? 1 : -1, st = i * 1.3;
      const lean = [0, -0.014 * (1 - top), 0.006 * Math.cos(a)]; s.lock(Array.from({ length: 8 }, (_, j) => { const t = j / 7, g = st + spin * t * 7.6, r = R * (0.75 + 0.35 * Math.sin(t * Math.PI)); return c.map((v, q) => v + d[q] * h * t + (U[q] * Math.cos(g) + V[q] * Math.sin(g)) * r + lean[q] * t); }), t => { const w = (0.0115 + 0.0015 * top) * (1 - 0.55 * sm(0.65, 1, t)); return [w, w]; }, { n: 5, more: 1, side: d, bone: (p, uv) => [[head, 1 - 0.14 * uv[1]], [SWAY.hair, 0.14 * uv[1]]] }); }
    out.hair_curls = s.mesh(); }
  { // small golden rings at the ears
    const s = new Net(head); for (const d of [1, -1]) { const x = d * (male ? 0.084 : 0.079), y = 1.652 + dy, z = -0.012; s.lock(Array.from({ length: 9 }, (_, i) => { const a = i / 8 * Math.PI * 2; return [x, y + Math.cos(a) * 0.009, z + Math.sin(a) * 0.009]; }), () => [0.0017, 0.0017], { n: 5, more: 0, side: [1, 0, 0] }); } out.earrings = s.mesh(); }

  // the lower half of the parka: open at the front, with soft folds, moves with the legs and swings after them
  const legs = p => { const d = sat((0.98 - p[1]) / 0.42), l = sat(0.5 + p[0] / 0.2), w = d * 0.62, h = d * 0.38; return [[B('pelvis'), 1 - w - h], [B('thigh_l'), w * l], [B('thigh_r'), w * (1 - l)], [SWAY.hem, h]]; };
  const rx = male ? 0.215 : 0.195, HEM = 0.71, at = (a, y, off = 0) => { const t = sat((1.14 - y) / (1.14 - HEM)), fold = 0.007 * Math.sin(a * 6 + 1.3) * t + 0.004 * Math.sin(a * 11) * t * t; return [Math.sin(a) * (rx + 0.03 * t + fold + off), y, -0.024 + Math.cos(a) * (0.16 + 0.036 * t + fold + off)]; };
  { const s = new Net(legs); s.reg = 1; const g = 0.3, wide = t => g + 0.1 * t; // outside and, a little smaller, the lining
    s.grid((u, v) => { const a = mix(wide(1 - v), Math.PI * 2 - wide(1 - v), u), y = mix(HEM + 0.012 * Math.cos(a), 1.14, v); return [at(a, y, v < 0.02 ? -0.004 : 0)]; }, 48, 10);
    s.grid((u, v) => { const a = mix(Math.PI * 2 - wide(1 - v), wide(1 - v), u), y = mix(HEM + 0.012 * Math.cos(a), 1.1, v); return [at(a, y, -0.009)]; }, 32, 4); out.parkatail = s.mesh(); }
  { // the hood lies round the neck like a thick collar and falls down at the back; open at the throat
    const s = new Net(chest); s.reg = 1; const E = 2.62, ring = (a, g) => { const b = 0.5 - 0.5 * Math.cos(a), back = b * b, r = 0.029 + 0.044 * back, h = 0.036 + 0.042 * back, close = Math.sqrt(sat((E - Math.abs(Math.PI - ((a + Math.PI * 2) % (Math.PI * 2)))) / 0.3)); const cx = Math.sin(a) * mix(0.098, 0.112, back), cz = -0.036 + Math.cos(a) * mix(0.092, 0.118, back), y = neck + 0.004 - 0.045 * back - 0.052 * sm(1.1, 0.5, Math.min(a, Math.PI * 2 - a)); const o = Math.cos(g) * r * (0.35 + 0.65 * close), v = Math.sin(g) * h * (0.35 + 0.65 * close), wr = 0.004 * Math.sin(a * 5 + g * 2); return [cx + Math.sin(a) * (o + wr), y + v - 0.35 * o, cz + Math.cos(a) * (o + wr)]; };
    s.grid((u, v) => [ring(mix(Math.PI - E, Math.PI + E, u), v * Math.PI * 2)], 40, 12, false); out.parkahood = s.mesh(); }
  { // pocket flaps, buttons, two cords. 0 = darker cloth, 1 = brass, 2 = cord
    const s = new Net(legs), flap = (a, y, w, h) => { const c = at(a, y, 0.004), n = [Math.sin(a), 0, Math.cos(a)], x = [Math.cos(a), 0, -Math.sin(a)]; s.reg = 0; s.pillow(c, x.map(v => v * w), [0, h, 0], n.map(v => v * 0.008), 5, 12, 6); s.reg = 1; s.pillow(c.map((v, i) => v + n[i] * 0.01 - (i === 1 ? h * 0.45 : 0)), x.map(v => v * 0.007), [0, 0.007, 0], n.map(v => v * 0.004), 2, 8, 4); };
    for (const d of [1, -1]) flap(d * 0.92, 0.885, 0.062, 0.03);
    s.bone = () => [[chest, 1]]; for (const d of [1, -1]) { s.reg = 2; const x = d * 0.066, z = 0.105; s.lock([[x, neck - 0.075, z - 0.02], [x + d * 0.002, neck - 0.13, z + 0.014], [x, neck - 0.2, z + 0.022]], () => [0.0034, 0.0034], { n: 5, more: 2 }); s.reg = 1; s.pillow([x, neck - 0.21, z + 0.022], [0.0055, 0, 0], [0, 0.012, 0], [0, 0, 0.0055], 2.5, 6, 4); }
    for (const y of [1.3, 1.2, 1.1, 1.0]) { s.reg = 1; s.pillow([0.088 - (1.3 - y) * 0.09, y, 0.119], [0.0065, 0, 0], [0, 0.0065, 0], [0, 0, 0.004], 2, 8, 4); } out.trims = s.mesh(); }

  // backpack: hangs on a bone of its own; the straps stay on the shoulders
  const P = (x, y, z) => [x * f, neck - 0.335 + (y - 1.2) * f, -0.262 + (z + 0.262) * f], V = (x, y, z) => [x * f, y * f, z * f];
  const pack = emblem => { const s = new Net(SWAY.pack), box = (c, a, b, d, q = 5, n, m) => s.pillow(P(...c), V(a, 0, 0), V(0, b, 0), V(0, 0, d), q, n, m);
    s.reg = 0; box([0, 1.19, -0.262], 0.148, 0.19, 0.082, 4.5, 28, 16); s.reg = 1; box([0, 1.31, -0.268], 0.154, 0.085, 0.09, 4.5, 28, 12); // the bag and its flap
    s.reg = 0; box([0, 1.115, -0.345], 0.105, 0.078, 0.032, 4, 20, 10); for (const d of [1, -1]) box([d * 0.15, 1.12, -0.265], 0.028, 0.08, 0.055, 3.5, 14, 8);
    for (const d of [1, -1]) { s.reg = 2; const x = d * 0.066; s.lock([P(x, 1.375, -0.335), P(x, 1.3, -0.367), P(x, 1.21, -0.366), P(x, 1.16, -0.385), P(x, 1.1, -0.386)], () => [0.0125 * f, 0.004], { n: 8, more: 2 }); s.reg = 3; box([x, 1.205, -0.374], 0.018, 0.014, 0.005, 5, 12, 6); s.reg = 2; box([x, 1.205, -0.379], 0.009, 0.007, 0.003, 5, 8, 4); }
    s.lock([P(-0.035, 1.385, -0.25), P(-0.03, 1.425, -0.25), P(0.03, 1.425, -0.25), P(0.035, 1.385, -0.25)], () => [0.009, 0.006], { n: 6, more: 3, side: [0, 0, 1] }); // handle
    const flat = (x, y, a, b, z = -0.363, q = 2, turn = 0) => s.pillow(P(x, y, z), V(a * Math.cos(turn), a * Math.sin(turn), 0), V(-b * Math.sin(turn), b * Math.cos(turn), 0), V(0, 0, 0.004), q, 14, 6);
    if (emblem === 'clover') { s.reg = 4; flat(0, 1.115, 0.036, 0.036, -0.378); s.reg = 5; for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * Math.PI * 2 / 3; flat(Math.cos(a) * 0.0125, 1.117 + Math.sin(a) * 0.0125, 0.0105, 0.0105, -0.3815); } flat(0.004, 1.095, 0.0028, 0.011, -0.3815); }
    if (emblem === 'gull') { s.reg = 4; flat(0, 1.312, 0.036, 0.0165, -0.36, 2, 0.12); flat(0.032, 1.333, 0.0125, 0.0115, -0.361); flat(0.021, 1.322, 0.016, 0.01, -0.361, 2, 0.8); s.reg = 5; flat(-0.012, 1.314, 0.034, 0.0095, -0.3635, 2, 0.18); s.reg = 6; flat(0.05, 1.331, 0.009, 0.0035, -0.361); for (const x of [-0.004, 0.008]) flat(x, 1.288, 0.0022, 0.011, -0.36); }
    s.bone = () => [[chest, 1]]; s.reg = 2; const T = neck - 0.018, X = male ? 1 : 0.93; // the straps, laid on the jacket
    const J = jacket.P, rest = (p, a, sign, off = 0.007) => { const [b, c] = [0, 1, 2].filter(i => i !== a); let top = null; for (let i = 0; i < J.length; i += 3) { if (J[i] < 0 || Math.hypot(J[i + b] - p[b], J[i + c] - p[c]) > 0.03) continue; const v = J[i + a] * sign; if (top === null || v > top) top = v; } if (top !== null) p[a] = sign * (top + off); return p; };
    const way = [[0.07, T - 0.1, -0.19], [0.095, T - 0.06, -0.15], [0.118, T - 0.02, -0.09, 1, 1, -0.03], [0.128, T - 0.02, -0.03, 1, 1, -0.012], [0.124, T - 0.045, 0.05, 2, 1, 0.01], [0.114, T - 0.11, 0.1, 2, 1, 0.013], [0.118, T - 0.18, 0.1, 2, 1, 0.012], [0.128, T - 0.25, 0.1, 2, 1, 0.011], [0.148, T - 0.33, 0.08, 2, 1, 0.01], [0.18, T - 0.42, 0.0, 0, 1], [0.175, T - 0.45, -0.09, 0, 1], [0.12, T - 0.46, -0.17, 2, -1], [0.1, T - 0.47, -0.2]].map(([x, y, z, a, e, o]) => a === undefined ? [x * X, y, z] : rest([x * X, y, z], a, e, o));
    for (const d of [1, -1]) s.lock(way.map(([x, y, z]) => [d * x, y, z]), () => [0.02, 0.0062], { n: 8, more: 3 });
    return s.mesh(); };
  out.pack_clover = pack('clover'); out.pack_gull = pack('gull'); out.pack_plain = pack('');
  { // rolled-up trousers and laces
    const s = new Net(p => [[B(p[0] < 0 ? 'calf_r' : 'calf_l'), 1]]); for (const d of [1, -1]) s.grid((u, v) => { const a = u * Math.PI * 2, g = v * Math.PI * 2, r = 0.0815 + 0.008 * Math.cos(g); return [[d * 0.114 + Math.sin(a) * r, 0.2 + Math.sin(g) * 0.027 + 0.004 * Math.sin(a * 2 + 1), -0.064 + Math.cos(a) * (r + 0.002)]]; }, 24, 8, true); out.cuffs = s.mesh();
    const l = new Net(p => [[B(p[0] < 0 ? 'foot_r' : 'foot_l'), 1]]); for (const d of [1, -1]) for (const [y, z, w] of [[0.121, -0.022, 0.03], [0.108, 0.002, 0.031], [0.093, 0.027, 0.032]]) l.lock([[d * 0.125 - w, y - 0.017, z + 0.004], [d * 0.125 - w * 0.5, y + 0.0035, z], [d * 0.125 + w * 0.5, y + 0.0035, z], [d * 0.125 + w, y - 0.017, z + 0.004]].map(p => p.map((v, i) => i === 1 ? v : v * (male ? 1 : 0.97))), () => [0.0032, 0.0032], { n: 5, more: 2, side: [0, 0, 1] }); out.laces = l.mesh(); }
  buildCast(out, { Net, on, dir, edge, cap, unit, cross, B, head, chest, male, neck, f, dy, jacket }, raw); buildMrG(out, { Net, on, cap, unit, head, chest, male, dy }, raw);
  return out;
}

const ROT = m4.create(), TMP = m4.create();
/** Things that swing: each is a pendulum that hangs from a place on the body and is left behind when the body moves. */
const HANGS = [ // bone, place where it hangs, stiffness, damping, how much of the wind and of the push it takes, limits forward / back / sideways
  { b: SWAY.hair, on: 'Head', at: [0, 1.79, -0.09], k: 70, c: 6.5, wind: 0.09, push: 0.055, lim: [0.25, 1.15, 0.6] },
  { b: SWAY.pack, on: 'spine_03', at: [0, 1.4, -0.18], k: 190, c: 13, wind: 0.0, push: 0.018, lim: [0.02, 0.2, 0.14] },
  { b: SWAY.hem, on: 'pelvis', at: [0, 1.0, -0.02], k: 85, c: 7.5, wind: 0.07, push: 0.03, lim: [0.2, 0.62, 0.32] },
];
/** Moves the three extra bones of a Character. on = false: they simply stay with the body. amount = 0 (stiff) to 2. */
export function swing(ch, dt, on, amount) {
  const m = ch.m, O = ch.bones, low = m.kind === 'm' ? 0 : -0.045, S = ch.hang ||= HANGS.map(() => ({ p: null, v: [0, 0, 0], x: 0, z: 0, dx: 0, dz: 0 }));
  HANGS.forEach((h, i) => {
    const from = m.bone(h.on) * 16, to = h.b * 16; if (!on || amount <= 0) { O.copyWithin(to, from, from + 16); S[i].p = null; return; }
    const s = S[i], a = [h.at[0], h.at[1] + low, h.at[2]], A = [0, 1, 2].map(j => O[from + j] * a[0] + O[from + 4 + j] * a[1] + O[from + 8 + j] * a[2] + O[from + 12 + j]);
    const c = Math.cos(ch.yaw), e = Math.sin(ch.yaw), w = [ch.pos[0] + (A[0] * c + A[2] * e) * ch.scale, ch.pos[1] + A[1] * ch.scale, ch.pos[2] + (-A[0] * e + A[2] * c) * ch.scale];
    if (!s.p || dt <= 0 || Math.hypot(w[0] - s.p[0], w[1] - s.p[1], w[2] - s.p[2]) > 1) { if (dt > 0 || !s.p) { s.p = w; s.v = [0, 0, 0]; s.x = s.z = s.dx = s.dz = 0; } }
    else {
      const v = w.map((q, j) => (q - s.p[j]) / dt), q = Math.min(1, dt * 14), n = v.map((u, j) => s.v[j] + (u - s.v[j]) * q), acc = n.map((u, j) => (u - s.v[j]) / dt); s.v = n; s.p = w;
      const loc = u => [u[0] * c - u[2] * e, u[1], u[0] * e + u[2] * c], lv = loc(n), la = loc(acc).map(u => Math.max(-30, Math.min(30, u)));
      const W = ch.constructor.breeze, B = W ? loc([W[0], 0, W[1]]).map(u => u * h.wind * 9 * (0.8 + 0.3 * Math.sin(W[2] * 7.3 + (ch.uid || 0) * 2.1) + 0.14 * Math.sin(W[2] * 17 + (ch.uid || 0)))) : null, wind = Math.min(1, Math.abs(lv[2]) / 7) * Math.sign(lv[2]) * h.wind * 9 - (B ? B[2] : 0), side = B ? B[0] * amount : 0, up = -la[1] * h.push * 0.6;
      for (let left = Math.min(dt, 0.1); left > 1e-5; left -= 0.012) { const t = Math.min(left, 0.012); // x > 0 swings back, z > 0 to the left
        s.dx += (h.k * (wind * amount - s.x) - h.c * s.dx + (la[2] * h.push + up * (0.4 + Math.abs(s.x))) * h.k * 0.3 * amount) * t; s.dz += (h.k * (side - s.z) - h.c * s.dz - la[0] * h.push * h.k * 0.3 * amount) * t; s.x += s.dx * t; s.z += s.dz * t;
        const x = Math.max(-h.lim[0], Math.min(h.lim[1], s.x)), z = Math.max(-h.lim[2], Math.min(h.lim[2], s.z)); if (x !== s.x) { s.x = x; s.dx *= -0.2; } if (z !== s.z) { s.z = z; s.dz *= -0.2; } }
    }
    m4.fromRT(ROT, [Math.sin(s.x / 2), 0, Math.sin(s.z / 2), Math.sqrt(Math.max(0, 1 - Math.sin(s.x / 2) ** 2 - Math.sin(s.z / 2) ** 2))], [0, 0, 0]); TMP.set(O.subarray(from, from + 16)); TMP[12] -= A[0]; TMP[13] -= A[1]; TMP[14] -= A[2];
    const M = O.subarray(to, to + 16); m4.mul(M, ROT, TMP); M[12] += A[0]; M[13] += A[1]; M[14] += A[2];
  });
}

/** Two finished characters for the start; everything can be changed afterwards. */
export const HEROES = {
  robin: { name: 'Robin', icon: '☘️', look: { body: 'f', skin: '#e8b896', hair: 'ponytail', hairCol: '#4a2f1d', beard: false, top: 'parka', topCol: '#2f5a3a', shirt: '#efe4cf', pattern: 0, bottom: 'trousers', bottomCol: '#4a6a94', shoeCol: '#f2f2f2', hat: 'none', pack: 'clover', cuffs: true, freckles: true, rings: true } },
  alex: { name: 'Alex', icon: '🕊️', look: { body: 'm', skin: '#b07447', hair: 'curls', hairCol: '#1d1410', beard: false, top: 'parka', topCol: '#e0a01e', shirt: '#2a3a5e', pattern: 0, bottom: 'trousers', bottomCol: '#263252', shoeCol: '#f2f2f2', hat: 'none', pack: 'gull', cuffs: true, freckles: false, rings: false } },
};
