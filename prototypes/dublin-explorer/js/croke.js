// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Croke Park: pitch with H-shaped goals, two-tier stands with roof on three sides, the open terrace
// Hill 16 in the north, and a gate in the south. Built from simple shapes at 60% of the real size.
import { C, WHITE } from './builder.js';
import { L } from './textures.js';
import { CROKE } from './layout.js';
import { offset } from './world.js';

const CONCRETE = C('#b9b6ae'), DARK = C('#3a4250', 0.2), STEEL = C('#d9dde2', 0.3), LIT = C('#fff3c4'), ROOM = C('#ffcc80'), WHITE_LINE = C('#f4f4ee');
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

export function buildCroke(b, g, W) {
  const { c: [cx, cz], px, pz, walk, chamfer: ch, gate } = CROKE, ax = px + walk, az = pz + walk, at = (x, z) => [cx + x, cz + z];
  // the lower edge of the stands; outwards is always on the left
  const east = [at(ax, -az + ch), at(ax, az - ch), at(ax - ch, az), at(gate, az)], west = [at(-gate, az), at(-ax + ch, az), at(-ax, az - ch), at(-ax, -az + ch)];
  const hill = [at(-ax, -az + ch), at(-ax + ch, -az), at(ax - ch, -az), at(ax, -az + ch)];

  // where people can walk: around the pitch and through the gate
  const inner = [...east, ...west, ...hill.slice(1, 3)];
  for (const [line, d] of [[east, 27], [west, 27], [hill, 20]]) g.occupy([...line, ...offset(line, d).reverse()], 0, true);
  for (const [line, d, h] of [[east, 23, 24], [west, 23, 24], [hill, 14, 10]]) g.occupy([...line, ...offset(line, d).reverse()], h, true);
  for (const [line, d0, d1] of [[east, 23.1, 27.5], [west, 23.1, 27.5], [hill, 14.1, 20.5]]) g.loosen([...offset(line, d0), ...offset(line, d1).reverse()]); // one can walk round the stadium
  const pitch = [at(-px, -pz), at(px, -pz), at(px, pz), at(-px, pz)], way = [at(-gate, az - 0.5), at(gate, az - 0.5), at(gate, az + 27), at(-gate, az + 27)];
  for (const p of [inner, way]) g.fillPoly(p, k => { g.walk[k] = 1; g.occ[k] = 0; g.h[k] = 10; g.tall[k] = 0; });
  g.fillPoly(pitch, k => { g.walk[k] = 0; g.occ[k] = 1; g.h[k] = -101; }); // -101: closed for walkers, but the camera may look across; green on the map

  // ground
  b.at(cx, cz); b.poly(inner, 0.08, L.paving, WHITE, 3); b.at(cx, cz + az + 12); b.poly(way, 0.1, L.paving, WHITE, 3);
  for (let i = 0; i < 12; i++) { const z0 = -pz + i * pz / 6; for (const s of [0, 1]) { b.at(cx + (s ? 1 : -1), cz + z0 + 1); b.poly([at(s ? 0 : -px, z0), at(s ? px : 0, z0), at(s ? px : 0, z0 + pz / 6), at(s ? 0 : -px, z0 + pz / 6)], 0.1, L.grass, i % 2 ? C('#a9d47c') : C('#8dbd66'), 4); } }
  const line = (x0, z0, x1, z1) => { b.at(cx + (x0 + x1) / 2, cz + (z0 + z1) / 2); b.poly([at(x0, z0), at(x1, z0), at(x1, z1), at(x0, z1)], 0.115, L.white, WHITE_LINE, 2); };
  const X = px - 1, Z = pz - 1; for (const s of [1, -1]) { line(s * X - 0.07, -Z, s * X + 0.07, Z); line(-X, s * Z - 0.07, X, s * Z + 0.07); for (const d of [7.5, 11.6, 26]) line(-X, s * (Z - d) - 0.06, X, s * (Z - d) + 0.06); for (const q of [1, -1]) line(q * 5.5 - 0.06, s > 0 ? Z - 4 : -Z, q * 5.5 + 0.06, s > 0 ? Z : -Z + 4); line(-5.5, s * (Z - 4) - 0.06, 5.5, s * (Z - 4) + 0.06); }
  line(-5, -0.07, 5, 0.07);
  // goals: over the bar is a point, under it is a goal
  for (const s of [1, -1]) { const z = cz + s * Z; b.at(cx, z); for (const q of [1, -1]) { b.cyl(cx + q * CROKE.post, z, 0, 8, 0.08, 0.06, 8, L.white, WHITE_LINE); b.quad([cx + q * CROKE.post, 0.1, z], [cx + q * CROKE.post, 0.1, z + s * 1.4], [cx + q * CROKE.post, 1.6, z + s * 1.4], [cx + q * CROKE.post, CROKE.bar, z], [[0, 1], [1.5, 1], [1.5, 0.13], [0, 0.13]], L.railing, WHITE_LINE); }
    b.block(cx, z, CROKE.post * 2, 0.12, CROKE.bar - 0.06, CROKE.bar + 0.06, 0, L.white, WHITE_LINE); b.quad([cx - CROKE.post, 0.1, z + s * 1.4], [cx + CROKE.post, 0.1, z + s * 1.4], [cx + CROKE.post, 1.6, z + s * 1.4], [cx - CROKE.post, 1.6, z + s * 1.4], [[0, 1], [7, 1], [7, 0.13], [0, 0.13]], L.railing, WHITE_LINE); }
  // boards around the pitch
  for (const [p, q] of [[pitch[1], pitch[0]], [pitch[2], pitch[1]], [pitch[3], pitch[2]], [pitch[0], pitch[3]]]) { const n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 14); for (let i = 0; i < n; i++) { const A = lerp(q, p, (i + 1) / n), B = lerp(q, p, i / n); b.at((A[0] + B[0]) / 2, (A[1] + B[1]) / 2); const w = Math.hypot(A[0] - B[0], A[1] - B[1]), ox = (B[1] - A[1]) / w * 0.05, oz = (A[0] - B[0]) / w * 0.05;
    for (const [E, F] of [[[A[0] - ox, A[1] - oz], [B[0] - ox, B[1] - oz]], [[B[0] + ox, B[1] + oz], [A[0] + ox, A[1] + oz]]]) b.quad([E[0], 0.1, E[1]], [F[0], 0.1, F[1]], [F[0], 0.95, F[1]], [E[0], 0.95, E[1]], [[0, 0.995], [Math.round(w / 3.4), 0.995], [Math.round(w / 3.4), 0.755], [0, 0.755]], L.croke, WHITE); } }

  // a band along a stand between two distances from the pitch; fn gets the corners in the order left, right, right, left
  const band = (ln, d0, y0, d1, y1, fn) => { const P = offset(ln, d0), Q = offset(ln, d1); let s = 0;
    for (let i = 0; i + 1 < ln.length; i++) { const len = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), n = Math.max(1, Math.round(len / 14));
      for (let k = 0; k < n; k++) { const a = lerp(P[i], P[i + 1], k / n), e = lerp(P[i], P[i + 1], (k + 1) / n), f = lerp(Q[i], Q[i + 1], (k + 1) / n), h = lerp(Q[i], Q[i + 1], k / n); b.at((a[0] + e[0]) / 2, (a[1] + e[1]) / 2);
        fn([a[0], y0, a[1]], [e[0], y0, e[1]], [f[0], y1, f[1]], [h[0], y1, h[1]], s, s + len / n, i * 7 + k); s += len / n; } } };
  const plain = (layer, col, sc = 3) => (A, B, D, E, s0, s1) => { const h = Math.hypot(E[0] - A[0], E[1] - A[1], E[2] - A[2]) / sc; b.quad(A, B, D, E, [[s0 / sc, h], [s1 / sc, h], [s1 / sc, 0], [s0 / sc, 0]], layer, col); };
  // a row of windows between A and B, some of them lit
  const panes = (A, B, y0, y1, salt) => { const w = Math.hypot(B[0] - A[0], B[2] - A[2]), n = Math.max(2, Math.round(w / 2.2)), nx = (A[2] - B[2]) / w, nz = (B[0] - A[0]) / w, P = (t, y, o) => [A[0] + (B[0] - A[0]) * t + nx * o, y, A[2] + (B[2] - A[2]) * t + nz * o];
    b.quad(P(0, y0, 0), P(1, y0, 0), P(1, y1, 0), P(0, y1, 0), [[0, 1], [1, 1], [1, 0], [0, 0]], L.white, DARK); for (let q = 0; q < n; q++) { const lit = (q * 7 + salt * 5) % 11 < 6; b.quad(P((q + 0.06) / n, y0 + 0.3, 0.05), P((q + 0.94) / n, y0 + 0.3, 0.05), P((q + 0.94) / n, y1 - 0.3, 0.05), P((q + 0.06) / n, y1 - 0.3, 0.05), [[q, 1], [q + 1, 1], [q + 1, 0], [q, 0]], L.white, lit ? ROOM : C('#5a6b7d', 0.5)); } };
  const rows = (ln, n, d0, y0, d1, y1, salt) => { for (let r = 0; r < n; r++) { const t = (r + 0.5) / n, d = d0 + (d1 - d0) * t, y = y0 + (y1 - y0) * t - 0.1, k = (r * 3 + salt) % 4, u = (r * 0.37 + salt * 0.21) % 1;
    band(ln, d, y, d + 0.05, y + 1.25, (A, B, D, E, s0, s1) => b.quad(A, B, D, E, [[u + s0 / 5, (k + 0.99) / 4], [u + s1 / 5, (k + 0.99) / 4], [u + s1 / 5, (k + 0.01) / 4], [u + s0 / 5, (k + 0.01) / 4]], L.fans, WHITE, [0, 1, 0])); } };
  const end = (ln, last, prof) => { const i = last ? ln.length - 1 : 0; for (let k = 0; k + 1 < prof.length; k++) { const [d0, lo0, hi0] = prof[k], [d1, lo1, hi1] = prof[k + 1], P = offset(ln, d0)[i], Q = offset(ln, d1)[i]; b.at(P[0], P[1]); b.quad([P[0], lo0, P[1]], [Q[0], lo1, Q[1]], [Q[0], hi1, Q[1]], [P[0], hi0, P[1]], [[d0 / 3, lo0 / 3], [d1 / 3, lo1 / 3], [d1 / 3, hi1 / 3], [d0 / 3, hi0 / 3]], L.granite, CONCRETE); } };

  for (const [ln, salt] of [[east, 0], [west, 2]]) {
    band(ln, 0, 0, 0, 1.3, plain(L.white, C('#1f3a6b'))); band(ln, 0, 1.3, 12, 7.6, plain(L.granite, CONCRETE)); rows(ln, 12, 1.6, 2.1, 12, 7.6, salt);
    band(ln, 12, 7.6, 12, 10.4, (A, B, D, E, s0, s1, i) => panes(A, B, 7.6, 10.4, i)); // the rooms between the tiers
    band(ln, 9, 10.4, 12, 10.4, plain(L.white, C('#8f949b'))); band(ln, 9, 10.4, 9, 11.6, plain(L.white, C('#1f3a6b'))); band(ln, 9, 11.6, 21, 20, plain(L.granite, CONCRETE)); rows(ln, 13, 9.6, 11.9, 21, 20, salt + 1);
    band(ln, 21, 20, 21, 24, plain(L.white, DARK)); band(ln, 6, 25.6, 23, 24, plain(L.white, STEEL)); band(ln, 6, 25.2, 6, 25.6, plain(L.white, DARK)); band(ln, 6.2, 24.9, 6.2, 25.2, (A, B, D, E, s0, s1, i) => i % 2 && b.quad(A, B, D, E, [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, LIT)); // floodlights under the edge of the roof
    // outside: concrete, two bands of glass
    band(ln, 23, 0, 23, 24, (A, B, D, E, s0, s1, i) => { const at2 = (P, y) => [P[0], y, P[2]]; panes(B, A, 5, 8.5, i); panes(B, A, 13, 16.5, i + 3); for (const [y0, y1, col, lay] of [[0, 5, C('#a5a097'), L.granite], [8.5, 13, C('#c9c5bb'), L.portland], [16.5, 24, C('#c9c5bb'), L.portland]]) { const w = (s1 - s0) / 4, h = (y1 - y0) / 4; b.quad(at2(B, y0), at2(A, y0), at2(A, y1), at2(B, y1), [[0, h], [w, h], [w, 0], [0, 0]], lay, col); } });
    for (const last of [false, true]) { end(ln, last, [[0, 0, 1.3], [12, 0, 7.6]]); end(ln, last, [[9, 10.4, 11.6], [21, 10.4, 20], [23, 10.4, 24]]); end(ln, last, [[12, 0, 10.4], [23, 0, 10.4]]); }
  }
  // Hill 16: standing places without a roof, and the big scoreboard above it
  band(hill, 0, 0, 0, 1.3, plain(L.white, C('#1f3a6b'))); band(hill, 0, 1.3, 13, 8.6, plain(L.granite, CONCRETE)); rows(hill, 15, 1.4, 2.1, 13, 8.6, 1); band(hill, 13, 8.6, 13, 10, plain(L.white, C('#1f3a6b'))); band(hill, 14, 0, 14, 10, plain(L.brick, C('#c9b9a6'))); band(hill, 13, 10, 14, 10, plain(L.granite, CONCRETE));
  for (const last of [false, true]) end(hill, last, [[0, 0, 1.3], [13, 0, 8.6], [14, 0, 10]]);
  const sign = (x, z, w, y0, y1, row, south) => { b.at(cx + x, cz + z); const s = south ? 1 : -1, v0 = row / 4 + 0.004, v1 = (row + 1) / 4 - 0.004; b.quad([cx + x - s * w / 2, y0, cz + z], [cx + x + s * w / 2, y0, cz + z], [cx + x + s * w / 2, y1, cz + z], [cx + x - s * w / 2, y1, cz + z], [[0, v1], [1, v1], [1, v0], [0, v0]], L.croke, WHITE); };
  b.at(cx, cz - az - 14); b.block(cx, cz - az - 14.6, 17, 0.8, 11.5, 16.5, 0, L.white, DARK); for (const x of [-6, 6]) b.block(cx + x, cz - az - 14.6, 0.5, 0.5, 0, 11.5, 0, L.white, STEEL); sign(0, -az - 14.15, 16, 12, 16, 2, true); sign(0, -az - 12.95, 7, 8.7, 10, 1, true);
  W.score = [cx, 18, cz - az - 14];
  // the gate: a beam with the name, seen from the street and from the pitch
  b.at(cx, cz + az + 20); b.block(cx, cz + az + 21, gate * 2, 2, 8.4, 12, 0, L.white, C('#1f3a6b')); sign(0, az + 22.05, gate * 2 - 0.6, 8.7, 11.7, 0, true); sign(0, az + 19.95, gate * 2 - 0.6, 8.7, 11.7, 0, false);
  // flags on the roof: Dublin sky blue and navy, Galway maroon and white
  for (const [ln, cols] of [[east, ['#6fb7e6', '#1b2a55']], [west, ['#7a1f35', '#f2efe8']]]) { const P = offset(ln, 7); for (let i = 0; i + 1 < P.length; i++) for (const t of [0.1, 0.36, 0.63, 0.9]) { const [x, z] = lerp(P[i], P[i + 1], t); b.at(x, z); b.cyl(x, z, 25.4, 29.5, 0.06, 0.04, 5, L.white, STEEL); cols.forEach((c, k) => b.quad([x + k * 1.1, 28, z + 0.1 * k], [x + 1.1 + k * 1.1, 28.05, z + 0.25 - 0.1 * k], [x + 1.1 + k * 1.1, 29.4, z + 0.25 - 0.1 * k], [x + k * 1.1, 29.4, z + 0.1 * k], [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, C(c))); } }
  // warm lights in the gate
  for (const q of [1, -1]) for (const d of [3, 12]) { const x = cx + q * (gate - 0.15), z = cz + az + d; b.at(x, z); b.block(x, z, 0.12, 0.8, 3, 3.5, 0, L.white, LIT); b.lights.push([x - q * 0.4, 3.2, z, 1]); }
}
