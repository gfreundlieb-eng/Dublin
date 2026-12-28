// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// St Stephen's Green at the top of Grafton Street (Fusiliers' Arch, lake with a stone bridge, fountain, flower
// beds, bandstand) and the statue of Molly Malone with her cart at the bottom of it. Own random numbers.
import { C, WHITE } from './builder.js';
import { L } from './textures.js';
import { GREEN } from './layout.js';
import { rng } from './math.js';
import { signUV } from './festive.js';

const STONE = C('#c4bfb2'), DARK = C('#8f8a7e'), IRON = C('#15171b', 0.3), BRONZE = C('#75603c', 0.35), GRASS = 7, PATH = 9;
const [X0, Z0, X1, Z1] = GREEN.park, K = 19; // K = how much of the north-west corner is cut off for the arch
const inside = (x, z, m = 0) => x > X0 + m && x < X1 - m && z > Z0 + m && z < Z1 - m && (x - X0) + (z - Z0) > K + m * 1.5;
/** The shore of the lake: a long bent oval. */
export const shore = (a, grow = 0) => { const [x, z, rx, rz] = GREEN.lake, w = 1 + 0.13 * Math.sin(a * 3 + 0.6) + 0.07 * Math.sin(a * 5); return [x + Math.cos(a) * (rx * (0.95 + w * 0.05) + grow), z + Math.sin(a) * (rz * w + grow) + Math.cos(a * 2) * 3]; };
const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * Math.PI * 2)), LAKE = ring(48, a => shore(a)), OUT = ring(48, a => shore(a, 0.7));
const inPoly = (x, z, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
export const onLake = (x, z) => inPoly(x, z, LAKE);
const [CX, CZ, CR] = GREEN.centre, BX = GREEN.bridge.x, [B0, B1, BW] = [GREEN.bridge.z0, GREEN.bridge.z1, GREEN.bridge.w];
const hump = z => { const a = (z - (B0 + B1) / 2) / ((B1 - B0) / 2); return 0.09 + 1.25 * Math.max(0, 1 - a * a); };
const I = 8, r = 12; // the round walk just inside the railings
const ROUND = [[X0 + I + K * 0.62, Z0 + I + 1], [BX, Z0 + I + 1], [X1 - I - r, Z0 + I + 1], [X1 - I - 3, Z0 + I + 4], [X1 - I, Z0 + I + r], [X1 - I, CZ], [X1 - I, Z1 - I - r], [X1 - I - 3, Z1 - I - 3], [X1 - I - r, Z1 - I], [CX, Z1 - I], [X0 + I + r, Z1 - I], [X0 + I + 3, Z1 - I - 3], [X0 + I, Z1 - I - r], [X0 + I, CZ], [X0 + I, Z0 + I + K * 0.62 + 1]];
/** Walks through the park; people use them too. */
export const WALKS = [
  { id: 'greenRound', pts: [...ROUND, ROUND[0]], w: 4 },
  { id: 'greenArch', pts: [[X0 + 8, Z0 + 8], [X0 + 15, Z0 + 18], [X0 + 24, Z0 + 46], [X0 + 48, Z0 + 66], [CX - CR + 2, CZ - 4]], w: 5 },
  { id: 'greenBridge', pts: [[BX, Z0 - 1], [BX, B0], [BX, B1], [BX - 1, CZ - CR + 1]], w: 5 },
  { id: 'greenSouth', pts: [[CX, CZ + CR - 1], [CX, Z1 + 1]], w: 5 },
  { id: 'greenEast', pts: [[CX + CR - 1, CZ], [X1 + 1, CZ]], w: 5 },
  { id: 'greenWest', pts: [[X0 - 1, CZ], [CX - CR + 1, CZ]], w: 5 },
];
const strip = (pts, w) => { const out = []; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / l * w / 2, -(b[0] - a[0]) / l * w / 2]; out.push([[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]]); } return out; };
const near = (x, z, pts) => { let m = 1e9; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m; };
const AREA = [[X0 + K, Z0], [X1, Z0], [X1, Z1], [X0, Z1], [X0, Z0 + K]], LINK = [[-41.8, 339], [-29.8, 339], [-29.8, 345], [-41.8, 345]], CORNER = [[X0, Z0], [X0 + K, Z0], [X0, Z0 + K]];

