// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// What stands along the two quays: Adam and Eve's, Wood Quay with its ship, Sunlight Chambers and the Diving Bell on the south side,
// the Winding Stair, Liberty Hall and the Convention Centre on the north side. Smaller than in reality, like the rest of the city.
// The ordinary quay houses are built in world.js, the boat in liffeyboat.js. Sources: evidence/door.md, iteration 95.
import { C, WHITE } from './builder.js';
import { L } from './textures.js';
import { kit, plaque } from './places.js';
import { riverUV } from './riversideart.js';
import { lathe } from './courts.js';
import { rod } from './green.js';
import { rng } from './math.js';
import { buildStages } from './liffeyboat.js';
import { ADAM, WOODQUAY, SUNLIGHT, BELL, WINDING, LIBERTYHALL, CONVENTION } from './layout.js';

const PAL = C('#d3ccbb'), STO = C('#c3bba9'), GREY = C('#a9a498'), SLATE = C('#6b7178'), IRON = C('#15171b', 0.3), WARM = C('#ffcc80'), LIT = C('#ffe2ae'), DARK = C('#223038', 0.8), WH = C('#e9edf1', 0.35), OAK = C('#7a5836'), RED = C('#c8432a', 0.35), BRICK = C('#d9b8a6'), P0 = L.portland;
const FULL = [[0, 1], [1, 1], [1, 0], [0, 0]];
const sign = (k, n, u0, u1, y0, y1, v, f = 1) => k.face([u0, u1, v], y0, y1, 0, f, riverUV(n), L.riverside);

