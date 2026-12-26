// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// What looks solid is solid: every piece of the finished city between knee and head height closes the ground under it.
// Runs once while loading, after everything is built and before people choose their paths.
import { L } from './textures.js';

const SOFT = new Set([L.flowers, L.leaves, L.autumn, L.fallen, L.bunting, L.sea]); // these give way
const LOW = 0.5, HIGH = 1.6, STEP = 0.22; // metres above the ground there; distance between the points that are tested

/** Closes the ground under solid things. Returns how many squares of the grid were closed. */
export function solidify(b, g) {
  let n = 0;
  for (const c of b.chunks.values()) { const p = c.pos, I = c.idx;
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i] * 3, d = I[i + 1] * 3, e = I[i + 2] * 3, ya = p[a + 1], yd = p[d + 1], ye = p[e + 1];
      if (Math.max(ya, yd, ye) < LOW || Math.min(ya, yd, ye) > 4 || SOFT.has(c.layer[I[i]])) continue;
      const len = (q, r) => Math.hypot(p[q] - p[r], p[q + 1] - p[r + 1], p[q + 2] - p[r + 2]), U = Math.min(400, Math.ceil(Math.max(len(a, e), len(a, d)) / STEP)), V = Math.min(400, Math.max(1, Math.ceil(len(d, e) / STEP)));
      for (let u = 0; u <= U; u++) { const s = u / U, W = Math.ceil(V * s); for (let v = 0; v <= W; v++) { const t = W ? v / W : 0, k1 = s * (1 - t), k2 = s * t, k0 = 1 - s, y = ya * k0 + yd * k1 + ye * k2; if (y < LOW - 3 || y > HIGH + 3) continue;
        const k = g.idx(p[a] * k0 + p[d] * k1 + p[e] * k2, p[a + 2] * k0 + p[d + 2] * k1 + p[e + 2] * k2); if (k < 0 || !g.walk[k]) continue; const h = y - g.h[k] / 100; if (h > LOW && h < HIGH) { g.walk[k] = 0; n++; } } }
    } }
  return n;
}
