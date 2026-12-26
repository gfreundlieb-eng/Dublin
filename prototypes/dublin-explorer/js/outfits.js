// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Clothes, hats and things to carry: a straight, loose cut with soft, round shapes.
// Everything is computed from the two character models when they load; no extra files.
// The clothes follow the kind of thing people wear in the person's reference video.

import { softCloth, fewer, evenLight, curve } from './soft.js';

const LEG = 0.114;
const mix = (a, b, t) => a + (b - a) * t, sat = v => v < 0 ? 0 : v > 1 ? 1 : v, step = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// Put a vertex of the tight clothes onto straight-cut ones. wide = extra width of a jacket in metres.
function cut(p, k, wide) {
  let [x, y, z] = p; const ax = Math.abs(x), s = x < 0 ? -1 : 1, top = k === 'm' ? 1.456 : 1.418;
  if (ax > 0.2 && y > 1.28) { // sleeve
    const zc = -0.07, dy = y - top, dz = z - zc, l = Math.hypot(dy, dz) || 1, rad = mix(0.066, 0.043, step(0.24, 0.6, ax)) + wide * 0.45; const t = step(0.2, 0.29, ax); return [x, mix(y, top + dy / l * rad, t), mix(z, zc + dz / l * rad, t)];
  }
  if (y > 0.17 && y < 0.86) { // trouser leg
    const cz = y > 0.54 ? mix(-0.04, -0.036, (y - 0.54) / 0.43) : mix(-0.07, -0.04, (y - 0.09) / 0.45), cx = s * LEG, dx = x - cx, dz = z - cz, l = Math.hypot(dx, dz) || 1, rad = mix(0.076, 0.088, step(0.3, 0.86, y));
    const t = step(0.86, 0.78, y); return [mix(x, cx + dx / l * rad, t), y, mix(z, cz + dz / l * rad, t)];
  }
  const flat = (x, z) => { const ax = Math.abs(x), q = step(1.02, 1.16, y) * step(1.52, 1.44, y) * step(0.26, 0.19, ax), front = z > -0.03, d = (front ? 0.13 : 0.125) * mix(1, 0.8, step(1.3, 1.46, y)) + wide; return mix(z, -0.03 + (front ? 1 : -1) * d * Math.sqrt(Math.max(0, 1 - (ax / 0.29) ** 2)), q * 0.97); }; // the chest: cloth hangs straight down from the shoulders, front and back
  if (y >= 0.86 && y < 1.44 && ax < 0.27) { // hips, belly and chest: one straight oval
    const zc = -0.02, rx = (k === 'm' ? mix(0.178, 0.186, step(0.95, 1.35, y)) : mix(0.178, 0.168, step(0.95, 1.15, y))) + wide, rz = 0.135 + wide, dz = z - zc, l = Math.hypot(x / rx, dz / rz) || 1;
    const t = step(1.42, 1.26, y) * (wide > 0 ? 1 : 0.85 * step(0.86, 0.96, y)); x = mix(x, x / l, t); return [x, y, flat(x, mix(z, zc + dz / l, t))];
  }
  if (y >= 1.44) return [x, Math.min(y, mix(top + 0.095, top + 0.035, step(0.07, 0.24, ax))), flat(x, z)]; // shoulders slope, no neck muscles
  return p;
}

/** Slimmer arms and legs for the skin that shows under T-shirts and shorts. Returns a copy of the places of the vertices. */
export function slim(src, k) {
  const P = Float32Array.from(src.P), top = k === 'm' ? 1.456 : 1.418;
  for (let i = 0; i < P.length; i += 3) { const ax = Math.abs(P[i]), y = P[i + 1], z = P[i + 2];
    if (ax > 0.2 && y > 1.28) { const f = mix(1, k === 'm' ? 0.74 : 0.86, step(0.2, 0.27, ax) * step(0.7, 0.62, ax)); P[i + 1] = top + (y - top) * f; P[i + 2] = -0.07 + (z + 0.07) * f; }
    else if (y > 0.17 && y < 0.8) { const f = mix(1, 0.86, step(0.17, 0.26, y) * step(0.8, 0.7, y)), cx = P[i] < 0 ? -LEG : LEG; P[i] = cx + (P[i] - cx) * f; P[i + 2] = -0.045 + (z + 0.045) * f; } }
  return P;
}

const pack = o => ({ P: new Float32Array(o.P), N: new Int8Array(o.N), UV: new Float32Array(o.UV), R: new Uint8Array(o.R), J: new Uint8Array(o.J), W: new Uint8Array(o.W), I: new Uint32Array(o.I) });

