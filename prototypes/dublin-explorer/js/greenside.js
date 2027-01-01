// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// Round St Stephen's Green: the Royal College of Surgeons, the Shelbourne Hotel, the Huguenot Cemetery, the Wolfe Tone memorial and the
// fountain of the Three Fates. Along Patrick Street: the Iveagh Trust houses, the open side of St Patrick's Park, the palace of the
// children in Bull Alley, Marsh's Library (inside: marsh.js) and St Werburgh's Church. Smaller and simpler than in reality.
// The play about the ducks: ducktruce.js. Sources: evidence/door.md, iteration 96.
import { C, WHITE } from './builder.js';
import { L } from './textures.js';
import { kit, plaque } from './places.js';
import { sideUV } from './greensideart.js';
import { lathe } from './courts.js';
import { rod, egg } from './green.js';
import { rng } from './math.js';
import { SURGEONS, SHELBOURNE, HUGUENOT, TONE, FATES, PLAYCENTRE, TRUST, PARKSIDE, MARSH, WERBURGH, LODGE } from './layout.js';

const PAL = C('#c9c1ae'), STO = C('#a59d8c'), GREY = C('#96918a'), DK = C('#6f6a60'), SLATE = C('#6b7178'), IRON = C('#15171b', 0.3), WARM = C('#ffcc80'), DARK = C('#223038', 0.8), SAND = C('#81765f'), BRICK = C('#c9917c'), OAK = C('#4a2f1f', 0.15), GOLD = C('#c99a3c', 0.5), WATER = C('#1f5668', 0.7), P0 = L.portland, G0 = L.granite, PI = Math.PI;
const FULL = [[0, 1], [1, 1], [1, 0], [0, 0]];
const sign = (k, n, u0, u1, y0, y1, v, f = 1) => k.face([u0, u1, v], y0, y1, 0, f, sideUV(n), L.greenside);
/** The poster of the players on an easel. */
export function poster(b, g, W, k, u, v) { k.block(u, v, 1.0, 0.07, 0.45, 1.86, OAK, L.wood); sign(k, 'show', u - 0.46, u + 0.46, 0.51, 1.8, v + 0.045); for (const e of [-0.42, 0.42]) rod(b, k.Q(u + e, 0, v - 0.35), k.Q(u + e, 1.5, v - 0.03), 0.03, OAK, 5); for (const e of [-0.42, 0.42]) k.block(u + e, v, 0.06, 0.06, 0, 0.5, OAK, L.wood); k.stop(u, v, 0.5); }

