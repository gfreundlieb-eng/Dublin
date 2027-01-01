// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// People far away, and in shadows and mirrors: the same shapes with about a tenth of the triangles. A figure has up to
// 28,000 of them, a street has thirty figures, and each is drawn up to five times for one picture.

// In between (fine = true, cells of 14 mm): for people a few metres away, where that is one or two points of the
// picture. There front and back of thin things and the two ends of a wound-up pattern stay apart.

/** Joins all points of a skinned mesh that lie in the same little cube (cell = its size in metres) and on the same part of the body. */
export function coarse(p, cell, fine = false) {
  const groups = new Map(), of = new Uint32Array(p.R.length), keep = [];
  for (let i = 0; i < p.R.length; i++) {
    let key = ((Math.floor(p.P[i * 3] / cell + 0.5) + 512) * 1024 + Math.floor(p.P[i * 3 + 1] / cell) + 512) * 1024 + Math.floor(p.P[i * 3 + 2] / cell) + 512; key = key * 16 + p.R[i];
    if (fine) key = (key * 2 + (p.N[i * 3] * 0.3 + p.N[i * 3 + 1] * 0.2 + p.N[i * 3 + 2] > 0 ? 1 : 0)) * 2 + (Math.floor(p.UV[i * 2] * 2) & 1); let g = groups.get(key);
    if (g === undefined) { g = keep.length; groups.set(key, g); keep.push({ i, n: 0, P: [0, 0, 0], N: [0, 0, 0] }); }
    const k = keep[g]; k.n++; for (let a = 0; a < 3; a++) { k.P[a] += p.P[i * 3 + a]; k.N[a] += p.N[i * 3 + a]; } of[i] = g;
  }
  const I = [], seen = new Set(); for (let t = 0; t < p.I.length; t += 3) { const a = of[p.I[t]], b = of[p.I[t + 1]], c = of[p.I[t + 2]]; if (a === b || b === c || a === c) continue; const m = Math.min(a, b, c), s = m === a ? [a, b, c] : m === b ? [b, c, a] : [c, a, b], key = (s[0] * 65536 + s[1]) * 65536 + s[2]; if (seen.has(key)) continue; seen.add(key); I.push(a, b, c); }
  const n = keep.length, o = { P: new Float32Array(n * 3), N: new Int8Array(n * 3), UV: new Float32Array(n * 2), R: new Uint8Array(n), J: new Uint8Array(n * 4), W: new Uint8Array(n * 4), I: Uint16Array.from(I) };
  keep.forEach((k, j) => { const l = Math.hypot(...k.N) || 1; for (let a = 0; a < 3; a++) { o.P[j * 3 + a] = k.P[a] / k.n; o.N[j * 3 + a] = Math.round(k.N[a] / l * 127); }
    o.UV.set(p.UV.subarray(k.i * 2, k.i * 2 + 2), j * 2); o.R[j] = p.R[k.i]; o.J.set(p.J.subarray(k.i * 4, k.i * 4 + 4), j * 4); o.W.set(p.W.subarray(k.i * 4, k.i * 4 + 4), j * 4); });
  return o;
}