/** Builds small things out of rings, rods and boxes. bone(x, y, z) gives [[bone, weight], …]; reg = place in the thing's list of colours. */
class Shape {
  constructor(bone) { this.o = { P: [], N: [], UV: [], R: [], J: [], W: [], I: [] }; this.bone = typeof bone === 'number' ? () => [[bone, 1]] : bone; this.reg = 0; this.flat = []; }
  tri(a, b, c) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); if (l < 1e-9) return;
    for (const p of [a, b, c]) { const o = this.o; this.flat[o.R.length] = 1; o.I.push(o.R.length); o.P.push(...p); o.N.push(...n.map(x => Math.round(x / l * 127))); o.UV.push(0, 0); o.R.push(this.reg); const w = this.bone(...p); let left = 255;
      for (let i = 0; i < 4; i++) { const e = w[i]; const k = e ? (i === w.length - 1 ? left : Math.round(e[1] * 255)) : 0; left -= k; o.J.push(e ? e[0] : 0); o.W.push(k); } }
  }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  /** Rings [y, rx, rz, zc, xc] from bottom to top; gap = open angle at the front (jackets, collars). */
  rings(list, n = 8, gap = 0) {
    n *= 3; if (list.length > 3) list = curve(list);
    const pt = ([y, rx, rz, zc = 0, xc = 0], i) => { const a = gap / 2 + (Math.PI * 2 - gap) * i / n; return [xc + Math.sin(a) * rx, y, zc + Math.cos(a) * rz]; };
    for (let j = 0; j + 1 < list.length; j++) for (let i = 0; i < n; i++) this.quad(pt(list[j], i), pt(list[j], i + 1), pt(list[j + 1], i + 1), pt(list[j + 1], i));
  }
  /** A box with rounded edges. */
  box(x0, y0, z0, x1, y1, z1) {
    const lo = [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)], hi = [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)], size = hi.map((v, i) => v - lo[i]), r = Math.min(0.022, Math.min(...size) * 0.32), n = 2;
    if (r > 0.004) { const grid = i => { const s = []; for (let k = 0; k <= n; k++) s.push([lo[i] + r, -Math.cos(k / n * Math.PI / 2)]); for (let k = 0; k <= n; k++) s.push([hi[i] - r, Math.sin(k / n * Math.PI / 2)]); return s; }; // each side bends round into its neighbours
      for (let i = 0; i < 3; i++) for (const d of [-1, 1]) { const a = (i + 1) % 3, b = (i + 2) % 3, A = grid(a), B = grid(b), at = (u, v) => { const m = []; m[a] = A[u][1]; m[b] = B[v][1]; m[i] = d; const l = [m[a] * Math.sqrt(1 - m[b] * m[b] / 2), m[b] * Math.sqrt(1 - m[a] * m[a] / 2)], h = Math.sqrt(Math.max(0, 1 - l[0] * l[0] - l[1] * l[1])), p = []; p[a] = A[u][0] + l[0] * r; p[b] = B[v][0] + l[1] * r; p[i] = (d > 0 ? hi[i] - r : lo[i] + r) + d * h * r; return p; };
        for (let u = 0; u + 1 < A.length; u++) for (let v = 0; v + 1 < B.length; v++) { const q = [at(u, v), at(u + 1, v), at(u + 1, v + 1), at(u, v + 1)]; this.quad(...(d > 0 ? q : q.reverse())); } } return; }
    const p = (i, j, k) => [i ? x1 : x0, j ? y1 : y0, k ? z1 : z0];
    this.quad(p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)); this.quad(p(1, 0, 0), p(0, 0, 0), p(0, 1, 0), p(1, 1, 0)); this.quad(p(1, 0, 1), p(1, 0, 0), p(1, 1, 0), p(1, 1, 1));
    this.quad(p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0)); this.quad(p(0, 1, 1), p(1, 1, 1), p(1, 1, 0), p(0, 1, 0)); this.quad(p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1));
  }
  /** A straight rod between two points. */
  rod(a, b, r = 0.01, n = 5) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, w = d.map(v => v / l), h = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    let u = [w[1] * h[2] - w[2] * h[1], w[2] * h[0] - w[0] * h[2], w[0] * h[1] - w[1] * h[0]]; const ul = Math.hypot(...u); u = u.map(v => v / ul); const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    const at = (p, i) => { const t = i / n * Math.PI * 2, c = Math.cos(t) * r, s = Math.sin(t) * r; return p.map((q, k) => q + u[k] * c + v[k] * s); };
    for (let i = 0; i < n; i++) this.quad(at(a, i), at(a, i + 1), at(b, i + 1), at(b, i));
  }
  /** A round tube along points with smooth sides; radii = [sideways, upwards] at every point. For hands and scarves. */
  tube(pts, radii, n = 8) {
    const un = v => { const l = Math.hypot(...v) || 1; return v.map(q => q / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const ring = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], w = un(b.map((v, k) => v - a[k])), u = un(cr(Math.abs(w[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0], w)), v = cr(w, u); return Array.from({ length: n }, (_, k) => { const t = k / n * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); return [p.map((q, j) => q + u[j] * c * radii[i][0] + v[j] * s * radii[i][1]), un(u.map((q, j) => q * c / radii[i][0] + v[j] * s / radii[i][1]))]; }); });
    const o = this.o, put = ([p, m]) => { o.I.push(o.R.length); o.P.push(...p); o.N.push(...m.map(x => Math.round(x * 127))); o.UV.push(0.46, 0.24); o.R.push(this.reg); const w = this.bone(...p); let left = 255; for (let i = 0; i < 4; i++) { const e = w[i], k = e ? (i === w.length - 1 ? left : Math.round(e[1] * 255)) : 0; left -= k; o.J.push(e ? e[0] : 0); o.W.push(k); } };
    for (let i = 0; i + 1 < ring.length; i++) for (let k = 0; k < n; k++) { const e = (k + 1) % n, [a, b, c, d] = [ring[i][k], ring[i][e], ring[i + 1][e], ring[i + 1][k]]; [a, b, c, a, c, d].forEach(put); }
    for (const [r, i] of [[ring[0], 0], [ring[ring.length - 1], 1]]) for (let k = 1; k + 1 < n; k++) (i ? [r[0], r[k], r[k + 1]] : [r[0], r[k + 1], r[k]]).forEach(put);
  }
  /** A flat plate: outline [x, y] pushed from z0 to z1. */
  plate(pts, z0, z1) { const n = pts.length, c = [pts.reduce((s, p) => s + p[0], 0) / n, pts.reduce((s, p) => s + p[1], 0) / n];
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; this.tri([...c, z1], [...a, z1], [...b, z1]); this.tri([...c, z0], [...b, z0], [...a, z0]); this.quad([...a, z0], [...b, z0], [...b, z1], [...a, z1]); } }
  mesh() { return pack(evenLight(this.o, this.flat)); }
}

