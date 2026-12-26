// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Dublin Bay in the east, and Sandycove with the Forty Foot: bathing place with steps and rocks, the
// Martello tower where Ulysses begins, a tea stall and a Christmas tree. Also the two DART stops.
import { C, WHITE } from './builder.js';
import { L } from './textures.js';
import { BAY, DART } from './layout.js';
import { rng } from './math.js';
import { lamp } from './world.js';

const LIT = C('#fff3c4'), POST = C('#1f3b2e', 0.25), WOOD = C('#8a6238'), GREY = C('#aeb0ad');

/** A decorated tree; also for other squares. */
export function christmasTree(b, x, z, h, R) {
  b.at(x, z); b.cyl(x, z, 0.1, 0.9, 0.16, 0.14, 6, L.wood, WOOD); const n = 5;
  for (let i = 0; i < n; i++) { const t = i / n, y0 = 0.6 + t * (h - 1), r = h * 0.27 * (1 - t * 0.82); b.cyl(x, z, y0, y0 + h * 0.34, r, r * 0.12, 9, L.white, C(i % 2 ? '#1f4a30' : '#1a4029')); 
    const m = Math.round(3 + h * 1.4); for (let k = 0; k < m; k++) { const a = k * 6.283 / m + i * 0.6, q = r * 0.93, y = y0 + h * 0.024; b.block(x + Math.cos(a) * q, z + Math.sin(a) * q, 0.09, 0.09, y, y + 0.1, a, L.white, k % 3 ? LIT : C(R() < 0.5 ? '#c62828' : '#2b66c8', 0.4)); } }
  b.cyl(x, z, h * 0.98, h * 1.1, 0.02, 0.2, 5, L.white, LIT); b.lights.push([x, h * 0.55, z, 0.8]);
}

/** One angular boulder. */
function rock(b, x, z, r, y0, y1, R) {
  const n = 6, ring = (y, k) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + k * 0.4, q = r * k * (0.72 + R() * 0.45); return [x + Math.cos(a) * q, y + (R() - 0.5) * r * 0.25, z + Math.sin(a) * q]; });
  const A = ring(y0, 1.1), B = ring(y0 + (y1 - y0) * 0.65, 0.95), T = [x + (R() - 0.5) * r * 0.5, y1, z + (R() - 0.5) * r * 0.5], col = C(['#77726a', '#68645e', '#858077'][Math.floor(R() * 3)]), uv = [[0, 0], [0.4, 0], [0.4, 0.4], [0, 0.4]];
  b.at(x, z); for (let i = 0; i < n; i++) { const j = (i + 1) % n; b.quad(A[j], A[i], B[i], B[j], uv, L.gravel, col); b.tri(B[j], B[i], T, uv.slice(0, 3), L.gravel, col); }
}

