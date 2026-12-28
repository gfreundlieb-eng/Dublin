// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// Thomas Street and James's Street, the way to the Storehouse: John's Lane Church with its steeple, the Liberty Market, St Catherine's
// where Robert Emmet died, the gate of the brewery, St James's Church, a church with a spire of glass and the old fountain with
// four sundials. All smaller than in reality; plots: layout.js. What one does here: pilgrim.js. Sources: evidence/door.md, iteration 93.
import { C, WHITE } from './builder.js';
import { L } from './textures.js';
import { marketStall } from './sites.js';
import { siteUV } from './sitesart.js';
import { libUV } from './libertiesart.js';
import { kit, plaque } from './places.js';
import { lathe } from './courts.js';
import { rod, egg } from './green.js';
import { rng } from './math.js';
import { JOHNS, LIBERTY, CATHERINE, BREWHOUSE, STJAMES, SPIRE_CHURCH, LAPS } from './layout.js';

const GREY = C('#aaa598'), PAL = C('#d3ccbb'), DK = C('#7d786c'), SAND = C('#c0846c'), SLATE = C('#6b7178'), STO = C('#c3bba9'), GRANITE = C('#9d9a92'), IRON = C('#15171b', 0.3), BR = C('#bd8f80'), WARM = C('#ffcc80'), BULB = C('#fff3c4'), STEEL = C('#cfd6da', 0.8), P0 = L.portland, G0 = L.granite, FULL = [[0, 1], [1, 1], [1, 0], [0, 0]];
const kitOf = (b, g, W, at) => { const k = kit(b, g, W, at); k.sign = (n, u0, u1, y0, y1, v, f = 1, col = WHITE) => k.face([u0, u1, v], y0, y1, 0, f, libUV(n), L.liberty, col); k.pic = (n, u0, u1, y0, y1, v, f = 1, col = WHITE) => k.face([u0, u1, v], y0, y1, 0, f, siteUV(n), L.sites, col); return k; };
/** The blue tile with the yellow shell on a post, and an arrow: this way. */
function waymark(b, g, W, x, z, yaw, back = false) { const k = kitOf(b, g, W, { at: [x, z], yaw }); k.here(0, 0); b.cyl(x, z, 0, 2.15, 0.045, 0.045, 8, L.white, IRON); k.block(0, 0, 1.3, 0.05, 1.62, 2.12, C('#1f4f9c'), L.white); const uv = libUV('way'), m = back ? [uv[1], uv[0], uv[3], uv[2]] : uv; k.face([-0.64, 0.64, 0.03], 1.63, 2.11, 0, 1, m, L.liberty); k.face([-0.64, 0.64, -0.03], 1.63, 2.11, 0, -1, back ? uv : [uv[1], uv[0], uv[3], uv[2]], L.liberty); k.stop(0, 0, 0.25); }

