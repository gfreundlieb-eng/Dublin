// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Cars for the streets of Dublin: small cars, family cars, vans and a Garda car, and the words LOOK LEFT and LOOK RIGHT
// that are painted on the road in front of a crossing. Everything is calculated here, no brands. Front = +z, metres.
import { C, WHITE } from './builder.js';
import { L } from './textures.js';

const UV = [[0, 0], [1, 0], [1, 1], [0, 1]], DARK = C('#16181d', 0.15), GLASS = C('#1b222c', 0.45), LIT = C('#fff3c4'), RED = C('#c81e1e', 0.6), CHROME = C('#c3c8ce', 0.7), PLATE = C('#eeeee8'), EU = C('#1d3f9a');
/** Rows of the sign picture (textures.js, layer signs2), from row 3 on. */
export const BOARD = { garda: 3, bread: 4, fish: 5, mall: 6 };
export const boardUV = k => { const t = BOARD[k] / 8, e = 0.004; return [[e, t + 0.125 - e], [1 - e, t + 0.125 - e], [1 - e, t + e], [e, t + e]]; };

/** A skin over cross-sections (rows of points from the left sill over the top to the right one); paint(i, j) = colour of a field or null. */
function skin(b, rows, paint) {
  const n = rows.length, m = rows[0].length, sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  const nrm = rows.map((r, i) => r.map((_, j) => { const u = sub(rows[Math.min(n - 1, i + 1)][j], rows[Math.max(0, i - 1)][j]), v = sub(r[Math.min(m - 1, j + 1)], r[Math.max(0, j - 1)]), c = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], l = Math.hypot(...c) || 1; return c.map(q => q / l * -1); }));
  for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < m; j++) { const col = paint(i, j); if (!col) continue; const at = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]], k = at.map(([a, d]) => b.v(rows[a][d], nrm[a][d], [0, 0], L.white, col)); b.cur.idx.push(k[0], k[2], k[1], k[0], k[3], k[2]); b.tris += 2; }
}
const both = half => [...half.map(([x, y]) => [-x, y]), ...half.slice(0, -1).reverse()]; // half = from the sill to the middle of the top
function disc(b, x, y, z, r, s, col, n = 14) { for (let i = 0; i < n; i++) { const p = q => [x, y + Math.sin(q / n * 6.2832) * r, z + Math.cos(q / n * 6.2832) * r]; b.tri([x, y, z], p(s > 0 ? i + 1 : i), p(s > 0 ? i : i + 1), UV, L.white, col, [s, 0, 0]); } }
function wheel(b, x, z, r, s) {
  const n = 14, p = (i, q, a) => [a, r + Math.sin(i / n * 6.2832) * q, z + Math.cos(i / n * 6.2832) * q]; for (let i = 0; i < n; i++) b.quad(p(i, r, x + 0.1), p(i, r, x - 0.1), p(i + 1, r, x - 0.1), p(i + 1, r, x + 0.1), UV, L.white, DARK);
  disc(b, x + s * 0.1, r, z, r, s, DARK); disc(b, x + s * 0.104, r, z, r * 0.66, s, CHROME); disc(b, x + s * 0.108, r, z, r * 0.16, s, DARK, 8);
  for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832, e = 0.24, q = (t, d) => [x + s * 0.107, r + Math.sin(t) * d, z + Math.cos(t) * d], f = [q(a + e, r * 0.22), q(a + e * 1.25, r * 0.58), q(a + 1.2566 - e * 1.25, r * 0.58), q(a + 1.2566 - e, r * 0.22)]; b.quad(...(s > 0 ? f : f.reverse()), UV, L.white, DARK, [s, 0, 0]); } // the gaps between the spokes
}
/**
 * One vehicle. body = [z, height, half width] from the tail to the nose; belt = height of the lower edge of the windows;
 * roof = [z, height, half width of the roof] from the rear window to the windscreen, the ends lie on the belt;
 * posts = the places between the windows; r = wheels, axles = where they are.
 */