/** Surgeons: a granite front with half columns, three statues on the gable, and marks of bullets. */
function buildSurgeons(b, g, W) {
  const k = kit(b, g, W, SURGEONS), { block, P, Q } = k, H = 12.6, F = -1.6, R = rng(1916); k.pave(-17, 17, F, 0.1);
  k.house(0, F - 7.4, 33, 14.6, H, 9, 4, 3, L.classicBay, STO); block(0, F + 0.05, 33.4, 0.5, 0, 4.4, STO, G0); block(0, F + 0.12, 33.7, 0.7, 4.2, 4.6, PAL, P0);
  for (let i = 0; i < 9; i++) { const u = -14.8 + i * 3.7; if (i !== 4) k.bow(u, F + 0.33, 1, 0.85, 2.3, i % 3 === 1 ? WARM : DARK); k.win(u, 5.5, 8.4, F + 0.2, 0.72); k.win(u, 9.4, 11, F + 0.2, 0.62); }
  for (let i = 0; i < 10; i++) { const u = -16.65 + i * 3.7, p = P(u, F + 0.42); k.here(u, F + 0.42); lathe(b, ...p, [[0.42, 4.6], [0.42, 4.8], [0.34, 4.95], [0.3, 10.7], [0.44, 11], [0.46, 11.3]], 12, P0, PAL, 1, 3); }
  // the marks: small dark holes, most of them low on the columns
  for (let i = 0; i < 46; i++) { const n = Math.floor(R() * 10), u = -16.65 + n * 3.7, a = (R() - 0.5) * 2, y = 5 + R() ** 1.6 * 4.8; k.here(u, F + 0.4); egg(b, Q(u + Math.sin(a) * 0.32, y, F + 0.42 + Math.cos(a) * 0.32), [0.065, 0.065, 0.05], C('#2a2721'), L.white, 7, 5); }
  for (let i = 0; i < 26; i++) { const u = (R() - 0.5) * 32, y = 1.4 + R() * 2.6; k.here(u, F); egg(b, Q(u, y, F + 0.31), [0.06, 0.06, 0.03], C('#3a362e'), L.white, 7, 5); }
  block(0, F + 0.5, 34, 1.5, 11.3, 12.1, PAL, P0); sign(k, 'surgeons', -7.4, 7.4, 11.38, 12.02, F + 1.27); k.here(0, F - 0.2); b.prism(...P(0, F - 0.2), 13.4, 2.6, 12.1, 14.9, k.yaw, P0, PAL, L.slate, SLATE);
  const st = { top: 'long', topCol: '#a59d8c', skin: '#aea696', hairCol: '#a59d8c', bottomCol: '#a59d8c', shoeCol: '#a59d8c', shirtCol: '#a59d8c' }; k.figure({ kind: 'f' }, 0, 14.9, -0.8, 0, st); k.figure({ kind: 'm' }, -6.2, 12.3, -1, 0, st); k.figure({ kind: 'f' }, 6.2, 12.3, -1, 0, st);
  k.bow(0, F + 0.33, 1, 1.05, 2.5, C('#4a1d1a', 0.3), PAL); for (const u of [-1.7, 1.7]) { block(u, F + 0.6, 0.5, 0.6, 0, 3.3, PAL, P0); k.light(u * 2, 2.6, 1.2, 0.35); } block(0, F + 0.6, 4.4, 0.9, 3.75, 4.05, PAL, P0); for (const u of [-11, 11]) k.light(u, 3, 1.4, 0.35);
  { const p = P(0, F - 6); k.here(0, F - 6); b.cyl(...p, 14, 20, 0.06, 0.04, 8, L.white, PAL); ['#169b62', '#f4f1e6', '#ff883e'].forEach((c, i) => { const A = Q(0.06 + i * 0.6, 18.8, F - 6), B = Q(0.66 + i * 0.6, 18.8, F - 6), T = q => [q[0], 20, q[2]]; b.quad(A, B, T(B), T(A), FULL, L.white, C(c)); b.quad(B, A, T(A), T(B), FULL, L.white, C(c)); }); }
  plaque(b, g, W, 'surgeons', k, 7.4, 0.2); poster(b, g, W, k, -5.6, 0.2);
}
/** The Shelbourne: red brick, white frames, two round fronts and a roof of glass over the door. */
function buildShelbourne(b, g, W, make) {
  const k = kit(b, g, W, SHELBOURNE), { block, P, Q } = k, H = 18, F = -1.4, B = C('#c98d76'); k.pave(-20, 20, F, 0.1);
  k.house(0, F - 6, 39.6, 11.8, H, 12, 3, 5, L.brick, B); block(0, F + 0.05, 39.8, 0.4, 0, 3.7, SAND, L.white); for (const y of [3.7, 14, 17.6]) block(0, F + 0.14, 40.2, 0.7, y, y + 0.36, SAND, P0); block(0, F - 5.8, 40.2, 12.2, H, H + 0.6, SAND, P0);
  for (let i = 0; i < 12; i++) { const u = -18.1 + i * 3.29, bay = i === 1 || i === 2 || i === 9 || i === 10; if (i !== 5 && i !== 6) k.bow(u, F + 0.28, 1, 0.86, 1.9, WARM, PAL); if (!bay) for (const [a, e, s] of [[4.9, 7.4, 0.72], [8.6, 10.6, 0.62], [11.6, 13.2, 0.6], [15, 16.8, 0.6]]) { k.win(u, a, e, F + 0.06, s, SAND); if (a === 4.9) { block(u, F + 0.5, 2.1, 0.8, 4.35, 4.45, IRON, L.white); for (let q = 0; q < 9; q++) block(u - 1 + q * 0.25, F + 0.88, 0.04, 0.04, 4.45, 5.2, IRON, L.white); block(u, F + 0.88, 2.1, 0.06, 5.2, 5.26, IRON, L.white); } } }
  // the two round fronts
  for (const e of [-1, 1]) { const u = e * 13.15, p = P(u, F - 0.6); k.here(u, F - 0.6); b.cyl(...p, 3.9, H + 0.2, 2.9, 2.9, 20, L.white, SAND, 8, 4); for (let f = 0; f < 4; f++) for (let i = -1; i < 2; i++) { const a = i * 0.72, y = 4.9 + f * 3.45, q = (s, yy) => Q(u + Math.sin(a + s) * 2.94, yy, F - 0.6 + Math.cos(a + s) * 2.94); b.quad(q(-0.21, y), q(0.21, y), q(0.21, y + 2.1), q(-0.21, y + 2.1), [[0.1, 0.7], [0.9, 0.7], [0.9, 0.28], [0.1, 0.28]], L.pub, WHITE); } lathe(b, ...p, [[3.05, H], [3.05, H + 0.5], [2.6, H + 0.9], [0.05, H + 3]], 20, L.slate, SLATE, 5, 1); }
  // the door, its roof of glass and iron, lamps and a red carpet
  k.bow(0, F + 0.28, 1, 1.35, 2.35, WARM, PAL); block(0, F + 1.7, 7.2, 3.2, 3.55, 3.68, C('#8fb0b8', 0.8), L.white); block(0, F + 3.3, 7.4, 0.14, 3.4, 3.95, IRON, L.white); sign(k, 'shelbourne', -3.4, 3.4, 3.44, 3.92, F + 3.39); for (const u of [-3.4, 3.4]) { k.here(u, F + 3.1); b.cyl(...P(u, F + 3.1), 0, 3.5, 0.08, 0.06, 8, L.white, IRON); k.stop(u, F + 3.1, 0.3); }
  k.here(0, 0.5); b.poly(k.poly(-1.1, 1.1, F + 0.2, F + 3), 0.135, L.white, C('#7a1f24')); for (const u of [-2.1, 2.1]) { block(u, F + 0.7, 0.55, 0.55, 0.1, 1.1, PAL, P0); k.here(u, F + 0.7); egg(b, Q(u, 1.6, F + 0.7), [0.42, 0.6, 0.42], C('#3f6b3a'), L.leaves, 10, 7); k.stop(u, F + 0.7, 0.4); k.light(u, 2.7, 1.2, 0.28); }
  sign(k, 'shelbourne', -6, 6, 14.5, 15.0, F + 0.3); plaque(b, g, W, 'shelbourne', k, 6.4, 0.25); poster(b, g, W, k, -7.4, 0.2);
}
/** The small cemetery behind railings. */
function buildHuguenot(b, g, W, make) {
  const k = kit(b, g, W, HUGUENOT), { block } = k, R = rng(1693); k.tiles(-11.5, 11.5, -6.2, -0.4, 0.07, L.grass, C('#cfd8b8'), 4); k.shut(k.poly(-11.5, 11.5, -6.2, -0.35), 1); block(0, -6.05, 23, 0.35, 0, 3.4, GREY, L.rubble); for (const e of [-1, 1]) block(e * 11.35, -3.2, 0.35, 6, 0, 3.2, GREY, L.rubble);
  for (let i = 0; i < 15; i++) { const u = -9.8 + (i % 5) * 4.7 + (R() - 0.5) * 1.4, v = -5.1 + Math.floor(i / 5) * 1.6 + (R() - 0.5) * 0.5, h = 0.75 + R() * 0.5, w = 0.55 + R() * 0.25; if (Math.abs(u - 3) < 1.2 && v > -4) continue; block(u, v, w, 0.14, 0, h, GREY, G0); sign(k, 'stone', u - w / 2 + 0.03, u + w / 2 - 0.03, 0.12, h - 0.02, v + 0.08); k.here(u, v); b.cyl(...k.P(u, v), h, h + 0.02, w * 0.3, 0.1, 10, G0, GREY); }
  for (const [u, v, s, a] of [[-8, -4.6, 0.95, 1], [8.4, -5, 1.05, 0]]) make.tree(b, ...k.P(u, v), s, R, ...(a ? [L.autumn, ['#ffffff', '#ffd9a8']] : []));
  k.fence(-11.4, -0.2, -1.6, -0.2); k.fence(1.6, -0.2, 11.4, -0.2); for (const e of [-1, 1]) { block(e * 1.75, -0.2, 0.55, 0.55, 0, 2.7, PAL, G0); block(e * 1.75, -0.2, 0.75, 0.75, 2.7, 2.95, PAL, G0); } for (let i = -6; i <= 6; i++) block(i * 0.22, -0.2, 0.05, 0.05, 0.1, 2.3, IRON, L.white); block(0, -0.2, 3, 0.07, 1.1, 1.2, IRON, L.white); block(0, -0.2, 3, 0.07, 2.2, 2.3, IRON, L.white);
  block(4.6, -0.16, 2.5, 0.12, 0.75, 1.95, DK, G0); sign(k, 'names', 3.45, 5.75, 0.8, 1.9, -0.07); k.light(4.6, 2.4, 0.9, 0.4); k.light(-5, 1.6, -3.4, 0.5); plaque(b, g, W, 'huguenot', k, 7.4, 0.55);
}
/** Wolfe Tone before his wall of rough stones, which looks a little like Stonehenge; behind it the Famine group. */
function buildTone(b, g, W) {
  const k = kit(b, g, W, TONE), { block } = k; k.pave(-6, 6, -4, 3.4, L.paving, C('#d0c8ba'));
  [[-4.6, 4.7], [-3.3, 5.6], [-2.0, 5.1], [-0.7, 6.1], [0.6, 5.5], [1.9, 6], [3.2, 4.9], [4.5, 5.4]].forEach(([u, h], i) => { block(u, -0.9 - (i % 2) * 0.22, 1.12, 0.85, 0, h, i % 3 ? GREY : STO, G0); k.stop(u, -0.95, 0.75); }); block(0, 0.7, 2, 1.7, 0, 0.75, DK, G0); k.stop(0, 0.7, 1.15); k.figure({ kind: 'm', scale: 1.75 }, 0, 0.75, 0.7, 0, { top: 'coat', topCol: '#3f4a3c', skin: '#59614f', hairCol: '#333a30', bottomCol: '#434d3f' }); sign(k, 'tone', -0.95, 0.95, 0.3, 0.54, 1.56);
  const thin = { top: 'long', topCol: '#39382f', skin: '#4c4a3f', patCol: '#39382f', hairCol: '#2d2c26', bottomCol: '#33322b' }; k.figure({ kind: 'f', scale: 1.15 }, -1.4, 0.12, -2.6, PI - 0.5, thin); k.figure({ kind: 'm', scale: 1.2, clip: 'sit' }, 0.2, 0.12, -2.5, PI, thin); block(0.2, -2.02, 0.8, 0.56, 0.12, 0.64, GREY, G0); k.figure({ kind: 'f', scale: 0.8 }, 1.5, 0.12, -2.7, PI + 0.6, thin); for (const u of [-1.4, 0.2, 1.5]) k.stop(u, -2.6, 0.5); k.light(0, 3, 2.4, 0.5); k.light(0, 1.8, -3.4, 0.4); plaque(b, g, W, 'tone', k, 3.3, -3.3, PI);
}
/** Three women of bronze with a thread, sitting in a round fountain. */
function buildFates(b, g, W) {
  const k = kit(b, g, W, FATES), { P, Q } = k; k.here(0, 0); lathe(b, ...P(0, 0), [[3.5, 0], [3.5, 0.5], [3.2, 0.55], [3.15, 0.35]], 28, G0, PAL, 9, 0.5); b.poly(Array.from({ length: 24 }, (_, i) => { const a = -i / 24 * 6.283; return P(Math.cos(a) * 3.15, Math.sin(a) * 3.15); }), 0.4, L.white, WATER); k.stop(0, 0, 3.65); lathe(b, ...P(0, 0), [[1.9, 0], [1.7, 0.5], [1.5, 0.95], [0.02, 0.96]], 14, L.rubble, GREY, 4, 0.7);
  const cast = { top: 'long', topCol: '#3f5a4c', skin: '#5a7564', patCol: '#3f5a4c', hairCol: '#33493d', bottomCol: '#3b5447', shoeCol: '#3b5447', shirtCol: '#3f5a4c' }; [[-0.95, 0.35, -0.45], [0, 0.7, 0], [0.95, 0.35, 0.45]].forEach(([u, v, t], i) => k.figure({ kind: 'f', scale: i === 1 ? 1.4 : 1.25 }, u, 0.95, v - 0.3, t, { ...cast, hair: ['long', 'buns', 'waves'][i] }));
  k.here(0, 0.8); rod(b, Q(-1.1, 1.75, 0.6), Q(0, 1.95, 0.85), 0.018, GOLD, 5); rod(b, Q(0, 1.95, 0.85), Q(1.1, 1.75, 0.6), 0.018, GOLD, 5); k.light(0, 2.2, 2.6, 0.55); plaque(b, g, W, 'fates', k, 4.6, 1.6);
}
/** The Trust: homes for workers, five floors of red brick with gables and small green domes. */
function buildTrust(b, g, W) {
  const k = kit(b, g, W, TRUST), { block, P } = k, H = 15, F = -0.6; k.house(0, F - 5.9, 41.6, 11.6, H, 14, 4, 5, L.brick, BRICK); k.roof(0, F - 5.9, 41.6, 11.6, H, H + 3.6, true, BRICK); for (const y of [2.95, 11.9]) block(0, F + 0.05, 41.9, 0.35, y, y + 0.3, PAL, P0);
  for (let i = 0; i < 14; i++) { const u = -19.3 + i * 2.97; if (i % 7 === 3) { k.bow(u, F + 0.03, 1, 0.8, 1.95, WARM, PAL); k.light(u, 2.4, 0.9, 0.3); } else k.win(u, 0.95, 2.6, F, 0.62, PAL); for (let f = 1; f < 5; f++) k.win(u, 0.85 + f * 2.95, 2.55 + f * 2.95, F, 0.55, PAL); }
  for (const u of [-14.9, 0, 14.9]) { block(u, F + 0.02, 6.2, 0.3, H - 0.1, H + 1.1, BRICK, L.brick); k.here(u, F - 0.8); b.prism(...P(u, F - 0.8), 6.6, 2.2, H + 1.1, H + 4.3, k.yaw, L.brick, BRICK, L.slate, SLATE); k.win(u, H - 0.2, H + 1.7, F + 0.33, 0.5, PAL); k.face([u - 0.75, u + 0.75, F + 0.35], H + 2, H + 3.1, 0, 1, sideUV('shield'), L.greenside); }
  for (const u of [-7.4, 7.4]) { const p = P(u, F - 2.6); k.here(u, F - 2.6); lathe(b, ...p, [[1.5, H], [1.5, H + 3.4], [1.75, H + 3.5], [1.7, H + 3.7]], 12, L.brick, BRICK, 4, 1.2); lathe(b, ...p, [[1.6, H + 3.7], [1.5, H + 4.5], [0.9, H + 5.4], [0.2, H + 5.8], [0.03, H + 7]], 14, L.copper, WHITE, 3, 1); } for (const u of [-18.5, -4, 4, 18.5]) block(u, F - 6, 1.3, 0.9, H + 2.8, H + 5.2, BRICK, L.brick);
  sign(k, 'trust', -4.4, 4.4, 2.5, 3.2, F + 0.24); plaque(b, g, W, 'trust', k, 3.2, -0.15);
}
/** The open side of St Patrick's Park: lawns, a fountain, and the stone that tells of the well. */
function buildParkside(b, g, W, make) {
  const k = kit(b, g, W, PARKSIDE), { block, P } = k, R = rng(1904), [a, e, V] = PARKSIDE.box; k.lawn(a, e, V, 0); k.pave(-2, 2, V, 0.1); k.pave(-17.8, -15.4, V, 0.1); k.pave(a + 3, e - 3, -12.6, -9.9); { const o = P(0, -11.2); k.here(0, -11.2); b.poly(Array.from({ length: 20 }, (_, i) => { const t = -i / 20 * 6.283; return [o[0] + Math.cos(t) * 5.6, o[1] + Math.sin(t) * 5.6]; }), 0.125, L.paving, WHITE, 3); g.fillCircle(...o, 5.6, i => { g.h[i] = 12; });
    lathe(b, ...o, [[2.7, 0], [2.7, 0.55], [2.4, 0.6], [2.35, 0.35]], 24, G0, PAL, 7, 0.5); b.poly(Array.from({ length: 20 }, (_, i) => { const t = -i / 20 * 6.283; return [o[0] + Math.cos(t) * 2.35, o[1] + Math.sin(t) * 2.35]; }), 0.42, L.white, WATER); lathe(b, ...o, [[0.5, 0.3], [0.3, 0.7], [0.26, 1.5], [1.15, 1.85], [1.2, 2], [0.3, 1.95], [0.22, 2.6], [0.55, 2.8], [0.02, 3.2]], 16, P0, PAL, 3, 2); k.stop(0, -11.2, 2.85); }
  for (const [u0, u1] of [[a, -17.8], [-15.4, -2], [2, e]]) k.fence(u0, -0.1, u1, -0.1); for (const u of [-18.1, -15.1, -2.4, 2.4]) { block(u, -0.1, 0.6, 0.6, 0, 2, PAL, G0); k.here(u, -0.1); b.ball(...k.Q(u, 2.25, -0.1), 0.28, G0, PAL, 1, 12, 8); k.stop(u, -0.1, 0.45); }
  const cols = [['#c8352f', '#e8b53a'], ['#e8e4d8', '#7a4aa0'], ['#e0567f', '#f0e0a0'], ['#e8b53a', '#c8352f']]; [[-9.5, -5.2], [9.5, -5.2], [-9.5, -17], [9.5, -17]].forEach(([u, v], n) => { k.here(u, v); b.poly(k.poly(u - 4.5, u + 4.5, v - 0.9, v + 0.9), 0.14, L.white, C('#3a2c20')); for (let i = 0; i < 54; i++) { const p = k.Q(u - 4.2 + (i % 18) * 0.495, 0.24, v - 0.6 + Math.floor(i / 18) * 0.6); egg(b, p, [0.19, 0.12, 0.19], C('#3f6b3a'), L.white, 6, 4); egg(b, [p[0], 0.4, p[2]], [0.1, 0.08, 0.1], C(cols[n][i % 2]), L.white, 6, 4); } g.fillPoly(k.poly(u - 4.6, u + 4.6, v - 1, v + 1), i => { g.walk[i] = 0; }); });
  for (const [u, v, s, au] of [[-28, -5, 1.2, 1], [-22, -17, 1.25, 0], [18, -5, 1.15, 1], [27, -16, 1.3, 0], [29, -4.5, 1.1, 1]]) k.tree(make, R, u, v, s, au); for (const u of [-6.5, 6.5]) { k.sit(make, u, -8.7, 0); k.sit(make, u, -13.8, PI); } for (const u of [-3, 3]) k.lamp(make, u, -2.4); k.lamp(make, -20, -8.8); k.lamp(make, 20, -8.8);
  // the stone at the place of the well
  block(-20.4, -4, 1.1, 0.4, 0, 1.45, GREY, G0); k.here(-20.4, -4); for (const [w, h, y] of [[0.12, 0.8, 0.45], [0.55, 0.12, 0.85]]) block(-20.4, -3.78, w, 0.06, y, y + h, PAL, G0); lathe(b, ...P(-20.4, -2.9), [[0.75, 0], [0.75, 0.4], [0.55, 0.42], [0.52, 0.2]], 14, L.rubble, GREY, 3, 0.4); b.poly(Array.from({ length: 12 }, (_, i) => { const t = -i / 12 * 6.283, o = P(-20.4, -2.9); return [o[0] + Math.cos(t) * 0.52, o[1] + Math.sin(t) * 0.52]; }), 0.26, L.white, WATER); k.stop(-20.4, -3.4, 1); plaque(b, g, W, 'well', k, -18.6, -1.5);
}
/** The palace of the children at the top of the park. */
function buildPlay(b, g, W) {
  const k = kit(b, g, W, PLAYCENTRE), { block, P, Q } = k, H = 9.6, F = -1.2, B = C('#c48a72'); k.pave(-25, 25, F, 0.1); for (const [u, w, h] of [[0, 13, H + 1.6], [-14.6, 16.6, H], [14.6, 16.6, H]]) { k.house(u, F - 6.2 + (u ? -0.5 : 0), w, 12, h, Math.round(w / 3), 4, 3, L.brick, B); block(u, F - 0.35 + (u ? -0.35 : 0.05), w + 0.3, 0.7, h - 0.5, h + 0.2, PAL, P0); block(u, F - 0.3 + (u ? -0.35 : 0), w + 0.1, 0.6, 0, 0.8, PAL, G0); k.roof(u, F - 6.6, w, 11, h + 0.2, h + 3.2, true, B); }
  for (const e of [-1, 1]) for (let i = 0; i < 5; i++) { const u = e * (8 + i * 3.3), v = F - 0.68; k.win(u, 1.4, 3.6, v, 0.85, PAL); k.win(u, 5.2, 7.8, v, 0.85, PAL); block(u + e * 1.65, v + 0.1, 0.5, 0.3, 0.8, H - 0.5, PAL, P0); } for (const u of [-4.2, 4.2]) { k.win(u, 1.4, 3.8, F - 0.18, 0.9, PAL); k.win(u, 6, 8.8, F - 0.18, 0.9, PAL); } k.win(0, 6, 8.8, F - 0.18, 1.1, PAL);
  k.bow(0, F - 0.17, 1, 1.35, 2.6, WARM, PAL); for (const e of [-1, 1]) { k.here(e * 2.1, F + 0.4); b.cyl(...P(e * 2.1, F + 0.35), 0.1, 4.3, 0.26, 0.22, 12, P0, PAL, 1, 2); k.stop(e * 2.1, F + 0.35, 0.4); k.light(e * 3.4, 2.6, 0.9, 0.35); } block(0, F + 0.2, 5.4, 1.1, 4.3, 4.65, PAL, P0); sign(k, 'play', -2.5, 2.5, 4.75, 5.45, F - 0.14);
  block(0, F - 0.4, 6.6, 0.9, H + 1.6, H + 4.4, B, L.brick); k.here(0, F - 0.4); b.prism(...P(0, F - 0.4), 7.2, 1.3, H + 4.4, H + 6.2, k.yaw, P0, PAL, L.slate, SLATE); k.face([-1.15, 1.15, F + 0.08], H + 1.9, H + 4.2, 0, 1, sideUV('clock'), L.greenside); for (const e of [-1, 1]) { const p = P(e * 5.4, F - 3); k.here(e * 5.4, F - 3); lathe(b, ...p, [[1.3, H + 1.6], [1.3, H + 4.6], [1.6, H + 4.8], [1.5, H + 5]], 12, P0, PAL, 4, 1.2); lathe(b, ...p, [[1.45, H + 5], [1.35, H + 5.8], [0.8, H + 6.6], [0.15, H + 7], [0.02, H + 8.4]], 14, L.copper, WHITE, 3, 1); }
  for (const u of [-15, 15]) k.light(u, 2.6, 1.6, 0.35); plaque(b, g, W, 'iveagh', k, 6.4, 0.5);
}
/** Marsh's Library: a gate with battlements, a small garden with steps, the old brick house. */
function buildMarsh(b, g, W, make) {
  const k = kit(b, g, W, MARSH), { block, P } = k; k.lawn(-13, 13, -7, 0); k.pave(-1.7, 1.7, -7.6, 0.1); k.house(0, -11.6, 25.6, 8.2, 7.6, 7, 2, 2, L.brick, C('#c48a72')); k.roof(0, -11.6, 25.6, 8.2, 7.6, 10.6, true, GREY); block(0, -7.4, 25.8, 0.35, 0, 0.7, GREY, G0); for (const e of [-1, 1]) for (let i = 0; i < 7; i++) block(e * (12.6 - (i % 2) * 0.12), -7.4, 0.8, 0.4, 0.7 + i * 1, 1.6 + i * 1, PAL, P0);
  for (let i = 0; i < 6; i++) { const u = [-10.4, -7, -3.6, 3.6, 7, 10.4][i]; k.win(u, 1.4, 3.2, -7.46, 0.7, PAL); k.win(u, 4.7, 6.7, -7.46, 0.7, PAL); } k.win(0, 4.7, 6.7, -7.46, 0.7, PAL); for (let i = 0; i < 3; i++) block(0, -6.4 - i * 0.35, 3, 0.36, 0, 0.16 + i * 0.05, PAL, G0); block(0, -7.3, 2.3, 0.36, 0, 3.1, PAL, P0); block(0, -7.08, 1.5, 0.1, 0.1, 2.6, C('#23372c', 0.2), L.wood); block(0, -7.05, 0.05, 0.12, 0.1, 2.6, IRON, L.white); sign(k, 'marsh', -1.9, 1.9, 3.35, 3.88, -7.18);
  // the wall and its gate
  for (const e of [-1, 1]) { block(e * 7.9, -0.35, 10.2, 0.5, 0, 1.5, GREY, L.rubble); k.shut(k.poly(Math.min(e * 2.8, e * 13), Math.max(e * 2.8, e * 13), -0.6, -0.1), 1); block(e * 2.15, -0.35, 1.3, 1, 0, 3.4, GREY, L.rubble); k.shut(k.poly(Math.min(e * 1.5, e * 2.8), Math.max(e * 1.5, e * 2.8), -0.85, 0.15), 3); k.merlons(e * 7.9, -0.35, 10.2, 0.5, 1.5, 0.45, GREY); } block(0, -0.35, 5.6, 1, 3.0, 4, GREY, L.rubble); k.merlons(0, -0.35, 5.6, 1, 4, 0.55, GREY); sign(k, 'marsh', -1.55, 1.55, 3.3, 3.75, 0.17);
  const R = rng(1707); for (const [u, s, a] of [[-8.6, 0.95, 1], [9, 1.05, 0]]) k.tree(make, R, u, -3.8, s, a); k.light(0, 2.4, -5.4, 0.55); k.light(0, 2.4, 1.4, 0.4); k.light(-7, 2.4, -6, 0.35); k.light(7, 2.4, -6, 0.35); plaque(b, g, W, 'marsh', k, 3.7, 0.4); const [x, z] = g.nearestWalkable(...P(0, -5), 3); W.marsh = { pos: [x, z], yaw: k.yaw };
}
/** St Werburgh's: the front of a rich church, a square tower that has lost its spire. */
function buildWerburgh(b, g, W) {
  const k = kit(b, g, W, WERBURGH), { block, P } = k, H = 8.6, F = -1; k.pave(-9.5, 9.5, F, 0.1); k.house(0, F - 10.2, 18.6, 20, H, 5, 6, 2, L.classicBay, GREY); k.roof(0, F - 10.2, 18.6, 20, H, H + 3, false, GREY); block(0, F + 0.02, 18.8, 0.4, 0, H, GREY, G0); for (const u of [-8.8, -3.1, 3.1, 8.8]) { block(u, F + 0.35, 0.9, 0.4, 0, H - 0.8, PAL, P0); block(u, F + 0.35, 1.15, 0.55, H - 1.15, H - 0.8, PAL, P0); } block(0, F + 0.35, 19, 0.9, H - 0.8, H, PAL, P0);
  k.bow(0, F + 0.24, 1, 1.25, 2.6, C('#4a1d1a', 0.3), PAL); for (const u of [-6, 6]) { k.bow(u, F + 0.24, 1, 0.8, 1.9, DARK, PAL); k.win(u, 4.9, 6.9, F + 0.22, 0.7, PAL); } k.win(0, 5.3, 7.2, F + 0.22, 0.9, PAL); sign(k, 'werburgh', -2.7, 2.7, 4.2, 4.85, F + 0.25);
  block(0, F - 2.6, 6, 5.4, H, H + 5.6, GREY, G0); block(0, F - 2.6, 6.5, 5.9, H + 5.6, H + 6.1, PAL, P0); k.bow(0, F + 0.12, 1, 0.8, H + 2.6, DARK, PAL); for (const e of [-1, 1]) for (const f of [0.1, -5.3]) { block(e * 2.9, F + f, 0.5, 0.5, H + 6.1, H + 7.2, PAL, P0); }
  k.light(-3.4, 2.8, 1.6, 0.2); plaque(b, g, W, 'werburgh', k, 4.4, 0.2);
}
/** The cottage of the park keeper in the corner of the Green. */
function buildLodge(b, g, W) {
  const k = kit(b, g, W, LODGE), { block, P } = k, B = C('#a98470'); k.house(0, -0.4, 5.6, 4.2, 3, 3, 2, 1, L.brick, B); k.roof(0, -0.4, 5.6, 4.6, 3, 5.6, true, B); k.house(-1.3, 1.9, 2.3, 1.3, 3, 1, 1, 1, L.brick, B); k.roof(-1.3, 1.8, 2.3, 1.7, 3, 4.7, false, B); block(1.7, -0.6, 0.7, 0.6, 4.2, 6.6, B, L.brick); block(1.7, -0.6, 0.9, 0.8, 6.6, 6.8, PAL, P0);
  block(-1.3, 2.62, 1.15, 0.14, 0, 2.3, PAL, P0); block(-1.3, 2.68, 0.85, 0.12, 0.05, 2.1, C('#2d5a44', 0.25), L.wood); k.win(1.2, 0.95, 2.2, 1.72, 0.55, PAL); k.pave(-2, -0.6, 2.6, 4.6); for (const u of [0.1, 0.9, 1.7, 2.4]) { k.here(u, 2.2); egg(b, k.Q(u, 0.25, 2.2), [0.42, 0.34, 0.32], C('#3f6b3a'), L.leaves, 8, 6); egg(b, k.Q(u, 0.52, 2.35), [0.11, 0.09, 0.1], C(u > 1 ? '#e0567f' : '#f0e0a0'), L.white, 6, 4); } g.fillPoly(k.poly(-0.1, 2.8, 1.7, 2.6), i => { g.walk[i] = 0; }); k.light(-0.2, 2.3, 3.3, 0.4); plaque(b, g, W, 'lodge', k, 0.6, 3.4);
}
export function buildGreenside(b, g, W, make) { buildLodge(b, g, W); buildSurgeons(b, g, W); buildShelbourne(b, g, W, make); buildHuguenot(b, g, W, make); buildTone(b, g, W); buildFates(b, g, W); buildTrust(b, g, W); buildParkside(b, g, W, make); buildPlay(b, g, W); buildMarsh(b, g, W, make); buildWerburgh(b, g, W); }