/** John's Lane Church: a tower over the door, twelve apostles round it, the tallest steeple of the city. */
function buildJohns(b, g, W, make) {
  const k = kitOf(b, g, W, JOHNS), { block, P, Q, peak } = k, T = -5; k.pave(-13, 13, -34, 0);
  k.house(0, -21.5, 14.6, 25, 12.6, 5, 9, 1, L.gothic, GREY); k.roof(0, -21.5, 14.6, 25, 12.6, 19.6, false, GREY); for (const e of [-1, 1]) { k.house(e * 9.6, -22, 4.8, 23, 6.4, 2, 8, 1, L.gothic, GREY); k.roof(e * 9.6, -22, 4.8, 23, 6.4, 9.2, false, GREY); }
  block(0, -9.2, 15, 0.8, 0, 12.6, GREY, G0); for (const e of [-1, 1]) { k.pic('lancet', e * 5.5 - 0.85, e * 5.5 + 0.85, 5.4, 10.6, -8.76); block(e * 5.5, -8.75, 3, 0.2, 4.7, 5, SAND, P0); k.door(e * 9.6, -10.4, 1, 1.7, 2.6); peak(e * 7.5, -9.2, 11.6, 18, 0.62, SAND); }
  // the tower: buttresses on the corners, bands of red stone, the door in its foot
  block(0, T, 7.4, 7.4, 0, 27, GREY, G0); for (const y of [4.9, 11.7, 16.7, 20.4, 26.6]) block(0, T, 7.8, 7.8, y, y + 0.42, SAND, P0); for (const a of [-1, 1]) for (const e of [-1, 1]) { block(a * 3.7, T + e * 3.7, 1.3, 1.3, 0, 20.4, GREY, G0); block(a * 3.7, T + e * 3.7, 1.05, 1.05, 20.4, 27, GREY, G0); peak(a * 3.7, T + e * 3.7, 27, 33.5, 0.52, SAND); }
  const F = T + 3.74; k.door(0, F, 1, 2.6, 3); block(0, F + 0.02, 5.6, 0.3, 4.5, 4.9, SAND, P0); k.sign('johns', -2.9, 2.9, 5.42, 5.86, F + 0.12); k.pic('lancet', -1.7, 1.7, 6.3, 11.4, F + 0.02); for (const f of [2, -2]) { const o = Math.sign(f) * 3.74; k.face([T - 1.2, T + 1.2, o], 12.3, 16.2, 0, f, siteUV('lancet'), L.sites); } k.pic('rose', -1.9, 1.9, 12.4, 16.2, F + 0.02);
  // the apostles in their niches: three on every side
  for (const f of [1, -1, 2, -2]) for (const a of [-1.9, 0, 1.9]) { const q = Math.abs(f) === 1, e = Math.sign(f), S = (w, y, out) => q ? Q(a + w, y, T + e * (3.74 + out)) : Q(e * (3.74 + out), y, T + a + w); k.here(0, T); if (q) k.face([a - 0.72, a + 0.72, T + e * 3.77], 17.2, 20.3, 0, f, FULL, L.white, C('#4b463d')); else k.face([T + a - 0.72, T + a + 0.72, e * 3.77], 17.2, 20.3, 0, f, FULL, L.white, C('#4b463d')); const [x, , z] = S(0, 0, 0.3); lathe(b, x, z, [[0.36, 17.15], [0.34, 17.5], [0.27, 18.5], [0.3, 18.95], [0.24, 19.2], [0.09, 19.32]], 10, P0, PAL, 1, 1); egg(b, S(0, 19.5, 0.3), [0.17, 0.21, 0.17], PAL, L.white, 9, 7); for (const s of [-1, 1]) rod(b, S(s * 0.27, 19, 0.3), S(s * 0.08, 18.5, 0.56), 0.08, PAL, 6); }
  for (const f of [1, -1, 2, -2]) for (const a of [-1.55, 1.55]) { const o = (Math.abs(f) === 1 ? T : 0) + Math.sign(f) * 3.76, m = (Math.abs(f) === 1 ? 0 : T) + a; k.face([m - 0.95, m + 0.95, o], 21.2, 26.3, 0, f, siteUV('lancet'), L.sites, C('#a5a198')); }
  k.here(0, T); b.pyramid(...P(0, T), 7, 7, 27, 47, k.yaw, G0, C('#8f8b80')); for (const [y, w] of [[31.5, 5.75], [36.5, 4], [41.5, 2.25]]) block(0, T, w, w, y, y + 0.34, SAND, P0); { const p = P(0, T); b.cyl(...p, 46.4, 49.4, 0.07, 0.05, 6, L.white, IRON); block(0, T, 1.1, 0.1, 48.3, 48.45, IRON, L.white); } for (const f of [1, -1, 2, -2]) { const q = Math.abs(f) === 1, e = Math.sign(f); block(q ? 0 : e * 3.1, q ? T + e * 3.1 : T, 1.3, 1.3, 27, 29.4, GREY, G0); k.here(0, T); b.pyramid(...P(q ? 0 : e * 3.1, q ? T + e * 3.1 : T), 1.6, 1.6, 29.4, 32, k.yaw, L.slate, SLATE); }
  k.shut(k.poly(-4.4, 4.4, T - 4.4, T + 4.4), 27); k.shut(k.poly(-7.5, 7.5, -34, -8.8), 14); k.fence(-12.8, -0.35, -3, -0.35); k.fence(3, -0.35, 12.8, -0.35); for (const e of [-1, 1]) { k.lamp(make, e * 3.6, -0.7); k.light(e * 9.6, 3, -8, 0.17); k.light(e * 4.2, 13, -1.4, 0.21); } k.tree(make, rng(1874), -10, -5, 1, 1); k.tree(make, rng(1895), 10.4, -5.4, 1.05, 0); k.light(0, 3.4, 0.6, 0.34); plaque(b, g, W, 'johnslane', k, -4.4, 0.7);
}

