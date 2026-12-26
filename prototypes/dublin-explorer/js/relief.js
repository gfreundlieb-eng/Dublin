// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Normal maps for the painted textures. Each texture that has relief also paints a height picture
// (white = high, black = low); this file turns those pictures into the slopes the shader reads.

/** Give a colour canvas a height picture. blur rounds the edges (texels), depth scales the slopes. */
export function relief(c, blur, depth, level = 200) {
  const h = document.createElement('canvas'); h.width = c.width; h.height = c.height;
  const hg = h.getContext('2d', { willReadFrequently: true }); hg.fillStyle = grey(level); hg.fillRect(0, 0, c.width, c.height);
  c.relief = { hg, blur, depth }; c.getContext('2d').hm = hg; return hg;
}
/** A height from 0 (low) to 255 (high) as a fill style. */
export const grey = (v) => { const k = Math.max(0, Math.min(255, v | 0)); return `rgb(${k},${k},${k})`; };

/** Box blur that wraps at the edges, so the tiles still fit together. Twice is close to a soft dome. */
export function blurWrap(src, n, rad) {
  if (rad < 1) return src;
  let a = src; const w = 2 * rad + 1;
  for (let pass = 0; pass < 4; pass++) { // rows, columns, rows, columns
    const b = new Float32Array(n * n), along = pass % 2 ? n : 1, across = pass % 2 ? 1 : n;
    for (let j = 0; j < n; j++) { const o = j * across; let s = 0;
      for (let k = -rad; k <= rad; k++) s += a[o + ((k + n) % n) * along];
      for (let i = 0; i < n; i++) { b[o + i * along] = s / w; s += a[o + ((i + rad + 1) % n) * along] - a[o + ((i - rad + n) % n) * along]; } }
    a = b;
  }
  return a;
}
/** Heights (0..1, n x n) to normals: two bytes a texel, x and y, with 128 for flat. */
export function normalsFrom(h, n, depth) {
  const out = new Uint8Array(n * n * 2);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const l = h[y * n + (x + n - 1) % n], r = h[y * n + (x + 1) % n], u = h[((y + n - 1) % n) * n + x], d = h[((y + 1) % n) * n + x];
    const nx = (l - r) * 0.5 * depth, ny = (u - d) * 0.5 * depth, k = 127 / Math.hypot(nx, ny, 1), o = (y * n + x) * 2;
    out[o] = Math.round(nx * k) + 128; out[o + 1] = Math.round(ny * k) + 128;
  }
  return out;
}
/** For the texture layers: the normal maps, and for each layer which map it uses (-1 = flat). */
export function buildNormals(layers, n) {
  const maps = [], index = [];
  for (const c of layers) {
    if (!c.relief) { index.push(-1); continue; }
    const { hg, blur, depth } = c.relief; const d = hg.getImageData(0, 0, n, n).data; const h = new Float32Array(n * n);
    for (let i = 0; i < h.length; i++) h[i] = d[i * 4] / 255;
    index.push(maps.length); maps.push(normalsFrom(blurWrap(h, n, blur), n, depth)); c.relief = null; c.getContext('2d').hm = null;
  }
  return { maps, index };
}