/** Merrion Row: the short street of shops from the Green to the bright doors of Merrion Square. */
const ROW = [[145.5, 435.5], [186.5, 435.5], [186.5, 430], [205.5, 430], [205.5, 447.5], [145.5, 447.5]], ROWS = [[147, 186.4, 435.4, 0, 3, 11], [147, 205.5, 447.6, Math.PI, 6, 17], [198, 213, 439.5, -Math.PI / 2, 6, 5]];
export const LANE = { id: 'merrionRow', name: 'Merrion Row', pts: [[143, 441.5], [196, 441.5], [196, 431]], w: 8 };
/** Where one can walk. Called when all older houses stand. */
export function markGreen(g) {
  const set = h => k => { g.walk[k] = 1; g.h[k] = h; }; g.fillPoly(LINK, set(12)); g.fillPoly(ROW, set(12)); for (const [x0, x1, z, yaw, d] of ROWS) { const c = Math.cos(yaw), s = Math.sin(yaw), m = (x0 + x1) / 2, w = (x1 - x0) / 2; g.occupy([[-w, 0], [w, 0], [w, -d], [-w, -d]].map(([u, v]) => [m + u * c + v * s, z - u * s + v * c]), 15); } g.fillPoly(CORNER, set(12)); g.fillPoly(AREA, set(GRASS));
  for (const w of WALKS) for (const q of strip(w.pts, w.w)) g.fillPoly(q, set(PATH)); g.fillCircle(CX, CZ, CR, set(PATH));
  g.fillPoly(OUT, k => { g.walk[k] = 0; g.occ[k] = 1; g.h[k] = -210; });
  g.fillPoly([[BX - BW / 2, B0], [BX + BW / 2, B0], [BX + BW / 2, B1], [BX - BW / 2, B1]], (k, x, z) => { const edge = Math.abs(x - BX) > BW / 2 - 0.4; g.walk[k] = edge ? 0 : 1; g.h[k] = Math.round(hump(z) * 100); });
}