const STALLS = [[-1, -5.2, 'fruit'], [-1, -10, 'veg'], [-1, -14.8, 'roses'], [1, -5.2, 'roses'], [1, -10, 'fruit'], [1, -14.8, 'veg']];
/** The Liberty Market: a yard with six stalls, a painted wall and strings of lamps. */
function buildMarketYard(b, g, W) {
  const k = kitOf(b, g, W, LIBERTY), { block, Q } = k; k.pave(-14, 14, -20, 0.02, L.cobble); k.house(0, -18.9, 28, 2.2, 7.4, 9, 1, 2, L.brickBay, BR);
  block(0, -17.7, 15, 0.12, 0.7, 6.6, PAL, P0); k.sign('mural', -7.3, 7.3, 0.85, 6.45, -17.62); for (const e of [-1, 1]) { block(e * 13.75, -9.4, 0.5, 18, 0, 4.4, BR, L.brick); block(e * 13.75, -9.4, 0.7, 18.2, 4.4, 4.65, PAL, P0); k.shut(k.poly(e * 13.75 - 0.3, e * 13.75 + 0.3, -18.6, -0.4), 5); block(e * 7, -0.35, 0.7, 0.7, 0, 5.8, BR, L.brick); block(e * 7, -0.35, 0.95, 0.95, 5.8, 6.1, PAL, P0); k.here(e * 7, -0.35); b.ball(...Q(e * 7, 6.4, -0.35), 0.3, L.white, BULB, 1.1, 12, 8); k.stop(e * 7, -0.35, 0.5); block(e * 10.4, -0.35, 6.4, 0.4, 0, 1.1, BR, L.brick); k.shut(k.poly(e * 10.4 - 3.3, e * 10.4 + 3.3, -0.6, -0.1), 1); }
  block(0, -0.35, 13.3, 0.16, 4.3, 5.6, C('#a3242b'), L.white); k.sign('market', -6.6, 6.6, 4.35, 5.55, -0.25); k.sign('market', -6.6, 6.6, 4.35, 5.55, -0.45, -1);
  for (const v of [-3.4, -7.6, -12.4, -16]) string(b, Q(-13.7, 4.9, v), Q(13.7, 4.9, v), 0.9, 26); k.light(0, 3.4, -5, 0.6); k.light(0, 3.4, -13, 0.6); k.light(-4, 3, -16.4, 0.25); k.light(4, 3, -16.4, 0.25); k.light(0, 3.6, 1, 0.21);
}
/** The stalls themselves: after those of Grafton Street and Moore Street. The first one is Dolores's (pilgrim.js). */
export function libertyStalls(b, g, W) { const k = kitOf(b, g, W, LIBERTY), R = rng(1973); W.liberty = W.stalls.length; for (const [e, v, kind] of STALLS) marketStall(b, g, W, k.P(e * 9, v), k.yaw - e * Math.PI / 2, kind, R); }
/** A string of small lamps that hangs from p to q. */
function string(b, p, q, sag, n) { const at = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t - Math.sin(t * Math.PI) * sag, p[2] + (q[2] - p[2]) * t]; b.at((p[0] + q[0]) / 2, (p[2] + q[2]) / 2); for (let i = 0; i < 8; i++) rod(b, at(i / 8), at((i + 1) / 8), 0.013, IRON, 4); for (let i = 1; i < n; i++) { const a = at(i / n); b.ball(a[0], a[1] - 0.06, a[2], 0.055, L.white, BULB, 1.25); } }