/** Where the hands go while a thing is carried, in metres from the feet; pole = where the elbow points. */
export const HOLD = {
  umbrella: { r: [-0.2, 1.24, 0.24], pole: [-0.4, -1, -0.3] },
  phone: { r: [-0.1, 1.42, 0.36], l: [0.06, 1.38, 0.34], pole: [0, -1, 0] },
  guitar: { r: [-0.1, 1.08, 0.24], l: [0.47, 1.3, 0.2], pole: [0, -1, -0.5], strum: 1 },
  cup: { r: [-0.13, 1.25, 0.3], pole: [-0.5, -1, -0.2] },
  stout: { r: [-0.13, 1.2, 0.3], pole: [-0.5, -1, -0.2] },
  fiddle: { r: [-0.13, 1.33, 0.36], l: [0.36, 1.4, 0.36], pole: [0, -1, -0.2], strum: 1 }, bodhran: { r: [-0.02, 1.12, 0.36], l: [0.24, 1.3, 0.2], pole: [-0.4, -1, -0.4], strum: 1 }, // music in the pubs
  flag: { r: [-0.36, 1.5, 0.2], pole: [-0.5, -1, -0.1], sway: 1 },
  cart: { r: [-0.25, 0.95, 0.4], l: [0.25, 0.95, 0.4], pole: [0, -0.4, -1] }, // Molly Malone
};
/** Colours of each thing, by the place numbers used below. */
export const PAINT = {
  shoe: ['#f2f2f2', '#cfcabf'], cap: ['#3b3a38'], beanie: ['#2c3a5a'], santa: ['#b5121b', '#e8e6e0'], garda: ['#141a30', '#0b0d14', '#c9ccd2'], umbrella: ['#17181d', '#8a8d92', '#3a2a1c'],
  bag: ['#a51d24', '#e2ded2'], phone: ['#16181c', '#9fc4e8'], guitar: ['#c98a45', '#3a2416', '#15120f', '#22242a'], hood: ['#ffffff'], collar: ['#ffffff'],
  helmet: ['#1b2a55', '#c9ccd2'], hurley: ['#d9b47c', '#2b2f38'], flag: ['#6fb7e6', '#8a6a44'], cup: ['#b3262e', '#efe9dc'], stout: ['#120a07', '#f0e2c0'], fiddle: ['#8a4a20', '#1b120e', '#e8dcc0'], bodhran: ['#6b3a1c', '#ead9b4', '#5a2f16'], scarf: ['#8c2f39'], glasses: ['#1c1a1a'],
};