/** A round rod between two places. */
export function rod(b, p, q, rad, col, n = 5) {
  const d = q.map((v, i) => v - p[i]), l = Math.hypot(...d) || 1, w = d.map(v => v / l), h = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], cross = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]]; let u = cross(w, h); const ul = Math.hypot(...u); u = u.map(v => v / ul); const v = cross(w, u);
  const at = (o, i) => { const t = i / n * 6.2832; return o.map((c, k) => c + (u[k] * Math.cos(t) + v[k] * Math.sin(t)) * rad); }; for (let i = 0; i < n; i++) b.quad(at(p, i + 1), at(p, i), at(q, i), at(q, i + 1), [[0, 1], [1, 1], [1, 0], [0, 0]], L.white, col);
}
/** An egg shape, for ducks, baskets and bushes. */
export function egg(b, c, rad, col, layer = L.white, n = 8, m = 5) {
  const p = (i, j) => { const a = i / n * 6.2832, e = (j / m - 0.5) * Math.PI; return [c[0] + Math.cos(a) * Math.cos(e) * rad[0], c[1] + Math.sin(e) * rad[1], c[2] + Math.sin(a) * Math.cos(e) * rad[2]]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.quad(p(i + 1, j), p(i, j), p(i, j + 1), p(i + 1, j + 1), [[i / 2, j / 2 + 0.5], [i / 2 + 0.5, j / 2 + 0.5], [i / 2 + 0.5, j / 2], [i / 2, j / 2]], layer, col);
}

function arch(b, g) {
  const [x, z, yaw] = GREEN.arch, c = Math.cos(yaw), s = Math.sin(yaw), P = (u, y, v) => [x + u * c + v * s, y, z - u * s + v * c], at = (u, v) => { const p = P(u, 0, v); return [p[0], p[2]]; }, W = 4.7, D = 1.5, O = 2.2, S = 4.6, T = 7.6; b.at(x, z);
  const block = (u, v, w, d, y0, y1, col = STONE) => b.block(...at(u, v), w, d, y0, y1, yaw, L.granite, col, true, 2);
  for (const e of [-1, 1]) { const m = e * (W + O) / 2; block(m, 0, W - O, D * 2, 0, S); block(m, 0, W - O + 0.3, D * 2 + 0.3, 0, 0.7, DARK); block(m, 0, W - O + 0.24, D * 2 + 0.24, S - 0.35, S);
    for (const f of [-1, 1]) block(e * (W - 0.35), f * (D + 0.1), 0.6, 0.2, 0.7, T - 0.1); }
  const n = 14, q = i => { const a = Math.PI * i / n; return [Math.cos(a) * O, S + Math.sin(a) * O]; };
  for (let i = 0; i < n; i++) { const [a, y] = q(i), [d, w] = q(i + 1), uv = (u, h) => [u / 2, -h / 2];
    for (const f of [1, -1]) { const v = f * D, F = [P(a, y, v), P(a, T, v), P(d, T, v), P(d, w, v)], U = [uv(a, y), uv(a, T), uv(d, T), uv(d, w)]; if (f > 0) b.quad(...F, U, L.granite, STONE); else b.quad(F[3], F[2], F[1], F[0], [U[3], U[2], U[1], U[0]], L.granite, STONE);
      const k = 1.16, R = (e, h, o) => P(e * o, S + (h - S) * o, f * (D + 0.09)), G = [R(a, y, 1), R(a, y, k), R(d, w, k), R(d, w, 1)]; if (f > 0) b.quad(...G, [[0, 0], [0, 0.3], [0.3, 0.3], [0.3, 0]], L.granite, C('#d8d3c6')); else b.quad(G[3], G[2], G[1], G[0], [[0.3, 0], [0.3, 0.3], [0, 0.3], [0, 0]], L.granite, C('#d8d3c6')); }
    b.quad(P(a, y, -D), P(a, y, D), P(d, w, D), P(d, w, -D), [[0, 0], [1.5, 0], [1.5, 0.3], [0, 0.3]], L.granite, DARK); }
  for (const e of [-1, 1]) for (const f of [1, -1]) { const F = [P(e * O, S, f * D), P(e * W, S, f * D), P(e * W, T, f * D), P(e * O, T, f * D)], U = [[0, 1.5], [1.25, 1.5], [1.25, 0], [0, 0]]; if (e * f > 0) b.quad(...F, U, L.granite, STONE); else b.quad(F[1], F[0], F[3], F[2], [U[1], U[0], U[3], U[2]], L.granite, STONE); }
  for (const e of [-1, 1]) { const F = [P(e * W, S, D), P(e * W, S, -D), P(e * W, T, -D), P(e * W, T, D)]; if (e > 0) b.quad(...F, [[0, 1.5], [1.5, 1.5], [1.5, 0], [0, 0]], L.granite, STONE); else b.quad(F[1], F[0], F[3], F[2], [[0, 1.5], [1.5, 1.5], [1.5, 0], [0, 0]], L.granite, STONE); }
  block(0, 0, W * 2 + 0.7, D * 2 + 0.7, T, T + 0.4, C('#d8d3c6')); block(0, 0, W * 2, D * 2, T + 0.4, T + 2.1); block(0, 0, W * 2 + 0.6, D * 2 + 0.6, T + 2.1, T + 2.45, C('#d8d3c6')); block(0, 0, 0.7, D * 2 + 0.36, S + O - 0.15, T, C('#d8d3c6'));
  for (const f of [1, -1]) { const v = f * (D + 0.02), F = [P(-f * 3.6, T + 0.65, v), P(f * 3.6, T + 0.65, v), P(f * 3.6, T + 1.85, v), P(-f * 3.6, T + 1.85, v)]; b.quad(...F, signUV('arch'), L.town, WHITE); }
  for (const e of [-1, 1]) { const m = e * (W + O) / 2, poly = [[-1.4, -1.75], [1.4, -1.75], [1.4, 1.75], [-1.4, 1.75]].map(([u, v]) => at(m + u, v)); g.occupy(poly, 9); }
  b.lights.push([x - Math.sin(yaw) * 0, 4.2, z, 0.7]);
}

export function railing(b, g, A, B) {
  const l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(l / 8)), yaw = Math.atan2(B[0] - A[0], B[1] - A[1]) - Math.PI / 2, N = [Math.sin(yaw), 0, Math.cos(yaw)];
  for (let i = 0; i < n; i++) { const p = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], a = p(i / n), c = p((i + 1) / n), m = p((i + 0.5) / n), w = l / n; b.at(...m); b.block(...m, w, 0.4, 0, 0.42, yaw, L.granite, DARK);
    b.quad([a[0], 0.42, a[1]], [c[0], 0.42, c[1]], [c[0], 1.75, c[1]], [a[0], 1.75, a[1]], [[0, 1], [w / 2.4, 1], [w / 2.4, 0], [0, 0]], L.railing, IRON, N); b.block(...a, 0.34, 0.34, 0, 1.95, yaw, L.white, IRON); }
  const d = [(B[0] - A[0]) / l * 0.3, (B[1] - A[1]) / l * 0.3], o = [-d[1], d[0]]; g.fillPoly([[A[0] + o[0], A[1] + o[1]], [B[0] + o[0], B[1] + o[1]], [B[0] - o[0], B[1] - o[1]], [A[0] - o[0], A[1] - o[1]]], k => { g.walk[k] = 0; });
}

