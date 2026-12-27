// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Houses far away: the same walls and roofs without the small parts. A model house has up to 2,000 triangles, a wide
// street shows a hundred of them, and each is drawn up to four times for one picture.

/** Joins points that lie in the same little cube (cell = its size): they move to the corner that holds the largest face, so that big walls stay exactly where they are. */
export function distant(m, cell) {
  const n = m.nv, key = new Array(n), area = new Float32Array(n), best = new Map(), p = i => [m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2]];
  for (let t = 0; t < m.ni; t += 3) { const [a, b, c] = [m.I[t], m.I[t + 1], m.I[t + 2]], A = p(a), B = p(b), D = p(c), u = B.map((v, k) => v - A[k]), v = D.map((q, k) => q - A[k]), s = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); for (const i of [a, b, c]) area[i] = Math.max(area[i], s); }
  for (let i = 0; i < n; i++) { key[i] = p(i).map(v => Math.round(v / cell)).join(); const b = best.get(key[i]); if (b === undefined || area[i] > area[b]) best.set(key[i], i); }
  const o = { P: [], N: [], UV: [], I: [] }, made = new Map(), seen = new Set();
  const put = i => { const nr = [0, 1, 2].map(k => Math.round(m.N[i * 3 + k] / 30)).join(), id = key[i] + '/' + nr + '/' + m.UV[i * 2].toFixed(3) + ',' + m.UV[i * 2 + 1].toFixed(3); let k = made.get(id); if (k === undefined) { made.set(id, k = o.P.length / 3); o.P.push(...p(best.get(key[i]))); o.N.push(m.N[i * 3], m.N[i * 3 + 1], m.N[i * 3 + 2]); o.UV.push(m.UV[i * 2], m.UV[i * 2 + 1]); } return k; };
  for (let t = 0; t < m.ni; t += 3) { const q = [m.I[t], m.I[t + 1], m.I[t + 2]], [a, b, c] = q.map(i => key[i]); if (a === b || b === c || a === c) continue; const id = [a, b, c].sort().join(';') + (m.N[q[0] * 3] > 0) + (m.N[q[0] * 3 + 2] > 0); if (seen.has(id)) continue; seen.add(id); o.I.push(...q.map(put)); }
  return { ...o, nv: o.P.length / 3, ni: o.I.length };
}