/** All extra meshes for one character model (k = 'm' or 'f'). prims = raw arrays, bones = names of the bones. */
export function buildOutfits(prims, k, bones) {
  const B = n => bones.indexOf(n), out = {}, dy = k === 'm' ? 0 : -0.045, head = B('Head'), neck = (k === 'm' ? 1.535 : 1.49);
  const loose = wide => (p, n) => cut(p[1] >= 1.44 || Math.abs(p[0]) >= 0.24 ? p.map((v, a) => v + n[a] * wide * 0.6) : p, k, wide);
  for (const [name, wide, keep] of [['loose', 0, () => true], ['jacket', 0.018, g => g >= 1 && g <= 4]]) { const o = softCloth(prims.cloth, loose(wide), keep, 26); out[name] = pack(o); out[name + '_lo'] = pack(fewer(o)); }
  // the part of a jacket below the waist moves half with the legs
  const legs = (x, y) => { const d = sat((0.98 - y) / 0.4) * 0.75, l = sat(0.5 + x / 0.2); return [[B('pelvis'), 1 - d], [B('thigh_l'), d * l], [B('thigh_r'), d * (1 - l)]]; };
  const rx = k === 'm' ? 0.213 : 0.192;
  for (const [name, hem, flare] of [['tail', 0.84, 0.012], ['coat', 0.56, 0.05], ['robe', 0.36, 0.08]]) {
    const s = new Shape(legs); s.reg = 1; const L = []; for (let i = 0; i <= 3; i++) { const t = i / 3; L.push([mix(hem, 1.14, t), rx + flare * (1 - t), 0.157 + flare * (1 - t), -0.024]); } s.rings(L, 10); out[name] = s.mesh();
  }
  const chest = B('spine_03');
  { const s = new Shape(chest); s.reg = 1; s.rings([[neck - 0.05, 0.1, 0.1, -0.035], [neck + 0.035, 0.088, 0.09, -0.045]], 8, 1.5); s.rings([[neck + 0.035, 0.089, 0.091, -0.045], [neck - 0.02, 0.125, 0.122, -0.04]], 8, 1.2); out.collar = s.mesh(); }
  { const s = new Shape(chest); s.reg = 1; s.rings([[neck - 0.13, 0.03, 0.02, -0.17], [neck - 0.09, 0.105, 0.055, -0.16], [neck - 0.01, 0.13, 0.075, -0.12], [neck + 0.035, 0.115, 0.075, -0.085], [neck + 0.02, 0.07, 0.04, -0.09]], 8); out.hood = s.mesh(); }
  const y = v => v + dy;
  // hands: relaxed ones with fingers, and the closed ones of the model for whoever holds something
  { const f = k === 'm' ? 1 : 0.93, X = x => (k === 'm' ? x : 0.619 + (x - 0.694) * f), Y = k === 'm' ? 1.449 : 1.416, Z = k === 'm' ? -0.044 : -0.04;
    for (const [e, d] of [['l', 1], ['r', -1]]) { const s = new Shape(B('hand_' + e)), p = (x, h, z) => [d * X(x), Y + h * f, Z + z * f], r = l => l.map(v => v.map(q => q * f));
      s.tube([p(0.672, 0.002, 0.002), p(0.7, 0.002, 0), p(0.73, 0.001, -0.002), p(0.77, -0.002, -0.003), p(0.796, -0.006, -0.003)], r([[0.029, 0.024], [0.029, 0.021], [0.041, 0.02], [0.046, 0.018], [0.042, 0.013]]), 10);
      [[0.031, 0.092, 0.011], [0.01, 0.1, 0.0115], [-0.012, 0.094, 0.011], [-0.033, 0.076, 0.0098]].forEach(([z, l, w], i) => { const c = 0.8 + i * 0.12; s.tube([p(0.782, -0.004, z), p(0.782 + l * 0.44, -0.008 - 0.01 * c, z), p(0.782 + l * 0.74, -0.012 - 0.03 * c, z * 0.97), p(0.782 + l * 0.86, -0.016 - 0.052 * c, z * 0.94)], r([[w, w], [w, w], [w * 0.92, w * 0.92], [w * 0.7, w * 0.7]]), 6); });
      s.tube([p(0.712, -0.006, 0.02), p(0.742, -0.014, 0.047), p(0.772, -0.022, 0.058), p(0.8, -0.032, 0.056)], r([[0.014, 0.014], [0.0135, 0.013], [0.012, 0.0115], [0.0085, 0.0085]]), 6); out['hand_' + e] = s.mesh();
      const b = prims.body, q = { P: [], N: [], UV: [], R: [], J: [], W: [], I: [] }, at = new Map(); for (let t = 0; t < b.I.length; t += 3) { const v = [b.I[t], b.I[t + 1], b.I[t + 2]]; if (!v.every(i => b.R[i] === 5) || b.P[v[0] * 3] * d < 0) continue; for (const i of v) { let j = at.get(i); if (j === undefined) { at.set(i, j = q.R.length); q.R.push(5); for (let a = 0; a < 3; a++) { q.P.push(b.P[i * 3 + a]); q.N.push(b.N[i * 3 + a]); } q.UV.push(b.UV[i * 2], b.UV[i * 2 + 1]); for (let a = 0; a < 4; a++) { q.J.push(b.J[i * 4 + a]); q.W.push(b.W[i * 4 + a]); } } q.I.push(j); } } out['fist_' + e] = pack(q); } }
  // a scarf: wound once round the neck, one end hanging down in front
  { const s = new Shape(chest), a = i => i / 10 * Math.PI * 2, L = Array.from({ length: 12 }, (_, i) => [Math.sin(a(i)) * 0.098, neck - 0.012 + Math.cos(a(i)) * -0.018 + (i > 9 ? 0.012 : 0), -0.04 + Math.cos(a(i)) * 0.1]); s.tube(L, L.map((_, i) => [0.026, 0.036 - (i % 2) * 0.004]), 7); s.tube([[0.045, neck - 0.03, 0.075], [0.06, neck - 0.1, 0.122], [0.066, neck - 0.22, 0.142], [0.062, neck - 0.36, 0.146]], [[0.03, 0.02], [0.036, 0.013], [0.04, 0.011], [0.042, 0.009]], 7); out.scarf = s.mesh(); }
  { const s = new Shape(head), h = y(1.7) + (k === 'm' ? 0 : 0.003), z = k === 'm' ? 0.099 : 0.095; for (const d of [1, -1]) { const c = Array.from({ length: 8 }, (_, i) => { const t = i / 8 * Math.PI * 2; return [d * 0.033 + Math.cos(t) * 0.0245, h + Math.sin(t) * 0.0185, z - Math.abs(d * 0.033 + Math.cos(t) * 0.0245) ** 2 * 5]; }); c.forEach((p, i) => s.rod(p, c[(i + 1) % 8], 0.0022, 4)); s.rod([d * 0.0575, h + 0.004, z - 0.016], [d * 0.079, h + 0.004, 0.0], 0.002, 4); } s.rod([-0.0085, h + 0.004, z], [0.0085, h + 0.004, z], 0.002, 4); out.glasses = s.mesh(); }
  { const s = new Shape(head); s.rings([[y(1.735), 0.108, 0.126, -0.015], [y(1.79), 0.115, 0.135, -0.015], [y(1.85), 0.085, 0.1, -0.02], [y(1.872), 0.02, 0.02, -0.02]], 9); s.rings([[y(1.725), 0.112, 0.13, -0.015], [y(1.765), 0.119, 0.138, -0.015]], 8); out.beanie = s.mesh(); }
  { const s = new Shape(head); s.rings([[y(1.755), 0.11, 0.13, -0.012], [y(1.81), 0.135, 0.158, 0.004], [y(1.845), 0.11, 0.13, -0.005], [y(1.852), 0.01, 0.01, -0.01]], 8); s.quad([-0.075, y(1.765), 0.1], [-0.05, y(1.752), 0.185], [0.05, y(1.752), 0.185], [0.075, y(1.765), 0.1]); out.cap = s.mesh(); }
  { const s = new Shape(head); s.rings([[y(1.775), 0.112, 0.13, -0.012], [y(1.83), 0.09, 0.105, -0.02], [y(1.9), 0.055, 0.065, -0.04], [y(1.915), 0.035, 0.04, -0.09, 0.03]], 8); s.rod([0.02, y(1.905), -0.07], [0.11, y(1.79), -0.15], 0.028, 6);
    s.reg = 1; s.rings([[y(1.725), 0.115, 0.135, -0.012], [y(1.73), 0.13, 0.15, -0.012], [y(1.775), 0.13, 0.15, -0.012], [y(1.785), 0.112, 0.13, -0.012]], 8); s.rings([[y(1.74), 0.005, 0.005, -0.16, 0.115], [y(1.76), 0.032, 0.032, -0.16, 0.115], [y(1.79), 0.032, 0.032, -0.16, 0.115], [y(1.81), 0.005, 0.005, -0.16, 0.115]], 6); out.santa = s.mesh(); }
  { const s = new Shape(head); s.rings([[y(1.8), 0.115, 0.133, -0.012], [y(1.845), 0.158, 0.17, 0.004], [y(1.865), 0.14, 0.15, 0], [y(1.868), 0.01, 0.01, 0]], 10); s.reg = 1; s.rings([[y(1.745), 0.112, 0.131, -0.012], [y(1.8), 0.116, 0.135, -0.012]], 10);
    s.quad([-0.085, y(1.755), 0.085], [-0.055, y(1.728), 0.185], [0.055, y(1.728), 0.185], [0.085, y(1.755), 0.085]); s.reg = 2; s.box(-0.018, y(1.785), 0.13, 0.018, y(1.83), 0.155); out.garda = s.mesh(); }
  { const s = new Shape(0), n = 8, top = 2.12, x = -0.12, z = 0.12; s.rings([[1.9, 0.57, 0.57, z, x], [1.985, 0.48, 0.48, z, x], [2.065, 0.3, 0.3, z, x], [top, 0.02, 0.02, z, x]], n); s.reg = 1; s.rod([-0.2, 1.16, 0.24], [x, top + 0.05, z], 0.008); s.reg = 2; s.rod([-0.205, 1.1, 0.246], [-0.196, 1.24, 0.236], 0.014); out.umbrella = s.mesh(); }
  { const h = B('hand_r'), hx = k === 'm' ? -0.79 : -0.71, hy = k === 'm' ? 1.43 : 1.395, s = new Shape(h); s.box(hx - 0.42, hy - 0.05, -0.18, hx - 0.12, hy + 0.05, 0.06); s.reg = 1; s.rod([hx - 0.12, hy, -0.12], [hx, hy, -0.075], 0.006, 4); s.rod([hx - 0.12, hy, 0], [hx, hy, -0.045], 0.006, 4); s.box(hx - 0.32, hy - 0.053, -0.12, hx - 0.22, hy + 0.053, 0); out.bag = s.mesh(); }
  // for Croke Park: helmet with a face guard, the wooden hurley, a flag to wave
  { const s = new Shape(head); s.rings([[y(1.665), 0.112, 0.105, -0.055], [y(1.77), 0.122, 0.142, -0.015]], 9, 1.9); s.rings([[y(1.752), 0.122, 0.144, -0.015], [y(1.82), 0.121, 0.142, -0.015], [y(1.875), 0.085, 0.1, -0.02], [y(1.892), 0.015, 0.015, -0.02]], 9);
    s.reg = 1; for (const h of [1.63, 1.67, 1.71]) { s.rod([-0.105, y(h), 0.04], [-0.06, y(h), 0.135], 0.004, 4); s.rod([-0.06, y(h), 0.135], [0.06, y(h), 0.135], 0.004, 4); s.rod([0.06, y(h), 0.135], [0.105, y(h), 0.04], 0.004, 4); } for (const x of [-0.045, 0.045]) s.rod([x, y(1.63), 0.137], [x, y(1.75), 0.137], 0.004, 4); out.helmet = s.mesh(); }
  { const h = B('hand_r'), hx = k === 'm' ? -0.83 : -0.75, hy = k === 'm' ? 1.43 : 1.395, s = new Shape(h); s.reg = 1; s.rod([hx, hy, -0.22], [hx - 0.04, hy, 0.02], 0.017, 5); s.reg = 0; s.rod([hx - 0.04, hy, 0.02], [hx - 0.16, hy, 0.6], 0.016, 5); s.box(hx - 0.25, hy - 0.012, 0.56, hx - 0.13, hy + 0.012, 0.78); out.hurley = s.mesh();
    const f = new Shape(h); f.reg = 1; f.rod([hx + 0.08, hy, -0.06], [hx - 1.15, hy, -0.06], 0.012, 5); f.reg = 0; f.quad([hx - 0.5, hy, -0.06], [hx - 1.14, hy, -0.06], [hx - 1.1, hy + 0.05, 0.42], [hx - 0.48, hy + 0.05, 0.42]); f.quad([hx - 0.48, hy + 0.05, 0.42], [hx - 1.1, hy + 0.05, 0.42], [hx - 1.13, hy - 0.02, 0.85], [hx - 0.52, hy - 0.02, 0.85]); out.flag = f.mesh(); }
  { const s = new Shape(0); s.rings([[1.24, 0.033, 0.033, 0.36, -0.12], [1.34, 0.042, 0.042, 0.36, -0.12]], 8); s.reg = 1; s.rings([[1.335, 0.04, 0.04, 0.36, -0.12], [1.336, 0.002, 0.002, 0.36, -0.12]], 8); out.cup = s.mesh(); }
  { const s = new Shape(0); s.rings([[1.15, 0.032, 0.032, 0.36, -0.12], [1.27, 0.041, 0.041, 0.36, -0.12]], 10); s.reg = 1; s.rings([[1.27, 0.042, 0.042, 0.36, -0.12], [1.295, 0.043, 0.043, 0.36, -0.12], [1.297, 0.002, 0.002, 0.36, -0.12]], 10); out.stout = s.mesh(); }
  // fiddle: from the left shoulder to the left hand; bow in the right hand. bodhran: a flat drum in front of the chest
  { const s = new Shape(0), a = [0.1, 1.43, 0.13], d = [0.72, -0.08, 0.68], at = t => a.map((v, i) => v + d[i] * t), n = [0.69, 0, -0.73], ring = (t, w) => { const c = at(t); return [[c, w]]; }, P = (t, w, h) => { const c = at(t); return [c[0] + n[0] * w, c[1] + h, c[2] + n[2] * w]; }, L = [[0, 0.02], [0.03, 0.085], [0.09, 0.098], [0.15, 0.062], [0.2, 0.062], [0.26, 0.085], [0.32, 0.07], [0.35, 0.02]];
    for (let i = 0; i + 1 < L.length; i++) { const [t, w] = L[i], [u, v] = L[i + 1]; s.quad(P(t, -w, 0.02), P(t, w, 0.02), P(u, v, 0.02), P(u, -v, 0.02)); s.quad(P(t, w, -0.02), P(t, -w, -0.02), P(u, -v, -0.02), P(u, v, -0.02)); for (const e of [1, -1]) { s.quad(P(t, e * w, -0.02), P(t, e * w, 0.02), P(u, e * v, 0.02), P(u, e * v, -0.02)); s.quad(P(t, e * w, 0.02), P(t, e * w, -0.02), P(u, e * v, -0.02), P(u, e * v, 0.02)); } }
    s.reg = 1; s.rod(P(0.2, 0, 0.028), P(0.58, 0, 0.022), 0.012, 6); s.rod(P(0.58, 0, 0.02), P(0.62, 0, -0.01), 0.016, 6); s.reg = 2; { const c = P(0.22, 0, 0.05), q = [-0.7, 0.02, 0.06]; s.rod([c[0] + 0.14, c[1], c[2] - 0.02], [c[0] + q[0] * 0.72, c[1] - 0.05, c[2] + 0.1], 0.005, 4); } out.fiddle = s.mesh(); }
  { const s = new Shape(0), c = [0.1, 1.2, 0.27], p = (a, r, z) => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, c[2] + z], n = 22; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2; s.reg = 0; s.quad(p(a, 0.22, -0.05), p(b, 0.22, -0.05), p(b, 0.22, 0.05), p(a, 0.22, 0.05)); s.reg = 1; s.tri([c[0], c[1], c[2] + 0.05], p(a, 0.22, 0.05), p(b, 0.22, 0.05)); s.tri([c[0], c[1], c[2] + 0.045], p(b, 0.22, 0.045), p(a, 0.22, 0.045)); } s.reg = 2; s.rod([0.02, 1.08, 0.39], [-0.04, 1.2, 0.36], 0.011, 6); out.bodhran = s.mesh(); }
  { const s = new Shape(0); s.box(-0.1, 1.4, 0.4, -0.02, 1.55, 0.412); s.reg = 1; s.box(-0.093, 1.41, 0.398, -0.027, 1.54, 0.4); out.phone = s.mesh(); }
  { const s = new Shape(0), side = [[-0.24, 0], [-0.22, 0.085], [-0.15, 0.145], [-0.06, 0.145], [0.01, 0.1], [0.06, 0.092], [0.12, 0.115], [0.175, 0.085], [0.195, 0.03]], body = [...side, ...side.slice(1).reverse().map(([x, h]) => [x, -h])].map(([x, h]) => [x - 0.08, 1.09 + h + x * 0.28]);
    s.plate(body, 0.15, 0.235); s.reg = 1; s.quad([0.1, 1.115, 0.246], [0.55, 1.245, 0.246], [0.54, 1.29, 0.246], [0.09, 1.165, 0.246]); s.quad([0.09, 1.165, 0.22], [0.54, 1.29, 0.22], [0.55, 1.245, 0.22], [0.1, 1.115, 0.22]); s.box(0.54, 1.235, 0.22, 0.63, 1.32, 0.245);
    s.reg = 2; s.plate([0, 1, 2, 3, 4, 5, 6, 7].map(i => [0.0 + Math.cos(i * Math.PI / 4) * 0.045, 1.11 + Math.sin(i * Math.PI / 4) * 0.045]), 0.234, 0.238); s.box(-0.2, 1.0, 0.234, -0.17, 1.1, 0.242);
    s.reg = 3; s.rod([-0.2, 0, 0.62], [-0.2, 1.5, 0.62], 0.012); s.rod([-0.2, 1.48, 0.62], [-0.03, 1.56, 0.4], 0.01); s.rod([-0.045, 1.55, 0.42], [0.01, 1.57, 0.32], 0.026, 6); s.rings([[0, 0.17, 0.17, 0.62, -0.2], [0.02, 0.02, 0.02, 0.62, -0.2]], 6); out.guitar = s.mesh(); }
  // shoes in place of painted feet: cross sections from heel to toe [z, inner x, outer x, height], a sole and a collar
  { const s = new Shape((x, y, z) => { const e = x < 0 ? 'r' : 'l', t = sat((z - 0.02) / 0.07); return t > 0 ? [[B('foot_' + e), 1 - t], [B('ball_' + e), t]] : [[B('foot_' + e), 1]]; }), L = curve([[-0.172, 0.088, 0.152, 0.075], [-0.155, 0.068, 0.174, 0.115], [-0.09, 0.06, 0.186, 0.125], [-0.03, 0.058, 0.194, 0.115], [0.02, 0.054, 0.205, 0.09], [0.07, 0.049, 0.209, 0.07], [0.12, 0.052, 0.186, 0.06], [0.152, 0.074, 0.155, 0.045]], 2), Z = L.length - 1, f = k === 'm' ? 1 : 0.97;
    for (const e of [1, -1]) { const face = (a, b, c, d) => e > 0 ? s.quad(a, b, c, d) : s.quad(b, a, d, c), at = ([z, x0, x1, h], a, low = 0) => [e * f * ((x0 + x1) / 2 + Math.cos(a) * (x1 - x0) / 2), 0.022 + Math.sin(a) ** 0.75 * (h - 0.022) - low, z * f], n = 12;
      s.reg = 0; for (let i = 0; i + 1 < L.length; i++) for (let j = 0; j < n; j++) { const a = Math.PI * j / n, b = Math.PI * (j + 1) / n; face(at(L[i], b), at(L[i + 1], b), at(L[i + 1], Math.max(a, 0)), at(L[i], a)); } for (const [q, w] of [[L[0], 1], [L[Z], 0]]) for (let j = 0; j < n; j++) { const c = [e * f * (q[1] + q[2]) / 2, 0.022, q[0] * f], u = at(q, Math.PI * j / n), v = at(q, Math.PI * (j + 1) / n); (w === (e > 0 ? 1 : 0)) ? s.tri(c, v, u) : s.tri(c, u, v); }
      s.rings([[0.1, 0.058, 0.066, -0.088, e * 0.121 * f], [0.178, 0.054, 0.062, -0.085, e * 0.121 * f]], 8);
      s.reg = 1; const w = 0.006, sole = ([z, x0, x1], side, y) => [e * f * (side ? x1 + w : x0 - w), y, z * f + (z < -0.16 ? -w : z > 0.15 ? w : 0)]; for (let i = 0; i + 1 < L.length; i++) { const [p, q] = [L[i], L[i + 1]]; face(sole(p, 1, 0.024), sole(q, 1, 0.024), sole(q, 1, 0), sole(p, 1, 0)); face(sole(q, 0, 0.024), sole(p, 0, 0.024), sole(p, 0, 0), sole(q, 0, 0)); face(sole(p, 0, 0.024), sole(q, 0, 0.024), sole(q, 1, 0.024), sole(p, 1, 0.024)); }
      face(sole(L[0], 0, 0.024), sole(L[0], 1, 0.024), sole(L[0], 1, 0), sole(L[0], 0, 0)); face(sole(L[Z], 1, 0.024), sole(L[Z], 0, 0.024), sole(L[Z], 0, 0), sole(L[Z], 1, 0)); } out.shoe = s.mesh(); }
  return out;
}

