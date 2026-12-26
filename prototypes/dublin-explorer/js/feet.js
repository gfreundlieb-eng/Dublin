// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Where the feet go: the height of the ground is read off the ground one sees. Streets, squares, pavements, bridges
// and steps are drawn in many places of the code; measured here once, nobody sinks into any of them.
import { CELL } from './world.js';

const UP = 0.3, DOWN = 0.3; // how far the ground one sees may lie from the planned height, in metres

/** Fills g.foot (millimetres, one number for each square) from the flat triangles of the Builder b. */
export function measureGround(b, g) {
  const foot = new Int16Array(g.h.length).fill(-32768);
  for (const c of b.chunks.values()) for (let t = 0; t < c.idx.length; t += 3) {
    const P = c.pos, a = c.idx[t] * 3, e = c.idx[t + 1] * 3, f = c.idx[t + 2] * 3, ay = P[a + 1], ey = P[e + 1], fy = P[f + 1], lo = Math.min(ay, ey, fy); if (lo > 2.4 || lo < -0.5) continue;
    const ax = P[a], az = P[a + 2], ex = P[e], ez = P[e + 2], fx = P[f], fz = P[f + 2], D = (ez - fz) * (ax - fx) + (fx - ex) * (az - fz); if (Math.abs(D) < 1e-5) continue;
    if (Math.max(ay, ey, fy) - lo > 0.7 * Math.max(Math.abs(ax - ex) + Math.abs(az - ez), Math.abs(ax - fx) + Math.abs(az - fz), Math.abs(ex - fx) + Math.abs(ez - fz))) continue; // a wall or a steep roof
    const i0 = Math.max(0, Math.ceil((Math.min(ax, ex, fx) - g.x0) / CELL - 0.5)), i1 = Math.min(g.nx - 1, Math.floor((Math.max(ax, ex, fx) - g.x0) / CELL - 0.5)), j0 = Math.max(0, Math.ceil((Math.min(az, ez, fz) - g.z0) / CELL - 0.5)), j1 = Math.min(g.nz - 1, Math.floor((Math.max(az, ez, fz) - g.z0) / CELL - 0.5));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * g.nx + i, x = g.x0 + (i + 0.5) * CELL, z = g.z0 + (j + 0.5) * CELL, u = ((ez - fz) * (x - fx) + (fx - ex) * (z - fz)) / D, v = ((fz - az) * (x - fx) + (ax - fx) * (z - fz)) / D; if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue;
      const y = u * ay + v * ey + (1 - u - v) * fy, h = g.h[k] / 100; if (y < h + UP && y > h - DOWN) { const q = Math.round(y * 1000); if (q > foot[k]) foot[k] = q; }
    }
  }
  g.foot = foot;
}