export function vehicle(b, o) {
  const paint = C(o.col, 0.28), low = o.low ? C(o.low, 0.2) : DARK, cross = ([z, y, w]) => both([[w * 0.92, 0.2], [w * 0.985, 0.3], [w, 0.48], [w, y * 0.72 + 0.1], [w * 0.985, y - 0.1], [w * 0.95, y - 0.03], [w * 0.86, y], [w * 0.45, y + 0.02], [0, y + 0.025]]).map(([x, h]) => [x, h, z]), m = 17;
  const B = o.body.map(cross), first = o.body[0], last = o.body[o.body.length - 1];
  skin(b, B, (i, j) => j < 1 || j > m - 3 ? low : o.stripe && (j === 2 || j === m - 4) ? C(o.stripe, 0.2) : paint);
  for (const [R, s] of [[B[0], -1], [B[B.length - 1], 1]]) for (let j = 1; j + 1 < 9; j++) { const l1 = R[j - 1], l2 = R[j], r1 = R[m - j], r2 = R[m - 1 - j], q = [l1, r1, r2, l2]; b.quad(...(s > 0 ? q : [r1, l1, l2, r2]), UV, L.white, j < 2 ? low : paint, [0, 0, s]); } // nose and tail
  const K = [], roof = o.roof, bw = o.beltW; for (const [z, y, w] of roof) { const t = Math.max(0, Math.min(1, (y - o.belt) / 0.35)), W = bw + (w - bw) * t; K.push(both([[bw, o.belt - 0.03], [W, o.belt + (y - o.belt) * 0.86], [W * 0.95, o.belt + (y - o.belt) * 0.96], [W * 0.8, y], [W * 0.4, y + 0.025 * t], [0, y + 0.03 * t]]).map(([x, h]) => [x, h, z])); }
  const N = roof.length - 1, cab = C(o.top || o.col, 0.28); skin(b, K, (i, j) => { const side = j < 1 || j > 8, edge = j === 1 || j === 8; if (side) return o.blind && roof[i + 1][0] <= o.blind || o.posts.includes(i) ? cab : GLASS; if (edge) return cab; return (i === 0 && !o.blind) || i === N - 1 ? GLASS : cab; });
  for (const s of [1, -1]) {
    const w = o.w, side = (z0, z1, y0, y1, x, col) => { const p = [[x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]]; b.quad(...(s > 0 ? p : [p[1], p[0], p[3], p[2]]), UV, L.white, col, [s, 0, 0]); };
    for (const z of o.axles) { disc(b, s * (w + 0.003), o.r + 0.01, z, o.r + 0.055, s, DARK); wheel(b, s * (w - 0.075), z, o.r, s); }
    for (const z of o.doors) side(z - 0.006, z + 0.006, 0.36, o.belt - 0.08, s * (w + 0.003), DARK); for (const z of o.doors.slice(0, -1)) side(z + 0.1, z + 0.24, o.belt - 0.2, o.belt - 0.165, s * (w + 0.006), CHROME);
    const mz = roof[N][0] - 0.28; b.block(s * (bw + 0.13), mz, 0.17, 0.1, o.belt + 0.02, o.belt + 0.15, 0, L.white, paint);
    const front = (x0, x1, y0, y1, z, col) => b.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], UV, L.white, col, [0, 0, 1]), back = (x0, x1, y0, y1, z, col) => b.quad([x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z], UV, L.white, col, [0, 0, -1]), F = last[0] + 0.012, T = first[0] - 0.012, wf = last[2], wb = first[2], hy = last[1] - 0.18, ty = first[1] - (o.tail || 0.3);
    const xs = (a, c) => s > 0 ? [a, c] : [-c, -a]; front(...xs(wf * 0.56, wf * 0.93), hy - 0.07, hy + 0.07, F, LIT); back(...xs(wb * 0.68, wb * 0.95), ty - 0.08, ty + 0.1, T, RED);
    if (s > 0) { front(-wf * 0.5, wf * 0.5, hy - 0.07, hy + 0.05, F, DARK); front(-wf * 0.7, wf * 0.7, 0.27, 0.36, F, DARK); front(-0.26, 0.26, 0.38, 0.48, F + 0.006, PLATE); front(-0.26, -0.215, 0.38, 0.48, F + 0.009, EU); back(-0.26, 0.26, 0.42, 0.52, T - 0.006, PLATE); back(0.215, 0.26, 0.42, 0.52, T - 0.009, EU); }
    if (o.board) { const y = o.belt - 0.02, z0 = o.boardZ[0], z1 = o.boardZ[1], h = (z1 - z0) / 8, x = s * (w + 0.006), p = [[x, y - h, z1], [x, y - h, z0], [x, y, z0], [x, y, z1]]; b.quad(...(s > 0 ? p : [p[1], p[0], p[3], p[2]]), boardUV(o.board), L.signs2, WHITE, [s, 0, 0]); }
    if (o.board === 'garda') { for (let i = 0; i < 8; i++) for (const q of [0, 1]) side(-1.75 + i * 0.44, -1.31 + i * 0.44, 0.5 + q * 0.1, 0.6 + q * 0.1, s * (w + 0.005), C((i + q) % 2 ? '#1d3f9a' : '#e8d21c', 0.2)); }
  }
  if (o.beacon) { b.block(0, 0.1, 0.95, 0.2, o.beacon, o.beacon + 0.09, 0, L.white, C('#2b62e8', 0.5)); b.block(0, 0.1, 0.2, 0.21, o.beacon, o.beacon + 0.092, 0, L.white, C('#e9ecf2')); }
}
const HATCH = { w: 0.86, belt: 0.93, beltW: 0.8, r: 0.3, axles: [1.2, -1.22], doors: [-0.95, -0.05, 0.9], posts: [2, 4], tail: 0.18,
  body: [[-1.92, 0.86, 0.76], [-1.84, 0.93, 0.82], [-1.5, 0.94, 0.86], [0, 0.93, 0.86], [0.95, 0.93, 0.86], [1.5, 0.84, 0.85], [1.82, 0.74, 0.8], [1.95, 0.66, 0.7]], roof: [[-1.82, 0.94, 0.66], [-1.42, 1.4, 0.64], [-0.98, 1.46, 0.65], [-0.88, 1.465, 0.65], [-0.06, 1.48, 0.66], [0.04, 1.475, 0.66], [0.42, 1.42, 0.65], [1.12, 0.94, 0.68]] };
