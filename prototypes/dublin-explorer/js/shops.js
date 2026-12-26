// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Shops one finds in an Irish town. A shop takes the ground floor of the house of a street that is nearest to a point;
// it gets a front of its own with a name board and full windows. Which places are real: evidence/door.md, iteration 32.
import { C, WHITE } from './builder.js';
import { L } from './textures.js';
import { kit } from './pubs.js';
import { BOARD, GOODS } from './shopart.js';

const GIFT = { name: 'Carrolls Irish Gifts', board: 'gifts', room: 'gifts', col: '#0c5a36', goods: ['gifts', 'jumpers', 'shirt', 'flag'], out: 'gifts' }, SPAR = { name: 'Spar', board: 'spar', room: 'corner', col: '#1f7a45', goods: ['fruit', 'roll', 'drinks', 'snacks'], out: 'fruit' }, CENTRA = { name: 'Centra', board: 'centra', room: 'corner', col: '#16386e', goods: ['snacks', 'roll', 'fruit', 'drinks'] }, MACS = { name: "Supermac's", board: 'supermacs', room: 'supermacs', col: '#1b3f8f', goods: ['burger', 'menu', 'burger', 'menu'] }, CHOC = { name: 'Butlers Chocolate Café', board: 'butlers', col: '#3a1f16', goods: ['chocolate', 'chocolate'] };
/** on = street, near = the point on the map. */
export const SHOPS = [
  { ...MACS, on: 'westmoreland', near: [8, 60] }, { ...MACS, on: 'oconnell', near: [-34, -92] }, { ...GIFT, on: 'oconnell', near: [-72, -212] }, { ...GIFT, on: 'westmoreland', near: [-12, 84] }, { ...GIFT, on: 'grafton', near: [-22, 250] }, { ...GIFT, on: 'dame', near: [-120, 220] },
  { name: 'The Lucky Sheep', board: 'sheep', room: 'gifts', col: '#17402a', goods: ['jumpers', 'gifts', 'cards', 'shirt'], out: 'sheep', on: 'templebar', near: [-255, 128] },
  { ...SPAR, on: 'earl', near: [70, -180] }, { ...SPAR, on: 'dame', near: [-230, 235] }, { ...SPAR, on: 'thomasSt', near: [-720, 283] }, { ...SPAR, on: 'smithfieldSq', near: [-757, -40] }, { ...CENTRA, on: 'capel', near: [-340, 10] }, { ...CENTRA, on: 'patrickSt', near: [-548, 420] },
  { name: 'Eason', board: 'eason', room: 'eason', col: '#13202f', goods: ['books', 'papers', 'books', 'cards'], on: 'oconnell', near: [-40, -110] }, { name: 'Penneys', board: 'penneys', col: '#1c8ec4', goods: ['clothes', 'clothes', 'clothes'], on: 'henry', near: [-195, -192] },
  { ...CHOC, on: 'henry', near: [-80, -188] }, { ...CHOC, on: 'grafton', near: [-34, 268] }, { name: 'Leo Burdock', board: 'burdock', room: 'chipper', col: '#8c1c22', goods: ['fish', 'fish'], on: 'werburgh', near: [-398, 270] },
];
const cellUV = id => { const i = GOODS[id], a = i % 4 / 4, e = Math.floor(i / 4) / 4, m = 0.004; return [[a + m, e + 0.25 - m], [a + 0.25 - m, e + 0.25 - m], [a + 0.25 - m, e + m], [a + m, e + m]]; };
export const goods = (k, id, u0, u1, y0, y1, v, col = WHITE) => k.quad(u0, u1, y0, y1, v, L.goods, col, cellUV(id));
export const board = (k, id, u0, u1, y0, y1, v, col = WHITE) => { const [r, a, e] = BOARD[id], m = 0.004; k.quad(u0, u1, y0, y1, v, L.names, col, [[a + m, (r + 1) / 8 - m], [e - m, (r + 1) / 8 - m], [e - m, r / 8 + m], [a + m, r / 8 + m]]); };
/** A sheep to stand next to, about as high as a table. */
export function sheep(b, k, u, v, s = 1, scarf = '#1f8a4c') { const w = C('#f1ead9'), d = C('#26221f'), P = k.P; for (const [a, c, r] of [[-0.24, 0, 0.27], [0.02, 0, 0.32], [0.26, 0, 0.27], [0, 0.12, 0.25], [0, -0.12, 0.25]]) b.ball(...P(u + a * s, 0.62 * s, v + c * s), r * s, L.white, w, 0.95, 12, 7); b.ball(...P(u - 0.55 * s, 0.76 * s, v), 0.15 * s, L.white, d, 1.2, 12, 7); b.ball(...P(u - 0.5 * s, 0.92 * s, v), 0.11 * s, L.white, w, 0.8, 10, 6); for (const e of [-1, 1]) { b.ball(...P(u - 0.65 * s, 0.82 * s, v + e * 0.08 * s), 0.028 * s, L.white, w, 1, 8, 5); for (const a of [-0.22, 0.24]) { const p = P(u + a * s, 0, v + e * 0.14 * s); b.cyl(p[0], p[2], 0, 0.42 * s, 0.045 * s, 0.05 * s, 10, L.white, d); } } const p = P(u - 0.42 * s, 0, v); b.cyl(p[0], p[2], 0.56 * s, 0.68 * s, 0.17 * s, 0.15 * s, 12, L.white, C(scarf)); }
/** fronts = [{ street, A, B, inward }] of all houses. Fills W.shopfronts = [{ room, name, pos, yaw }]. */
export function buildShops(b, g, W, fronts) {
  const used = new Set(); W.shopfronts = [];
  for (const s of SHOPS) {
    let best = null, bd = 60; for (const f of fronts) { if (f.street !== s.on || used.has(f)) continue; const w = Math.hypot(f.B[0] - f.A[0], f.B[1] - f.A[1]), x = (f.A[0] + f.B[0]) / 2, z = (f.A[1] + f.B[1]) / 2, d = Math.hypot(x - s.near[0], z - s.near[1]); if (w > 5 && d < bd && !W.pubs.some(q => Math.hypot(q.pos[0] - x, q.pos[2] - z) < 9)) { const [px, pz] = [x - f.inward[0] * 1.6, z - f.inward[1] * 1.6]; if (g.canStand(px, pz, 0.35) || g.nearestWalkable(px, pz, 1.2)) { bd = d; best = { f, w, x, z }; } } }
    if (!best) { console.warn('no house for', s.name, s.on); continue; } used.add(best.f);
    const { f, x, z } = best, yaw = Math.atan2(-f.inward[0], -f.inward[1]), w = Math.min(best.w - 0.3, 9.5), e = w / 2, k = kit(b, x, z, yaw), col = C(s.col, 0.25), v = f.v ?? 0.12; b.at(x, z);
    k.box(-e, e, 0, 3.0, -0.1, v, L.white, C('#e6dfcf')); k.box(-e - 0.05, e + 0.05, 2.95, 3.85, -0.1, v + 0.22, L.white, col); k.box(-e - 0.1, e + 0.1, 3.85, 3.95, -0.1, v + 0.32, L.white, C('#efe8d6')); const bw = Math.min(w - 0.3, 5.6); board(k, s.board, -bw / 2, bw / 2, 3.03, 3.77, v + 0.225); k.box(-e, e, 0, 0.5, 0, v + 0.06, L.white, col);
    // windows full of things on both sides of the door
    const dw = 0.85, side = e - dw - 0.15, n = Math.max(1, Math.round(side / 1.7)); let i = 0; for (const q of [-1, 1]) for (let j = 0; j < n; j++) { const a = q < 0 ? -e + 0.1 + side * j / n : dw + 0.05 + side * j / n, c = a + side / n - 0.1; k.quad(a, c, 0.55, 2.85, v + 0.01, L.white, C('#ffcc80')); goods(k, s.goods[i++ % s.goods.length], a + 0.05, c - 0.05, 0.6, 2.8, v + 0.02, [255, 250, 235, 0]); for (const [u0, u1, y0, y1] of [[a - 0.06, a, 0.5, 2.9], [c, c + 0.06, 0.5, 2.9], [a, c, 2.85, 2.92]]) k.box(u0, u1, y0, y1, v - 0.02, v + 0.08, L.white, col); }
    k.box(-dw - 0.08, -dw, 0, 2.95, v - 0.02, v + 0.1, L.white, col); k.box(dw, dw + 0.08, 0, 2.95, v - 0.02, v + 0.1, L.white, col); k.quad(-dw, dw, 0, 2.9, v + 0.015, L.white, C('#ffcc80')); for (const q of [-1, 1]) { k.box(q * dw / 2 - dw / 2 + 0.03, q * dw / 2 + dw / 2 - 0.03, 0.02, 0.35, v, v + 0.05, L.white, col); k.box(q * 0.1 - 0.025, q * 0.1 + 0.025, 0.95, 1.5, v + 0.04, v + 0.09, L.white, C('#d9ae45', 0.5)); } k.box(-0.02, 0.02, 0, 2.9, v, v + 0.05, L.white, col);
    k.light(-e * 0.5, 2.6, v + 0.9, 0.9); k.light(e * 0.5, 2.6, v + 0.9, 0.9);
    // things in front of the shop
    const block = (u, d, r) => { const p = k.P(u, 0, d); g.fillCircle(p[0], p[2], r, i => g.walk[i] = 0); }, near = v + 0.42;
    if (s.out === 'gifts' && w > 6) { const u = e - 0.5; k.box(u - 0.35, u + 0.35, 0.3, 1.75, near - 0.14, near, L.white, C('#8a6a44')); goods(k, 'cards', u - 0.33, u + 0.33, 0.95, 1.72, near + 0.005); goods(k, 'jumpers', u - 0.33, u + 0.33, 0.32, 0.94, near + 0.005); block(u, near, 0.45); const q = C('#8a9094', 0.5), h = -e + 0.35; k.bar([h, 2.4, v + 0.2], [h, 3.3, v + 0.95], 0.025, q); for (const [c, a] of [['#169b62', 0], ['#f4f1e6', 1], ['#ff883e', 2]]) for (const r of [1, -1]) { const A = k.P(h, 2.45, v + 0.35 + a * 0.22), B = k.P(h, 2.45, v + 0.57 + a * 0.22), y0 = 1.75, y1 = 2.62 + a * 0.24, y2 = 2.86 + a * 0.24, U = [[0, 1], [1, 1], [1, 0], [0, 0]]; r > 0 ? b.quad([A[0], y0, A[2]], [B[0], y0, B[2]], [B[0], y2, B[2]], [A[0], y1, A[2]], U, L.white, C(c)) : b.quad([B[0], y0, B[2]], [A[0], y0, A[2]], [A[0], y1, A[2]], [B[0], y2, B[2]], U, L.white, C(c)); } }
    if (s.out === 'sheep' || (s.out === 'gifts' && w > 7.5)) { sheep(b, k, -e * 0.55, near + 0.25, 1); block(-e * 0.55, near + 0.25, 0.55); }
    if (s.out === 'fruit' && w > 6) { const u = -e + 1; for (let j = 0; j < 3; j++) { k.box(u - 0.6, u + 0.6, 0.3 + j * 0.28, 0.45 + j * 0.28, near - 0.05 - j * 0.12, near + 0.2 - j * 0.12, L.wood, C('#9a6a3a')); for (let m = 0; m < 7; m++) b.ball(...k.P(u - 0.5 + m * 0.165, 0.48 + j * 0.28, near + 0.08 - j * 0.12), 0.07, L.white, C([['#d8392c', '#d8392c'], ['#e07a2a', '#7fb23a'], ['#e8c62c', '#8a4a8c']][j][m > 3 ? 1 : 0], 0.2)); } k.box(u - 0.6, u + 0.6, 0, 0.3, near - 0.3, near + 0.15, L.white, C('#5a5f58')); block(u, near, 0.6); }
    const out = k.P(0, 0, v + 1.3), [px, pz] = g.nearestWalkable(out[0], out[2], 4); W.shopfronts.push({ id: s.board + W.shopfronts.length, room: s.room, name: s.name, pos: [px, pz], yaw, on: s.on, w });
  }
}
