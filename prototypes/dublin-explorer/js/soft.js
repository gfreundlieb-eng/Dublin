// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Round shapes in place of facets: clothes from the full model, ironed smooth, and light that runs evenly round hats, bags and shoes.

const place = (P, i) => Math.round(P[i * 3] * 5000) + ',' + Math.round(P[i * 3 + 1] * 5000) + ',' + Math.round(P[i * 3 + 2] * 5000);

const HEMS = new Set([[1, 6], [1, 7], [2, 3], [7, 8], [9, 10]].map(([a, b]) => a * 16 + b)); // where clothes can end: waist, T-shirt sleeve, shorts, ankle
/**
 * Loose clothes with a smooth surface. src = arrays of a skinned mesh, move(place, normal) = the loose cut of one vertex,
 * keep(region) chooses parts. Vertices at the same place move together, then the cloth is ironed; hems and cuffs become even lines.
 */
export function softCloth(src, move, keep, rounds = 14) {
  const { P, N, R, J, W, I } = src, at = new Map(), of = new Int32Array(R.length), Q = [], C = [];
  for (let i = 0; i < R.length; i++) { const k = place(P, i); let g = at.get(k); if (g === undefined) { at.set(k, g = Q.length); Q.push([0, 0, 0]); C.push(0); } of[i] = g; C[g]++;
    const q = move([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], [N[i * 3] / 127, N[i * 3 + 1] / 127, N[i * 3 + 2] / 127]); for (let a = 0; a < 3; a++) Q[g][a] += q[a]; }
  Q.forEach((q, g) => { for (let a = 0; a < 3; a++) q[a] /= C[g]; });
  const tris = [], edges = new Map(), n = Q.length;
  for (let t = 0; t < I.length; t += 3) { const v = [I[t], I[t + 1], I[t + 2]], g = v.map(i => of[i]), reg = Math.min(R[v[0]], R[v[1]], R[v[2]]); if (!v.every(i => keep(R[i])) || g[0] === g[1] || g[1] === g[2] || g[0] === g[2]) continue;
    tris.push({ v, g, reg }); for (let a = 0; a < 3; a++) { const x = Math.min(g[a], g[(a + 1) % 3]), y = Math.max(g[a], g[(a + 1) % 3]), k = x * n + y, e = edges.get(k); if (e) { e.n++; if (e.reg !== reg && HEMS.has(Math.min(e.reg, reg) * 16 + Math.max(e.reg, reg))) e.rim = true; } else edges.set(k, { x, y, reg, n: 1, rim: false }); } }
  const near = Q.map(() => []), rim = Q.map(() => []); // neighbours, and neighbours along a hem
  for (const e of edges.values()) { near[e.x].push(e.y); near[e.y].push(e.x); if (e.rim || e.n === 1) { rim[e.x].push(e.y); rim[e.y].push(e.x); } }
  const seen = new Set(), hems = []; // cuffs lie in one plane across the arm, hems of trousers and jumpers are level; the neck stays open at the front
  Q.forEach((_, g) => { if (seen.has(g) || !rim[g].length) return; const l = [g]; seen.add(g); for (let i = 0; i < l.length; i++) for (const o of rim[l[i]]) if (!seen.has(o)) { seen.add(o); l.push(o); } const m = [0, 1, 2].map(a => l.reduce((s, i) => s + Q[i][a], 0) / l.length); if (Math.abs(m[0]) > 0.3) hems.push([l, 0, m[0]]); else if (m[1] < 1.35 && Math.max(...l.map(i => Math.abs(Q[i][1] - m[1]))) < 0.09) hems.push([l, 1, m[1]]); });
  const level = () => { for (const [l, a, m] of hems) for (const i of l) Q[i][a] = m; };
  level(); for (let r = 0; r < rounds; r++) for (const k of [0.6, -0.615]) { // out and back again, so that nothing shrinks
    const D = Q.map((q, g) => { const l = rim[g].length ? rim[g] : near[g]; if (!l.length) return null; const m = [0, 0, 0]; for (const o of l) for (let a = 0; a < 3; a++) m[a] += Q[o][a]; return m.map((v, a) => (v / l.length - q[a]) * k); });
    D.forEach((d, g) => { if (d) for (let a = 0; a < 3; a++) Q[g][a] += d[a]; });
  }
  level(); const M = Q.map(() => [0, 0, 0]);
  for (const { g } of tris) { const [a, b, c] = g.map(i => Q[i]), u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (const i of g) for (let k = 0; k < 3; k++) M[i][k] += m[k]; }
  const o = { P: [], N: [], UV: [], R: [], J: [], W: [], I: [] }, made = new Map();
  for (const { v, reg } of tris) for (const i of v) { const k = i * 16 + reg; let j = made.get(k); if (j === undefined) { made.set(k, j = o.R.length); const g = of[i], l = Math.hypot(...M[g]) || 1; o.P.push(...Q[g]); o.N.push(...M[g].map(x => Math.round(x / l * 127))); o.UV.push(0, 0); o.R.push(reg); for (let a = 0; a < 4; a++) { o.J.push(J[i * 4 + a]); o.W.push(W[i * 4 + a]); } } o.I.push(j); }
  return o;
}