/** Park, lake and everything in it. make = { tree, lamp, bench } from world.js. */
export function buildGreen(b, g, W, make) {
  const R = rng(1880), lampCol = C('#1f3b2e', 0.25);
  b.at(-36, 342); b.poly(LINK, 0.122, L.paving, WHITE, 3); b.at(X0 + 5, Z0 + 5); b.poly(CORNER, 0.122, L.paving, WHITE, 3);
  for (let x = 145.5; x < 205; x += 10) { b.at(x + 5, 441); b.poly([[x, 435.5], [x + 10, 435.5], [x + 10, 447.5], [x, 447.5]], 0.122, L.paving, WHITE, 3); } b.at(196, 433); b.poly([[186.5, 430], [205.5, 430], [205.5, 435.5], [186.5, 435.5]], 0.122, L.paving, WHITE, 3); ROWS.forEach(([x0, x1, z, yaw, d, n], i) => front(b, x0, x1, z, [14.4, 15.2, 14.4][i], yaw, n, rng(1701 + i), d));
  for (const [x, z] of [[152, 437], [166, 446], [180, 437], [194, 446]]) { make.lamp(b, x, z, lampCol); g.fillCircle(x, z, 0.3, q => { g.walk[q] = 0; }); }
  // lawn in tiles, so that each piece lies in its own part of the city
  for (let x = X0; x < X1; x += 16) for (let z = Z0; z < Z1; z += 16) { const x1 = Math.min(X1, x + 16), z1 = Math.min(Z1, z + 16); let q = [[x, z], [x1, z], [x1, z1], [x, z1]], s = p => p[0] - X0 + p[1] - Z0 - K; const out = []; q.forEach((p, i) => { const n = q[(i + 1) % 4], a = s(p), c = s(n); if (a >= 0) out.push(p); if ((a >= 0) !== (c >= 0)) { const t = a / (a - c); out.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } }); if (out.length > 2) { b.at((x + x1) / 2, (z + z1) / 2); b.poly(out, 0.06, L.grass, C('#dfe6c8'), 4); } }
  WALKS.forEach((w, i) => { for (const q of strip(w.pts, w.w)) { const l = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), n = Math.max(1, Math.round(l / 16)), mix = (p, o, t) => [p[0] + (o[0] - p[0]) * t, p[1] + (o[1] - p[1]) * t]; for (let k = 0; k < n; k++) { const p = [mix(q[0], q[1], k / n), mix(q[0], q[1], (k + 1) / n), mix(q[3], q[2], (k + 1) / n), mix(q[3], q[2], k / n)]; if (w.id === 'greenBridge' && p[0][1] < B1 && p[1][1] > B0) continue; b.at((p[0][0] + p[2][0]) / 2, (p[0][1] + p[2][1]) / 2); b.poly(p, 0.08 + i * 0.002, L.gravel, C('#d9c9a4'), 3); } }
    w.pts.slice(1, -1).forEach(p => { b.at(...p); b.cyl(p[0], p[1], 0, 0.079 + i * 0.002, w.w / 2, w.w / 2, 14, L.gravel, C('#d9c9a4'), 1, 1); }); });
  b.at(CX, CZ); b.poly(ring(32, a => [CX + Math.cos(a) * CR, CZ + Math.sin(a) * CR]), 0.096, L.gravel, C('#d9c9a4'), 3);
  // lake: a stone edge; the water itself is part of W.water
  for (let i = 0; i < 48; i++) { const j = (i + 1) % 48, [a, c, d, e] = [LAKE[i], LAKE[j], OUT[j], OUT[i]]; b.at(...a); b.quad([a[0], 0.27, a[1]], [c[0], 0.27, c[1]], [d[0], 0.27, d[1]], [e[0], 0.27, e[1]], [[0, 0], [1, 0], [1, 0.3], [0, 0.3]], L.granite, STONE, [0, 1, 0]); b.wall(e[0], e[1], d[0], d[1], 0, 0.27, L.granite, DARK, 1, 0.1); b.wall(d[0], d[1], e[0], e[1], 0, 0.27, L.granite, DARK, 1, 0.1); b.wall(c[0], c[1], a[0], a[1], 0, 0.27, L.granite, DARK, 1, 0.1); b.wall(a[0], a[1], c[0], c[1], 0, 0.27, L.granite, DARK, 1, 0.1); }
  // the stone bridge
  { const n = 14, z = i => B0 + (B1 - B0) * i / n, h = BW / 2; for (let i = 0; i < n; i++) { const a = z(i), c = z(i + 1), y = hump(a), w = hump(c); b.at(BX, (a + c) / 2); b.quad([BX - h, w, c], [BX + h, w, c], [BX + h, y, a], [BX - h, y, a], [[0, 1], [1.6, 1], [1.6, 0], [0, 0]], L.paving, WHITE);
      for (const s of [-1, 1]) for (const [x, f] of [[BX + s * h, s], [BX + s * (h - 0.38), -s]]) { const lo = f === s ? 0 : null, F = [[x, lo ?? w, c], [x, lo ?? y, a], [x, y + 0.95, a], [x, w + 0.95, c]], U = [[c / 2, 1], [a / 2, 1], [a / 2, 0], [c / 2, 0]]; if (f > 0) b.quad(...F, U, L.granite, STONE); else b.quad(F[1], F[0], F[3], F[2], [U[1], U[0], U[3], U[2]], L.granite, STONE); }
      for (const s of [-1, 1]) { const u = BX + s * h, v = BX + s * (h - 0.38), [p, q] = s > 0 ? [v, u] : [u, v]; b.quad([p, w + 0.95, c], [q, w + 0.95, c], [q, y + 0.95, a], [p, y + 0.95, a], [[0, 1], [0.2, 1], [0.2, 0], [0, 0]], L.granite, C('#d8d3c6')); } }
    for (const s of [-1, 1]) for (const m of [-5, 0, 5]) { const zc = (B0 + B1) / 2 + m, rad = m ? 1.5 : 2, x = BX + s * (h + 0.02), top = m ? 0.62 : 0.95, p = i => [x, 0.1 + Math.sin(i / 8 * Math.PI) * top, zc + Math.cos(i / 8 * Math.PI) * rad * -s]; for (let i = 0; i < 8; i++) b.tri([x, 0.1, zc], p(i), p(i + 1), [[0, 0], [1, 0], [1, 1]], L.white, C('#1d211f'), [s, 0, 0]); } }
  // fountain and flower beds
  b.at(CX, CZ); b.cyl(CX, CZ, 0, 0.62, 4.1, 4, 20, L.granite, STONE, 8, 0.3); b.cyl(CX, CZ, 0.62, 1.5, 0.5, 0.35, 8, L.granite, STONE); b.cyl(CX, CZ, 1.5, 1.85, 0.5, 1.5, 14, L.granite, STONE); b.cyl(CX, CZ, 1.85, 2.7, 0.24, 0.16, 8, L.granite, STONE); b.cyl(CX, CZ, 2.7, 2.95, 0.25, 0.75, 12, L.granite, STONE); g.occupy(ring(16, a => [CX + Math.cos(a) * 4.3, CZ + Math.sin(a) * 4.3]), 1);
  const JET = C('#dfe9ee'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832, p = (d, y) => [CX + Math.cos(a) * d, y, CZ + Math.sin(a) * d]; for (const [s, y, e, w] of [[0.7, 2.95, 1.5, 1.95], [1.4, 1.9, 2.7, 0.7]]) { const m = [(s + e) / 2, y - 0.12]; rod(b, p(s, y), p(...m), 0.022, JET, 4); rod(b, p(...m), p(e, w), 0.03, JET, 4); } }
  const bloom = (x, z, s) => { b.at(x, z); const y = 0.16, a = R() * 3; for (const t of [a, a + 1.57]) { const c = Math.cos(t) * s, e = Math.sin(t) * s; b.quad([x - c, y, z - e], [x + c, y, z + e], [x + c, y + s * 1.05, z + e], [x - c, y + s * 1.05, z - e], [[0, 1], [1, 1], [1, 0], [0, 0]], L.flowers, C(['#ffffff', '#ffe2f0', '#fff3c0', '#e8dcff'][Math.floor(R() * 4)]), [0, 1, 0]); } };
  for (let q = 0; q < 4; q++) { const a0 = q * 1.5708 + 0.32, a1 = a0 + 0.93, n = 7, at = (i, d) => { const a = a0 + (a1 - a0) * i / n; return [CX + Math.cos(a) * d, CZ + Math.sin(a) * d]; }; for (let i = 0; i < n; i++) { const Q = [at(i, 8), at(i, 11.8), at(i + 1, 11.8), at(i + 1, 8)]; b.at(...Q[0]); b.poly(Q, 0.2, L.grass, C('#7d8a5a'), 3); const e = (p, o) => { b.wall(p[0], p[1], o[0], o[1], 0, 0.2, L.granite, DARK, 0.6, 0.1); b.wall(o[0], o[1], p[0], p[1], 0, 0.2, L.granite, DARK, 0.6, 0.1); }; e(Q[1], Q[2]); e(Q[0], Q[3]); if (!i) e(Q[0], Q[1]); if (i === n - 1) e(Q[3], Q[2]); g.occupy(Q, 0); }
    for (let i = 0; i < 26; i++) { const a = a0 + 0.05 + (a1 - a0 - 0.1) * R(), d = 8.5 + R() * 2.8; bloom(CX + Math.cos(a) * d, CZ + Math.sin(a) * d, 0.42 + R() * 0.18); } }
  // bandstand
  { const [x, z] = GREEN.bandstand, green = C('#2f5a48', 0.2), cream = C('#e6dfcd'); b.at(x, z); b.cyl(x, z, 0, 0.9, 4.3, 4.2, 8, L.granite, STONE, 8, 0.4); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, e = (i + 1) / 8 * 6.2832, p = [x + Math.cos(a) * 3.8, z + Math.sin(a) * 3.8], q = [x + Math.cos(e) * 3.8, z + Math.sin(e) * 3.8]; b.cyl(...p, 0.9, 4.1, 0.09, 0.07, 6, L.white, green); if (i !== 2) b.quad([p[0], 0.9, p[1]], [q[0], 0.9, q[1]], [q[0], 1.8, q[1]], [p[0], 1.8, p[1]], [[0, 1], [1.2, 1], [1.2, 0], [0, 0]], L.railing, green); rod(b, [p[0], 4.05, p[1]], [q[0], 4.05, q[1]], 0.1, cream); }
    b.cyl(x, z, 4.1, 4.35, 4.7, 4.6, 8, L.white, cream); b.cyl(x, z, 4.35, 6.1, 4.6, 0.7, 8, L.slate, C('#7f9a8c'), 6, 1); b.cyl(x, z, 6.1, 6.9, 0.6, 0.05, 8, L.white, green); b.lights.push([x, 3.6, z, 0.8]); g.occupy(ring(8, a => [x + Math.cos(a) * 4.5, z + Math.sin(a) * 4.5]), 6); }
  // railings with gates, and the arch
  { const G = 3.2; railing(b, g, [X0 + K, Z0], [BX - G, Z0]); railing(b, g, [BX + G, Z0], [X1, Z0]); railing(b, g, [X1, Z0], [X1, CZ - G]); railing(b, g, [X1, CZ + G], [X1, Z1]); railing(b, g, [X1, Z1], [CX + G, Z1]); railing(b, g, [CX - G, Z1], [X0, Z1]); railing(b, g, [X0, Z1], [X0, CZ + G]); railing(b, g, [X0, CZ - G], [X0, Z0 + K]);
    const [ax, az] = GREEN.arch, d = 4.9 / Math.SQRT2; railing(b, g, [X0, Z0 + K], [ax - d, az + d]); railing(b, g, [ax + d, az - d], [X0 + K, Z0]); arch(b, g); }
  // trees, lamps, benches
  const clear = (x, z, m) => inside(x, z, 2.5) && !inPoly(x, z, ring(24, a => shore(a, m + 0.8))) && WALKS.every(w => near(x, z, w.pts) > w.w / 2 + m) && Math.hypot(x - CX, z - CZ) > CR + m && Math.hypot(x - GREEN.bandstand[0], z - GREEN.bandstand[1]) > 7 + m; const stand = [];
  for (let i = 0; i < 900 && stand.length < 62; i++) { const x = X0 + R() * (X1 - X0), z = Z0 + R() * (Z1 - Z0); if (!clear(x, z, 1) || stand.some(t => Math.hypot(t[0] - x, t[1] - z) < 9)) continue; stand.push([x, z]); const k = R(); if (k < 0.55) make.tree(b, x, z, 1.1 + R() * 0.45, R, L.autumn, ['#ffffff', '#ffd9a8', '#ffb48a']); else make.tree(b, x, z, 1.15 + R() * 0.5, R); g.fillCircle(x, z, 0.5, q => { g.walk[q] = 0; }); }
  for (let i = 0; i < 46; i++) { const a = R() * 6.2832, [x, z] = shore(a, 1.5 + R() * 0.8); if (Math.abs(x - BX) < BW || WALKS.some(w => near(x, z, w.pts) < w.w / 2 + 0.8)) continue; if (i % 3 === 0) { b.at(x, z); egg(b, [x, 0.45, z], [0.9, 0.6, 0.8], C('#5c7a44'), L.leaves, 7, 4); g.fillCircle(x, z, 0.8, q => { g.walk[q] = 0; }); } else bloom(x, z, 0.4); }
  for (const w of WALKS) { let left = 9; for (let i = 0; i + 1 < w.pts.length; i++) { const [a, c] = [w.pts[i], w.pts[i + 1]], l = Math.hypot(c[0] - a[0], c[1] - a[1]); while (left < l) { const t = left / l, s = Math.round(left / 13) % 2 ? 1 : -1, n = [(c[1] - a[1]) / l * (w.w / 2 + 0.4) * s, -(c[0] - a[0]) / l * (w.w / 2 + 0.4) * s], x = a[0] + (c[0] - a[0]) * t + n[0], z = a[1] + (c[1] - a[1]) * t + n[1]; left += 26; if (!g.canStand(x, z, 0.5) || Math.hypot(x - CX, z - CZ) < CR) continue; make.lamp(b, x, z, lampCol); g.fillCircle(x, z, 0.3, q => { g.walk[q] = 0; }); } left -= l; } }
  const seat = (x, z, tx, tz) => { if (!g.canStand(x, z, 0.8)) return; const yaw = Math.atan2(tx - x, tz - z); make.bench(b, x, z, yaw); W.benches.push([x, z, yaw]); g.fillCircle(x, z, 0.8, q => { g.walk[q] = 0; }); };
  for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.12, d = CR - 1.4; seat(CX + Math.cos(a) * d, CZ + Math.sin(a) * d, CX, CZ); } for (const a of [0.7, 1.0, 2.2, 2.5, 4.0, 4.4, 5.1, 5.5]) { const p = shore(a, 3.2), q = shore(a); seat(p[0], p[1], q[0], q[1]); }
}
/** Lake and fountain as pieces of the water mesh. */
export function lakeWater(pos, idx) {
  for (const [c, pts, y] of [[GREEN.lake, LAKE, 0.13], [[CX, CZ], ring(20, a => [CX + Math.cos(a) * 3.75, CZ + Math.sin(a) * 3.75]), 0.5]]) { const o = pos.length / 3; pos.push(c[0], y, c[1]); for (const p of pts) pos.push(p[0], y, p[1]); for (let i = 0; i < pts.length; i++) idx.push(o, o + 1 + (i + 1) % pts.length, o + 1 + i); }
}