/** St Catherine's: a front of granite like a temple. Robert Emmet died in the street before it. */
function buildCatherine(b, g, W, make) {
  const k = kitOf(b, g, W, CATHERINE), { block, P, Q } = k, V = -5, H = 12.4; k.pave(-17, 17, -28, 0); k.lawn(-17, -12.6, -26, -3.2); k.lawn(12.6, 17, -26, -0.8);
  k.house(0, V - 11, 24, 21, H, 7, 6, 2, L.classicBay, STO); k.roof(0, V - 11, 24, 21, H, H + 4, false, GREY); block(0, V - 0.3, 24.4, 0.7, 0, H, C('#b4aea1'), G0); block(0, V - 0.2, 24.8, 1.1, 0, 0.9, GRANITE, G0); block(0, V - 0.1, 25, 1.3, H - 1, H + 0.1, PAL, P0); block(0, V + 0.05, 25.6, 1.8, H + 0.1, H + 0.5, STO, P0);
  k.here(0, V); b.prism(...P(0, V + 0.2), 12.6, 1.7, H + 0.5, H + 4.1, k.yaw, P0, PAL, L.slate, SLATE); for (const u of [-5.2, -2.2, 2.2, 5.2]) { k.here(u, V); lathe(b, ...P(u, V + 0.45), [[0.62, 0.9], [0.52, 1.15], [0.5, 4], [0.42, H - 1.7], [0.5, H - 1.55], [0.62, H - 1.2], [0.62, H - 1]], 16, P0, PAL, 1, 3); } for (const u of [-11.7, -8.4, 8.4, 11.7]) block(u, V + 0.2, 0.95, 0.4, 0.9, H - 1, PAL, P0);
  k.bow(0, V + 0.12, 1, 1.25, 3, C('#5a3523', 0.2)); block(0, V + 0.3, 0.07, 0.08, 0.2, 4.1, IRON, L.white); k.sign('catherine', -4.6, 4.6, H - 0.9, H - 0.12, V + 0.58); k.sign('lit', -1.25, 1.25, 5.8, 10.2, V + 0.1); for (const e of [-1, 1]) { k.sign('dim', e * 3.7 - 0.72, e * 3.7 + 0.72, 1.7, 4.5, V + 0.1); k.sign('lit', e * 3.7 - 0.72, e * 3.7 + 0.72, 6.6, 9.7, V + 0.1); for (const u of [6.85, 10.05]) { k.sign(u > 8 ? 'lit' : 'dim', e * u - 0.85, e * u + 0.85, 1.7, 4.8, V + 0.1); k.sign('dim', e * u - 0.85, e * u + 0.85, 6.6, 9.9, V + 0.1); } }
  // the short square tower that never got its spire
  block(8.6, V - 6, 5.8, 5.8, H, H + 6.6, GREY, G0); block(8.6, V - 6, 6.3, 6.3, H + 6.6, H + 7.1, PAL, P0); for (const f of [1, -1, 2, -2]) { const q = Math.abs(f) === 1, e = Math.sign(f), o = (q ? V - 6 : 8.6) + e * 2.94, m = q ? 8.6 : V - 6; k.face([m - 0.9, m + 0.9, o], H + 2.6, H + 5.7, 0, f, libUV('dim'), L.liberty); }
  // the stone for Emmet
  block(-14.6, -1.7, 3.6, 1.5, 0, 0.34, GRANITE, G0); block(-14.6, -1.8, 2.9, 0.5, 0.34, 1.75, C('#55585a', 0.35), G0); k.sign('emmet', -15.95, -13.25, 0.46, 1.66, -1.54); for (const u of [-15.9, -13.3]) { k.here(u, -1.2); b.cross(...Q(u, 0.66, -1.25), 0.62, L.flowers, C('#ffd0d8'), 2, u); } k.shut(k.poly(-16.4, -12.8, -2.4, -1), 2); k.light(-14.6, 1.5, 0.5, 0.34);
  k.shut(k.poly(-12.6, 12.6, -28, V + 0.9), 15); k.fence(-12.6, -0.35, -2.8, -0.35); k.fence(2.8, -0.35, 16.8, -0.35); for (const e of [-1, 1]) { block(e * 3, -0.35, 0.6, 0.6, 0, 2.2, PAL, G0); k.here(e * 3, -0.35); b.ball(...Q(e * 3, 2.45, -0.35), 0.25, G0, PAL, 1, 12, 8); k.light(e * 7, 3.4, -1.2, 0.29); k.light(e * 4, 8, -2.4, 0.17); } k.light(0, 3.2, -2, 0.38); const R = rng(1769); k.tree(make, R, 14.8, -4, 1.1, 1); k.tree(make, R, -14.9, -8, 1.15, 0); k.lamp(make, -8, -2); k.lamp(make, 8, -2); k.shut(k.poly(-17, 17, -28, -26), 3); block(0, -27.6, 34, 0.5, 0, 3, GREY, G0);
}