const pick = (R, a) => a[Math.floor(R() * a.length)];
const COATS = ['#28345c', '#6b2234', '#4a3628', '#25272d', '#30483a', '#4d3275', '#50555e', '#a58e68', '#2b549c', '#7a2a30', '#1f2b48', '#3a2c26'];
const SHIRTS = ['#c9c4b6', '#5b6e88', '#1e2026', '#8d8f94', '#7b3b3b', '#b7a98a'];
const LEGS = ['#34486e', '#2a3a58', '#1d1f24', '#1d1f24', '#75634a', '#35373d', '#4a3d30'];
const SHOES = ['#1b1a1a', '#3d2a1c', '#26272b', '#6b5a48', '#b9b7b0'];
const HAIR = ['#1d1410', '#2a1a12', '#4a2f1d', '#5f3a22', '#6e3420', '#6e6e70'];
/** What a passer-by wears. R = its own seeded random numbers, so that paths and meetings stay as they were. */
export function dress(R, body, style) {
  if (style === 'jog') return { hairCol: pick(R, HAIR), topCol: pick(R, COATS), shoeCol: pick(R, SHOES) };
  const suit = style === 'walkFormal', q = R(), top = suit ? 'jacket' : q < 0.42 ? 'jacket' : q < 0.72 ? 'hoodie' : q < 0.92 ? 'coat' : 'long', h = R(), p = R();
  return { hairCol: pick(R, HAIR), hair: body === 'm' ? pick(R, ['parted', 'parted', 'buzz', 'buzzf']) : pick(R, ['long', 'long', 'buns', 'parted']), top, topCol: suit ? pick(R, ['#26282f', '#2a3350', '#40362e']) : pick(R, COATS), shirtCol: suit ? '#d8d6ce' : pick(R, SHIRTS),
    pattern: 0, bottom: 'trousers', bottomCol: suit ? '#23252b' : pick(R, LEGS), shoeCol: pick(R, SHOES), hat: h < 0.1 ? 'cap' : h < 0.22 ? 'beanie' : h < 0.26 ? 'santa' : 'none', hatCol: pick(R, COATS), prop: style === 'walk' || suit ? (p < 0.36 ? 'umbrella' : p < 0.52 ? 'bag' : null) : null, propCol: pick(R, p < 0.36 ? ['#17181d', '#17181d', '#8c1f2b', '#24446f', '#2f5d4a', '#b08a2e'] : ['#a51d24', '#5f8f3a', '#d6cdb4', '#2b549c']) };
}
export const GARDA = { top: 'hivis', topCol: '#c9dc1e', bottom: 'trousers', bottomCol: '#1a2036', shoeCol: '#121214', hat: 'garda', hair: 'buzz', hairCol: '#1d1410', beard: false, prop: null };
export const BUSKER = { top: 'jacket', topCol: '#28345c', shirtCol: '#1e2026', bottom: 'trousers', bottomCol: '#34486e', shoeCol: '#1b1a1a', hair: 'parted', hairCol: '#1d1410', hat: 'none', beard: false, prop: 'guitar' };