/** The same clothes with fewer triangles for people far away: vertices within one small cube become one. */
export function fewer(o, size = 0.04) {
  const cells = new Map(), of = o.R.map((_, i) => { const p = [o.P[i * 3], o.P[i * 3 + 1], o.P[i * 3 + 2]], k = p.map(v => Math.round(v / size)).join() + (p[1] < 0.87 ? (p[0] < 0 ? 'r' : 'l') : ''); let c = cells.get(k); if (!c) cells.set(k, c = { p: [0, 0, 0], v: [] }); c.v.push(i); for (let a = 0; a < 3; a++) c.p[a] += p[a]; return c; });
  for (const c of cells.values()) { let best = 1e9; for (const i of c.v) { let d = 0; for (let a = 0; a < 3; a++) d += (o.P[i * 3 + a] - c.p[a] / c.v.length) ** 2; if (d < best) { best = d; c.i = i; } } }
  const q = { P: [], N: [], UV: [], R: [], J: [], W: [], I: [] }, made = new Map();
  for (let t = 0; t < o.I.length; t += 3) { const v = [o.I[t], o.I[t + 1], o.I[t + 2]], c = v.map(i => of[i].i); if (c[0] === c[1] || c[1] === c[2] || c[0] === c[2]) continue; const reg = o.R[v[0]];
    for (const i of c) { const k = i * 16 + reg; let j = made.get(k); if (j === undefined) { made.set(k, j = q.R.length); for (let a = 0; a < 3; a++) { q.P.push(o.P[i * 3 + a]); q.N.push(o.N[i * 3 + a]); } q.UV.push(0, 0); q.R.push(reg); for (let a = 0; a < 4; a++) { q.J.push(o.J[i * 4 + a]); q.W.push(o.W[i * 4 + a]); } } q.I.push(j); } }
  return q;
}

/** Even light over the corners of a thing made of flat pieces, except where two pieces meet at a sharp edge. flat[i] = 1: vertex i has the normal of its piece. */
export function evenLight(o, flat, cos = 0.55) {
  const at = new Map(), N = o.N.slice(); for (let i = 0; i < o.R.length; i++) if (flat[i]) { const k = place(o.P, i) + '|' + o.R[i]; (at.get(k) || at.set(k, []).get(k)).push(i); }
  for (const l of at.values()) for (const i of l) { const m = [0, 0, 0]; for (const j of l) { let d = 0; for (let a = 0; a < 3; a++) d += N[i * 3 + a] * N[j * 3 + a]; if (d < cos * 16129) continue; for (let a = 0; a < 3; a++) m[a] += N[j * 3 + a]; }
    const s = Math.hypot(...m); if (s > 0) for (let a = 0; a < 3; a++) o.N[i * 3 + a] = Math.round(m[a] / s * 127); }
  return o;
}

/** A smooth line through a list of places: adds `more` in-between ones to each gap (Catmull-Rom). */
export function curve(list, more = 3) {
  if (list.length < 3) return list; const w = Math.max(...list.map(p => p.length)), L = list.map(p => Array.from({ length: w }, (_, i) => p[i] || 0)), out = [];
  for (let j = 0; j + 1 < L.length; j++) { const a = L[Math.max(0, j - 1)], b = L[j], c = L[j + 1], d = L[Math.min(L.length - 1, j + 2)];
    for (let k = 0; k <= more; k++) { const t = k / (more + 1), t2 = t * t, t3 = t2 * t; out.push(b.map((_, i) => { const v = 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t2 + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t3), lo = Math.min(b[i], c[i]), hi = Math.max(b[i], c[i]), o = (hi - lo) * 0.15; return Math.max(lo - o, Math.min(hi + o, v)); })); } }
  out.push(L[L.length - 1]); return out;
}