/** The Franciscan church on Merchants Quay: a granite front, a dome behind it. */
function buildAdam(b, g, W) {
  const k = kit(b, g, W, ADAM), { block, P, Q } = k, H = 10.4; k.pave(-9, 9, -24, 0);
  k.house(0, -13, 17.4, 21, H, 5, 6, 2, L.classicBay, STO); block(0, -2.3, 17.8, 0.5, 0, H, PAL, P0); for (const u of [-8.3, -4.3, 4.3, 8.3]) { block(u, -1.95, 1.1, 0.5, 0, H - 0.6, STO, P0); block(u, -1.95, 1.4, 0.7, H - 1.1, H - 0.6, PAL, P0); } block(0, -1.95, 18.2, 0.9, H - 0.6, H, PAL, P0);
  k.here(0, -2.4); b.prism(...P(0, -2.4), 9.6, 1.6, H, H + 2.7, k.yaw, P0, PAL, L.slate, SLATE); k.bow(0, -2.04, 1, 1.35, 3.1, WARM); for (const u of [-6.3, 6.3]) { k.bow(u, -2.04, 1, 0.85, 2.3, DARK); k.win(u, 5.8, 8.2, -2.03, 0.75); } k.bow(0, -2.04, 1, 0.1, 0.2); k.win(0, 6, 8.6, -2.03, 1.1); sign(k, 'adam', -4, 4, 4.85, 5.5, -1.98);
  k.figure({ kind: 'm' }, 0, H + 2.75, -2.4, 0, { top: 'long', topCol: '#8d8778', skin: '#a39c8c', hairCol: '#a39c8c', bottomCol: '#8d8778', shoeCol: '#8d8778', shirtCol: '#8d8778' });
  { const p = P(0, -14); k.here(0, -14); lathe(b, ...p, [[3.6, H - 0.2], [3.6, H + 2.4], [3.9, H + 2.5], [3.8, H + 2.8]], 20, P0, PAL, 5, 1); lathe(b, ...p, [[3.6, H + 2.8], [3.4, H + 4.2], [2.7, H + 5.6], [1.6, H + 6.6], [0.5, H + 7], [0.42, H + 8], [0.02, H + 8.5]], 20, L.copper, WHITE, 5, 1.4); const t = Q(0, H + 8.3, -14); rod(b, t, [t[0], t[1] + 1.7, t[2]], 0.07, IRON, 5); rod(b, Q(-0.45, H + 9.5, -14), Q(0.45, H + 9.5, -14), 0.07, IRON, 5); }
  for (const u of [-6.3, 0, 6.3]) k.light(u, 3, 0.6, 0.35); plaque(b, g, W, 'adam', k, 3.2, -0.7);
}
/** Wood Quay: a ship of wood in the grass, the council offices behind it. */
function buildWood(b, g, W, make) {
  const k = kit(b, g, W, WOODQUAY), { block, P, Q } = k, R = rng(1978); k.lawn(-20, 20, -14, 0); k.pave(-20, 20, -30, -14); k.pave(-20, 20, -2.2, 0); k.pave(8.2, 10.6, -14, -2.2);
  // the offices: bands of glass and pale stone, stepped back; an arch of glass in the middle
  for (const [u, w, h, v] of [[-13.4, 13, 13.6, -24], [13.4, 13, 13.6, -24], [0, 14, 9.2, -25.5]]) { const n = Math.round(h / 2.7), d = 9.6; k.house(u, v, w, d, h, 3, 3, n, L.white, C('#6f7f84', 0.6)); for (let i = 0; i <= n; i++) { const y = i * h / n; block(u, v, w + 0.3, d + 0.3, y - (i ? 0.7 : 0), y + 0.35, STO, P0); }
    for (let i = 0; i < n; i++) for (let j = 0; j < Math.round(w / 1.6); j++) { const a = u - w / 2 + 0.2 + j * (w - 0.4) / Math.round(w / 1.6), y0 = i * h / n + 0.4, y1 = (i + 1) * h / n - 0.75; k.face([a + 0.06, a + (w - 0.4) / Math.round(w / 1.6) - 0.06, v + d / 2 + 0.04], y0, y1, 0, 1, FULL, L.white, R() < 0.42 ? LIT : C('#33464f', 0.85)); } }
  k.bow(0, -20.6, 1, 1.5, 2.4, WARM); block(0, -19.4, 6, 2.6, 3.5, 3.75, WH, L.white); sign(k, 'wood', -3, 3, 2.75, 3.45, -18.04); block(0, -18.2, 6.2, 0.2, 2.7, 3.5, STO, L.white);
  // the ship: only the ribs and three planks, so that one can sit inside
  { const Y = 0.1, hull = t => Math.sqrt(Math.max(0, 1 - t * t)) * 1.75, at = (t, s, y) => Q(-7 + t * 7, Y + y + Math.abs(t) ** 3 * 1.7, -7.6 + s); k.here(-7, -7.6); const N = 14;
    for (let i = 0; i < N; i++) { const a = -1 + 2 * i / N, e = -1 + 2 * (i + 1) / N; for (const s of [-1, 1]) for (const [f, y] of [[0.72, 0.35], [0.9, 0.68], [1, 1.02]]) { const A = at(a, s * hull(a) * f, y), B = at(e, s * hull(e) * f, y), up = q => [q[0], q[1] + 0.27, q[2]]; b.quad(A, B, up(B), up(A), [[0, 0.4], [1, 0.4], [1, 0], [0, 0]], L.wood, OAK); b.quad(B, A, up(A), up(B), [[0, 0.4], [1, 0.4], [1, 0], [0, 0]], L.wood, OAK); } if (i && i % 2 === 0) for (const s of [-1, 1]) { rod(b, at(a, 0, 0), at(a, s * hull(a) * 0.75, 0.3), 0.06, OAK, 5); rod(b, at(a, s * hull(a) * 0.75, 0.3), at(a, s * hull(a), 1.4), 0.06, OAK, 5); } }
    for (const e of [-1, 1]) { rod(b, at(e, 0, 0.1), at(e * 1.06, 0, 1.9), 0.1, OAK, 6); rod(b, at(e * 1.06, 0, 1.9), at(e * 1.01, 0, 2.6), 0.08, OAK, 6); } for (const t of [-0.4, 0, 0.4]) block(-7 + t * 7, -7.6, 0.4, hull(t) * 1.7, 0.45, 0.55, OAK, L.wood); k.stop(-7, -7.6, 1.7); for (const u of [-11, -3]) k.stop(u, -7.6, 1.4); }
  for (const [u, v, s, a] of [[-17, -11.5, 1.05, 1], [4.5, -11, 1.15, 0], [15, -9, 1.2, 1]]) k.tree(make, R, u, v, s, a); k.sit(make, 5, -3.2, 0); k.sit(make, 14, -3.2, 0); k.lamp(make, 7.4, -13.3); k.lamp(make, -13.6, -2.9); k.light(-7, 1.5, -5, 0.7); k.light(0, 3, -17, 0.8); plaque(b, g, W, 'woodquay', k, 1.5, -1.4);
}
/** Sunlight Chambers: two bands of coloured pictures about washing. */
function buildSunlight(b, g, W) {
  const k = kit(b, g, W, SUNLIGHT), { block, P } = k, H = 13.2, CREAM = C('#b39f78'); k.pave(-6, 6, -12, 0);
  k.house(0, -6.2, 11.6, 11.4, H, 4, 4, 4, L.renderBay, CREAM); block(0, -0.62, 11.8, 0.4, 0, H, CREAM, L.white); block(5.7, -6.2, 0.35, 11.6, 0, 4.2, CREAM, L.white);
  for (const u of [-4.1, 0, 4.1]) k.bow(u, -0.4, 1, 1.45, 2.05, u ? LIT : WARM, C('#c98f5a'));
  sign(k, 'frieze1', -5.75, 5.75, 4.0, 5.25, -0.39); sign(k, 'frieze2', -5.75, 5.75, 8.2, 9.45, -0.39); for (const y of [3.9, 5.25, 8.1, 9.45]) block(0, -0.4, 12, 0.35, y, y + 0.12, PAL, P0);
  for (let i = 0; i < 5; i++) { const u = -4.6 + i * 2.3; k.win(u, 5.75, 7.7, -0.4, 0.62); k.bow(u, -0.39, 1, 0.5, 0.2, DARK); k.win(u, 9.95, 11.9, -0.4, 0.55); }
  sign(k, 'sunlight', -3.3, 3.3, 3.42, 3.86, -0.36); block(0, -6.1, 13.6, 13.2, H, H + 0.3, OAK, L.wood); k.here(0, -6.1); { const w = 6.8, d = 6.6, r = 2.3, T = C('#c0603c'), q = (A, B, E, F) => b.quad(A, B, E, F, [[0, 2], [4, 2], [3, 0], [1, 0]], L.slate, T), y0 = H + 0.3, y1 = H + 2.6, c = [[-w, d], [w, d], [w, -d], [-w, -d]].map(([u, v]) => k.Q(u, y0, v - 6.1)), t = [[-r, r], [r, r], [r, -r], [-r, -r]].map(([u, v]) => k.Q(u, y1, v - 6.1)); for (let i = 0; i < 4; i++) q(c[i], c[(i + 1) % 4], t[(i + 1) % 4], t[i]); q(t[0], t[1], t[2], t[3]); }
  for (const e of [-1, 1]) block(e * 3.4, -8, 1.1, 0.8, H + 1, H + 4, BRICK, L.brick); k.light(0, 2.6, 2.2, 0.45); plaque(b, g, W, 'sunlight', k, -2.05, 0.35);
}
/** The Diving Bell: a room of iron without a floor, a tube for the men on top of it. */
function buildBell(b, g, W) {
  const k = kit(b, g, W, BELL), { block, P, Q } = k; k.pave(-5.7, 5.7, -8.5, 0.2, L.paving, C('#d8d4cb')); for (const e of [-1, 1]) block(e * 5.75, -4.2, 0.3, 8.6, 0, 12, C('#aeb4b2'), L.white); block(0, -8.4, 11.4, 0.3, 0, 12, C('#aeb4b2'), L.white);
  const c = [0, -4.4]; k.here(...c); const ring = (r, y) => [[-r, r], [r, r], [r, -r], [-r, -r]].map(([u, v]) => Q(c[0] + u, y, c[1] + v * 0.86)), side = (A, B, col = RED) => { for (let i = 0; i < 4; i++) b.quad(A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i], FULL, L.white, col); }, lid = (A, col = RED) => b.quad(A[0], A[1], A[2], A[3], FULL, L.white, col);
  for (const [u, v] of [[-2.4, 2], [2.4, 2], [2.4, -2], [-2.4, -2]]) block(c[0] + u, c[1] + v, 0.5, 0.5, 0.1, 2.15, IRON, L.white); side(ring(3.05, 2.1), ring(3.05, 2.4), C('#8f2c1c', 0.3)); side(ring(2.95, 2.4), ring(2.1, 4.6)); lid(ring(2.1, 4.6)); { const A = ring(3.0, 2.12); b.quad(A[1], A[0], A[3], A[2], FULL, L.white, C('#3a1c16')); }
  for (let i = 0; i < 4; i++) for (let j = 1; j < 6; j++) { const f = (q, i) => { const A = q[i], B = q[(i + 1) % 4], t = j / 6; return A.map((a, n) => a + (B[n] - a) * t); }; rod(b, f(ring(3, 2.4), i), f(ring(2.14, 4.6), i), 0.045, C('#a5341f', 0.3), 4); }
  { const p = P(...c); lathe(b, ...p, [[0.62, 4.6], [0.62, 8.4], [0.95, 8.5], [0.95, 10.1], [0.55, 10.4], [0.02, 10.45]], 16, L.white, RED); for (const y of [5.4, 6.4, 7.4]) lathe(b, ...p, [[0.64, y - 0.05], [0.72, y], [0.64, y + 0.05]], 16, L.white, C('#a5341f', 0.3)); }
  for (let i = 0; i < 7; i++) rod(b, Q(-0.25, 4.7 + i * 0.5, c[1] + 0.72), Q(0.25, 4.7 + i * 0.5, c[1] + 0.72), 0.03, IRON, 4); for (const [u, v] of [[-2.4, 2], [2.4, 2], [2.4, -2], [-2.4, -2]]) k.stop(c[0] + u, c[1] + v, 0.5);
  sign(k, 'bell', -5.3, -1.3, 5.6, 6.23, -8.2); k.light(0, 1.6, c[1], 0.8); k.light(-3, 3, -1, 0.7); k.light(0, 6.8, -6.8, 0.6); plaque(b, g, W, 'bell', k, 4.3, -0.5);
}
/** The Winding Stair, a bookshop next to the Ha'penny Bridge. */
function buildWinding(b, g, W) {
  const k = kit(b, g, W, WINDING), { block, face } = k, H = 12.8, GREEN = C('#17303a', 0.25); k.pave(-4.2, 4.2, -11, 0);
  k.house(0, -5.9, 8.2, 10, H, 3, 3, 4, L.brick, BRICK, 1.8); block(0, -0.75, 8.3, 0.3, 0, H - 0.1, WHITE, L.brick); block(0, -0.7, 8.5, 0.5, H - 0.2, H + 0.4, PAL, P0);
  for (let f = 0; f < 3; f++) for (const u of [-2.6, 0, 2.6]) k.win(u, 4.7 + f * 2.75, 6.5 + f * 2.75 - f * 0.2, -0.57, 0.62);
  block(0, -0.55, 8.2, 0.24, 0, 3.75, GREEN, L.white); for (const [a, e] of [[-3.8, -1.1], [1.1, 3.8]]) { face([a, e, -0.41], 0.75, 2.75, 0, 1, FULL, L.white, LIT); face([a + 0.1, e - 0.1, -0.395], 0.8, 1.95, 0, 1, riverUV('books'), L.riverside); block((a + e) / 2, -0.4, 0.06, 0.06, 0.75, 2.75, GREEN, L.white); } face([-0.6, 0.6, -0.41], 0.12, 2.6, 0, 1, FULL, L.white, C('#7a2f22', 0.3)); face([-0.4, 0.4, -0.4], 1.1, 2.4, 0, 1, FULL, L.white, LIT);
  sign(k, 'winding', -3.9, 3.9, 2.95, 3.68, -0.4); block(0, -0.3, 8.4, 0.5, 3.75, 3.9, GREEN, L.white); k.light(-2.4, 2.4, 0.8, 0.7); k.light(2.4, 2.4, 0.8, 0.7);
  // a table with old books in front of the window
  block(2.5, 0.35, 1.7, 0.6, 0.62, 0.7, OAK, L.wood); for (const u of [1.8, 3.2]) block(u, 0.35, 0.07, 0.5, 0.1, 0.62, OAK, L.wood); const R = rng(1970); for (let i = 0; i < 9; i++) block(1.8 + i * 0.18, 0.35, 0.1 + R() * 0.05, 0.3, 0.7, 0.92 + R() * 0.08, C(['#a33a2e', '#2f5d7c', '#d8b25a', '#3f6b45', '#e8dfc8', '#6b3f63'][i % 6]), L.white); g.occupy(k.poly(1.6, 3.4, 0.05, 0.65), 1, true); plaque(b, g, W, 'winding', k, -1.75, 0.2);
}
/** Liberty Hall: sixteen floors of glass with a folded roof like a wave. */
function buildLiberty(b, g, W) {
  const k = kit(b, g, W, LIBERTYHALL), { block, Q } = k, R = rng(1965), n = 16, fh = 2.15, B = 4.2, w = 12.4, d = 11.6, v = -9.4, H = B + n * fh; k.pave(-11, 11, -18, 0);
  k.house(0, -9.6, 21, 15.4, B, 6, 4, 1, L.white, C('#49606a', 0.7)); block(0, -9.6, 21.4, 15.8, B - 0.5, B + 0.1, PAL, P0); for (let i = 0; i < 9; i++) { const u = -9.3 + i * 2.32; if (i !== 4) k.face([u - 1, u + 1, -1.86], 0.5, 3.4, 0, 1, FULL, L.white, i % 3 ? LIT : DARK); } k.face([-1.1, 1.1, -1.86], 0.12, 3.1, 0, 1, FULL, L.white, WARM); sign(k, 'liberty', -3, 3, 3.72, 4.28, -1.68); block(0, -1.85, 6.2, 0.3, 3.68, 4.32, C('#20343a'), L.white);
  g.fillPoly(k.poly(-w / 2, w / 2, v - d / 2, v + d / 2), i => { g.tall[i] = 40; });
  block(0, v, w, d, B, H, C('#5c7480', 0.7), L.white); for (let i = 0; i <= n; i++) block(0, v, w + 0.35, d + 0.35, B + i * fh - 0.16, B + i * fh + 0.42, C('#cfd8d2'), L.white); for (const [a, e] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) block(a * w / 2, v + e * d / 2, 0.45, 0.45, B, H, WH, L.white);
  for (let i = 0; i < n; i++) for (const f of [1, -1, 2, -2]) { const l = Math.abs(f) === 1 ? w : d, m = 7, o = Math.abs(f) === 1 ? v + Math.sign(f) * (d / 2 + 0.03) : Math.sign(f) * (w / 2 + 0.03), c0 = Math.abs(f) === 1 ? 0 : v; for (let j = 0; j < m; j++) { const a = c0 - l / 2 + (j + 0.06) * l / m; k.face([a, a + l / m * 0.88, o], B + i * fh + 0.45, B + (i + 1) * fh - 0.18, 0, f, FULL, L.white, R() < 0.3 ? LIT : R() < 0.5 ? C('#3f5c6a', 0.85) : C('#2b424e', 0.85)); } }
  // the folded roof on thin legs
  k.here(0, v); const m = 10, W2 = w / 2 + 0.7, D2 = d / 2 + 0.7, y = i => H + (i % 2 ? 2.5 : 1.6); for (let i = 0; i < m; i++) { const a = -W2 + i * 2 * W2 / m, e = a + 2 * W2 / m, A = Q(a, y(i), v + D2), E = Q(e, y(i + 1), v + D2), F = Q(e, y(i + 1), v - D2), G = Q(a, y(i), v - D2); b.quad(A, E, F, G, FULL, L.white, C('#8fb0a4')); b.quad(E, A, G, F, FULL, L.white, C('#7a978d')); for (const s of [1, -1]) rod(b, Q(a, y(i), v + s * D2), Q(e, y(i + 1), v + s * D2), 0.13, WH, 5); } for (const [a, e] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) rod(b, Q(a * (w / 2 - 0.4), H, v + e * (d / 2 - 0.4)), Q(a * (w / 2 - 0.4), H + 2, v + e * (d / 2 - 0.4)), 0.12, WH, 6);
  k.light(-6, 3, -0.6, 0.7); k.light(0, 3, -0.6, 0.9); k.light(6, 3, -0.6, 0.7); plaque(b, g, W, 'liberty', k, 4.6, -0.7);
}
/** The Convention Centre: a drum of glass that leans out of a block of stone; at night it has all colours. */
function buildConvention(b, g, W) {
  const k = kit(b, g, W, CONVENTION), { block, Q, P } = k, H = 21, r = 5.6, R = rng(2010), n = 26, m = 13, top = 25.5, at = (i, j, q = r) => { const a = i / n * 6.28318, t = j / m; return Q(Math.sin(a) * q, 0.3 + t * (top - 0.3), -7.6 + t * 4.6 + Math.cos(a) * q); }; k.pave(-17.2, 17.2, -24, 0, L.paving, C('#cfcfca'));
  for (const e of [-1, 1]) { k.house(e * 11.4, -13.4, 11.4, 20, H, 4, 6, 7, L.white, C('#b9b4a8')); for (let i = 1; i < 8; i++) block(e * 11.4, -13.4, 11.5, 20.1, i * H / 8 - 0.05, i * H / 8 + 0.05, C('#8f8b80'), L.white); for (let i = 0; i < 4; i++) for (const u of [-3.4, 0, 3.4]) k.face([e * 11.4 + u - 1.1, e * 11.4 + u + 1.1, -3.36], 1 + i * 5.2, 3.6 + i * 5.2, 0, 1, riverUV('glass'), L.riverside); }
  k.house(0, -17.5, 12, 12, H, 4, 4, 7, L.white, C('#b9b4a8')); block(0, -14, 34.4, 20.6, H, H + 0.6, STO, P0);
  k.here(0, -7); const hue = j => ['#ff7a6a', '#ff9d5c', '#ffd166', '#b8e08a', '#6fd0a8', '#63b7e6', '#8f94ea', '#c48be0'][Math.floor(j / m * 8) % 8];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = R(); b.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), FULL, L.white, q < 0.45 ? C(hue(j)) : q < 0.6 ? LIT : C('#33525f', 0.9)); }
  for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) rod(b, at(i, j, r + 0.05), at(i + 1, j, r + 0.05), j % m ? 0.07 : 0.2, WH, 4); for (let i = 0; i < n; i += 2) rod(b, at(i, 0, r + 0.05), at(i, m, r + 0.05), 0.06, WH, 4); { const c = Q(0, top, -3); for (let i = 0; i < n; i++) b.tri(c, at(i, m), at(i + 1, m), [[0.5, 0.5], [0, 0], [1, 0]], L.white, C('#5f7480', 0.6)); }
  g.fillCircle(...P(0, -7.2), r + 0.3, i => { g.walk[i] = 0; g.tall[i] = 24; }); block(0, -1, 7, 1.6, 3.1, 3.3, WH, L.white); block(0, -0.3, 6.4, 0.12, 3.3, 4.5, C('#1d242b'), L.white); sign(k, 'convention', -3.1, 3.1, 3.34, 4.46, -0.23); for (const u of [-3.2, 3.2]) { k.here(u, -0.4); b.cyl(...P(u, -0.4), 0, 3.1, 0.07, 0.07, 8, L.white, WH); k.stop(u, -0.4, 0.3); }
  k.light(0, 2.6, -0.8, 1); k.light(-11, 3, -2, 0.8); k.light(11, 3, -2, 0.8); k.light(0, 10, -0.6, 0.8); plaque(b, g, W, 'convention', k, 5.2, -0.6);
}
/** All places of the quays; W.small gets their plaques. */
export function buildRiverside(b, g, W, make) { buildAdam(b, g, W); buildWood(b, g, W, make); buildSunlight(b, g, W); buildBell(b, g, W); buildWinding(b, g, W); buildLiberty(b, g, W); buildConvention(b, g, W); buildStages(b, g, W); }
