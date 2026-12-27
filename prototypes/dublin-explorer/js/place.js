// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Small helpers for things that are put into the finished city: a free flat place to stand on, and a smooth egg.
import { L } from './textures.js';

/** A flat free place near (x0, z0) for something 2w wide, not on the way of a car or a tram or in front of a door; it is blocked for walkers after that. */
export function site(grid, [x0, z0], busy, ways, w, reach = 34) {
  const g = grid, long = w + 0.35; let best = null, cost = 1e9;
  for (let d = 0; d < reach; d += 1.5) for (let k = 0; k < Math.max(1, d * 2); k++) {
    const a = k / Math.max(1, d * 2) * Math.PI * 2, x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d; if (d > cost) continue; if (!g.canStand(x, z, 1.4) || busy.some(q => Math.hypot(q[0] - x, q[1] - z) < 4.5) || ways.some(l => l.some(q => Math.hypot(q[0] - x, q[1] - z) < 4))) continue;
    for (let t = 0; t < 8; t++) { const yaw = t * Math.PI / 4, c = Math.cos(yaw), s = Math.sin(yaw), at = (u, v) => [x + u * c + v * s, z - u * s + v * c]; let flat = true; const h = g.ground(x, z);
      for (let u = -long; u <= long && flat; u += 0.45) for (const v of [-1.3, -0.6, 0, 0.6, 1.3, 2.2]) { const [px, pz] = at(u, v); if (!g.canStand(px, pz, 0.2) || Math.abs(g.ground(px, pz) - h) > 0.03) { flat = false; break; } }
      if (!flat) continue; const [bx, bz] = at(0, -2.6), wall = !g.walkable(bx, bz), n = d + (wall ? 0 : 5) + (t % 2 ? 2 : 0); if (n < cost) { cost = n; best = { x, z, yaw, y: h, front: at(0, 1.9) }; } }
  }
  if (best) block(g, best.x, best.z, best.yaw, w, 1);
  return best;
}
/** Nobody walks through something 2w wide and 2d deep. */
export function block(g, x, z, yaw, w, d) { const c = Math.cos(yaw), s = Math.sin(yaw), q = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [x + u * c + v * s, z - u * s + v * c]); g.fillPoly(q, i => { g.walk[i] = 0; }); }
/** An egg with a smooth skin: c = middle, q = half sizes. */
export function egg(b, c, q, col, n = 12, m = 8) {
  const w = n + 1, i0 = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, t = j / m * Math.PI, d = [Math.sin(a) * Math.sin(t), -Math.cos(t), Math.cos(a) * Math.sin(t)], g = d.map((v, k) => v / q[k]), l = Math.hypot(...g); i0.push(b.v(d.map((v, k) => c[k] + v * q[k]), g.map(v => v / l), [0.5, 0.5], L.white, col)); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const p = i0[j * w + i], r = i0[j * w + i + 1], s = i0[(j + 1) * w + i], t = i0[(j + 1) * w + i + 1]; b.cur.idx.push(p, r, t, p, t, s); b.tris += 2; }
}
