// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Normal and roughness maps for the painted textures. Each texture that has them also paints a
// height picture (white = high, black = low) and a roughness picture (white = matt, black =
// mirror-smooth); this file turns the two into the one map the shader reads.

/**
 * Give a colour canvas a height picture (returned, and on its context as hm) and a roughness
 * picture (on its context as rm). blur rounds the edges (texels), depth scales the slopes.
 */
export function relief(c, blur, depth, level = 200, rough = 225) {
  const plane = (v) => { const h = document.createElement('canvas'); h.width = c.width; h.height = c.height;
    const x = h.getContext('2d', { willReadFrequently: true }); x.fillStyle = grey(v); x.fillRect(0, 0, c.width, c.height); return x; };
  const g = c.getContext('2d'); g.hm = plane(level); g.rm = plane(rough); g.em = plane(0); c.relief = { blur, depth }; return g.hm;
}
/** Paint a rectangle into the roughness picture, where there is one. 0 = mirror-smooth, 255 = matt. */
export function rough(g, v, x, y, w, h) { if (g.rm) { g.rm.fillStyle = grey(v); g.rm.fillRect(x, y, w, h); } }
/** Paint where light shines out in the evening. 0 = dark, 255 = full. */
export function glow(g, v, x, y, w, h) { if (g.em) { g.em.fillStyle = grey(v); g.em.fillRect(x, y, w, h); } }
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
/** Heights (0..1, n x n) to normals, four bytes a texel: x and y (128 = flat), roughness, light in the evening. */
export function normalsFrom(h, n, depth, rgb, lit) {
  const out = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const l = h[y * n + (x + n - 1) % n], r = h[y * n + (x + 1) % n], u = h[((y + n - 1) % n) * n + x], d = h[((y + 1) % n) * n + x];
    const nx = (l - r) * 0.5 * depth, ny = (u - d) * 0.5 * depth, k = 127 / Math.hypot(nx, ny, 1), o = (y * n + x) * 4;
    out[o] = Math.round(nx * k) + 128; out[o + 1] = Math.round(ny * k) + 128; out[o + 2] = rgb ? rgb[o] : 255; out[o + 3] = lit ? lit[o] : 0;
  }
  return out;
}
/** How deep each place lies under the highest one, as the fourth byte: for floors that have no lights, so that the shader can look into the gaps (parallax occlusion mapping). */
const depths = h => { let top = 0, low = 1; for (const v of h) { top = Math.max(top, v); low = Math.min(low, v); } const o = new Uint8Array(h.length * 4); for (let i = 0; i < h.length; i++) o[i * 4 + 3] = o[i * 4] = Math.round((top - h[i]) / (top - low || 1) * 255); return o; };
/** For the texture layers: the normal and roughness maps, and for each layer which map it uses (-1 = flat). */
export function buildNormals(layers, n) {
  const maps = [], index = [];
  for (const c of layers) {
    if (!c.relief) { index.push(-1); continue; }
    const { blur, depth } = c.relief, g = c.getContext('2d'); const d = g.hm.getImageData(0, 0, n, n).data; const h = new Float32Array(n * n);
    for (let i = 0; i < h.length; i++) h[i] = d[i * 4] / 255;
    index.push(maps.length); maps.push(normalsFrom(blurWrap(h, n, blur), n, depth, g.rm.getImageData(0, 0, n, n).data, c.relief.deep ? depths(blurWrap(h, n, 2)) : g.em.getImageData(0, 0, n, n).data)); c.relief = g.hm = g.rm = g.em = null;
  }
  return { maps, index };
}
