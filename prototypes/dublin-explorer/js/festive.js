// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Christmas in the city: strings of lights with snowflakes and market stalls in Grafton Street, a tree,
// and a chip shop with a taxi rank in Dame Street. Built after the houses, with its own random numbers.
import { C, WHITE } from './builder.js';
import { L } from './textures.js';
import { rng } from './math.js';
import { offset, along } from './world.js';
import { christmasTree } from './seaside.js';

const LIT = C('#fff3c4'), WOOD = C('#8a6238'), UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
/** Rows of the sign picture (textures.js, layer town): [left, top, right, bottom] in 0..1. */
export const SIGN = { chips: [0, 0, 1, 0.1875], flowers: [0, 0.1875, 1, 0.3125], pies: [0, 0.3125, 1, 0.4375], gifts: [0, 0.4375, 1, 0.5625], taxi: [0, 0.5625, 0.5, 0.6875], bus: [0.5, 0.5625, 1, 0.6875], post: [0, 0.6875, 0.5, 0.8125], molly: [0.5, 0.6875, 1, 0.8125], arch: [0, 0.8125, 1, 0.9375], luas: [0, 0.9375, 0.5, 1] };
export const signUV = k => { const [a, t, c, d] = SIGN[k], e = 0.004; return [[a + e, d - e], [c - e, d - e], [c - e, t + e], [a + e, t + e]]; };