export function buildSeaside(b, g, W) {
  const R = rng(1774), { x: X, land, sea: Y, edge, steps } = BAY, F = -3.4;
  // water everywhere east of the city, except the headland
  for (let j = 0; j < g.nz; j++) for (let i = Math.floor((X - g.x0) / 0.5); i < g.nx; i++) { const k = j * g.nx + i; if (g.walk[k]) continue; g.occ[k] = 1; g.h[k] = -240; }
  g.fillPoly(land, k => { if (g.walk[k]) return; g.walk[k] = 1; g.occ[k] = 0; g.h[k] = 10; });
  g.fillPoly([[X, land[0][1]], [374, land[0][1]], [374, land[land.length - 1][1]], [X, land[land.length - 1][1]]], k => { g.walk[k] = 0; g.occ[k] = 0; g.h[k] = 0; }); // room for a row of houses
  // the edge of the city
  for (let z = -520; z < 640; z += 16) { if (z > -76 && z < -28) continue; b.at(X - 1, z + 8); b.wall(X, z + 16, X, z, F, 0.1, L.granite, C('#9a958c'), 5, 1.2); }
  // headland: ground and sea wall
  const z0 = land[0][1], z1 = land[land.length - 1][1], street = 386; b.at(373, (z0 + z1) / 2); b.poly([[X, z0], [street + 0.2, z0], [street + 0.2, z1], [X, z1]], -0.04, L.gravel, C('#6f6a62'), 4);
  const top = [[street, z0], ...land.slice(1, -1), [street, z1]]; b.at(425, 325); b.poly(top, 0.1, L.granite, C('#8f8b84'), 6); // bare rock and concrete
  { const lawn = [[386.5, 262], [402, 262], [422, 271], [436, 284], [441, 300], [440, 306], [386.5, 306]], lawn2 = [[386.5, 313], [440, 313], [441, 332], [432, 350], [418, 368], [398, 384], [386.5, 384]]; for (const p of [lawn, lawn2]) { b.at(410, 320); b.poly(p, 0.115, L.grass, C('#8f9a78'), 4); }
    b.at(415, 309); b.poly([[386, 306.5], [446, 306.5], [446, 312.5], [386, 312.5]], 0.125, L.paving, C('#cfcabf'), 3);
    // boulders and low walls between lawn and bathing place
    const stop = (x, z, r) => g.fillCircle(x, z, r, k => { g.walk[k] = 0; g.occ[k] = 1; });
    for (const [x0, y0, x1, y1] of [[441, 288, 443, 303], [442, 316, 441, 336], [436, 346, 424, 362], [424, 272, 436, 282]]) { const len = Math.hypot(x1 - x0, y1 - y0); for (let d = 0; d < len; d += 2 + R() * 1.6) { const x = x0 + (x1 - x0) * d / len + (R() - 0.5) * 1.6, z = y0 + (y1 - y0) * d / len, r = 0.9 + R() * 1.1; rock(b, x, z, r, -0.3, 0.5 + r * (0.5 + R() * 0.5), R); stop(x, z, r * 1.05); } }
    for (const z of [305.9, 313.1]) for (let x = 392; x < 438; x += 8) { b.at(x, z); b.block(x + 3, z, 6, 0.4, 0, 0.75, 0, L.granite, C('#b3aea3')); g.occupy([[x, z - 0.25], [x + 6, z - 0.25], [x + 6, z + 0.25], [x, z + 0.25]], 0, true); } }
  for (let i = 0; i + 1 < land.length; i++) { const A = land[i], B = land[i + 1]; b.at((A[0] + B[0]) / 2, (A[1] + B[1]) / 2); b.wall(B[0], B[1], A[0], A[1], F, 0.1, L.granite, C('#a29d93'), Math.hypot(A[0] - B[0], A[1] - B[1]) / 3, 1.2); }
  // rocks in the water and on the shore, not where people jump
  for (let i = 0; i + 1 < land.length; i++) { const A = land[i], B = land[i + 1], len = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = (B[1] - A[1]) / len, nz = -(B[0] - A[0]) / len;
    for (let d = 1.5; d < len; d += 2.6) { const o = 0.8 + R() * 4.5, x = A[0] + (B[0] - A[0]) * d / len + nx * o, z = A[1] + (B[1] - A[1]) * d / len + nz * o; if (x > edge.x - 3 && z > edge.z0 - 5 && z < steps.z + 5) continue; rock(b, x, z, 1.2 + R() * 1.6, F, Y + 0.4 + R() * 2.6, R); } }
  for (const [x, z, r, h] of [[486, 292, 2.6, 1.2], [490, 346, 3.2, 1.6], [496, 341, 1.8, 0.5], [452, 372, 3, 1.5], [436, 262, 3.4, 1.9]]) rock(b, x, z, r, F, Y + h, R);
  for (const [x, z, r] of [[443, 289.5, 1.6], [447.5, 290.5, 1.2], [440, 292, 1.1], [446, 350, 1.4], [441, 352.5, 1.7]]) { rock(b, x, z, r, -0.3, 0.7 + r * 0.6, R); g.fillCircle(x, z, r * 1.05, k => { g.walk[k] = 0; g.occ[k] = 1; }); }

  // the wall with the name, open to the south; benches in front of it
  const sign = (x, z, w, h0, h1, row, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw), v0 = row / 4 + 0.004, v1 = (row + 1) / 4 - 0.004; b.at(x, z); b.quad([x - c * w / 2, h0, z + s * w / 2], [x + c * w / 2, h0, z - s * w / 2], [x + c * w / 2, h1, z - s * w / 2], [x - c * w / 2, h1, z + s * w / 2], [[0, v1], [1, v1], [1, v0], [0, v0]], L.sea, WHITE); };
  const block = (x, z, w, d, h) => g.occupy([[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], h, true);
  b.at(458, 297); b.block(458, 297, 16, 0.5, 0, 2.9, 0, L.white, C('#e9e6dc')); sign(458, 297.27, 8, 0.8, 2.8, 0, 0); block(458, 297, 16, 0.5, 3); b.block(458, 298.3, 13, 0.5, 0.4, 0.52, 0, L.wood, WOOD); for (const x of [452, 458, 464]) b.block(x, 298.3, 0.3, 0.45, 0, 0.4, 0, L.white, GREY); block(458, 298.2, 13, 0.7, 0);
  // steps into the sea with handrails
  for (let i = 0; i < 8; i++) { const x = edge.x + 0.35 + i * 0.7, y = 0.1 - (i + 1) * 0.36; b.at(x, steps.z); b.block(x, steps.z, 0.72, 2.8, F, y, 0, L.granite, C('#b9b5ab')); if (i % 2 === 0) for (const s of [1, -1]) b.cyl(x, steps.z + s * 1.45, y - 0.3, y + 1.05, 0.035, 0.035, 6, L.white, C('#e6e9ea', 0.4)); }
  for (const s of [1, -1]) { const z = steps.z + s * 1.45, xa = edge.x, xb = edge.x + 5.2; for (const o of [0.7, 1.05]) b.quad([xa, o - 0.03, z], [xb, o - 2.7, z], [xb, o - 2.64, z], [xa, o + 0.03, z], [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, C('#e6e9ea', 0.4)); }
  // James Joyce Tower: a round Martello tower of granite
  { const [x, z] = BAY.tower; b.at(x, z); b.cyl(x, z, 0, 10.2, 6.6, 6, 18, L.granite, C('#c4beb2'), 12, 3.4); b.cyl(x, z, 10.2, 10.6, 6.3, 6.3, 18, L.granite, C('#d2ccc0'), 12, 0.2); b.cyl(x, z, 10.6, 11.7, 6.2, 6.1, 18, L.granite, C('#c4beb2'), 12, 0.4); g.fillCircle(x, z, 6.9, k => { g.walk[k] = 0; g.occ[k] = 1; g.tall[k] = 12; });
    b.block(x + 6.55, z, 0.3, 1.3, 0.1, 2.4, 0, L.wood, C('#5a7a8c')); for (const a of [0.7, -0.7, 2.2]) b.block(x + Math.cos(a) * 6.28, z + Math.sin(a) * 6.28, 0.25, 0.5, 5.6, 6.7, -a, L.white, LIT); sign(x + 6.72, z + 0.02, 3.4, 2.7, 3.5, 3, Math.PI / 2); b.lights.push([x + 8, 3, z, 0.9]);
    b.cyl(x, z, 11.7, 16.5, 0.07, 0.05, 6, L.white, C('#e0e0e0', 0.3)); ['#169b62', '#ffffff', '#ff883e'].forEach((c, i) => b.quad([x + 0.1 + i * 0.8, 15.1, z + 0.08 * i], [x + 0.9 + i * 0.8, 15.1, z + 0.08 * i + 0.1], [x + 0.9 + i * 0.8, 16.3, z + 0.08 * i + 0.1], [x + 0.1 + i * 0.8, 16.3, z + 0.08 * i], [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, C(c))); }
  // tea stall
  { const [x, z] = BAY.stall; b.at(x, z); b.block(x, z, 3, 1.1, 0, 1.05, 0, L.wood, C('#b98a55')); b.block(x, z, 3.2, 1.3, 1.05, 1.12, 0, L.white, C('#efe9dc')); for (const q of [-1.5, 1.5]) for (const e of [-0.9, 0.9]) b.cyl(x + q, z + e, 0, 2.5, 0.04, 0.04, 6, L.white, C('#e9e6dc'));
    for (let i = 0; i < 8; i++) { const xa = x - 1.7 + i * 0.425, col = C(i % 2 ? '#f1ece0' : '#b3262e'); b.quad([xa, 2.35, z + 1.3], [xa + 0.425, 2.35, z + 1.3], [xa + 0.425, 2.85, z], [xa, 2.85, z], [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, col); b.quad([xa + 0.425, 2.35, z - 1.3], [xa, 2.35, z - 1.3], [xa, 2.85, z], [xa + 0.425, 2.85, z], [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, col); b.quad([xa, 2.1, z + 1.3], [xa + 0.425, 2.1, z + 1.3], [xa + 0.425, 2.35, z + 1.3], [xa, 2.35, z + 1.3], [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, col); }
    b.cyl(x - 0.8, z, 1.12, 1.55, 0.17, 0.17, 10, L.white, C('#c9ccd0', 0.6)); for (let i = 0; i < 6; i++) b.cyl(x + 0.1 + i * 0.2, z + 0.2 * (i % 2), 1.12, 1.23, 0.04, 0.05, 7, L.white, C('#b3262e')); sign(x, z + 0.57, 2.8, 0.3, 1, 2, 0); b.block(x, z, 0.16, 0.16, 2.3, 2.5, 0, L.white, LIT); b.lights.push([x, 2.2, z + 0.4, 1.1]); block(x, z, 3.2, 1.6, 0); }
  { const [x, z] = BAY.tree; christmasTree(b, x, z, 6, R); g.fillCircle(x, z, 1.6, k => { g.walk[k] = 0; g.occ[k] = 1; }); }
  // lamps with coloured lights between them
  const posts = [[450, 312], [462, 303], [470.5, 300.5], [470.5, 340], [457, 343], [446, 330]]; posts.forEach(([x, z]) => { lamp(b, x, z, POST); g.fillCircle(x, z, 0.3, k => { g.walk[k] = 0; }); });
  for (const [p, q] of [[0, 1], [1, 2], [3, 4], [4, 5], [5, 0]]) { const [xa, za] = posts[p], [xb, zb] = posts[q], n = Math.ceil(Math.hypot(xb - xa, zb - za) / 0.9); for (let i = 1; i < n; i++) { const t = i / n, x = xa + (xb - xa) * t, z = za + (zb - za) * t, y = 3.4 - Math.sin(t * Math.PI) * 0.7; b.at(x, z); b.block(x, z, 0.09, 0.09, y, y + 0.12, 0, L.white, i % 3 === 0 ? LIT : C(['#d3222a', '#2f9e55', '#2b66c8', '#e8b52a'][i % 4], 0.5)); } }
  // DART stops: a green sign on a post and a small shelter
  W.dart = DART.map(s => { const [x, z] = g.nearestWalkable(s.pos[0], s.pos[1], 25), yaw = s.yaw; b.at(x, z); b.cyl(x, z, 0, 3.1, 0.06, 0.05, 8, L.white, C('#d9dde2', 0.3)); const c = Math.cos(yaw), q = Math.sin(yaw); b.block(x, z, 1.9, 0.1, 2.35, 2.85, yaw, L.white, C('#1e7a3c')); for (const e of [1, -1]) sign(x + q * 0.07 * e, z + c * 0.07 * e, 1.8, 2.38, 2.82, 1, yaw + (e > 0 ? 0 : Math.PI)); g.fillCircle(x, z, 0.3, k => { g.walk[k] = 0; }); b.lights.push([x, 3, z, 0.7]); b.block(x, z, 0.3, 0.3, 3.1, 3.25, 0, L.white, LIT); return { ...s, pos: [x, z] }; });
}