/** What makes one person look different from the next: shape of the face, cloth, small things. Worked out from the look, so a person always stays the same. */
export function traits(look) {
  if (!look.shirtCol && !look.vary) return { face: [0, 0, 0, 0], mood: [0.5, 0], cloth: [1, 2], tie: 0 }; // the player and other players
  let h = 2166136261; for (const c of JSON.stringify([look.skin, look.hair, look.hairCol, look.topCol, look.bottomCol, look.shoeCol, look.vary])) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const R = () => { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0; h = (h + 0x9e3779b9) >>> 0; return h / 4294967296; }, w = a => (R() - 0.5) * 2 * a; R();
  const suit = ['#26282f', '#2a3350', '#40362e'].includes(look.topCol) && look.top === 'jacket', q = R(), top = suit ? 3 : look.top === 'coat' ? (q < 0.6 ? 3 : 0) : look.top === 'jacket' ? (q < 0.45 ? 4 : q < 0.65 ? 2 : q < 0.85 ? 3 : 0) : look.top === 'long' ? (q < 0.65 ? 1 : 5) : look.top === 'hoodie' ? (q < 0.2 ? 1 : 0) : 0;
  return { face: [w(0.06), w(0.12), w(0.011), w(0.16)], mood: [R(), w(1)], cloth: [top, suit || R() < 0.35 ? 0 : 2], tie: suit ? 1 : 0, glove: R() < 0.3 ? pick(R, ['#1b1c20', '#3a2a22', '#33363d', '#2b3a55']) : null,
    scarf: ['jacket', 'coat', 'long'].includes(look.top) && R() < 0.36 ? pick(R, ['#8c2f39', '#c9b88f', '#2f5d4a', '#3a4f7a', '#8a8d92', '#b8662e']) : null, glasses: R() < 0.17 };
}