const MINI = { ...HATCH, w: 0.8, belt: 0.9, beltW: 0.75, r: 0.28, axles: [1.0, -1.02], doors: [-0.55, 0.72], posts: [2],
  body: [[-1.6, 0.8, 0.68], [-1.52, 0.88, 0.75], [-1.2, 0.91, 0.8], [0.8, 0.9, 0.8], [1.25, 0.86, 0.79], [1.52, 0.76, 0.74], [1.62, 0.66, 0.62]], roof: [[-1.5, 0.91, 0.64], [-1.22, 1.36, 0.63], [-0.62, 1.42, 0.64], [-0.52, 1.42, 0.64], [0.3, 1.4, 0.64], [0.85, 0.91, 0.66]] };
const SALOON = { ...HATCH, w: 0.9, belt: 0.95, beltW: 0.84, r: 0.32, axles: [1.38, -1.4], doors: [-1.0, -0.06, 0.95], posts: [2, 4], tail: 0.2,
  body: [[-2.3, 0.86, 0.78], [-2.22, 0.95, 0.85], [-1.8, 0.99, 0.9], [-1, 0.96, 0.9], [0.95, 0.94, 0.9], [1.7, 0.84, 0.89], [2.14, 0.73, 0.84], [2.28, 0.64, 0.74]], roof: [[-1.72, 0.97, 0.68], [-1.12, 1.4, 0.64], [-0.96, 1.42, 0.65], [-0.86, 1.43, 0.65], [-0.08, 1.45, 0.66], [0.02, 1.445, 0.66], [0.4, 1.4, 0.65], [1.16, 0.95, 0.7]] };
const ESTATE = { ...SALOON, roof: [[-2.2, 0.96, 0.7], [-1.95, 1.4, 0.67], [-1.05, 1.47, 0.67], [-0.95, 1.475, 0.67], [-0.08, 1.48, 0.67], [0.02, 1.475, 0.67], [0.4, 1.42, 0.66], [1.16, 0.95, 0.7]] };
const JEEP = { ...HATCH, w: 0.93, belt: 1.1, beltW: 0.88, r: 0.36, axles: [1.32, -1.32], doors: [-0.98, -0.02, 0.95], posts: [2, 4], tail: 0.25,
  body: [[-2.1, 1.0, 0.82], [-2.03, 1.1, 0.88], [-1.7, 1.11, 0.93], [1, 1.1, 0.93], [1.6, 1.04, 0.92], [2.0, 0.93, 0.88], [2.12, 0.82, 0.78]], roof: [[-2.0, 1.11, 0.74], [-1.72, 1.6, 0.71], [-1.0, 1.68, 0.72], [-0.9, 1.685, 0.72], [-0.04, 1.69, 0.72], [0.06, 1.685, 0.72], [0.42, 1.63, 0.71], [1.12, 1.11, 0.76]] };
