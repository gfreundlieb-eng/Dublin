// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// What looks solid is solid: every piece of the finished city between knee and head height closes the ground under it.
// And what looks free is free: openUp() lets one walk on all the ground nobody has built on (between houses, along the quays).
// Runs once while loading, after everything is built and before people choose their paths.
import { L } from './textures.js';

const SOFT = new Set([L.flowers, L.leaves, L.autumn, L.fallen, L.bunting, L.sea]); // these give way
const LOW = 0.5, HIGH = 1.6, STEP = 0.22, BARE = -4; // metres above the ground there; distance between the points that are tested; height of the bare ground in cm

// ground nobody has built on, or that belongs to a house which is smaller than its plot (loose: see Grid)
const bare = (g, k) => !g.walk[k] && (g.loose[k] ? g.h[k] >= 0 : !g.occ[k] && g.h[k] === 0);
/** Closes the ground under solid things. Returns how many squares of the grid were closed. */
export function solidify(b, g) {
  let n = 0; const hit = g.hit = new Uint8Array(g.walk.length); // hit: something stands on ground that is neither street nor house
  for (const c of b.chunks.values()) { const p = c.pos, I = c.idx;
    for (let i = 0; i < I.length; i += 3) {
      const a = I[i] * 3, d = I[i + 1] * 3, e = I[i + 2] * 3, ya = p[a + 1], yd = p[d + 1], ye = p[e + 1];
      if (Math.max(ya, yd, ye) < LOW || Math.min(ya, yd, ye) > 4 || SOFT.has(c.layer[I[i]])) continue;
      const len = (q, r) => Math.hypot(p[q] - p[r], p[q + 1] - p[r + 1], p[q + 2] - p[r + 2]), U = Math.min(400, Math.ceil(Math.max(len(a, e), len(a, d)) / STEP)), V = Math.min(400, Math.max(1, Math.ceil(len(d, e) / STEP)));
      for (let u = 0; u <= U; u++) { const s = u / U, W = Math.ceil(V * s); for (let v = 0; v <= W; v++) { const t = W ? v / W : 0, k1 = s * (1 - t), k2 = s * t, k0 = 1 - s, y = ya * k0 + yd * k1 + ye * k2; if (y < LOW - 3 || y > HIGH + 3) continue;
        const k = g.idx(p[a] * k0 + p[d] * k1 + p[e] * k2, p[a + 2] * k0 + p[d + 2] * k1 + p[e + 2] * k2); if (k < 0 || !g.walk[k] && !bare(g, k)) continue; const h = y - g.h[k] / 100; if (h > LOW && h < HIGH) { if (g.walk[k]) { g.walk[k] = 0; n++; } else hit[k] = 1; } } }
    } }
  return n;
}

/** Opens the bare ground that one can get to from the streets. east: where the ground of the city ends. Returns how many squares were opened. */
export function openUp(g, east) {
  const { nx, nz, walk, hit } = g, M = 4, last = Math.min(nx - M, Math.floor((east - g.x0) * 2) - 1); let q = [], n = 0;
  const step = (k, out) => { for (const t of [k - 1, k + 1, k - nx, k + nx]) { const i = t % nx, j = (t - i) / nx; if (i < M || i >= last || j < M || j >= nz - M || hit[t] || !bare(g, t)) continue; walk[t] = 1; g.occ[t] = g.tall[t] = 0; if (!g.h[t]) g.h[t] = BARE; n++; out.push(t); } };
  for (let k = nx; k < walk.length - nx; k++) if (walk[k]) step(k, q);
  while (q.length) { const next = []; for (const k of q) step(k, next); q = next; }
  g.hit = g.loose = null; return n;
}
/** Opens the gaps between houses in which a person fits, although the squares of the grid are too coarse for them. */
export function openGaps(g, ways) {
  const open = (x, z) => { const k = g.idx(x, z); if (k < 0 || g.walk[k]) return; g.walk[k] = 1; g.occ[k] = g.tall[k] = 0; if (g.h[k] <= 0) g.h[k] = BARE; };
  for (const w of ways) for (let i = 0; i + 3 < w.length; i += 2) { const n = Math.ceil(Math.hypot(w[i + 2] - w[i], w[i + 3] - w[i + 1]) / 0.1);
    for (let j = 0; j <= n; j++) { const x = w[i] + (w[i + 2] - w[i]) * j / n, z = w[i + 1] + (w[i + 3] - w[i + 1]) * j / n; open(x, z); for (let a = 0; a < 16; a++) open(x + Math.cos(a * Math.PI / 8) * 0.45, z + Math.sin(a * Math.PI / 8) * 0.45); } }
}
/**
 * Closes every yard that has no way out, so that nobody can be set down in one (as behind Tara Street station).
 * starts: a point [x, z] in each part of the world one is meant to be in. Walks in steps of 25 cm, as finely as the player does.
 * Returns how many squares were closed.
 */
export function closeYards(g, starts) {
  const w = g.nx * 2, h = g.nz * 2, seen = new Uint8Array(w * h), { nx, walk } = g, X = k => g.x0 + (k % w + 0.5) / 4, Z = k => g.z0 + (Math.floor(k / w) + 0.5) / 4;
  const cell = k => (Math.floor(k / w) >> 1) * nx + ((k % w) >> 1), wide = c => walk[c] && walk[c - 1] && walk[c + 1] && walk[c - nx] && walk[c + nx] && walk[c - nx - 1] && walk[c - nx + 1] && walk[c + nx - 1] && walk[c + nx + 1];
  const can = k => { const c = cell(k); return walk[c] && (wide(c) || g.canStand(X(k), Z(k))); }, stack = [];
  for (const [x0, z0] of starts) { const [x, z] = g.nearestWalkable(x0, z0), k = Math.floor((z - g.z0) * 4) * w + Math.floor((x - g.x0) * 4); for (const t of [k, k - 1, k + 1, k - w, k + w]) if (!seen[t] && can(t)) { seen[t] = 1; stack.push(t); } }
  while (stack.length) { const k = stack.pop(); for (const t of [k - 1, k + 1, k - w, k + w]) if (t > 2 * w && t < seen.length - 2 * w && !seen[t] && can(t)) { seen[t] = 1; stack.push(t); } }
  let n = 0; const shut = []; for (let c = 2 * nx; c < walk.length - 2 * nx; c++) { if (!walk[c]) continue; const k = Math.floor(c / nx) * 2 * w + (c % nx) * 2, four = [k, k + 1, k + w, k + w + 1]; if (!four.some(t => seen[t]) && four.some(can)) shut.push(c); }
  for (const c of shut) { walk[c] = 0; n++; } return n;
}