/** The south gate of the brewery: a tall hall of brick with lit arches, the black gate, a chimney. */
function buildBrewhouse(b, g, W) {
  const k = kitOf(b, g, W, BREWHOUSE), { block, P, Q } = k, BLACK = C('#17140f', 0.35), H = 15; k.pave(-12.5, 12.5, -18, 0, L.cobble); k.house(-3.6, -9.6, 17.8, 16, H, 6, 5, 4, L.brickBay, BR, 2.2); block(-3.6, -1.45, 17.9, 0.4, 0, H, BR, L.brick); for (const y of [5.6, H - 0.6]) block(-3.6, -1.3, 18.2, 0.7, y, y + 0.45, PAL, P0);
  for (let i = 0; i < 5; i++) { const u = -10.6 + i * 3.5; k.sign(i % 2 ? 'dim' : 'lit', u - 1.1, u + 1.1, 1.1, 4.9, -1.2); k.sign(i % 3 === 1 ? 'dim' : 'lit', u - 1.1, u + 1.1, 7, 12.6, -1.2); if (i) block(u - 1.75, -1.2, 0.5, 0.3, 0, H - 0.6, C('#a77d6f'), L.brick); }
  for (const u of [6.1, 11.6]) { block(u, -1.2, 1.1, 1.1, 0, 6, PAL, G0); block(u, -1.2, 1.4, 1.4, 6, 6.35, STO, G0); k.here(u, -1.2); b.ball(...Q(u, 6.75, -1.2), 0.4, G0, PAL, 1, 14, 10); } for (const e of [-1, 1]) { block(8.85 + e * 1.12, -1.2, 2.2, 0.16, 0.14, 4.5, BLACK, L.white); for (const y of [0.8, 2.4, 4.1]) block(8.85 + e * 1.12, -1.09, 2.1, 0.08, y, y + 0.16, C('#2a241b', 0.3), L.white); } block(8.85, -1.2, 4.5, 0.3, 4.5, 5.6, BLACK, L.white); k.sign('jamesgate', 6.7, 11, 4.86, 5.26, -1.03); k.sign('jamesgate', -9.2, 2, 5.68, 6.0, -0.94);
  { const p = P(8.8, -12); k.here(8.8, -12); b.cyl(...p, 0, 27, 1.3, 0.85, 20, L.brick, BR, 3, 9); b.cyl(...p, 26.2, 27.4, 1.05, 1.05, 20, L.brick, C('#8d6a5e'), 3, 1); W.smoke.push?.([p[0], 27.4, p[1]]); } { const p = P(8.2, -5.4); k.here(8.2, -5.4); lathe(b, ...p, [[1.7, 0], [1.7, 6], [1.5, 7], [0.7, 7.9], [0.35, 8.3], [0.3, 10]], 22, L.white, C('#b0683c', 0.7)); } k.shut(k.poly(-12.5, 12.5, -18, -0.7), 12); for (const u of [6, 11.6]) k.light(u, 3.6, 0.6, 0.25); k.light(-3.6, 3, 0.8, 0.29); plaque(b, g, W, 'gatehouse', k, 4.4, 0.5);
}

