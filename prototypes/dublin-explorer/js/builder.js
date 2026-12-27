// Geometry builder: accumulates triangles into 64 m chunks for the static texture-array shader.
export const CH = 64;
export const C = (hex, spec = 0) => { const n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255, 255 - Math.round(spec * 255)]; };
export const WHITE = [255, 255, 255, 255];

export class Builder {
  constructor() { this.chunks = new Map(); this.cur = null; this.tris = 0; this.lights = []; /* [x, y, z, strength] of what shines in the evening */ }
  at(x, z) {
    const k = Math.floor(x / CH) + ',' + Math.floor(z / CH); let c = this.chunks.get(k);
    if (!c) { c = { pos: [], nrm: [], uv: [], layer: [], col: [], idx: [], near: [], far: [], min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] }; this.chunks.set(k, c); }
    this.cur = c; return this;
  }
  /** What fn builds is drawn only from nearby (a piece of the city closer than detail_far); fn stays in one place. */
  nearby(fn) { const c = this.cur, from = c.idx.length; fn(); if (c.idx.length > from) c.near.push([from, c.idx.length]); }
  /** What fn builds takes the place of nearby() from further away; nobody bumps into it. */
  faraway(fn) { const c = this.cur, own = c.idx, n = this.tris; c.idx = c.far; fn(); c.idx = own; this.tris = n; }
  v(p, n, uv, layer, col) {
    const c = this.cur; const i = c.pos.length / 3;
    c.pos.push(p[0], p[1], p[2]); c.nrm.push(n[0], n[1], n[2]); c.uv.push(uv[0], uv[1]); c.layer.push(layer); c.col.push(col[0], col[1], col[2], col[3]);
    for (let k = 0; k < 3; k++) { if (p[k] < c.min[k]) c.min[k] = p[k]; if (p[k] > c.max[k]) c.max[k] = p[k]; }
    return i;
  }
  // a,b,c,d counter-clockwise seen from the front
  quad(a, b, c, d, uv, layer, col = WHITE, n) {
    if (!n) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
      n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const l = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / l, n[1] / l, n[2] / l]; }
    const i = this.v(a, n, uv[0], layer, col); this.v(b, n, uv[1], layer, col); this.v(c, n, uv[2], layer, col); this.v(d, n, uv[3], layer, col);
    this.cur.idx.push(i, i + 1, i + 2, i, i + 2, i + 3); this.tris += 2;
  }
  tri(a, b, c, uv, layer, col = WHITE, n) {
    if (!n) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const l = Math.hypot(n[0], n[1], n[2]) || 1; n = [n[0] / l, n[1] / l, n[2] / l]; }
    const i = this.v(a, n, uv[0], layer, col); this.v(b, n, uv[1], layer, col); this.v(c, n, uv[2], layer, col);
    this.cur.idx.push(i, i + 1, i + 2); this.tris++;
  }
  // vertical wall from (x0,z0) to (x1,z1) (left to right seen from outside), y0..y1, uv repeats
  wall(x0, z0, x1, z1, y0, y1, layer, col, ur, vr, u0 = 0, v0 = 0) {
    this.quad([x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], [[u0, v0 + vr], [u0 + ur, v0 + vr], [u0 + ur, v0], [u0, v0]], layer, col);
  }
  // horizontal polygon (convex or simple concave), facing up; uv = world xz / scale
  poly(pts, y, layer, col, scale = 2, down = false) {
    const tris = triangulate(pts);
    for (const [a, b, c] of tris) {
      const A = [pts[a][0], y, pts[a][1]], B = [pts[b][0], y, pts[b][1]], Cc = [pts[c][0], y, pts[c][1]];
      const uv = [[A[0] / scale, A[2] / scale], [B[0] / scale, B[2] / scale], [Cc[0] / scale, Cc[2] / scale]];
      if (down) this.tri(A, Cc, B, [uv[0], uv[2], uv[1]], layer, col, [0, -1, 0]); else this.tri(A, B, Cc, uv, layer, col, [0, 1, 0]);
    }
  }
  // oriented box. f: {front,back,left,right,top} each {layer,col,ur,vr} or null. yaw: local +z -> (sin, cos)
  box(cx, cz, w, d, y0, y1, yaw, f) {
    const s = Math.sin(yaw), c = Math.cos(yaw), hw = w / 2, hd = d / 2;
    const P = (lx, lz) => [cx + lx * c + lz * s, cz - lx * s + lz * c];
    const fl = P(-hw, hd), fr = P(hw, hd), br = P(hw, -hd), bl = P(-hw, -hd);
    const h = y1 - y0;
    const side = (o, A, B, len) => { if (!o) return; this.wall(A[0], A[1], B[0], B[1], y0, y1, o.layer, o.col || WHITE, o.ur ?? len / 3, o.vr ?? h / 3, o.u0 || 0, o.v0 || 0); };
    side(f.front, fl, fr, w); side(f.right, fr, br, d); side(f.back, br, bl, w); side(f.left, bl, fl, d);
    if (f.top) { const o = f.top; const sc = o.scale || 3; this.quad([fl[0], y1, fl[1]], [fr[0], y1, fr[1]], [br[0], y1, br[1]], [bl[0], y1, bl[1]],
      [[fl[0] / sc, fl[1] / sc], [fr[0] / sc, fr[1] / sc], [br[0] / sc, br[1] / sc], [bl[0] / sc, bl[1] / sc]], o.layer, o.col || WHITE, [0, 1, 0]); }
    if (f.bottom) { const o = f.bottom; this.quad([fl[0], y0, fl[1]], [bl[0], y0, bl[1]], [br[0], y0, br[1]], [fr[0], y0, fr[1]], [[0, 0], [1, 0], [1, 1], [0, 1]], o.layer, o.col || WHITE, [0, -1, 0]); }
    return { fl, fr, br, bl };
  }
  // simple solid box with one material
  block(cx, cz, w, d, y0, y1, yaw, layer, col, top = true, sc = 3) {
    const o = { layer, col }; return this.box(cx, cz, w, d, y0, y1, yaw, { front: o, back: o, left: o, right: o, top: top ? { layer, col, scale: sc } : null });
  }
  // cylinder / cone along y
  cyl(cx, cz, y0, y1, r0, r1, seg, layer, col, ur = 1, vr = 1, capTop = true, exact = false) {
    if (!exact && Math.max(r0, r1) < 1.6) seg = Math.max(seg, Math.max(r0, r1) > 0.3 ? 20 : 12); // posts and small round things are round
    const pts = [];
    for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2; pts.push([Math.cos(a), Math.sin(a), i / seg]); }
    const dr = r0 - r1, h = y1 - y0, sl = Math.hypot(dr, h) || 1;
    for (let i = 0; i < seg; i++) {
      const [c0, s0, u0] = pts[i], [c1, s1, u1] = pts[i + 1];
      const n0 = [c0 * h / sl, dr / sl, s0 * h / sl], n1 = [c1 * h / sl, dr / sl, s1 * h / sl];
      const a = [cx + c0 * r0, y0, cz + s0 * r0], b = [cx + c1 * r0, y0, cz + s1 * r0], cc = [cx + c1 * r1, y1, cz + s1 * r1], d = [cx + c0 * r1, y1, cz + s0 * r1];
      const ia = this.v(a, n0, [u0 * ur, vr], layer, col), id = this.v(d, n0, [u0 * ur, 0], layer, col), ib = this.v(b, n1, [u1 * ur, vr], layer, col), ic = this.v(cc, n1, [u1 * ur, 0], layer, col);
      this.cur.idx.push(ia, id, ic, ia, ic, ib); this.tris += 2;
    }
    if (capTop && r1 > 0.001) {
      const ic = this.v([cx, y1, cz], [0, 1, 0], [0.5, 0.5], layer, col);
      for (let i = 0; i < seg; i++) { const [c0, s0] = pts[i], [c1, s1] = pts[i + 1];
        const i0 = this.v([cx + c0 * r1, y1, cz + s0 * r1], [0, 1, 0], [0.5 + c0 * 0.5, 0.5 + s0 * 0.5], layer, col);
        const i1 = this.v([cx + c1 * r1, y1, cz + s1 * r1], [0, 1, 0], [0.5 + c1 * 0.5, 0.5 + s1 * 0.5], layer, col);
        this.cur.idx.push(ic, i1, i0); this.tris++; }
    }
  }
  // small round ball, tall = how much higher than wide
  ball(x, y, z, r, layer, col, tall = 1, n = 6, m = 4) {
    const c = this.cur, first = c.pos.length / 3;
    for (let j = 0; j <= m; j++) for (let i = 0; i < (j % m ? n : 1); i++) { const a = i / n * 6.2832, e = (j / m - 0.5) * Math.PI, q = Math.cos(e), p = [Math.cos(a) * q, Math.sin(e), Math.sin(a) * q]; this.v([x + p[0] * r, y + p[1] * r * tall, z + p[2] * r], p, [0, 0], layer, col); }
    const at = (j, i) => first + (j === 0 ? 0 : 1 + (j - 1) * n + (j === m ? 0 : i % n));
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const A = at(j, i), B = at(j, i + 1), D = at(j + 1, i + 1), E = at(j + 1, i); if (j) { c.idx.push(A, D, B); this.tris++; } if (j < m - 1) { c.idx.push(A, E, D); this.tris++; } }
  }
  // triangular prism (pediment / pitched roof) along local x; base at y0, apex at y1. yaw like box
  prism(cx, cz, w, d, y0, y1, yaw, layer, col, roofLayer, roofCol, sc = 3) {
    const s = Math.sin(yaw), c = Math.cos(yaw), hw = w / 2, hd = d / 2;
    const P = (lx, lz, y) => [cx + lx * c + lz * s, y, cz - lx * s + lz * c];
    const fl = P(-hw, hd, y0), fr = P(hw, hd, y0), ft = P(0, hd, y1), bl = P(-hw, -hd, y0), br = P(hw, -hd, y0), bt = P(0, -hd, y1);
    this.tri(fl, fr, ft, [[0, 1], [w / sc, 1], [w / sc / 2, 1 - (y1 - y0) / sc]], layer, col);
    this.tri(br, bl, bt, [[0, 1], [w / sc, 1], [w / sc / 2, 1 - (y1 - y0) / sc]], layer, col);
    const sl = Math.hypot(hw, y1 - y0);
    this.quad(fr, br, bt, ft, [[0, sl / sc], [d / sc, sl / sc], [d / sc, 0], [0, 0]], roofLayer ?? layer, roofCol ?? col);
    this.quad(bl, fl, ft, bt, [[0, sl / sc], [d / sc, sl / sc], [d / sc, 0], [0, 0]], roofLayer ?? layer, roofCol ?? col);
  }
  // hipped/pyramid roof over a box
  pyramid(cx, cz, w, d, y0, y1, yaw, layer, col, sc = 3) {
    const s = Math.sin(yaw), c = Math.cos(yaw), hw = w / 2, hd = d / 2;
    const P = (lx, lz, y) => [cx + lx * c + lz * s, y, cz - lx * s + lz * c];
    const a = P(-hw, hd, y0), b = P(hw, hd, y0), cc = P(hw, -hd, y0), dd = P(-hw, -hd, y0), t = P(0, 0, y1);
    const uv = [[0, 1], [1, 1], [0.5, 0]];
    this.tri(a, b, t, uv, layer, col); this.tri(b, cc, t, uv, layer, col); this.tri(cc, dd, t, uv, layer, col); this.tri(dd, a, t, uv, layer, col);
  }
  // crossed billboard quads (foliage); mid = middle of the whole crown: the light then goes round the crown as if it were one ball
  cross(cx, cy, cz, size, layer, col, n = 3, rot = 0, mid = null) {
    const c0 = this.cur, first = c0.pos.length / 3;
    for (let i = 0; i < n; i++) {
      const a = rot + i * Math.PI / n, dx = Math.cos(a) * size / 2, dz = Math.sin(a) * size / 2;
      this.quad([cx - dx, cy - size / 2, cz - dz], [cx + dx, cy - size / 2, cz + dz], [cx + dx, cy + size / 2, cz + dz], [cx - dx, cy + size / 2, cz - dz], [[0, 1], [1, 1], [1, 0], [0, 0]], layer, col, [0, 1, 0]);
    }
    // horizontal layer for top view
    const h = size * 0.42;
    this.quad([cx - h, cy + size * 0.15, cz - h], [cx + h, cy + size * 0.15, cz - h], [cx + h, cy + size * 0.15, cz + h], [cx - h, cy + size * 0.15, cz + h], [[0, 0], [1, 0], [1, 1], [0, 1]], layer, col, [0, 1, 0]);
    if (mid) for (let i = first * 3; i < c0.pos.length; i += 3) { const d = [c0.pos[i] - mid[0], c0.pos[i + 1] - mid[1] + size * 0.25, c0.pos[i + 2] - mid[2]], l = Math.hypot(...d) || 1; for (let k = 0; k < 3; k++) c0.nrm[i + k] = d[k] / l; }
  }
  // append a mesh (from arrays) with a transform: pos Float32, nrm Int8, uv Float32, idx Uint16; fn(x,y,z)->[x,y,z], rotN(n)->n
  mesh(m, xf, nf, layer, col) {
    const c = this.cur, base = c.pos.length / 3;
    for (let i = 0; i < m.nv; i++) {
      const p = xf(m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2]); const n = nf(m.N[i * 3] / 127, m.N[i * 3 + 1] / 127, m.N[i * 3 + 2] / 127);
      this.v(p, n, [m.UV[i * 2], m.UV[i * 2 + 1]], layer, col);
    }
    for (let i = 0; i < m.ni; i++) c.idx.push(base + m.I[i]);
    this.tris += m.ni / 3;
  }
  finish(r) {
    const out = [];
    for (const c of this.chunks.values()) {
      if (!c.idx.length) continue;
      out.push(r.staticMesh({ pos: new Float32Array(c.pos), nrm: new Float32Array(c.nrm), uv: new Float32Array(c.uv), layer: new Uint8Array(c.layer),
        col: new Uint8Array(c.col), idx: new Uint32Array(c.idx), near: c.near, far: c.far, min: c.min, max: c.max }));
    }
    this.chunks.clear(); return out;
  }
}

// ear clipping triangulation of a simple polygon [[x,z],...]
export function triangulate(pts) {
  const n = pts.length; if (n < 3) return [];
  let area = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
  const idx = [...Array(n).keys()]; if (area < 0) idx.reverse();
  const out = []; let guard = 0;
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const inside = (p, a, b, c) => cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;
  while (idx.length > 3 && guard++ < 1000) {
    let cut = false;
    for (let i = 0; i < idx.length; i++) {
      const i0 = idx[(i + idx.length - 1) % idx.length], i1 = idx[i], i2 = idx[(i + 1) % idx.length];
      const a = pts[i0], b = pts[i1], c = pts[i2];
      if (cross(a, b, c) <= 0) continue;
      let ok = true; for (const j of idx) { if (j === i0 || j === i1 || j === i2) continue; if (inside(pts[j], a, b, c)) { ok = false; break; } }
      if (!ok) continue;
      // our quads are CCW in x,z; for an up-facing face (y up, z south) we need the order (a,c,b)
      out.push([i0, i2, i1]); idx.splice(i, 1); cut = true; break;
    }
    if (!cut) break;
  }
  if (idx.length === 3) out.push([idx[0], idx[2], idx[1]]);
  return out;
}
