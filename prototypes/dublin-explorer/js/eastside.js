// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// Merrion Square: the Natural History Museum, the National Gallery, and Lincoln Place with Sweny's old pharmacy (inside: deadzoo.js).
// College Street: the Garda station with its four stone heads, and the Long Stone. Abbey Street: Independent House, Wynn's Hotel, Busáras, the
// Chariot of Life and what is left of St Mary's Abbey. Smaller and simpler than in reality. The work for the newspaper: reporter.js.
// Sources: evidence/door.md, iteration 97.
import { C, WHITE } from './builder.js';
import { L } from './textures.js';
import { kit, plaque } from './places.js';
import { eastUV } from './eastsideart.js';
import { sideUV } from './greensideart.js';
import { lathe } from './courts.js';
import { rod, egg } from './green.js';
import { rng } from './math.js';
import { DEADZOO, GALLERY, LINCOLN, DOORS, STATION, LONGSTONE, INDEPENDENT, WYNNS, BUSARAS, CHARIOT, CHAPTER } from './layout.js';

const PAL = C('#c9c1ae'), STO = C('#a59d8c'), GREY = C('#96918a'), DK = C('#6f6a60'), SLATE = C('#6b7178'), IRON = C('#15171b', 0.3), WARM = C('#ffcc80'), DARK = C('#223038', 0.8), BRICK = C('#c9917c'), RED = C('#b9705c'), OAK = C('#4a2f1f', 0.15), GOLD = C('#c99a3c', 0.5), WATER = C('#1f5668', 0.7), BRONZE = C('#4f6656', 0.35), P0 = L.portland, G0 = L.granite, PI = Math.PI;
const FULL = [[0, 1], [1, 1], [1, 0], [0, 0]];
const sign = (k, n, u0, u1, y0, y1, v, f = 1) => k.face([u0, u1, v], y0, y1, 0, f, eastUV(n), L.eastside);
/** The place in front of a door, for the way in. */
const doorAt = (g, k, u, v) => { const [x, z] = g.nearestWalkable(...k.P(u, v), 3); return { pos: [x, z], yaw: k.yaw }; };
/** The front page of the day on an easel, where somebody knows something about the story. */
export function easel(b, k, u, v) { k.block(u, v, 1.06, 0.07, 0.6, 1.5, OAK, L.wood); sign(k, 'press', u - 0.5, u + 0.5, 0.66, 1.44, v + 0.045); for (const e of [-0.44, 0.44]) { rod(b, k.Q(u + e, 0, v - 0.35), k.Q(u + e, 1.45, v - 0.03), 0.03, OAK, 5); k.block(u + e, v, 0.06, 0.06, 0, 0.62, OAK, L.wood); } k.stop(u, v, 0.5); }