/** St James's: a grey church with a tower; the Camino Society has its office here. */
function buildStJames(b, g, W, make) {
  const k = kitOf(b, g, W, STJAMES), { block, P, Q, merlons } = k, V = -6; k.pave(-14, 14, -31, 0); k.lawn(4.5, 14, -29, -5.4);
  k.house(0, V - 12.4, 13, 24, 9.6, 4, 8, 1, L.gothic, GREY); k.roof(0, V - 12.4, 13, 24, 9.6, 16.4, false, GREY); block(0, V, 13.2, 0.8, 0, 9.6, GREY, G0); k.here(0, V); b.prism(...P(0, V), 13.4, 0.9, 9.6, 16.8, k.yaw, G0, GREY, P0, PAL); block(0, V + 0.1, 13.6, 0.9, 5.3, 5.65, PAL, P0); k.door(0, V + 0.42, 1, 2.3, 2.8); k.pic('rose', -2, 2, 8.4, 12.4, V + 0.5); for (const e of [-1, 1]) { k.pic('lancet', e * 4.3 - 0.8, e * 4.3 + 0.8, 1.6, 4.9, V + 0.42); k.pic('lancet', e * 4.3 - 0.75, e * 4.3 + 0.75, 6.1, 9.3, V + 0.48); k.peak(e * 6.7, V, 8, 14, 0.55, PAL); } block(0, V + 0.1, 0.16, 0.16, 16.6, 18.6, PAL, G0); block(0, V + 0.1, 1, 0.16, 17.7, 17.88, PAL, G0);
  block(-9.9, V - 2.6, 5.8, 5.8, 0, 17.4, GREY, G0); for (const y of [6, 11.6, 16.8]) block(-9.9, V - 2.6, 6.2, 6.2, y, y + 0.35, PAL, P0); merlons(-9.9, V - 2.6, 5.9, 5.9, 17.4, 1); for (const f of [1, -1, 2, -2]) { const q = Math.abs(f) === 1, e = Math.sign(f), o = (q ? V - 2.6 : -9.9) + e * 2.94, m = q ? -9.9 : V - 2.6; k.face([m - 0.85, m + 0.85, o], 12.4, 16.2, 0, f, siteUV('lancet'), L.sites, C('#a9a69c')); if (f === 1) { k.face([m - 1, m + 1, o], 8, 10, 0, 1, siteUV('clock'), L.sites); k.pic('lancet', m - 0.7, m + 0.7, 1.8, 5, o); } }
  // the board of the Camino Society with its shells
  for (const u of [6.4, 11.4]) { k.here(u, -2.6); b.cyl(...P(u, -2.6), 0, 2.7, 0.07, 0.07, 8, L.white, IRON); } block(8.9, -2.6, 5, 0.12, 0.8, 2.65, C('#1f4f9c'), L.white); k.sign('camino', 6.5, 11.3, 1.86, 2.6, -2.52); for (const u of [7.1, 8.9, 10.7]) k.sign('shell', u - 0.48, u + 0.48, 0.86, 1.82, -2.52); g.fillPoly(k.poly(6.2, 11.6, -2.8, -2.4), i => { g.walk[i] = 0; }); k.light(8.9, 2.4, -1.4, 0.34);
  k.sign('stjames', -5.6, -2.6, 1.55, 2.02, -0.24); block(-4.1, -0.3, 3.2, 0.08, 1.45, 2.12, IRON, L.white); k.shut(k.poly(-6.8, 6.8, -31, V + 0.6), 14); k.shut(k.poly(-13, -6.8, V - 5.8, V + 0.6), 17); k.fence(-13.8, -0.35, -2.2, -0.35); k.fence(2.2, -0.35, 5, -0.35); for (const u of [-2.4, 2.4]) block(u, -0.35, 0.6, 0.6, 0, 2.3, PAL, G0); k.shut(k.poly(-14, 14, -31, -29), 3); block(0, -30.8, 28, 0.4, 0, 3, GREY, G0); const R = rng(1852); k.tree(make, R, 11, -9, 1.15, 1); k.tree(make, R, 9.6, -17, 1.2, 0); k.lamp(make, -4.4, -2.6); k.sit(make, 5.2, -4.9, 0); k.light(0, 3.2, -3.4, 0.38); k.light(0, 7.4, -3, 0.17);
}