export function buildFestive(b, g, W, streets) {
  const R = rng(2412), by = id => streets.find(s => s.id === id); W.stalls = []; W.trees = [];
  const frame = (x, z, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw); return (a, y, f) => [x + a * c + f * s, y, z - a * s + f * c]; }; // a = to the right, f = to the front
  const block = (P, a0, f0, a1, f1, h = 0) => g.occupy([P(a0, 0, f0), P(a1, 0, f0), P(a1, 0, f1), P(a0, 0, f1)].map(p => [p[0], p[2]]), h, true);

  // strings of lights across Grafton Street
  const graf = by('grafton'), len = Math.hypot(graf.pts[1][0] - graf.pts[0][0], graf.pts[1][1] - graf.pts[0][1]);
  for (let d = 9; d < len - 4; d += 13) {
    const A = along(graf.pts, d), P = frame(A.p[0], A.p[1], Math.atan2(A.d[0], A.d[1])), w = 6.1, y = 6.6; b.at(A.p[0], A.p[1]);
    const both = (p, q, s, t, col) => { b.quad(p, q, s, t, UV, L.white, col); b.quad(q, p, t, s, UV, L.white, col); };
    const bulb = (a, h, k = 0.06, col = LIT) => { b.nearby(() => b.ball(...P(a, h, 0), k, L.white, col, 1.25)); b.faraway(() => b.ball(...P(a, h, 0), k * 1.2, L.white, col, 1.25, 3, 2)); };
    const bar = (a, h, dx, dy, k) => { const l = Math.hypot(dx, dy), nx = -dy / l * k, ny = dx / l * k; both(P(a + nx, h + ny, 0), P(a - nx, h - ny, 0), P(a + dx - nx, h + dy - ny, 0), P(a + dx + nx, h + dy + ny, 0), LIT); };
    for (let i = 0; i <= 44; i++) { const t = i / 44, a = -w + 2 * w * t; bulb(a, y - Math.sin(t * Math.PI) * 0.35); bulb(a, y - 0.35 - Math.abs(Math.sin(t * Math.PI * 4)) * 0.75, 0.055); }
    both(P(-w, y + 0.03, 0), P(w, y + 0.03, 0), P(w, y + 0.06, 0), P(-w, y + 0.06, 0), C('#20242a'));
    for (const a of [-4.55, -1.52, 1.52, 4.55]) { const h = y - 0.78; for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3, c = Math.cos(q), s = Math.sin(q); bar(a, h, c * 0.5, s * 0.5, 0.025); for (const e of [0.6, -0.6]) bar(a + c * 0.3, h + s * 0.3, Math.cos(q + e) * 0.17, Math.sin(q + e) * 0.17, 0.02); } }
    b.lights.push([A.p[0], y - 0.6, A.p[1], 0.8]);
  }
  // market stalls: [distance, side (1 = east), kind]
  for (const [d, side, kind] of [[17, 1, 'flowers'], [41, -1, 'pies'], [53, 1, 'gifts'], [67, -1, 'flowers'], [106, 1, 'pies']]) {
    const A = along(graf.pts, d), x = A.p[0] + A.d[1] * side * 3.9, z = A.p[1] - A.d[0] * side * 3.9, yaw = Math.atan2(-A.d[1] * side, A.d[0] * side), P = frame(x, z, yaw); b.at(x, z);
    const stripes = kind === 'gifts' ? ['#f1ece0', '#2f6b45'] : ['#f1ece0', '#b3262e'], cols = stripes.map(c => C(c));
    b.block(x, z, 2.8, 1, 0, 0.95, yaw, L.wood, WOOD); b.block(x, z, 3, 1.15, 0.95, 1.02, yaw, L.white, C('#efe9dc'));
    b.quad(P(-1.3, 0.22, 0.52), P(1.3, 0.22, 0.52), P(1.3, 0.87, 0.52), P(-1.3, 0.87, 0.52), signUV(kind), L.town, WHITE);
    for (const a of [-1.45, 1.45]) for (const f of [-1, 0.75]) { const p = P(a, 0, f); b.cyl(p[0], p[2], 0, 2.4, 0.035, 0.035, 5, L.white, C('#d9d4c6')); }
    for (let i = 0; i < 8; i++) { const a = -1.7 + i * 0.425, e = a + 0.425, c = cols[i % 2]; b.quad(P(a, 2.25, 1.15), P(e, 2.25, 1.15), P(e, 2.8, -0.1), P(a, 2.8, -0.1), UV, L.white, c); b.quad(P(e, 2.25, -1.3), P(a, 2.25, -1.3), P(a, 2.8, -0.1), P(e, 2.8, -0.1), UV, L.white, c); b.quad(P(a, 2, 1.15), P(e, 2, 1.15), P(e, 2.25, 1.15), P(a, 2.25, 1.15), UV, L.white, c); b.quad(P(a, 2.24, 1.15), P(a, 2.79, -0.1), P(e, 2.79, -0.1), P(e, 2.24, 1.15), UV, L.white, C('#c9bfa8')); }
    for (let i = 0; i < 9; i++) { const p = P(-1.5 + i * 0.375, 0, 1.17); b.ball(p[0], 2.19, p[2], 0.045, L.white, LIT, 1.25); }
    if (kind === 'flowers') { // buckets on the counter and on two steps beside it
      for (const [n, a0, f, y] of [[7, -1.2, 0.05, 1.02], [4, -2.75, 0.5, 0], [4, -2.75, 0, 0.35], [4, 1.62, 0.5, 0], [4, 1.62, 0, 0.35]]) { if (y === 0.35) { const p = P(a0 + 0.56, 0, 0); b.block(p[0], p[2], 1.5, 0.5, 0, 0.35, yaw, L.wood, WOOD); }
        for (let i = 0; i < n; i++) { const p = P(a0 + i * 0.38, 0, f + (R() - 0.5) * 0.1), tint = C(['#ffffff', '#ffd0d8', '#fff0b0', '#ffb0a0'][Math.floor(R() * 4)]); b.cyl(p[0], p[2], y, y + 0.26, 0.1, 0.13, 7, L.white, C(['#4b5058', '#2f4a3a', '#8b9097'][i % 3], 0.3)); b.cross(p[0], y + 0.5, p[2], 0.62, L.flowers, tint, 2, R() * 3); } }
      block(P, -2.95, -0.35, 2.95, 0.85);
    } else if (kind === 'gifts') { for (let i = 0; i < 9; i++) { const p = P(-1.2 + i * 0.3, 0, (i % 2) * 0.3 - 0.1), k = 0.2 + R() * 0.1, h = 0.14 + R() * 0.16, q = yaw + R() * 0.6, c = ['#a51d24', '#2f6b45', '#28509c', '#c9a23a'][i % 4]; b.block(p[0], p[2], k, k, 1.02, 1.02 + h, q, L.white, C(c)); b.block(p[0], p[2], k + 0.01, 0.04, 1.02, 1.03 + h, q, L.white, C('#f1ece0')); b.block(p[0], p[2], 0.04, k + 0.01, 1.02, 1.03 + h, q, L.white, C('#f1ece0')); }
      for (let i = 0; i < 6; i++) { const p = P(-1.25 + i * 0.5, 0, 0.9); b.cyl(p[0], p[2], 1.8, 1.98, 0.09, 0.02, 7, L.white, C(['#c62828', '#e3b23c', '#2f6b45'][i % 3], 0.6)); } block(P, -1.6, -0.6, 1.6, 0.6);
    } else { for (let i = 0; i < 18; i++) { const p = P(-1.2 + (i % 6) * 0.2, 0, -0.2 + Math.floor(i / 6) * 0.2); b.cyl(p[0], p[2], 1.02, 1.08, 0.065, 0.08, 7, L.white, C('#b9803f')); b.cyl(p[0], p[2], 1.08, 1.1, 0.075, 0.04, 7, L.white, C('#e6c48a')); } { const p = P(0.75, 0, -0.1); b.cyl(p[0], p[2], 1.02, 1.5, 0.2, 0.2, 10, L.white, C('#c9ccd0', 0.6)); } for (let i = 0; i < 4; i++) { const p = P(0.35 + i * 0.22, 0, 0.35); b.cyl(p[0], p[2], 1.02, 1.13, 0.035, 0.045, 7, L.white, C('#b3262e')); } block(P, -1.6, -0.6, 1.6, 0.6); }
    const p = P(0, 2.05, 0.5); b.lights.push([p[0], 2.05, p[2], 0.9]); W.stalls.push({ kind, yaw, seller: P(0, 0, -0.85), front: [-0.9, 0.1, 1].map(a => P(a, 0, 1.35 + R() * 0.3)), toStall: yaw + Math.PI });
  }
  // the tree in Grafton Street
  { const A = along(graf.pts, 92); christmasTree(b, A.p[0], A.p[1], 9, R); g.fillCircle(A.p[0], A.p[1], 2, k => { g.walk[k] = 0; g.occ[k] = 1; }); W.trees.push(A.p); }
  // and one in Smithfield, where the game begins
  for (const [x, z] of [[-771, -68], [-771, -78], [-768, -88], [-771, -58]]) if (g.canStand(x, z, 3.2) && g.canStand(x, z, 1.6)) { christmasTree(b, x, z, 8, R); g.fillCircle(x, z, 1.9, k => { g.walk[k] = 0; g.occ[k] = 1; }); W.trees.push([x, z]); break; }

  // Dame Street: the first six metres of house front (south side) become a chip shop
  { const dame = by('dame'), line = offset(dame.pts, dame.cw / 2 + dame.pwL + 0.05);
    for (let d = 30; d < 130; d += 1) { const A = along(line, d), D = A.d, into = [D[1], -D[0]]; let ok = true; for (let q = -3.5; q <= 3.5; q += 0.5) { const x = A.p[0] + D[0] * q, z = A.p[1] + D[1] * q; if (g.tallAt(x + into[0] * 1.2, z + into[1] * 1.2) < 6 || !g.walkable(x - into[0] * 1.5, z - into[1] * 1.5)) ok = false; } if (!ok) continue;
      const yaw = Math.atan2(-into[0], -into[1]), P = frame(A.p[0], A.p[1], yaw), [x, , z] = P(0, 0, 0.05); b.at(x, z);
      b.box(x, z, 7, 0.5, 0, 4, yaw, { front: { layer: L.white, col: C('#9c1f24') }, back: null, left: { layer: L.white, col: C('#7c181c') }, right: { layer: L.white, col: C('#7c181c') }, top: { layer: L.white, col: C('#7c181c'), scale: 3 } });
      const f = 0.32, room = C('#ffcc80'); b.quad(P(-3.2, 0.9, f), P(1.2, 0.9, f), P(1.2, 2.75, f), P(-3.2, 2.75, f), [[0, 1], [1, 1], [1, 0], [0, 0]], L.white, room); b.quad(P(1.6, 0.1, f), P(2.9, 0.1, f), P(2.9, 2.75, f), P(1.6, 2.75, f), [[0, 1], [1, 1], [1, 0], [0, 0]], L.white, room);
      for (const a of [-1.75, -0.3]) b.quad(P(a - 0.04, 0.9, f + 0.01), P(a + 0.04, 0.9, f + 0.01), P(a + 0.04, 2.75, f + 0.01), P(a - 0.04, 2.75, f + 0.01), UV, L.white, C('#e9e2d0'));
      b.quad(P(-3.2, 0.9, f + 0.01), P(1.2, 0.9, f + 0.01), P(1.2, 1.25, f + 0.01), P(-3.2, 1.25, f + 0.01), UV, L.white, C('#c9ccd0', 0.6)); // the counter behind the glass
      b.quad(P(-3.2, 3.05, f + 0.02), P(3.2, 3.05, f + 0.02), P(3.2, 3.95, f + 0.02), P(-3.2, 3.95, f + 0.02), signUV('chips'), L.town, WHITE);
      const S = ['#b3262e', '#f1ece0', '#2f6b45', '#f1ece0'].map(c => C(c)); for (let i = 0; i < 16; i++) { const a = -3.5 + i * 0.4375, e = a + 0.4375, c = S[i % 4]; b.quad(P(a, 2.45, 1.7), P(e, 2.45, 1.7), P(e, 3.05, f), P(a, 3.05, f), UV, L.white, c); b.quad(P(a, 2.2, 1.7), P(e, 2.2, 1.7), P(e, 2.45, 1.7), P(a, 2.45, 1.7), UV, L.white, c); b.quad(P(a, 2.44, 1.7), P(a, 3.04, f), P(e, 3.04, f), P(e, 2.44, 1.7), UV, L.white, C('#cfc3a4')); }
      for (const a of [-2, 0, 2]) { const p = P(a, 0, 0.9); b.lights.push([p[0], 2.3, p[2], 1.1]); }
      W.chips = { P, yaw, d }; block(P, -3.5, -0.2, 3.5, 0.4, 4); break; } }
}
