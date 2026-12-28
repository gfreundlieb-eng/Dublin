// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// Inside Marsh's Library: a long gallery of dark oak with books on both sides, and at its end the three cages in which readers were
// locked up with the best books. Texts: roomlore.js; pictures: greensideart.js. Smaller and simpler than in reality.
import { C, WHITE } from './builder.js';
import { L } from './textures.js';
import { sideUV } from './greensideart.js';

const PI = Math.PI, OAK = C('#5b3a22', 0.12), DARK = C('#3c2718', 0.12), PAL = C('#d8ccb0'), GOLD = C('#c99a3c', 0.5), IRON = C('#1a1613', 0.3), LIT = C('#fff3c4');
const art = (k, n, u0, u1, y0, y1, v) => k.quad(u0, u1, y0, y1, v, L.greenside, WHITE, sideUV(n));
export const MARSH_SIZE = { marsh: { w: 10.6, d: 27, h: 5 } };
/** Six pairs of high shelves with gables like small houses; windows between them. */
function gallery(m) {
  const { w, d, h } = m, nave = 1.95, len = w / 2 - nave, bays = 5, step = 3.1, z0 = -d / 2 + 6.6; m.floor(L.plank, C('#7a5638', 0.12), 0.7, 3); m.walls(C('#c4b28c'), DARK, 1.1); m.ceil(C('#e2d6ba')); m.beams(9, OAK, 0.16); m.door(DARK, 2.5); m.mat(0, 1, 1.5, d - 5, 0.012, L.white, C('#5f2a28'));
  for (const e of [-1, 1]) {
    for (let i = 0; i <= bays; i++) { const z = z0 + i * step, x = e * (w / 2 - len / 2), k = m.k(x, z), top = 3.55; k.box(-len / 2, len / 2, 0, top, -0.3, 0.3, L.wood, OAK); for (const s of [0, PI]) { const q = m.k(x, z + (s ? -0.31 : 0.31), s); q.quad(-len / 2 + 0.1, len / 2 - 0.1, 0.35, top - 0.15, 0, L.books, WHITE, [[0, 1.4], [len / 2, 1.4], [len / 2, 0], [0, 0]]); } m.close(x, z, len, 0.75, 4);
      const c = m.k(e * nave, z, -e * PI / 2); c.box(-0.36, 0.36, 0, top + 0.1, -0.06, 0.1, L.wood, OAK); c.box(-0.42, 0.42, top, top + 0.14, -0.1, 0.16, L.wood, DARK); m.s.tri(c.P(-0.42, top + 0.14, 0.1), c.P(0.42, top + 0.14, 0.1), c.P(0, top + 0.75, 0.1), [[0, 1], [1, 1], [0.5, 0]], L.wood, OAK); c.quad(-0.13, 0.13, 1.75, 2.0, 0.108, L.white, PAL); for (let j = 0; j < 3; j++) c.quad(-0.09 + j * 0.07, -0.05 + j * 0.07, 1.8, 1.95, 0.112, L.white, DARK); if (i % 2) m.lantern(c, 0, 2.6, i === 1 || i === 3 ? 0.36 : 0); }
    const o = m.wall(e > 0 ? 'e' : 'w'); for (let i = 0; i < bays; i++) { const z = z0 + (i + 0.5) * step; m.window(o, e > 0 ? z : -z, 1.3, 1.3, 3.7, DARK, 0.45); m.light(e * (w / 2 - 1.3), 2.5, z, 0.17); }
  }
  // the cages: walls of wire up to the shelves, a gate with a lock, a desk and a lamp in each
  const zc = -d / 2 + 2.1; for (let i = -1; i <= 1; i++) { const x = i * w / 3, k = m.k(x, zc, 0), e = w / 6 - 0.06, q = m.wall('n'); q.quad(x - e, x + e, 0.3, 3.4, 0.05, L.books, WHITE, [[0, 1.4], [1.6, 1.4], [1.6, 0], [0, 0]]); art(k, 'cage', -e, i ? -0.5 : -0.5, 0.1, 3, 0.02); art(k, 'cage', 0.5, e, 0.1, 3, 0.02); for (const [a, c, y, t] of [[-e, e, 3, 3.16], [-e, e, 0, 0.12]]) k.box(a, c, y, t, -0.06, 0.06, L.wood, OAK); for (const u of [-e, -0.52, 0.52, e]) k.box(u - 0.05, u + 0.05, 0, 3.1, -0.06, 0.06, L.wood, OAK); k.box(-0.52, 0.52, 2.2, 2.3, -0.05, 0.05, L.wood, OAK);
    for (let j = 0; j < 9; j++) { const u = -0.45 + j * 0.112; if (i || j < 2) k.box(u - 0.008, u + 0.008, 0.1, 2.2, -0.01, 0.01, L.white, IRON); } if (i) k.box(0.36, 0.5, 1.0, 1.2, 0, 0.07, L.white, GOLD); k.box(-0.8, 0.8, 0.72, 0.78, -1.75, -1.05, L.wood, OAK); for (const u of [-0.7, 0.7]) k.box(u - 0.04, u + 0.04, 0, 0.72, -1.7, -1.1, L.wood, DARK); k.box(-0.3, 0.32, 0.78, 0.83, -1.6, -1.2, L.white, PAL); const p = k.P(0.6, 0.98, -1.5); m.s.ball(...p, 0.07, L.white, LIT); m.b.cyl(p[0], p[2], 0.78, 0.94, 0.05, 0.03, 10, L.white, GOLD); m.light(p[0], 1.7, p[2] + 0.3, 0.45); if (i > -1) for (const s of [e]) { const y = m.k(x + s + 0.05, zc - 1, PI / 2); art(y, 'cage', -1, 1, 0.1, 3, 0.02); const y2 = m.k(x + s + 0.05, zc - 1, -PI / 2); art(y2, 'cage', -1, 1, 0.1, 3, 0.02); } }
  m.close(0, zc - 0.9, w, 2, 1); m.sitter(w / 3, -d / 2 + 0.66, 0, { hat: 'none', prop: null }, 0, 0.1);
  // the shelf that was hit in 1916, Swift's picture, the book of the readers
  { const z = z0 + 2 * step, k = m.k(-w / 2 + len / 2, z + 0.32); art(k, 'shot', -len / 2 + 0.25, len / 2 - 0.25, 1.15, 2.05, 0.012); for (const y of [1.1, 2.05]) k.box(-len / 2 + 0.2, len / 2 - 0.2, y, y + 0.05, 0, 0.05, L.white, GOLD); m.spot('shot', -nave + 0.5, z + 1.2, 2.3); m.spots[m.spots.length - 1].at = [-w / 2 + len / 2 + 0.5, 1.9, z + 0.6]; m.light(-w / 2 + 1.6, 2.4, z + 1.1, 0.3); }
  { const k = m.wall('s'); art(k, 'bust', -3.4, -2.3, 1.45, 2.75, 0.05); m.spot('swift', 2.85, d / 2 - 1.5, 2.95); m.light(2.6, 3.1, d / 2 - 1.2, 0.3); }
  { const x = -2.9, z = d / 2 - 3, k = m.k(x, z, PI / 2); k.box(-0.8, 0.8, 0, 0.96, -0.35, 0.35, L.wood, OAK); k.box(-0.86, 0.86, 0.96, 1.02, -0.4, 0.4, L.wood, DARK); const P = k.P; m.s.quad(P(-0.42, 1.035, 0.3), P(0.42, 1.035, 0.3), P(0.42, 1.035, -0.3), P(-0.42, 1.035, -0.3), sideUV('visitors'), L.greenside, WHITE, [0, 1, 0]); m.close(x, z, 0.9, 1.8); m.spot('stoker', x + 1.05, z, 1.6); m.spots[m.spots.length - 1].at = [x, 1.5, z]; m.pendant(x, z, 2.6, C('#23483a'), 0.4); m.stand(x - 1.05, z - 0.3, PI / 2, 'idle', { body: 'f', top: 'jacket', topCol: '#3b4a5a', hair: 'buns', hairCol: '#5a3b22', hat: 'none', glasses: true, prop: null }); m.spot('keeper', x + 0.9, z - 1.5, 2); m.spots[m.spots.length - 1].at = [x - 1.05, 2, z - 0.3]; }
  m.spot('cages', 0, zc + 1.5, 2.4); m.stand(1.1, z0 + 3.4 * step, -0.6, 'idle', { hat: 'none' }); m.stand(-1, z0 + 1.35 * step, 1.1, 'idle', { hat: 'none' }); for (const z of [-5, 1.5, 7.5]) m.light(0, 4.1, z, 0.34); m.murmur = 0; m.quiet = true;
}
export const MARSH_HALL = { marsh: gallery };