/** An old church with a new spire of glass: at night it shines over the street. */
function buildGlassSpire(b, g, W, make) {
  const k = kitOf(b, g, W, SPIRE_CHURCH), { block, P, Q } = k, V = -6.4; k.lawn(-13, 13, -28, 0); k.pave(-1.6, 1.6, -4, 0.02); k.house(0, V - 11, 10.6, 17, 7, 3, 6, 1, L.gothic, STO); k.roof(0, V - 11, 10.6, 17, 7, 11.4, false, STO);
  block(0, V, 5.2, 5.2, 0, 11.6, STO, G0); for (const y of [4.6, 11.2]) block(0, V, 5.6, 5.6, y, y + 0.4, PAL, P0); k.door(0, V + 2.64, 1, 1.9, 2.7); k.pic('lancet', -0.9, 0.9, 5.6, 9.4, V + 2.64); for (const f of [2, -2]) k.face([V - 0.9, V + 0.9, Math.sign(f) * 2.64], 5.6, 9.4, 0, f, siteUV('lancet'), L.sites); for (const e of [-1, 1]) { k.pic('lancet', e * 4 - 0.6, e * 4 + 0.6, 1.8, 5, V - 2.44); for (const v of [-11, -14.5, -18, -21.5]) k.face([v - 0.6, v + 0.6, e * 5.34], 1.8, 5, 0, e * 2, siteUV('lancet'), L.sites); }
  // the glass: four sides in panes, steel between them, a light inside
  { const Y = 11.6, T = 24, N = 5, r = t => 2.45 * (1 - t) + 0.05, C4 = [[-1, 1], [1, 1], [1, -1], [-1, -1]], at = (i, t) => { const [u, v] = C4[i % 4]; return Q(u * r(t), Y + (T - Y) * t, V + v * r(t)); }, mid = (p, q, a) => p.map((n, i) => n + (q[i] - n) * a); k.here(0, V); for (let i = 0; i < 4; i++) for (let j = 0; j < N; j++) { const t0 = j / N, t1 = (j + 1) / N, A = at(i, t0), B = at(i + 1, t0), D = at(i + 1, t1), E = at(i, t1); for (const s of [0, 1]) { const q0 = mid(A, B, s / 2), q1 = mid(A, B, (s + 1) / 2), q2 = mid(E, D, (s + 1) / 2), q3 = mid(E, D, s / 2); b.quad(q0, q1, q2, q3, FULL, L.white, C(['#6f93a6', '#4f7f98', '#8fb0ba', '#5f8ba2', '#b89a62'][(i * 2 + j * 3 + s) % 5], 0.75)); } rod(b, A, B, 0.055, STEEL, 5); rod(b, A, E, 0.075, STEEL, 5); rod(b, mid(A, B, 0.5), mid(E, D, 0.5), 0.04, STEEL, 4); } b.cyl(...P(0, V), T - 0.4, T + 1.4, 0.05, 0.03, 6, L.white, STEEL); k.light(0, 14, V + 3.4, 0.42); k.light(0, 18, V + 2.6, 0.29); }
  const R = rng(2017); for (const [u, v] of [[-10.6, -4], [-8.2, -7], [-11, -10.4], [-8.6, -14], [-10.8, -18], [8.4, -5], [11, -8], [8.6, -12], [10.8, -16]]) { block(u, v, 0.85, 0.17, 0, 0.8 + R() * 0.45, DK, G0); k.stop(u, v, 0.45); }
  block(-5.2, -0.3, 4.5, 0.08, 1.4, 2.16, IRON, L.white); k.sign('distillery', -7.4, -3, 1.45, 2.12, -0.24); k.shut(k.poly(-5.4, 5.4, -28, V + 2.8), 11); k.fence(-12.8, -0.35, -1.8, -0.35); k.fence(1.8, -0.35, 12.8, -0.35); for (const e of [-1, 1]) block(e * 2, -0.35, 0.6, 0.6, 0, 2.2, PAL, G0); k.shut(k.poly(-13, 13, -28, -26.4), 3); block(0, -27.8, 26, 0.4, 0, 3, GREY, G0); k.tree(make, R, 10.6, -3.4, 1, 1); k.tree(make, R, -11.4, -21, 1.2, 0); k.lamp(make, -2.8, -3); k.light(0, 3, -1.8, 0.34); plaque(b, g, W, 'glass', k, 3.2, 0.7);
}

