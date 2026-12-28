// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// The gate of the Phoenix Park at the west end of the north quays, across from Heuston Station. Behind it one only sees the
// first trees and lamps; who goes in comes out in phoenix.js. In reality the gate in Parkgate Street stands a little further.
import { C, WHITE } from './builder.js';
import { L } from './textures.js';
import { local } from './sites.js';
import { railing } from './green.js';
import { rng } from './math.js';
import { phoenixUV } from './phoenixart.js';

const PALE = C('#d8d3c6'), IRON = C('#1f2a26', 0.3), LIT = C('#fff3c4');
export const PARKGATE = { at: [-1187, -8.4], yaw: Math.PI / 2 - 0.109 };

/** W.parkgate = { pos: [x, z], yaw }: the door for inside.js. make = { tree, lamp } from world.js. */
export function buildParkGate(b, g, W, make) {
  const k = local(b, g, PARKGATE), { block, face, P } = k, R = rng(1662), stop = (u, v, w) => g.fillPoly(k.poly(u - w / 2, u + w / 2, v - 0.8, v + 0.8), i => { g.walk[i] = 0; });
  for (const s of [-1, 1]) {
    for (const [u, w, h] of [[4.9, 1.5, 4.4], [8.2, 1.2, 3.6]]) { if (s > 0 && u > 8) continue; /* the house stands there */ block(s * u, 0, w, w, 0, h, PALE, L.portland); block(s * u, 0, w + 0.35, w + 0.35, h - 0.5, h - 0.25, PALE, L.white); const p = P(s * u, 0); b.ball(p[0], h + 0.42, p[1], 0.42, L.white, PALE, 1, 14, 10); b.ball(...k.Q(s * u, h - 1.1, w / 2 + 0.16), 0.17, L.white, LIT, 1, 10, 7); k.light(s * u, h - 1.1, 0.9, 0.28); g.fillPoly(k.poly(s * u - w / 2, s * u + w / 2, -w / 2, w / 2), i => { g.walk[i] = 0; g.tall[i] = Math.ceil(h); }); }
    // the two leaves stand open
    for (let i = 0; i < 9; i++) block(s * 4.1, -0.9 - i * 0.4, 0.05, 0.05, 0.1, 2.5 + Math.sin(i / 8 * Math.PI) * 0.5, IRON, L.white); for (const y of [0.3, 1.5, 2.4]) block(s * 4.1, -2.5, 0.05, 3.4, y, y + 0.06, IRON, L.white);
  }
  railing(b, g, P(5.7, 0), P(7.4, 0)); railing(b, g, P(-8.9, 0), P(-11, 0)); stop(9.6, 0, 8);
  for (const y of [5.35, 6.35]) block(0, 0, 9.8, 0.1, y, y + 0.08, IRON, L.white); for (const s of [-1, 1]) for (const u of [4.7, 3.7]) block(s * u, 0, 0.1, 0.1, 4.2, 6.4, IRON, L.white); block(0, 0, 7.3, 0.06, 5.42, 6.36, C('#20402f'), L.white);
  face([-3.6, 3.6, 0.05], 5.45, 6.33, 0, 1, phoenixUV('gate'), L.phoenix, WHITE); face([-3.6, 3.6, -0.05], 5.45, 6.33, 0, -1, phoenixUV('gate'), L.phoenix, WHITE);
  // behind it: the avenue with its trees and lamps, as far as one can see
  k.tiles(-60, -7.6, -150, -0.8, 0.05, L.grass, C('#dfe6c8'), 4); k.tiles(7.6, 60, -150, -0.8, 0.05, L.grass, C('#dfe6c8'), 4); k.tiles(-7.6, 7.6, -150, -12, 0.045, L.grass, C('#dfe6c8'), 4); k.tiles(-4.4, 4.4, -150, -11, 0.06, L.asphalt, C('#b9b4aa'), 4);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const v = -7 - i * 9, u = s * (9.2 + R() * 1.5), p = P(u, v); make.tree(b, p[0], p[1], 1.1 + R() * 0.4, R, L.autumn, ['#ffffff', '#ffd9a8']); if (i % 2 === 0) { const q = P(s * 6.6, v - 4); make.lamp(b, q[0], q[1], C('#1f3b2e', 0.25)); } }
  for (let i = 0; i < 26; i++) { const u = (i % 2 ? 1 : -1) * (17 + R() * 26), v = -9 - R() * 80, p = P(u, v); make.tree(b, p[0], p[1], 1.2 + R() * 0.6, R, L.autumn, ['#ffffff', '#ffd9a8']); }
  { const [x, z] = P(-6.6, 1.3); b.at(x, z); block(-6.6, 1.3, 0.1, 0.1, 0, 1.9, C('#6a4a2c'), L.wood); block(-6.6, 1.36, 1.1, 0.05, 1, 2.05, C('#6a4a2c'), L.wood); face([-7.1, -6.1, 1.4], 1.05, 2, 0, 1, phoenixUV('deer'), L.phoenix, WHITE); stop(-6.6, 1.3, 1.2); }
  W.parkgate = { pos: P(0, 1.6), yaw: k.yaw, sign: k.Q(0, 6.9, 0) };
}