const VAN = { w: 0.95, belt: 1.2, beltW: 0.92, r: 0.33, axles: [1.6, -1.45], doors: [-0.2, 0.55, 1.5], posts: [], tail: 0.35, blind: 0.6,
  body: [[-2.45, 1.16, 0.9], [-2.38, 1.2, 0.95], [-1, 1.2, 0.95], [1.4, 1.2, 0.95], [1.95, 1.08, 0.93], [2.3, 0.92, 0.88], [2.42, 0.78, 0.78]], roof: [[-2.4, 1.2, 0.86], [-2.36, 1.95, 0.84], [-1, 2.02, 0.85], [0.5, 2.02, 0.85], [0.6, 2.02, 0.85], [1.0, 1.94, 0.84], [1.72, 1.2, 0.86]] };
/** Every kind of car: how it is built, and half its width and length for the traffic. */
export const CARS = {
  hatchred: { ...HATCH, col: '#b3202a' }, hatchblue: { ...HATCH, col: '#3f7fb8' }, mini: { ...MINI, col: '#2f7d5b', top: '#f1ede2' }, miniyellow: { ...MINI, col: '#e0a72a', top: '#1d2026' },
  saloon: { ...SALOON, col: '#8d959f' }, estate: { ...ESTATE, col: '#1f3d63' }, jeep: { ...JEEP, col: '#e8e6df' }, jeepgreen: { ...JEEP, col: '#3d5a48' },
  bread: { ...VAN, col: '#f0e6cf', low: '#7a3b22', board: 'bread', boardZ: [-2.2, 0.35] }, fish: { ...VAN, col: '#2c6f86', board: 'fish', boardZ: [-2.2, 0.35] }, garda: { ...SALOON, col: '#f1f2f4', board: 'garda', boardZ: [-0.86, 0.86], beacon: 1.44 },
};
export const halfOf = k => { const o = CARS[k]; return [o.w + 0.07, o.body[o.body.length - 1][0]]; };
/** The signs on vans and on the Garda car. row(i, background, colour, text, font) draws one of the eight rows. */
export function paintBoards(g, S) {
  const row = (i, bg, fg, text, font) => { g.fillStyle = bg; g.fillRect(0, i * 64, S, 64); g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, S / 2, i * 64 + 34); };
  row(BOARD.garda, '#f1f2f4', '#1d3f9a', 'G A R D A', '900 54px Arial, sans-serif'); row(BOARD.bread, '#f0e6cf', '#7a3b22', "Nora's Soda Bread", 'bold 46px Georgia, serif'); row(BOARD.fish, '#2c6f86', '#ffffff', 'FRESH FISH · HOWTH', '900 40px Arial, sans-serif'); row(BOARD.mall, '#1f4a35', '#ffe9b0', "STEPHEN'S GREEN CENTRE", 'bold 34px Georgia, serif');
}

// ------------------------------------------------------------------ LOOK LEFT, LOOK RIGHT
// letters as strokes in a box 0..1 wide and 0..1 high
const O = [[0.25, 0], [0.75, 0], [1, 0.25], [1, 0.75], [0.75, 1], [0.25, 1], [0, 0.75], [0, 0.25], [0.25, 0]], ABC = { L: [[[0, 1], [0, 0], [1, 0]]], O: [O], K: [[[0, 0], [0, 1]], [[1, 1], [0.08, 0.45], [1, 0]]], E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.5], [0.8, 0.5]]], F: [[[1, 1], [0, 1], [0, 0]], [[0, 0.5], [0.8, 0.5]]], T: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]],
  R: [[[0, 0], [0, 1], [0.75, 1], [1, 0.85], [1, 0.62], [0.75, 0.47], [0, 0.47]], [[0.5, 0.47], [1, 0]]], I: [[[0.5, 0], [0.5, 1]]], G: [[[1, 0.8], [0.75, 1], [0.25, 1], [0, 0.75], [0, 0.25], [0.25, 0], [0.75, 0], [1, 0.22], [1, 0.45], [0.6, 0.45]]], H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]], '>': [[[0, 0.5], [1, 0.5]], [[0.62, 0.95], [1, 0.5], [0.62, 0.05]]], '<': [[[1, 0.5], [0, 0.5]], [[0.38, 0.95], [0, 0.5], [0.38, 0.05]]] };