/** The fountain of 1790 in the middle of the street: an obelisk with a sundial on every side. */
function buildFountain(b, g, W, make) {
  const [x, z] = LAPS, k = kitOf(b, g, W, { at: LAPS, yaw: 0.026 }), { block, Q } = k, disc = (r, y, layer, col) => { const pts = [...Array(28)].map((_, i) => { const a = -i / 28 * 6.28318; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; }); b.poly(pts, y, layer, col, 2); };
  k.here(0, 0); b.cyl(x, z, 0, 0.13, 4.6, 4.6, 40, G0, PAL, 14, 0.1); disc(4.6, 0.135, L.cobble, C('#d6cfc0')); g.fillCircle(x, z, 4.5, i => { g.h[i] = 13; }); block(0, 0, 3, 3, 0.13, 0.5, GRANITE, G0); block(0, 0, 2.3, 2.3, 0.5, 2.5, PAL, P0); block(0, 0, 2.6, 2.6, 2.5, 2.75, STO, P0); k.stop(0, 0, 1.75); g.fillCircle(x, z, 1.5, i => { g.occ[i] = 1; g.tall[i] = 6; });
  for (const [u, v] of [[0, 1.45], [0, -1.45], [1.45, 0], [-1.45, 0]]) { const p = k.P(u, v); k.here(u, v); lathe(b, ...p, [[0.2, 0.5], [0.24, 0.95], [0.55, 1.2], [0.58, 1.32], [0.48, 1.3], [0.05, 1.22]], 16, P0, STO, 1, 1); b.cyl(p[0], p[1], 1.24, 1.26, 0.46, 0.46, 16, L.white, C('#2b6f86', 0.95)); }
  // the obelisk, narrower towards the top
  const w = y => 0.72 - (y - 2.75) * 0.052, R = [[-1, 1], [1, 1], [1, -1], [-1, -1]], T = (i, y) => { const [u, v] = R[i % 4]; return Q(u * w(y), y, v * w(y)); }; k.here(0, 0); for (let i = 0; i < 4; i++) { b.quad(T(i, 2.75), T(i + 1, 2.75), T(i + 1, 10), T(i, 10), [[0, 2.4], [0.5, 2.4], [0.5, 0], [0, 0]], P0, PAL); } b.pyramid(x, z, w(10) * 2, w(10) * 2, 10, 10.9, k.yaw, P0, PAL);
  for (const f of [1, -1, 2, -2]) k.face([-0.5, 0.5, Math.sign(f) * (w(3.3) + 0.03)], 3.2, 4.45, 0, f, libUV('dial'), L.liberty); for (const [u, v] of [[3.4, 3.4], [-3.4, 3.4], [3.4, -3.4], [-3.4, -3.4]]) { const p = k.P(u, v); k.here(u, v); b.cyl(...p, 0.13, 1.05, 0.11, 0.09, 8, L.white, IRON); b.ball(p[0], 1.12, p[1], 0.12, L.white, IRON); k.stop(u, v, 0.2); } for (const [u, v] of [[0, 2.7], [0, -2.7], [2.7, 0], [-2.7, 0]]) k.light(u, 1.4, v, 0.23); k.lamp(make, 6.6, 8.4); k.lamp(make, -6.6, -8.4); plaque(b, g, W, 'fountain', k, 0.8, 8.5);
}

export function buildLiberties(b, g, W, make) {
  buildJohns(b, g, W, make); buildMarketYard(b, g, W); buildCatherine(b, g, W, make); buildBrewhouse(b, g, W); buildStJames(b, g, W, make); buildGlassSpire(b, g, W, make); buildFountain(b, g, W, make);
  // lamps over the street from house to house, and the blue signs of the pilgrims
  for (const [x, a, e] of [[-700, 273, 294.4], [-744, 272.8, 294.2], [-840, 272.7, 293.8], [-882, 272.7, 293.8], [-962, 274, 295.2], [-1018, 275.6, 296], [-1088, 277.4, 298], [-1160, 279.2, 299.8]]) { string(b, [x, 8.4, a], [x + 1.5, 8.4, e], 1.3, 22); for (const t of [0.3, 0.7]) b.lights.push([x, 6.6, a + (e - a) * t, 0.55]); }
  for (const [x, z] of [[-684, 293.4], [-856, 274], [-958, 294.6], [-1090, 297]]) waymark(b, g, W, x, z, z > 285 ? Math.PI : 0, z < 285);
}