/** A house front in front of a bare wall on the square: shops below, windows above. x0 to x1 from left to right as seen from the north is from high x to low x. */
export function front(b, x0, x1, z, H, yaw, n, R, deep = 0.6) {
  const w = x1 - x0, cx = (x0 + x1) / 2, c = Math.cos(yaw), s = Math.sin(yaw), P = (u, y, v) => [cx + u * c + v * s, y, z - u * s + v * c], N = [s, 0, c], bay = w / n, shop = 4.2, fl = Math.round((H - shop) / 3.4), fh = (H - shop) / fl, layer = R() < 0.5 ? L.brickBay : L.brickBay2; b.at(cx, z);
  const m = P(0, 0, -deep / 2); b.box(m[0], m[2], w, deep, 0, H, yaw, { front: null, back: { layer, col: WHITE, ur: n, vr: fl + 1 }, left: { layer: L.brick, col: WHITE }, right: { layer: L.brick, col: WHITE }, top: { layer: L.portland, col: STONE } });
  for (let i = 0; i < n; i++) { const u = -w / 2 + i * bay, k = Math.floor(R() * 9), face = (y0, y1, l, col) => b.quad(P(u, y0, 0), P(u + bay, y0, 0), P(u + bay, y1, 0), P(u, y1, 0), [[k, 1], [k + 1, 1], [k + 1, 0], [k, 0]], l, col, N); face(0, shop, L.shop, C(['#1f4a30', '#7a1f35', '#1b2a55', '#3a2416'][(i >> 1) % 4])); for (let f = 0; f < fl; f++) face(shop + f * fh, shop + (f + 1) * fh, layer, WHITE); }
  const q = P(0, 0, 0.1); b.block(q[0], q[2], w, 0.3, H - 0.3, H + 0.15, yaw, L.portland, C('#d8d0bf')); b.lights.push([...P(-w / 4, 3.4, 1.2), 0.4], [...P(w / 4, 3.4, 1.2), 0.4]);
}
/** Molly Malone: the skirt, the cart and the plinth; her figure is one of W.statues. */
export function buildMolly(b, g, W) {
  const { pos: [x, z], yaw } = GREEN.molly, c = Math.cos(yaw), s = Math.sin(yaw), k = 1.12, H = 0.62, P = (u, y, v) => [x + (u * c + v * s) * k, H + y * k, z + (-u * s + v * c) * k], at = (u, v) => { const p = P(u, 0, v); return [p[0], p[2]]; }; b.at(x, z);
  const plinth = (w, d, y0, y1, col) => b.block(...at(0, 0.95), w * k, d * k, y0, y1, yaw, L.granite, col, true, 2); plinth(2.1, 4.1, 0, 0.2, DARK); plinth(1.8, 3.8, 0.2, H, STONE); g.occupy([[-1.1, -1.15], [1.1, -1.15], [1.1, 3.05], [-1.1, 3.05]].map(q => at(...q)), 1);
  // skirt with folds
  { const n = 18, L0 = [[0, 0.44], [0.12, 0.42], [0.5, 0.33], [0.85, 0.235], [1.0, 0.17], [1.06, 0.165]], p = (i, j) => { const a = i / n * 6.2832, [y, q] = L0[j], f = q * (1 + (i % 2 ? 0.09 : -0.05) * Math.max(0, 1 - y)); return P(Math.cos(a) * f, y, Math.sin(a) * f * 0.92 - 0.02 - (1 - y) * 0.03); };
    for (let j = 0; j + 1 < L0.length; j++) for (let i = 0; i < n; i++) b.quad(p(i + 1, j), p(i, j), p(i, j + 1), p(i + 1, j + 1), [[0, 1], [1, 1], [1, 0], [0, 0]], L.white, BRONZE); }
  // cart: handles, bed, two wheels, baskets with shells and fish
  const box = (u, v, w, d, y0, y1) => b.block(...at(u, v), w * k, d * k, H + y0 * k, H + y1 * k, yaw, L.white, BRONZE); for (const e of [-1, 1]) { rod(b, P(e * 0.25, 0.93, 0.4), P(e * 0.36, 0.76, 0.95), 0.03, BRONZE); rod(b, P(e * 0.36, 0.76, 0.9), P(e * 0.36, 0.74, 2.45), 0.035, BRONZE); rod(b, P(e * 0.36, 0.76, 1.0), P(e * 0.36, 0, 1.0), 0.03, BRONZE); }
  box(0, 1.72, 0.86, 1.5, 0.74, 0.8); for (const [u, v, w, d] of [[-0.42, 1.72, 0.04, 1.5], [0.42, 1.72, 0.04, 1.5], [0, 0.98, 0.86, 0.04], [0, 2.46, 0.86, 0.04]]) box(u, v, w, d, 0.8, 0.98);
  for (const e of [-1, 1]) { const m = 12, o = [e * 0.5, 0.4, 1.8], q = (i, d) => P(o[0], o[1] + Math.sin(i / m * 6.2832) * d, o[2] + Math.cos(i / m * 6.2832) * d); for (let i = 0; i < m; i++) { rod(b, q(i, 0.38), q(i + 1, 0.38), 0.03, BRONZE, 4); if (i % 2 === 0) rod(b, P(...o), q(i, 0.38), 0.014, BRONZE, 4); } } rod(b, P(-0.52, 0.4, 1.8), P(0.52, 0.4, 1.8), 0.025, BRONZE); rod(b, P(0, 0.4, 1.8), P(0, 0.75, 1.8), 0.03, BRONZE);
front(b, -41.6, -28.7, 226.9, 15.2, Math.PI + 0.118, 4, rng(1661)); front(b, -69, -46.9, 223.7, 15.2, Math.PI, 7, rng(1662));
  const R = rng(1988); for (const [u, v] of [[-0.2, 1.22], [0.2, 1.3], [-0.19, 1.72], [0.2, 1.8], [0, 2.2]]) { const [p, q] = at(u, v); b.cyl(p, q, H + 0.8 * k, H + 1.06 * k, 0.15 * k, 0.2 * k, 9, L.white, BRONZE); for (let i = 0; i < 9; i++) { const a = R() * 6.28, d = R() * 0.14; egg(b, P(u + Math.cos(a) * d, 1.07 + R() * 0.05, v + Math.sin(a) * d), [0.05, 0.03, 0.04], C('#8a7348', 0.4), L.white, 5, 3); } }
  { const F = [P(-0.9, -0.36, 2.87), P(0.9, -0.36, 2.87), P(0.9, -0.02, 2.87), P(-0.9, -0.02, 2.87)].map(p => [p[0], p[1] + 0.0, p[2]]); b.quad(...F, signUV('molly'), L.town, WHITE); }
  W.statues.push({ pos: [x, H, z], yaw, kind: 'f', clip: 'idle', t: 0.4, scale: k, mat: 'bronze', col: '#75603c', prop: 'cart' }); b.lights.push([...P(-1.6, 2.6, 2.4), 0.6]);
}