/** Paint words on the ground. at = [x, z] middle of the lower edge, yaw = where the reader looks, right = LOOK RIGHT. ground(x, z) = height. */
export function lookMark(b, at, yaw, right, ground, col = C('#ece9dd')) {
  const s = Math.sin(yaw), c = Math.cos(yaw), P = (u, v) => { const x = at[0] - u * c + v * s, z = at[1] + u * s + v * c; return [x, ground(x, z), z]; }; // u = to the right of the reader, v = away
  const word = (t, v0, h, w, gap, d) => { const wide = [...t].reduce((a, q) => a + (q === 'I' ? w * 0.35 : w) + gap, -gap); let u = -wide / 2; for (const q of t) { const W = q === 'I' ? w * 0.35 : w;
    for (const line of ABC[q]) for (let i = 0; i + 1 < line.length; i++) { const p = [u + line[i][0] * W, v0 + line[i][1] * h], e = [u + line[i + 1][0] * W, v0 + line[i + 1][1] * h], l = Math.hypot(e[0] - p[0], e[1] - p[1]), x = (e[0] - p[0]) / l * d, y = (e[1] - p[1]) / l * d; b.at(at[0], at[1]); b.quad(P(p[0] - x - y, p[1] - y + x), P(p[0] - x + y, p[1] - y - x), P(e[0] + x + y, e[1] + y - x), P(e[0] + x - y, e[1] + y + x), UV, L.white, col, [0, 1, 0]); }
    u += W + gap; } };
  word('LOOK', 0.78, 0.55, 0.3, 0.17, 0.042); word(right ? 'RIGHT' : 'LEFT', 0.08, 0.55, 0.3, 0.17, 0.042); word(right ? '>' : '<', 1.45, 0.42, 0.95, 0, 0.05);
}
/** Where people cross: street, a place near it, and how the cars come: 2 = both ways, 1 = one way (the quays), 0 = two roads with a strip in the middle. */
const CROSS = [['oconnell', -12, -60, 0], ['oconnell', -34, -140, 0], ['westmoreland', 0, 60, 2], ['westmoreland', -5, 140, 2], ['dame', -120, 206, 2], ['dame', -262, 235, 2], ['quayN', -770, 60, 1], ['quayN', -676, 90, 1], ['quayN', -560, 98, 1], ['quayN', -346, 72, 1], ['quayS', -346, 114, 1], ['quayS', -648, 136, 1], ['quayS', -840, 78, 1], ['quayS', -150, 95, 1],
  ['thomasSt', -760, 284, 2], ['thomasSt', -960, 285, 2], ['green', -30, 352, 2], ['green', 60, 352, 2], ['merrion', 196, 300, 2], ['parliament', -331, 135, 2], ['patrickSt', -551, 440, 2], ['college', 100, 154, 2]];
/** Two rows of studs across the road and the words in front of both kerbs. Returns the places for the hint: [x, z, right, one way]. */
export function crossings(b, streets, free) {
  const out = [];
  for (const [id, x, z, way] of CROSS) {
    const si = streets.findIndex(s => s.id === id), s = streets[si]; let best = null; if (!s) continue;
    for (let i = 0; i + 1 < s.pts.length; i++) { const p = s.pts[i], q = s.pts[i + 1], dx = q[0] - p[0], dz = q[1] - p[1], l2 = dx * dx + dz * dz, t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (z - p[1]) * dz) / l2)), c = [p[0] + dx * t, p[1] + dz * t], e = Math.hypot(c[0] - x, c[1] - z), l = Math.sqrt(l2); if (!best || e < best.e) best = { e, c, d: [dx / l, dz / l] }; }
    const { c, d } = best, y = si * 0.0015 + 0.011, h = () => y, at = (o, a) => [c[0] + d[1] * o + d[0] * a, c[1] - d[0] * o + d[1] * a], half = s.cw / 2, mid = way === 0 ? s.median / 2 : 0; // o = to the left of the street's direction
    for (let o = -half + 0.3; o < half - 0.2; o += 0.5) { if (Math.abs(o) < mid + 0.2) continue; for (const a of [-1.75, 1.75]) { const p = at(o, a); if (!free(p[0], p[1])) continue; b.at(p[0], p[1]); const q = 0.075, C4 = [[-q, -q], [-q, q], [q, q], [q, -q]].map(([i, j]) => { const u = at(o + i, a + j); return [u[0], y, u[1]]; }); b.quad(...C4, UV, L.white, C('#e4e2d8'), [0, 1, 0]); } }
    const put = (o, side, right) => { const p = at(o, 0), yaw = Math.atan2(-d[1] * side, d[0] * side); if (!free(p[0], p[1])) return; lookMark(b, p, yaw, right, h); out.push([p[0], p[1], right, way === 1]); }; // side = 1: from the left kerb towards the right one
    put(half - 0.35, 1, true); put(-half + 0.35, -1, way !== 1); if (way === 0) { put(mid + 0.35, -1, false); put(-mid - 0.35, 1, false); }
  }
  return out;
}
