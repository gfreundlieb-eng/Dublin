// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// The Four Courts on Inns Quay: a portico with six columns, a drum with columns all round and the green dome, two open
// screens of arches with a courtyard behind each, and a wing at both ends. Smaller than in reality; its front
// follows the north quay. Local places: u = to the right seen from the river side, v = towards the river, y = up.
import { C, WHITE } from './builder.js';
import { L } from './textures.js';

const STONE = C('#d9d1bf'), PALE = C('#e6dfd0'), DARK = C('#a8a192'), SLATE = C('#8d9196'), PATINA = C('#5fae8f', 0.25), PANE = [[0.1, 0.7], [0.9, 0.7], [0.9, 0.28], [0.1, 0.28]], IRON = C('#15171b', 0.3), LIT = C('#fff3c4'), ROOM = C('#ffcc80'), GREENS = ['#2f5a34', '#376a3c', '#2a5230'].map(c => C(c));
/** A body turned round the y axis: rows = [radius, height] from the bottom to the top. */
export function lathe(b, x, z, rows, seg, layer, col, ur = 1, vr = 1) {
  const n = rows.length, ring = rows.map(([r, y], i) => { const p = rows[Math.max(0, i - 1)], q = rows[Math.min(n - 1, i + 1)], dr = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dr, dy) || 1; return Array.from({ length: seg + 1 }, (_, k) => { const a = k / seg * 6.28318, c = Math.cos(a), s = Math.sin(a); return b.v([x + c * r, y, z + s * r], [c * dy / l, -dr / l, s * dy / l], [k / seg * ur, (1 - i / (n - 1)) * vr], layer, col); }); });
  for (let i = 0; i + 1 < n; i++) for (let k = 0; k < seg; k++) { const a = ring[i][k], q = ring[i][k + 1], c = ring[i + 1][k + 1], d = ring[i + 1][k]; b.cur.idx.push(a, d, c, a, c, q); b.tris += 2; }
}
/** at = [x, z] middle of the front on the pavement line, w = whole width, yaw = where the front looks. */
export function buildCourts(b, g, W, { at, w, yaw }) {
  const c = Math.cos(yaw), s = Math.sin(yaw), P = (u, v) => [at[0] + u * c + v * s, at[1] - u * s + v * c], Q = (u, y, v) => { const p = P(u, v); return [p[0], y, p[1]]; }, H = w / 2, M = 15, E = 15, A = H - E; // M = half of the middle block, A = where the wings begin
  const poly = (u0, u1, v0, v1) => [P(u0, v1), P(u1, v1), P(u1, v0), P(u0, v0)], block = (u, v, wd, d, y0, y1, col = STONE, layer = L.portland) => b.block(...P(u, v), wd, d, y0, y1, yaw, layer, col, true, 3), quad = (u0, u1, y0, y1, v, uv, layer, col) => b.quad(Q(u0, y0, v), Q(u1, y0, v), Q(u1, y1, v), Q(u0, y1, v), uv, layer, col);
  b.at(...at);
  // the ground: a paved strip in front, the courtyards, the steps
  g.fillPoly(poly(-H, H, -28, 0.4), k => { g.occ[k] = 1; g.walk[k] = 0; g.tall[k] = 11; }); g.fillPoly(poly(-H + 0.4, H - 0.4, -3, 0.4), k => { g.occ[k] = 0; g.tall[k] = 0; g.walk[k] = 1; g.h[k] = 12; });
  for (let u = -H; u < H - 0.1; u += 4) { const e = Math.min(H, u + 4); b.at(...P(u, -2)); b.poly([P(u, 0.1), P(e, 0.1), P(e, -5), P(u, -5)], 0.115, L.paving, WHITE, 3); }
  // the middle: block, portico, pediment
  const wall = (ur, vr) => ({ layer: L.classicBay, col: PALE, ur, vr }); b.at(...P(0, -10));
  b.box(...P(0, -16), M * 2, 22, 0, 13, yaw, { front: { layer: L.portland, col: STONE, ur: 10, vr: 4.3 }, back: wall(9, 2), left: wall(7, 2), right: wall(7, 2), top: { layer: L.slate, col: SLATE } });
  for (const e of [-1, 1]) { for (const u of [11.6, 13.4]) { quad(e * u - 0.55, e * u + 0.55, 2.2, 5, -4.97, PANE, L.pub, WHITE); block(e * u, -4.92, 1.5, 0.2, 5.1, 5.35); block(e * u, -4.92, 1.5, 0.2, 1.95, 2.2); quad(e * u - 0.5, e * u + 0.5, 7.4, 9, -4.96, [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, C('#c3baa7')); } }
  block(0, -16, M * 2 + 0.7, 22.7, 11.9, 12.5, PALE); block(0, -16, M * 2 + 0.2, 22.2, 13, 13.9, STONE);
  for (const [i, y] of [[0, 0.16], [1, 0.32], [2, 0.48]]) block(0, -2.5 - i * 0.18, 20.6 - i * 0.7, 5.4 - i * 0.36, 0, y, DARK, L.granite);
  g.fillPoly(poly(-10.2, 10.2, -5, 0.2), k => { g.occ[k] = 0; g.walk[k] = 1; g.h[k] = 48; });
  for (let i = 0; i < 6; i++) { const u = -8.5 + i * 3.4, p = P(u, -1.1); b.cyl(...p, 0.48, 0.95, 0.72, 0.72, 16, L.portland, PALE, 1, 0.2); lathe(b, ...p, [[0.6, 0.9], [0.58, 3.6], [0.54, 6.4], [0.49, 8.9]], 18, L.portland, PALE, 1.4, 3); lathe(b, ...p, [[0.56, 8.85], [0.57, 9], [0.5, 9.05], [0.55, 9.5], [0.68, 9.85], [0.78, 10]], 14, L.portland, PALE); block(u, -1.1, 1.7, 1.7, 10, 10.25, PALE); g.fillCircle(...p, 0.75, k => { g.walk[k] = 0; g.occ[k] = 1; }); }
  for (const u of [-8.5, 8.5]) block(u, -4.8, 1.1, 0.5, 0.48, 10.2, PALE);
  block(0, -2.75, 19.2, 5.1, 10.25, 11.7, PALE); block(0, -2.65, 19.9, 5.6, 11.7, 12.1, STONE); b.prism(...P(0, -2.65), 19.9, 5.6, 12.1, 15.3, yaw, L.portland, PALE, L.slate, SLATE); block(0, 0.02, 15.5, 0.12, 10.65, 11.35, C('#c9c0ad'));
  // the big door, open and warm, two lanterns
  quad(-1.7, 1.7, 0.48, 5.6, -4.96, [[0, 1], [1, 1], [1, 0], [0, 0]], L.white, ROOM); for (const u of [-1.95, 1.95]) block(u, -4.9, 0.5, 0.35, 0.48, 6, PALE); block(0, -4.85, 4.8, 0.5, 6, 6.5, PALE); for (const u of [-1.72, 1.72]) block(u * 0.97, -4.3, 0.12, 1.4, 0.48, 5.4, C('#3b2a1e', 0.15), L.wood);
  for (const u of [-5.1, 5.1]) { const p = P(u, -4.6); block(u, -4.8, 0.12, 0.5, 3.75, 3.85, IRON, L.white); b.cyl(...p, 3.1, 3.7, 0.17, 0.22, 8, L.white, LIT); b.cyl(...p, 3.7, 3.95, 0.26, 0.03, 8, L.white, IRON); b.lights.push([...Q(u, 3.2, -3.4), 0.4]); }
  // drum, columns all round, dome
  const [X, Z] = P(0, -16), R = 9.4; b.at(X, Z); b.cyl(X, Z, 13, 15, R + 1.5, R + 1.4, 48, L.portland, STONE, 18, 0.7); b.cyl(X, Z, 15, 22.4, R, R, 48, L.classicBay, PALE, 24, 2, false);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28318, x = X + Math.cos(a) * (R + 0.75), z = Z + Math.sin(a) * (R + 0.75); b.cyl(x, z, 15, 21.6, 0.36, 0.3, 10, L.portland, PALE, 0.8, 2.4, false); b.cyl(x, z, 21.6, 22.3, 0.32, 0.55, 10, L.portland, PALE, 1, 0.3, false); }
  lathe(b, X, Z, [[R + 0.3, 22.3], [R + 1.15, 22.31], [R + 1.15, 23.1], [R + 1.5, 23.3], [R + 1.5, 23.7], [R + 0.1, 23.72], [R + 0.1, 24.7], [R - 0.4, 24.72]], 48, L.portland, STONE, 18, 1.2);
  lathe(b, X, Z, [[R - 0.35, 24.7], [R - 0.7, 25.6], [R - 1.7, 27], [R - 3.3, 28.4], [R - 5.2, 29.4], [R - 7, 29.95], [1.3, 30.15], [0.02, 30.2]], 48, L.white, PATINA, 14, 3); b.cyl(X, Z, 30, 30.6, 1.5, 1.3, 20, L.white, PATINA);
  // screens of arches, courtyards with a Christmas tree, wings
  const t = 1.1, open = (u0, u1, mid) => { // one screen from u0 to u1, five arches, the middle one higher
    const n = 5, step = (u1 - u0) / n, V = -4 - t / 2; for (let i = 0; i <= n; i++) { const u = u0 + i * step; block(u + (i === 0 ? 0.35 : i === n ? -0.35 : 0), V, i % n ? 1.15 : 0.7, t, 0, 6.6, STONE); }
    for (let i = 0; i < n; i++) { const m = u0 + (i + 0.5) * step, r = step / 2 - 0.55, big = i === mid, y0 = big ? 3.5 : 2.9, k = 12, p = j => [m - Math.cos(j / k * Math.PI) * r, y0 + Math.sin(j / k * Math.PI) * r];
      for (let j = 0; j < k; j++) { const [a, ya] = p(j), [d, yd] = p(j + 1), uv = (x, y) => [x / 3, -y / 3]; for (const f of [1, -1]) { const v = V + f * t / 2, F = [Q(a, ya, v), Q(d, yd, v), Q(d, 6.6, v), Q(a, 6.6, v)], T = [uv(a, ya), uv(d, yd), uv(d, 6.6), uv(a, 6.6)]; if (f > 0) b.quad(...F, T, L.portland, STONE); else b.quad(F[1], F[0], F[3], F[2], [T[1], T[0], T[3], T[2]], L.portland, STONE); }
        b.quad(Q(a, ya, V - t / 2), Q(d, yd, V - t / 2), Q(d, yd, V + t / 2), Q(a, ya, V + t / 2), [[0, 0], [0.3, 0], [0.3, 0.4], [0, 0.4]], L.portland, DARK); }
      quad(m - r, m + r, 0.1, 2.5, V, [[0, 1], [r, 1], [r, 0], [0, 0]], L.railing, IRON); b.quad(Q(m + r, 0.1, V - 0.02), Q(m - r, 0.1, V - 0.02), Q(m - r, 2.5, V - 0.02), Q(m + r, 2.5, V - 0.02), [[0, 1], [r, 1], [r, 0], [0, 0]], L.railing, IRON); }
    block((u0 + u1) / 2, V, u1 - u0, t + 0.5, 6.6, 7.1, PALE); for (let u = u0 + 0.5; u < u1; u += 0.7) b.cyl(...P(u, V), 7.1, 7.8, 0.11, 0.11, 5, L.portland, PALE, 1, 0.3, false); block((u0 + u1) / 2, V, u1 - u0, 0.45, 7.8, 8.05, PALE);
    const mid2 = (u0 + u1) / 2, back = -19; b.at(...P(mid2, -12)); b.poly([P(u0, -5), P(u1, -5), P(u1, back), P(u0, back)], 0.1, L.cobble, WHITE, 2.4); b.box(...P(mid2, back - 4), u1 - u0, 8, 0, 10, yaw, { front: wall(Math.round((u1 - u0) / 2.6), 2), back: wall(6, 2), top: { layer: L.slate, col: SLATE } });
    const [x, z] = P(mid2, -11.5); for (const [i, [y0, y1, r]] of [[0.7, 3.6, 2], [2.5, 5.2, 1.6], [4.1, 6.6, 1.15], [5.5, 7.8, 0.75]].entries()) { b.cyl(x, z, y0, y1, r, 0.05, 16, L.white, GREENS[i % 3], 1, 1, false); for (let k = 0; k < 9; k++) { const a = k * 0.698 + i, q = r * (0.93 - (k % 2) * 0.3), h = y0 + (y1 - y0) * (k % 2 ? 0.36 : 0.06); b.ball(x + Math.cos(a) * q, h, z + Math.sin(a) * q, 0.09, L.white, k % 3 ? LIT : C('#c0282f', 0.5), 1, 5, 3); } } b.cyl(x, z, 0.1, 0.9, 0.22, 0.22, 8, L.wood, WHITE); b.ball(x, 7.95, z, 0.2, L.white, LIT); b.lights.push([x, 3, z, 0.7]);
  };
  open(-A, -M, 2); open(M, A, 2);
  for (const e of [-1, 1]) { const u = e * (H - E / 2); b.at(...P(u, -11)); b.box(...P(u, -13.5), E, 21, 0, 10.4, yaw, { front: { layer: L.portland, col: STONE, ur: 5, vr: 3.5 }, back: wall(5, 2), left: wall(7, 2), right: wall(7, 2), top: { layer: L.slate, col: SLATE } });
    for (const k of [-4.6, 0, 4.6]) { quad(u + k - 0.75, u + k + 0.75, 1.5, 4.3, -2.97, PANE, L.pub, WHITE); block(u + k, -2.92, 2.1, 0.25, 4.45, 4.75, PALE); block(u + k, -2.92, 1.9, 0.25, 1.2, 1.5, PALE); quad(u + k - 0.6, u + k + 0.6, 6.4, 8.4, -2.97, PANE, L.pub, WHITE); block(u + k, -2.94, 1.5, 0.2, 6.15, 6.4, PALE); }
    block(u, -13.5, E + 0.6, 21.6, 5.3, 5.6, PALE); block(u, -13.5, E + 0.7, 21.7, 9.4, 9.9, PALE); block(u, -13.5, E + 0.1, 21.1, 10.4, 11.1, STONE); }
  // figures on the roof: Moses in the middle, Justice and Mercy beside him, Wisdom and Authority at the corners
  for (const [u, v, y, kind, clip, scale] of [[0, -1, 15.35, 'm', 'idle', 1.5], [-9, -1, 12.2, 'f', 'offer', 1.3], [9, -1, 12.2, 'f', 'idle', 1.3], [-14, -6, 13.9, 'f', 'idle', 1.3], [14, -6, 13.9, 'm', 'idle', 1.3]]) { const p = P(u, v); b.at(...p); block(u, v, 0.9, 0.9, y - 0.5, y, STONE); W.statues.push({ pos: [p[0], y, p[1]], yaw, kind, clip, t: 0.5, scale, mat: 'stone' }); }
  for (const u of [-H + 7.5, H - 7.5]) b.lights.push([...Q(u, 3, -1), 0.4]);
  W.courts = { P, yaw, H };
}