/** The Dead Zoo: a long grey house with niches, a lawn in front of it. */
function buildMuseum(b, g, W, make) {
  const k = kit(b, g, W, DEADZOO), { block, P } = k, H = 10.4, F = -5; k.lawn(-21, 21, F, 0); k.pave(-2.2, 2.2, F, 0.1); k.pave(-21, 21, F, F + 1.2);
  k.house(0, F - 4.1, 40, 8.2, H, 11, 3, 2, L.white, STO); block(0, F + 0.03, 40.4, 0.4, 0, 4.6, GREY, G0); for (const y of [4.6, 9.7]) block(0, F + 0.1, 40.8, 0.6, y, y + 0.36, PAL, P0); k.roof(0, F - 4.1, 40, 8.2, H, H + 2.8, true, STO);
  for (let i = 0; i < 11; i++) { const u = -18 + i * 3.6; if (i !== 5) { block(u, F + 0.2, 1.9, 0.14, 1.1, 3.8, PAL, P0); k.bow(u, F + 0.24, 1, 0.68, 2.55, i % 3 ? DARK : WARM, PAL); } block(u - 1.8, F + 0.14, 0.42, 0.34, 4.96, 9.7, PAL, P0); k.bow(u, F + 0.08, 1, 0.7, 8, C('#6f6a60'), PAL); if (i % 2 && i !== 5) { k.here(u, F); lathe(b, ...P(u, F + 0.12), [[0.02, 5.4], [0.2, 5.5], [0.14, 6], [0.34, 6.6], [0.36, 7.3], [0.16, 7.6], [0.24, 7.8]], 10, P0, PAL, 2, 1); } } block(18 + 1.8, F + 0.14, 0.42, 0.34, 4.96, 9.7, PAL, P0);
  block(0, F + 0.9, 5, 1.8, 0, 4.5, PAL, P0); block(0, F + 0.95, 5.5, 2, 4.5, 4.9, STO, P0); k.here(0, F + 0.9); b.prism(...P(0, F + 0.9), 5.6, 2, 4.9, 6.3, k.yaw, P0, PAL, L.slate, SLATE); k.stop(0, F + 0.6, 1.3); k.stop(-1.6, F + 0.8, 1.2); k.stop(1.6, F + 0.8, 1.2); k.bow(0, F + 1.82, 1, 0.95, 2.35, WARM, PAL); sign(k, 'museum', -6.6, 6.6, 9.02, 9.6, F + 0.4); sign(k, 'museum', -2.4, 2.4, 3.95, 4.25, F + 1.84);
  for (const [u0, u1] of [[-21, -2.2], [2.2, 21]]) k.fence(u0, -0.1, u1, -0.1); for (const u of [-2.4, 2.4]) { block(u, -0.1, 0.6, 0.6, 0, 2, PAL, G0); k.here(u, -0.1); b.ball(...k.Q(u, 2.25, -0.1), 0.28, G0, PAL, 1, 12, 8); k.stop(u, -0.1, 0.4); }
  const R = rng(1857); for (const [u, s, a] of [[-15.5, 0.9, 1], [15.5, 0.95, 0]]) k.tree(make, R, u, -2.4, s, a);
  // a giant Irish deer of dark bronze-coloured wood on the lawn, only made of its outline
  { const u = 8.2, v = -2.4, Q = (a, y, c = 0) => k.Q(u + a, y, v + c), D = C('#3a2f26', 0.2), r = (p, q, s) => rod(b, Q(...p), Q(...q), s, D, 7); k.here(u, v); block(u, v, 3, 1.1, 0, 0.3, GREY, G0); egg(b, Q(0, 1.75), [0.5, 0.42, 0.95], D, L.white, 10, 7); for (const [a, c] of [[-0.7, 0.2], [-0.62, -0.2], [0.65, 0.2], [0.75, -0.2]]) r([a, 1.7, c], [a * 1.08, 0.3, c], 0.075); r([0.7, 1.9], [1.15, 2.6], 0.17); egg(b, Q(1.32, 2.7), [0.16, 0.16, 0.3], D, L.white, 8, 6); for (const e of [-1, 1]) { r([1.15, 2.85, e * 0.08], [0.95, 3.3, e * 0.7], 0.06); for (let i = 0; i < 5; i++) r([0.95 + i * 0.02, 3.3 + i * 0.05, e * (0.7 + i * 0.16)], [0.85 - i * 0.12 + (i % 2) * 0.3, 3.85 + i * 0.1, e * (0.75 + i * 0.27)], 0.05); r([0.95, 3.3, e * 0.7], [1.05, 3.55, e * 1.4], 0.1); } k.stop(u, v, 1.5); k.light(u, 1.4, v + 1.6, 0.4); }
  k.light(-3.4, 2.7, F + 2.4, 0.4); k.light(3.4, 2.7, F + 2.4, 0.4); k.light(-13, 2.6, F + 1.6, 0.35); k.light(14, 2.6, F + 1.6, 0.35); plaque(b, g, W, 'deadzoo', k, 5, 0.35); easel(b, k, -4.2, 0.35); W.deadzoo = doorAt(g, k, 0, F + 2.8);
}
/** The National Gallery: a pale front with columns at the door, a statue of Shaw. */
function buildGallery(b, g, W) {
  const k = kit(b, g, W, GALLERY), { block, P } = k, H = 11, F = -3.4; k.pave(-17, 17, F, 0.1); k.house(0, F - 4.7, 33.6, 9.4, H, 9, 3, 2, L.white, STO); block(0, F + 0.03, 34, 0.4, 0, 4.7, GREY, G0); for (const y of [4.7, 10.2]) block(0, F + 0.1, 34.4, 0.7, y, y + 0.42, PAL, P0);
  for (let i = 0; i < 9; i++) { const u = -14.8 + i * 3.7; if (Math.abs(i - 4) > 1) k.win(u, 1.3, 3.7, F + 0.22, 0.72, PAL); k.win(u, 6, 8.9, F + 0.02, 0.78, PAL); block(u - 1.85, F + 0.1, 0.5, 0.3, 5.12, 10.2, PAL, P0); } block(16.65, F + 0.1, 0.5, 0.3, 5.12, 10.2, PAL, P0);
  for (const u of [-3.9, -1.7, 1.7, 3.9]) { k.here(u, F + 2); lathe(b, ...P(u, F + 2.1), [[0.4, 0.1], [0.4, 0.35], [0.31, 0.45], [0.27, 4], [0.42, 4.3]], 12, P0, PAL, 2, 2); k.stop(u, F + 2.1, 0.5); } block(0, F + 1.3, 9, 2.5, 4.3, 5, PAL, P0); k.here(0, F + 1.3); b.prism(...P(0, F + 1.3), 9.4, 2.6, 5, 6.9, k.yaw, P0, PAL, L.slate, SLATE); sign(k, 'gallery', -4, 4, 4.36, 4.92, F + 2.57); k.bow(0, F + 0.26, 1, 1.05, 2.5, WARM, PAL); sign(k, 'gallery', -6, 6, 9.35, 10.1, F + 0.3);
  block(-9.4, -1.6, 1, 1, 0, 1.05, DK, G0); k.figure({ kind: 'm', scale: 1.3 }, -9.4, 1.05, -1.6, 0.2, { top: 'coat', topCol: '#4b4a40', skin: '#5d5a4c', hairCol: '#5d5a4c', bottomCol: '#434238', shoeCol: '#2d2c26', shirtCol: '#4b4a40', hat: 'none', beard: true }); k.stop(-9.4, -1.6, 0.85);
  for (const u of [-3, 3]) k.light(u, 2.8, F + 1.2, 0.4); k.light(-9.4, 2.4, 0.2, 0.35); k.light(11, 2.8, F + 1.8, 0.35); plaque(b, g, W, 'gallery', k, 6.2, 0.3);
}
/** Lincoln Place: six old houses with shops, among them the pharmacy where Bloom bought his soap. */
function buildLincoln(b, g, W) {
  const k = kit(b, g, W, LINCOLN), { block, P } = k, F = -0.5; k.pave(-19.6, 19.6, F, 0.1);
  [[-16.3, 6.4, 11.4, 3, RED, '#2c4a7c'], [-9.9, 6.4, 12.8, 4, BRICK, '#5a2f3a'], [-3.4, 6.6, 11, 3, C('#b8a890'), '#2f4a3a'], [3.6, 7.4, 12.2, 3, BRICK, '#33251a'], [10.4, 6.2, 11.2, 3, C('#a89a88'), '#6b3a22'], [16.6, 6, 12.6, 4, RED, '#27404a']].forEach(([u, w, h, fl, col, shop], i) => {
    const s = C(shop, 0.2), our = i === 3, e = w / 2; k.house(u, F - 5.6, w, 11, h, 3, 4, fl, L.brick, col); block(u, F, w, 0.5, h - 0.1, h + 0.5, PAL, P0); block(u + w * 0.3, F - 5.6, 1.4, 0.9, h, h + 1.8, col, L.brick);
    for (let f = 1; f < fl; f++) { const y = 4.2 + (f - 1) * (h - 4.4) / (fl - 1); for (const a of [-1, 0, 1]) k.win(u + a * w * 0.31, y, y + (f === fl - 1 ? 1.4 : 1.8), F - 0.05, 0.5, PAL); }
    block(u, F + 0.08, w - 0.1, 0.3, 0, 3.5, s, L.wood); block(u, F + 0.2, w, 0.55, 3.1, 3.72, s, L.wood); if (our) sign(k, 'sweny', u - 3.1, u + 3.1, 3.14, 3.68, F + 0.49); else for (let q = 0; q < 9; q++) block(u - 1.6 + q * 0.4, F + 0.485, 0.24, 0.02, 3.3, 3.55, GOLD, L.white); const du = our ? 0 : e - 1.1;
    block(u + du, F + 0.26, 1.15, 0.08, 0.1, 2.75, our ? C('#5b3a22', 0.2) : C(['#7a1f35', '#1d4a34', '#1b2a55', '#000000', '#a5661f', '#3a3a3a'][i], 0.3), L.wood); k.face([u + du - 0.36, u + du + 0.36, F + 0.31], 1.2, 2.5, 0, 1, FULL, L.white, WARM);
    for (const [a, z] of our ? [[-e + 0.4, -0.8], [0.8, e - 0.4]] : [[-e + 0.35, e - 2]]) { if (our) sign(k, 'window', u + a, u + z, 0.95, 2.85, F + 0.25); else { k.face([u + a, u + z, F + 0.25], 0.9, 2.9, 0, 1, FULL, L.white, i % 2 ? C('#e9b368') : C('#3a4650', 0.8)); for (let q = 1; q < 3; q++) block(u + a + (z - a) * q / 3, F + 0.27, 0.07, 0.06, 0.9, 2.9, s, L.wood); } block(u + (a + z) / 2, F + 0.3, z - a + 0.2, 0.2, 0.75, 0.92, s, L.wood); } if (i % 2) k.light(u, 2.5, 1.6, our ? 0.45 : 0.3);
  });
  plaque(b, g, W, 'sweny', k, 7.9, 0.4); easel(b, k, -1.2, 0.4); W.sweny = doorAt(g, k, 3.6, 0.9);
}
/** The Garda station in College Street: grey stone, two doors, four carved heads. */
function buildStation(b, g, W) {
  const k = kit(b, g, W, STATION), { block, P, Q } = k, H = 14, F = -0.6; k.house(0, F - 5.9, 24.6, 11.6, H, 8, 4, 4, L.white, GREY); block(0, F + 0.05, 24.9, 0.4, 0, 4.1, STO, G0); for (const y of [4.1, 11, 13.6]) block(0, F + 0.08, 25.1, 0.5, y, y + 0.32, PAL, P0);
  for (let i = 0; i < 8; i++) { const u = -10.8 + i * 3.086; if (i !== 1 && i !== 6) k.win(u, 1.2, 3.4, F + 0.22, 0.75, PAL); for (const [a, e] of [[5.2, 7.2], [8.4, 10.3], [11.8, 13.2]]) k.win(u, a, e, F, 0.68, PAL); } for (const u of [-7.6, 7.6]) { block(u, F - 0.6, 5.4, 1.8, H, H + 1.2, GREY, G0); k.here(u, F - 0.6); b.prism(...P(u, F - 0.6), 5.8, 2, H + 1.2, H + 3.6, k.yaw, P0, PAL, L.slate, SLATE); }
  for (const u of [-7.714, 7.714]) { k.bow(u, F + 0.27, 1, 0.95, 2.3, C('#1d3a6a', 0.3), PAL); block(u, F + 0.45, 3.6, 0.7, 3.62, 3.95, PAL, P0); for (const e of [-1, 1]) { const o = Q(u + e * 1.5, 3.2, F + 0.62); k.here(u, F); block(u + e * 1.5, F + 0.4, 0.55, 0.4, 2.65, 3.62, PAL, P0); egg(b, o, [0.2, 0.27, 0.2], PAL, L.white, 12, 9); egg(b, [o[0], o[1] + 0.2, o[2]], [0.25, 0.17, 0.25], STO, L.white, 12, 6); egg(b, Q(u + e * 1.5, 3.32, F + 0.8), [0.2, 0.03, 0.11], STO, L.white, 10, 4); egg(b, Q(u + e * 1.5, 3.12, F + 0.81), [0.13, 0.04, 0.05], STO, L.white, 8, 4); egg(b, Q(u + e * 1.5, 3.2, F + 0.83), [0.035, 0.07, 0.05], PAL, L.white, 6, 5); } block(u, F + 0.7, 0.3, 0.3, 4.2, 4.7, C('#2f62b0', 0.4), L.white); k.light(u, 2.4, 1.6, 0.25); }
  for (const e of [-1, 1]) { block(e * 12.32, F - 5.9, 0.12, 11.5, 0, 13.6, RED, L.brick); for (const y of [5.4, 9]) for (const v of [-3.4, -8.2]) block(e * 12.38, F + v, 0.1, 1.2, y, y + 1.9, y > 6 === v > -5 ? WARM : DARK, L.white); }
  sign(k, 'garda', -2.3, 2.3, 4.45, 5.05, F + 0.34); plaque(b, g, W, 'station', k, 3.2, 0.3); easel(b, k, -4.4, 0.3);
}
/** The Long Stone: a rough finger of granite with a face. */
function buildLongstone(b, g, W) {
  const k = kit(b, g, W, LONGSTONE), R = rng(849); k.here(0, 0); const rows = 9, n = 9, at = (i, j) => { const t = j / rows, a = i / n * 6.283, r = (0.46 - t * 0.2 + ((i * 7 + j * 5) % 4) * 0.02) * (j === rows ? 0.25 : 1); return k.Q(Math.cos(a) * r + t * 0.14, 0.02 + t * 3.4, Math.sin(a) * r * 0.8); }; for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) b.quad(at(i + 1, j), at(i, j), at(i, j + 1), at(i + 1, j + 1), [[i / 4, 1 - j / 5], [(i + 1) / 4, 1 - j / 5], [(i + 1) / 4, 0.8 - j / 5], [i / 4, 0.8 - j / 5]], G0, R() < 0.5 ? DK : C('#5f5b53'));
  for (const e of [-0.1, 0.1]) egg(b, k.Q(0.08 + e, 2.2, 0.27), [0.045, 0.03, 0.04], C('#3a362e'), L.white, 7, 5); egg(b, k.Q(0.08, 1.98, 0.29), [0.09, 0.025, 0.04], C('#3a362e'), L.white, 7, 5); rod(b, k.Q(0.08, 2.17, 0.29), k.Q(0.08, 2.05, 0.32), 0.025, DK, 6); k.stop(0, 0, 0.62); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; egg(b, k.Q(Math.cos(a) * 0.75, 0.08, Math.sin(a) * 0.62), [0.14, 0.11, 0.14], DK, G0, 7, 5); } plaque(b, g, W, 'longstone', k, -1.9, -0.3);
}
/** Independent House: brick and pale stone, copper on the roof, a big clock over the pavement. */
function buildIndependent(b, g, W) {
  const k = kit(b, g, W, INDEPENDENT), { block, P, Q } = k, H = 16.4, F = -0.5; k.house(0, F - 4.9, 25.6, 9.6, H, 9, 3, 4, L.brick, BRICK); block(0, F + 0.05, 25.9, 0.4, 0, 4.5, C('#776d5a'), P0); for (const y of [4.5, 12.6, 16]) block(0, F + 0.12, 26.2, 0.7, y, y + 0.4, PAL, P0);
  for (let i = 0; i < 9; i++) { const u = -11.4 + i * 2.85; if (i !== 4) k.bow(u, F + 0.28, 1, 0.92, 2.5, i % 2 ? WARM : DARK, C('#776d5a')); block(u - 1.42, F + 0.18, 0.42, 0.34, 4.9, 12.6, PAL, P0); for (const [a, e] of [[5.6, 8], [9.2, 11.6], [13.4, 15.2]]) k.win(u, a, e, F + 0.02, 0.62, PAL); } block(12.82, F + 0.18, 0.42, 0.34, 4.9, 12.6, PAL, P0);
  for (const u of [-10.4, 10.4]) { const p = P(u, F - 2.4); k.here(u, F - 2.4); lathe(b, ...p, [[1.7, H], [1.7, H + 1.9], [1.95, H + 2.1]], 14, P0, PAL, 5, 1); lathe(b, ...p, [[1.85, H + 2.1], [1.75, H + 3], [1.15, H + 4], [0.35, H + 4.6], [0.3, H + 5.2], [0.02, H + 6.2]], 16, L.copper, WHITE, 4, 1); }
  // the clock hangs over the street on two iron arms
  block(0, F + 0.9, 0.2, 1.5, 8.1, 8.24, IRON, L.white); block(0, F + 0.9, 0.2, 1.5, 6.1, 6.2, IRON, L.white); block(0, F + 1.7, 0.62, 2, 6.2, 8.1, C('#4b3a22', 0.4), L.white); for (const f of [2, -2]) k.face([F + 0.85, F + 2.55, Math.sign(f) * 0.325], 6.3, 8, 0, f, sideUV('clock'), L.greenside); k.here(0, F + 1.7); b.prism(...P(0, F + 1.7), 0.8, 2.1, 8.1, 8.7, k.yaw, L.copper, WHITE, L.copper, WHITE);
  k.bow(0, F + 0.28, 1, 1.15, 2.5, WARM, STO); block(0, F + 0.4, 3.6, 0.6, 3.9, 4.4, PAL, P0); sign(k, 'indo', -6.6, 6.6, 12.02, 12.58, F + 0.36); sign(k, 'indo', -4.6, 4.6, 4.52, 4.88, F + 0.49); for (const u of [-7, 7]) k.light(u, 2.8, 2, 0.2); plaque(b, g, W, 'independent', k, -3.6, 0.35); easel(b, k, 6.3, 0.35); sign(k, 'press', -4.35, -3.4, 1.2, 2.2, F + 0.31);
}
/** Wynn's Hotel: red brick with two bays and an iron roof over the door. */
function buildWynns(b, g, W) {
  const k = kit(b, g, W, WYNNS), { block } = k, H = 15, F = -0.5, S = C('#a8987a'), G = C('#22332c', 0.2); k.house(0, F - 6, 19.6, 11.8, H, 7, 4, 4, L.brick, RED); block(0, F + 0.05, 19.8, 0.4, 0, 3.9, G, L.wood); for (const y of [3.9, 14.6]) block(0, F + 0.14, 20.1, 0.6, y, y + 0.4, S, P0);
  for (const e of [-1, 1]) { block(e * 6.3, F + 0.45, 3.8, 1.3, 4.3, 12, S, P0); for (const y of [4.9, 7.5, 10.1]) k.win(e * 6.3, y, y + 1.6, F + 1.08, 0.95, PAL); block(e * 6.3, F + 0.5, 4.2, 1.5, 12, 12.35, S, P0); k.win(e * 6.3, 12.7, 14.2, F, 0.8, S); } for (const u of [-2.6, 0, 2.6]) for (const y of [4.9, 7.5, 10.1, 12.6]) k.win(u, y, y + 1.6, F, 0.62, S);
  for (const u of [-7.6, -5, 5, 7.6]) k.bow(u, F + 0.27, 1, 0.95, 1.9, WARM, S); block(0, F + 1.4, 5.6, 2.4, 3.25, 3.4, IRON, L.white); block(0, F + 2.62, 5.8, 0.12, 3.05, 3.6, G, L.white); sign(k, 'wynns', -2.3, 2.3, 3.09, 3.56, F + 2.69); k.bow(0, F + 0.27, 1, 1.05, 1.95, WARM, S); for (const u of [-2.6, 2.6]) rod(b, k.Q(u, 3.4, F + 2.4), k.Q(u, 4.9, F + 0.2), 0.03, IRON, 5); sign(k, 'wynns', -3.2, 3.2, 13.95, 14.55, F + 0.3); k.light(-4, 2.5, 1.5, 0.35); k.light(4, 2.5, 1.5, 0.35); plaque(b, g, W, 'wynns', k, 3.6, 0.35);
}
/** Busáras: two slabs on thin legs, a roof that waves, a small house of mosaic on top. */
function buildBusaras(b, g, W) {
  const k = kit(b, g, W, BUSARAS), { block, P } = k, F = -2.6, S = C('#857f72'), GL = C('#3f5c6a', 0.85), LIT = C('#d9a860'), R = rng(1953), H = 16.5; k.pave(-14, 14, F, 0.1);
  k.house(0, F - 5, 27.6, 10, 4.2, 9, 3, 1, L.white, C('#49606a', 0.6)); for (let i = 0; i < 12; i++) { const u = -12.6 + i * 2.29; if (i !== 5 && i !== 6) k.face([u - 1, u + 1, F + 0.04], 0.5, 3.6, 0, 1, FULL, L.white, i % 3 ? LIT : GL); } k.face([-1.9, 1.9, F + 0.05], 0.1, 3.2, 0, 1, FULL, L.white, WARM); block(0, F + 0.05, 0.1, 0.1, 0.1, 3.2, IRON, L.white);
  block(-3, F - 4, 21.4, 7.6, 5, H, S, P0); g.fillPoly(k.poly(-13.8, 13.8, F - 10, F), i => { g.tall[i] = 17; }); for (let f = 0; f < 5; f++) for (let i = 0; i < 12; i++) { const u = -12.7 + i * 1.77, y = 5.5 + f * 2.2; k.face([u - 0.72, u + 0.72, F - 0.17], y, y + 1.55, 0, 1, FULL, L.white, R() < 0.3 ? LIT : GL); block(u + 0.885, F - 0.12, 0.12, 0.18, 5.2, H - 0.3, PAL, L.white); }
  block(10.8, F - 5.4, 6, 9, 5, 11.6, S, P0); for (let f = 0; f < 3; f++) for (let i = 0; i < 3; i++) k.face([8.35 + i * 1.8, 9.95 + i * 1.8, F - 0.87], 5.5 + f * 2.05, 6.95 + f * 2.05, 0, 1, FULL, L.white, R() < 0.35 ? LIT : GL); block(0, F - 4.8, 28, 10.2, 4.2, 5, PAL, P0);
  // the waving roof over the pavement, and the top floor with the mosaic
  k.here(0, F); for (let i = 0; i < 28; i++) { const a = -14 + i, y = u => 4.05 + Math.abs(Math.sin(u * 0.56)) * 0.55, A = k.Q(a, y(a), F), B = k.Q(a + 1, y(a + 1), F), D = k.Q(a + 1, y(a + 1) - 0.1, F + 2.2), E = k.Q(a, y(a) - 0.1, F + 2.2), up = p => [p[0], p[1] + 0.12, p[2]]; b.quad(E, A, B, D, FULL, L.white, C('#d8d2c0')); b.quad(up(E), up(D), up(B), up(A), FULL, L.white, PAL); b.quad(E, D, up(D), up(E), FULL, L.white, PAL); } for (const u of [-11, -5.5, 5.5, 11]) { k.here(u, F + 1.7); b.cyl(...P(u, F + 1.7), 0.1, 4.1, 0.09, 0.09, 8, L.white, PAL); k.stop(u, F + 1.7, 0.3); }
  block(-3, F - 4.2, 14, 4.4, H, H + 2.4, S, P0); for (let i = 0; i < 3; i++) sign(k, 'mosaic', -9.6 + i * 4.4, -5.2 + i * 4.4, H + 0.35, H + 2.2, F - 1.96); block(-3, F - 3.6, 16.4, 7, H + 2.4, H + 2.65, PAL, P0); sign(k, 'busaras', -3, 3, 5.0, 5.85, F + 0.35); block(0, F + 0.18, 6.2, 0.3, 4.95, 5.9, C('#2a4a5a'), L.white); k.light(-8, 3, F + 2, 0.18); k.light(1, 3, F + 2.4, 0.25); k.light(8, 3, F + 2, 0.18); plaque(b, g, W, 'busaras', k, 3.4, 0.2);
}
/** The Chariot of Life: a driver holds two wild horses that jump out of the water. */
function buildChariot(b, g, W, make) {
  const k = kit(b, g, W, CHARIOT), { block, Q, P } = k; k.pave(-12, 12, -13, 0); block(0, -12.6, 24, 0.6, 0, 9, C('#6a5648', 0.3), L.white); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) k.face([-11 + i * 2.8, -8.7 + i * 2.8, -12.28], 0.9 + j * 2.8, 3 + j * 2.8, 0, 1, FULL, L.white, (i * 3 + j) % 4 ? C('#3a4650', 0.8) : C('#e9b368')); k.shut(k.poly(-12, 12, -13, -12.2), 9);
  const V = -6.6; k.here(0, V); lathe(b, ...P(0, V), [[4.6, 0], [4.6, 0.5], [4.3, 0.55], [4.25, 0.3]], 30, G0, STO, 10, 0.5); b.poly(Array.from({ length: 26 }, (_, i) => { const a = -i / 26 * 6.283; return P(Math.cos(a) * 4.25, V + Math.sin(a) * 4.25); }), 0.36, L.white, WATER); k.stop(0, V, 4.75); block(0, V - 0.4, 3, 3.4, 0, 0.75, DK, G0);
  const r = (p, q, s, n = 9) => rod(b, Q(...p), Q(...q), s, BRONZE, n), eg = (p, s) => egg(b, Q(...p), s, BRONZE, L.white, 12, 8);
  for (const e of [-1, 1]) { const o = (u, y, v) => [e * (0.95 + u + v * 0.1), y, V + v]; eg(o(0, 2.1, 0.7), [0.42, 0.46, 0.62]); eg(o(0, 2.42, 1.35), [0.42, 0.5, 0.55]); r(o(0, 2.1, 0.4), o(0, 2.5, 1.5), 0.4); r(o(0, 2.75, 1.5), o(0.08, 3.6, 2.05), 0.2); r(o(0.08, 3.62, 2.0), o(0.12, 3.35, 2.6), 0.13); eg(o(0.08, 3.62, 2.06), [0.19, 0.2, 0.22]); for (const s of [-0.09, 0.09]) r(o(0.08 + s, 3.76, 1.98), o(0.08 + s, 3.98, 1.95), 0.04, 5);
    for (const s of [-0.2, 0.2]) { r(o(s, 2.4, 1.6), o(s, 2.35 + s, 2.45), 0.11); r(o(s, 2.35 + s, 2.45), o(s, 1.75 + s, 2.6), 0.07); r(o(s, 2, 0.3), o(s, 1.35, -0.15), 0.15); r(o(s, 1.35, -0.15), o(s, 0.75, 0.12), 0.08); } for (let i = 0; i < 7; i++) r(o(0.02 + i * 0.01, 2.85 + i * 0.14, 1.42 + i * 0.09), o(0.05, 2.95 + i * 0.16, 1.12 + i * 0.06), 0.05, 5); for (let i = 0; i < 4; i++) r(o(i * 0.05 - 0.08, 2.35, 0.12), o(i * 0.12 - 0.2, 2.1 - i * 0.1, -0.7), 0.06, 5); r([e * 0.35, 2.95, V - 0.9], o(0.05, 3.42, 2.3), 0.025, 5); }
  // the chariot and the man in it
  for (const e of [-1, 1]) { k.here(e, V); const m = 14; for (let i = 0; i < m; i++) { const a = i / m * 6.283, c = (i + 1) / m * 6.283; r([e * 0.95, 1.4 + Math.sin(a) * 0.62, V - 1.3 + Math.cos(a) * 0.62], [e * 0.95, 1.4 + Math.sin(c) * 0.62, V - 1.3 + Math.cos(c) * 0.62], 0.07, 6); if (i % 2) r([e * 0.95, 1.4, V - 1.3], [e * 0.95, 1.4 + Math.sin(a) * 0.6, V - 1.3 + Math.cos(a) * 0.6], 0.035, 5); } } block(0, V - 1.3, 1.6, 1.2, 1.35, 1.5, BRONZE, L.white); block(0, V - 0.7, 1.6, 0.1, 1.5, 2.3, BRONZE, L.white);
  k.figure({ kind: 'm', scale: 1.3 }, 0, 1.5, V - 1.25, 0, { top: 'jumper', topCol: '#4f6656', skin: '#58705f', bottomCol: '#4a6051', hairCol: '#3b4d42', shoeCol: '#4a6051', shirtCol: '#4f6656', patCol: '#4f6656', hat: 'none', hair: 'buzz' }); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, c = [Math.cos(a) * 3.1, 0.36, V + Math.sin(a) * 3.1]; b.cyl(...P(c[0], c[2]), 0.36, 1 + (i % 3) * 0.35, 0.07, 0.02, 7, L.white, C('#cfe6ee', 0.6)); }
  k.here(0, 0); block(-5.4, -2, 1.7, 0.35, 0, 0.85, DK, G0); sign(k, 'life', -6.15, -4.65, 0.42, 0.7, -1.81); k.stop(-5.4, -2, 0.9); const Z = rng(1982); for (const [u, a] of [[-9.6, 1], [9.6, 0]]) k.tree(make, Z, u, -4, 0.95, a); k.sit(make, -8.6, -10.6, 0); k.sit(make, 8.6, -10.6, 0); k.light(0, 2.6, V + 5.4, 0.5); k.light(-4.4, 1.6, V + 3, 0.4); k.light(4.4, 1.6, V + 3, 0.4); plaque(b, g, W, 'chariot', k, 5, -1.2);
}
/** What is left of St Mary's Abbey: a low house of old stones, half under the ground. */
function buildChapter(b, g, W, make) {
  const k = kit(b, g, W, CHAPTER), { block, P } = k, B = C('#8f897c'); k.pave(-9, 9, -12, 0, L.cobble ?? L.paving, C('#b8b2a4')); k.house(0, -8, 13, 7.4, 4.6, 3, 2, 1, L.rubble, B); k.roof(0, -8, 13, 7.4, 4.6, 7.6, true, B); for (const u of [-6.3, -2.2, 2.2, 6.3]) { block(u, -4.1, 0.8, 0.9, 0, 3.4, B, L.rubble); block(u, -4.05, 0.9, 1, 3.4, 3.6, PAL, P0); }
  for (const u of [-4.2, 4.2]) for (const e of [-0.55, 0, 0.55]) k.bow(u + e * 1.35, -4.24, 1, 0.24, e ? 2.5 : 2.95, WARM, STO); block(0, -4.2, 2.6, 0.5, 0, 3.4, STO, G0); k.bow(0, -3.92, 1, 0.8, 1.75, C('#2a1d14', 0.2), PAL); for (let i = 0; i < 3; i++) block(0, -3.5 + i * 0.34, 2.2, 0.34, 0, 0.42 - i * 0.12, GREY, G0); k.stop(0, -3.3, 0.9);
  for (const e of [-1, 1]) { block(e * 5.3, -0.4, 7, 0.5, 0, 1.2, B, L.rubble); block(e * 5.3, -0.4, 7.2, 0.65, 1.2, 1.36, PAL, P0); k.shut(k.poly(Math.min(e * 1.8, e * 8.8), Math.max(e * 1.8, e * 8.8), -0.7, -0.1), 1); } block(0, -11.9, 18, 0.4, 0, 5.4, B, L.rubble);
  // broken columns of the old church
  for (const [u, h] of [[-7.6, 1.1], [-5, 0.6], [5.2, 1.5], [7.7, 0.8]]) { k.here(u, -2.2); lathe(b, ...P(u, -2.2), [[0.55, 0], [0.5, 0.2], [0.36, 0.3], [0.36, h], [0.02, h + 0.05]], 12, P0, B, 2, 1); k.stop(u, -2.2, 0.65); } k.light(-4.2, 2.2, -2.2, 0.45); k.light(4.2, 2.2, -2.2, 0.45); sign(k, 'chapter', -1.55, 1.55, 2.86, 3.25, -3.9); plaque(b, g, W, 'chapter', k, 2.4, -1.4);
}
export function buildEastside(b, g, W, make) { buildMuseum(b, g, W, make); buildGallery(b, g, W); buildLincoln(b, g, W); buildStation(b, g, W); buildLongstone(b, g, W); buildIndependent(b, g, W); buildWynns(b, g, W); buildBusaras(b, g, W); buildChariot(b, g, W, make); buildChapter(b, g, W, make); plaque(b, g, W, 'doors', kit(b, g, W, DOORS), 0, 0.5);
  // College Street gets trees along the wall of Trinity
  const R = rng(1592); for (let x = 42; x < 178; x += 17) if (g.canStand(x, 159.1, 0.4)) { b.at(x, 159.1); make.tree(b, x, 159.1, 0.95, R, L.autumn, ['#ffffff', '#ffd9a8']); g.fillCircle(x, 159.1, 0.4, i => { g.walk[i] = 0; }); } }
