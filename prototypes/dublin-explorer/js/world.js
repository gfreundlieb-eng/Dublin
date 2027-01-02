// Procedural central Dublin
import { dressFront } from './facade.js';
import { Builder, C, WHITE } from './builder.js';
import { L } from './textures.js';
import { rng } from './math.js';
import * as LAY from './layout.js';
import { crossings } from './cars.js';
import { buildCourts } from './courts.js';
import { buildMall } from './mall.js';
import { buildSites, buildMarket } from './sites.js';
import { buildPlaces } from './places.js';
import { buildLiberties, libertyStalls } from './liberties.js';
import { buildGaol } from './gaolhouse.js';
import { buildRiverside } from './riverside.js';
import { buildGreenside } from './greenside.js';
import { buildEastside } from './eastside.js';
import { buildTrail } from './trail.js';
import { buildLast } from './lastgaps.js';
import { buildParkGate } from './parkgate.js';
import { buildLandmarks } from './landmarks.js';
import { BRIGHT_DOORS, terraceHouse } from './terrace.js';
import { buildCroke } from './croke.js';
import { buildSeaside } from './seaside.js';
import { buildFestive } from './festive.js';
import { buildPubs, pubFor, kit } from './pubs.js';
import { buildShops } from './shops.js';
import { buildFamine } from './famine.js';
import { solidify } from './solid.js';
import { grammarHouse } from './grammar.js';
import { buildLuas, layRails } from './luas.js';
import { measureGround } from './feet.js';
import { front } from './green.js';
import { buildGreen, buildMolly, markGreen, lakeWater, WALKS, LANE } from './green.js';

export const CELL = 0.5;
export class Grid {
  constructor(b) {
    this.x0 = b.x0; this.z0 = b.z0; this.nx = Math.ceil((b.x1 - b.x0) / CELL); this.nz = Math.ceil((b.z1 - b.z0) / CELL);
    const n = this.nx * this.nz;
    this.walk = new Uint8Array(n); this.h = new Int16Array(n); this.occ = new Uint8Array(n); this.tall = new Uint8Array(n); this.loose = new Uint8Array(n); this.foot = null; // foot: the ground as one sees it, in millimetres (feet.js)
  }
  idx(x, z) { const i = Math.floor((x - this.x0) / CELL), j = Math.floor((z - this.z0) / CELL); return i < 0 || j < 0 || i >= this.nx || j >= this.nz ? -1 : j * this.nx + i; }
  fillPoly(pts, fn) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const i0 = Math.max(0, Math.floor((x0 - this.x0) / CELL)), i1 = Math.min(this.nx - 1, Math.floor((x1 - this.x0) / CELL));
    const j0 = Math.max(0, Math.floor((z0 - this.z0) / CELL)), j1 = Math.min(this.nz - 1, Math.floor((z1 - this.z0) / CELL));
    const n = pts.length;
    for (let j = j0; j <= j1; j++) {
      const z = this.z0 + (j + 0.5) * CELL; const xs = [];
      for (let k = 0; k < n; k++) { const a = pts[k], b = pts[(k + 1) % n]; if ((a[1] <= z) !== (b[1] <= z)) xs.push(a[0] + (z - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((a, b) => a - b);
      for (let q = 0; q + 1 < xs.length; q += 2) {
        const ia = Math.max(i0, Math.ceil((xs[q] - this.x0) / CELL - 0.5)), ib = Math.min(i1, Math.floor((xs[q + 1] - this.x0) / CELL - 0.5));
        for (let i = ia; i <= ib; i++) fn(j * this.nx + i, this.x0 + (i + 0.5) * CELL, z);
      }
    }
  }
  fillCircle(cx, cz, r, fn) { const pts = []; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } this.fillPoly(pts, fn); }
  walkable(x, z) { const i = this.idx(x, z); return i >= 0 && this.walk[i] === 1; }
  canStand(x, z, r = 0.32) {
    if (!this.walkable(x, z)) return false;
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; if (!this.walkable(x + Math.cos(a) * r, z + Math.sin(a) * r)) return false; }
    return true;
  }
  /** Height of the ground without steps between the squares, for feet. */
  smooth(x, z) {
    const u = (x - this.x0) / CELL - 0.5, v = (z - this.z0) / CELL - 0.5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, own = this.ground(x, z), at = (p, q) => { const k = q * this.nx + p; return p < 0 || q < 0 || p >= this.nx || q >= this.nz || !this.walk[k] ? own : this.high(k); };
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
  }
  ground(x, z) { const i = this.idx(x, z); return i < 0 ? 0 : this.high(i); }
  high(k) { return this.foot && this.foot[k] > -32768 && this.h[k] > -50 ? this.foot[k] / 1000 : this.h[k] / 100; }
  tallAt(x, z) { const i = this.idx(x, z); return i < 0 ? 0 : this.tall[i]; }
  /** The plot is larger than what stands on it: what looks free there may be opened (solid.js). */
  loosen(pts) { this.fillPoly(pts, i => { this.loose[i] = 1; }); }
  // area is free for a building: not walkable, not occupied
  free(pts) { let ok = true; this.fillPoly(pts, i => { if (this.walk[i] || this.occ[i]) ok = false; }); return ok; }
  occupy(pts, height = 10, block = true) { this.fillPoly(pts, i => { this.occ[i] = 1; if (block) this.walk[i] = 0; this.tall[i] = Math.max(this.tall[i], Math.min(255, height)); }); }
  nearestWalkable(x, z, maxR = 20) {
    if (this.canStand(x, z, 0.4)) return [x, z];
    for (let r = 0.5; r < maxR; r += 0.5) for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (this.canStand(px, pz, 0.4)) return [px, pz]; }
    return [x, z];
  }
}

// ----- polyline helpers -----
export function catmull(pts, step = 4) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const n = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(c => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3))); }
  }
  out.push(pts[pts.length - 1]); return out;
}
// left normal of direction (dx,dz) is (dz,-dx)
export function offset(pts, d) {
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[Math.min(pts.length - 1, i + 1)];
    let n1 = norm(b[0] - a[0], b[1] - a[1]), n2 = norm(c[0] - b[0], c[1] - b[1]);
    if (i === 0) n1 = n2; if (i === pts.length - 1) n2 = n1;
    let nx = n1[1] + n2[1], nz = -n1[0] - n2[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
    const cosh = nx * n1[1] + nz * -n1[0]; const m = d / Math.max(0.5, cosh);
    out.push([b[0] + nx * m, b[1] + nz * m]);
  }
  return out;
}
function norm(x, z) { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; }
function lengthOf(pts) { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; }
export function along(pts, s) { // point and direction at arc length s
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (s <= l || i === pts.length - 1) { const t = Math.min(1, s / (l || 1)); const d = norm(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      return { p: [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t], d }; }
    s -= l;
  }
}
function pointInPoly(x, z, pts) { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }
function rect(a, b, hw) { const d = norm(b[0] - a[0], b[1] - a[1]), nx = d[1] * hw, nz = -d[0] * hw; return [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]]; }
const SURF = { asphalt: L.asphalt, cobble: L.cobble, paving: L.paving, grass: L.grass };
const SURF_SCALE = { asphalt: 4, cobble: 2, paving: 3, grass: 4 };

export function buildWorld(r) {
  const b = new Builder(); const g = new Grid(LAY.BOUNDS); const R = rng(1592);
  const W = { grid: g, stations: [], spots: [], paths: [], statues: [], flags: [], lamps: [], benches: [], smoke: CHIMNEYS, steam: [] };
  const carriage = []; // polygons of carriageways (for clipping pavements)

  // ---------- river & quays ----------
  const riv = catmull(LAY.RIVER.pts, 4); const rh = LAY.RIVER.width / 2;
  W.river = riv;
  const quays = [];
  for (const side of [1, -1]) { // 1 = left (north), -1 = south
    const cl = offset(riv, side * (rh + 2.5 + 4.5));
    quays.push({ id: side > 0 ? 'quayN' : 'quayS', name: side > 0 ? 'North Quays' : 'South Quays', pts: side > 0 ? cl : cl.slice().reverse(), cw: 9, pwL: 3, pwR: 2.5, surf: 'asphalt', style: 'quay', riverSide: true });
  }
  const streets = [...LAY.STREETS.map(s => ({ ...s, pwL: s.pw, pwR: s.pw })), ...quays, { ...LAY.MERRION, pwL: LAY.MERRION.pw, pwR: LAY.MERRION.pw }, { ...LAY.JONES, pwL: LAY.JONES.pw, pwR: LAY.JONES.pw }, { ...LAY.SANDYCOVE, pwL: LAY.SANDYCOVE.pw, pwR: LAY.SANDYCOVE.pw }, { ...LAY.GREENST, pwL: LAY.GREENST.pw, pwR: LAY.GREENST.pw }]; const R4 = rng(1762), R5 = rng(1913), R6 = rng(1880), early = new Set(), split = new Set(), razed = []; let doors = 0;
  W.streets = streets;

  // ---------- walk grid: pavements first, then carriageways ----------
  const markWalk = s => {
    const pts = s.pts;
    for (let i = 0; i + 1 < pts.length; i++) {
      const hwL = s.cw / 2 + s.pwL, hwR = s.cw / 2 + s.pwR, a = pts[i], c = pts[i + 1];
      const d = norm(c[0] - a[0], c[1] - a[1]); const ext = 0.6;
      const a2 = [a[0] - d[0] * ext, a[1] - d[1] * ext], c2 = [c[0] + d[0] * ext, c[1] + d[1] * ext];
      const poly = [[a2[0] + d[1] * hwL, a2[1] - d[0] * hwL], [c2[0] + d[1] * hwL, c2[1] - d[0] * hwL], [c2[0] - d[1] * hwR, c2[1] + d[0] * hwR], [a2[0] - d[1] * hwR, a2[1] + d[0] * hwR]];
      g.fillPoly(poly, (k) => { g.walk[k] = 1; g.h[k] = 12; });
    }
    for (let i = 1; i + 1 < pts.length; i++) g.fillCircle(pts[i][0], pts[i][1], s.cw / 2 + Math.min(s.pwL, s.pwR), k => { g.walk[k] = 1; if (g.h[k] !== 0) g.h[k] = 12; });
  }, markRoad = s => {
    const pts = s.pts; const hh = s.surf === 'cobble' ? 3 : (s.surf === 'paving' ? 12 : 0);
    for (let i = 0; i + 1 < pts.length; i++) { const poly = rect(pts[i], pts[i + 1], s.cw / 2); carriage.push({ poly, s }); g.fillPoly(poly, k => { g.walk[k] = 1; g.h[k] = hh; }); }
    for (let i = 1; i + 1 < pts.length; i++) g.fillCircle(pts[i][0], pts[i][1], s.cw / 2, k => { g.walk[k] = 1; g.h[k] = hh; });
  };
  const old = streets.filter(s => s.id !== 'green'); old.forEach(markWalk); old.forEach(markRoad);
  for (const p of LAY.PLAZAS) g.fillPoly(p.pts, k => { g.walk[k] = 1; g.h[k] = 1; });
  // river blocked (water + quay wall)
  const riverPoly = [...offset(riv, rh + 0.6), ...offset(riv, -rh - 0.6).reverse()];
  g.fillPoly(riverPoly, k => { g.walk[k] = 0; g.occ[k] = 1; g.h[k] = -300; });

  // ---------- bridges ----------
  W.bridges = [];
  for (const br of LAY.BRIDGES) {
    // local axis: across the river = normal of river at nearest point
    let best = 0, bd = 1e9; riv.forEach((p, i) => { const d = Math.hypot(p[0] - br.c[0], p[1] - br.c[1]); if (d < bd) { bd = d; best = i; } });
    const a = riv[Math.max(0, best - 1)], c = riv[Math.min(riv.length - 1, best + 1)]; const t = norm(c[0] - a[0], c[1] - a[1]); // along river
    const nrm = [t[1], -t[0]]; // towards north
    const info = { ...br, t, n: nrm, over: (x, z) => pointInPoly(x, z, riverPoly) }; // over: above the water, where a bridge needs walls
    W.bridges.push(info);
    const L2 = br.len, W2 = br.w;
    const poly = [[br.c[0] + nrm[0] * L2 + t[0] * W2, br.c[1] + nrm[1] * L2 + t[1] * W2], [br.c[0] + nrm[0] * L2 - t[0] * W2, br.c[1] + nrm[1] * L2 - t[1] * W2],
      [br.c[0] - nrm[0] * L2 - t[0] * W2, br.c[1] - nrm[1] * L2 - t[1] * W2], [br.c[0] - nrm[0] * L2 + t[0] * W2, br.c[1] - nrm[1] * L2 + t[1] * W2]];
    info.poly = poly;
    g.fillPoly(poly, (k, x, z) => {
      const s = (x - br.c[0]) * nrm[0] + (z - br.c[1]) * nrm[1], u = Math.abs((x - br.c[0]) * t[0] + (z - br.c[1]) * t[1]);
      g.walk[k] = 1; g.h[k] = Math.round((bridgeHeight(info, s) + (br.kind === 'stone' && u > W2 - 4 ? 0.12 : 0)) * 100); // the pavement lies higher than the road
    });
  }

  // ---------- landmarks (register footprints before houses) ----------
  const lm = buildLandmarks(b, g, W, R); buildCroke(b, g, W); buildSeaside(b, g, W);

  // ---------- ground surfaces ----------
  // base under everything (with a hole for the river)
  const nearRiver = (x, z, m) => { for (const [dx, dz] of [[0, 0], [-m, -m], [m, -m], [m, m], [-m, m]]) if (pointInPoly(x + dx, z + dz, riverPoly)) return true; return false; };
  for (let x = LAY.BOUNDS.x0; x < LAY.OLD_EAST; x += 16) for (let z = LAY.BOUNDS.z0; z < LAY.BOUNDS.z1; z += 16) {
    b.at(x + 8, z + 8);
    const xe = Math.min(x + 16, LAY.OLD_EAST); if (!nearRiver(x + 8, z + 8, 11.5)) { b.poly([[x, z], [xe, z], [xe, z + 16], [x, z + 16]], -0.04, L.gravel, C('#6f6a62'), 4); continue; }
    for (let i = 0; i < 16; i += 1) for (let j = 0, k; j < 16; j = k + 1) { const dry = q => { const cx = x + i + 0.5, cz = z + q + 0.5; return cx <= LAY.OLD_EAST && !pointInPoly(cx, cz, riverPoly); }; k = j; while (k < 16 && dry(k)) k++; if (k === j) continue; // one long strip instead of single squares
      b.poly([[x + i, z + j], [x + i + 1, z + j], [x + i + 1, z + k], [x + i, z + k]], -0.04, L.gravel, C('#6f6a62'), 4); }
  }
  // carriageways
  const buried = s => s.id === 'college'; // the first line of College Street ran under Trinity: it only keeps its place in the list, the new line is in LANES
  const mouths = []; // where a cobbled street meets a road: the pavement of the road runs on across it
  /** Cobbles end behind the pavement of the road they lead into: cuts off what would lie on its pavement and asphalt. end, from = the last point of the street and the one before it. */
  const atKerb = (poly, end, from, s) => {
    for (const t of streets) { if (t === s || t.surf !== 'asphalt' || buried(t)) continue;
      for (let i = 0; i + 1 < t.pts.length; i++) { const A = t.pts[i], B = t.pts[i + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]); if (!pointInPoly(end[0], end[1], rect(A, B, t.cw / 2 + 0.5))) continue;
        let n = [(B[1] - A[1]) / l, (A[0] - B[0]) / l], pw = t.pwL; if ((from[0] - A[0]) * n[0] + (from[1] - A[1]) * n[1] < 0) { n = [-n[0], -n[1]]; pw = t.pwR; }
        const off = p => (p[0] - A[0]) * n[0] + (p[1] - A[1]) * n[1] - t.cw / 2, far = p => off(p) - pw; mouths.push({ s, t, poly });
        g.fillPoly(poly, (k, x, z) => { const o = off([x, z]); if (o < pw && o > -t.cw && g.walk[k]) g.h[k] = o < 0 ? 0 : 12; });
        const out = []; poly.forEach((p, k) => { const q = poly[(k + 1) % poly.length], a = far(p), b = far(q); if (a >= 0) out.push(p); if (a >= 0 !== b >= 0) out.push([p[0] + (q[0] - p[0]) * a / (a - b), p[1] + (q[1] - p[1]) * a / (a - b)]); }); return out; } }
    return poly;
  };
  streets.forEach((s, si) => {
    if (buried(s)) return; const pts = s.pts; const y = (s.surf === 'cobble' ? 0.03 : s.surf === 'paving' ? 0.12 : 0) + si * 0.0015;
    const lay = SURF[s.surf], sc = SURF_SCALE[s.surf];
    const Lp = offset(pts, s.cw / 2), Rp = offset(pts, -s.cw / 2);
    for (let i = 0; i + 1 < pts.length; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, mz = (pts[i][1] + pts[i + 1][1]) / 2; b.at(mx, mz);
      const q = [Rp[i], Rp[i + 1], Lp[i + 1], Lp[i]];
      let Z = q; if (s.surf === 'cobble') for (const end of [i === 0 && 0, i + 2 === pts.length && i + 1]) if (end !== false) Z = atKerb(Z, pts[end], pts[end === i ? i + 1 : i], s);
      if (Z.length > 2) b.poly(Z, y, lay, s.surf === 'asphalt' ? C('#ffffff') : WHITE, sc);
    }
    // centre line markings on bigger roads
    if (s.surf === 'asphalt' && s.cw >= 9 && !s.median) {
      const len = lengthOf(pts);
      for (let d = 2; d < len - 2; d += 6) { const A = along(pts, d), B = along(pts, d + 3); if (!A || !B || W.bridges.some(q => pointInPoly(A.p[0], A.p[1], q.poly) || pointInPoly(B.p[0], B.p[1], q.poly))) continue; b.at(A.p[0], A.p[1]); b.poly(rect(A.p, B.p, 0.08), y + 0.004, L.white, C('#e8e4d6'), 2); }
    }
    if (s.median) { // raised central strip on O'Connell Street
      const M1 = offset(pts, s.median / 2), M2 = offset(pts, -s.median / 2);
      for (let i = 0; i + 1 < pts.length; i++) { b.at(pts[i][0], pts[i][1]); b.poly([M2[i], M2[i + 1], M1[i + 1], M1[i]], 0.15, L.paving, WHITE, 3); curbAlong(b, M1[i], M1[i + 1], 0, 0.15); curbAlong(b, M2[i + 1], M2[i], 0, 0.15); }
    }
  });
  W.look = crossings(b, streets.map(s => buried(s) ? { ...s, ...LAY.COLLEGE } : s), (x, z) => !W.bridges.some(q => pointInPoly(x, z, q.poly)));
  // pavements in 2 m pieces, skipping pieces that fall on other carriageways / plazas / river
  const onOther = (x, z, s) => {
    for (const c of carriage) if (c.s !== s && !buried(c.s) && pointInPoly(x, z, c.poly) && !mouths.some(m => m.s === c.s && m.t === s)) return true;
    for (const p of LAY.PLAZAS) if (pointInPoly(x, z, p.pts)) return true;
    for (const bz of W.bridges) if (pointInPoly(x, z, bz.poly)) return true;
    return false;
  };
  for (const s of streets) {
    if (!buried(s)) for (const [side, pw] of [[1, s.pwL], [-1, s.pwR]]) {
      if (!pw) continue;
      const inner = offset(s.pts, side * s.cw / 2), outer = offset(s.pts, side * (s.cw / 2 + pw));
      const n = s.pts.length;
      for (let i = 0; i + 1 < n; i++) {
        const segL = Math.hypot(s.pts[i + 1][0] - s.pts[i][0], s.pts[i + 1][1] - s.pts[i][1]); const k = Math.max(1, Math.round(segL / 2));
        for (let q = 0; q < k; q++) {
          const t0 = q / k, t1 = (q + 1) / k;
          const I0 = lerp2(inner[i], inner[i + 1], t0), I1 = lerp2(inner[i], inner[i + 1], t1), O0 = lerp2(outer[i], outer[i + 1], t0), O1 = lerp2(outer[i], outer[i + 1], t1);
          const cx = (I0[0] + I1[0] + O0[0] + O1[0]) / 4, cz = (I0[1] + I1[1] + O0[1] + O1[1]) / 4;
          if (onOther(cx, cz, s) || pointInPoly(cx, cz, riverPoly)) continue;
          b.at(cx, cz);
          const quad = side > 0 ? [I0, I1, O1, O0] : [O0, O1, I1, I0];
          b.poly(quad, 0.12, L.paving, WHITE, 3);
          if (s.surf !== 'paving') { if (side > 0) curbAlong(b, I0, I1, 0, 0.12); else curbAlong(b, I1, I0, 0, 0.12); }
          if (mouths.some(m => m.t === s && (pointInPoly(...O0, m.poly) || pointInPoly(...O1, m.poly)))) { if (side > 0) curbAlong(b, O1, O0, 0, 0.12); else curbAlong(b, O0, O1, 0, 0.12); } // its back edge, towards the cobbles
        }
      }
    }
  }
  for (const p of LAY.PLAZAS) {
    const cx = p.pts.reduce((a, q) => a + q[0], 0) / p.pts.length, cz = p.pts.reduce((a, q) => a + q[1], 0) / p.pts.length; b.at(cx, cz);
    b.poly(p.pts, p.surf === 'grass' ? 0.05 : 0.13, SURF[p.surf], WHITE, SURF_SCALE[p.surf]);
  }

  // ---------- river: water, quay walls, parapets ----------
  const wy = -2.4;
  const Lw = offset(riv, rh), Rw = offset(riv, -rh);
  const wpos = [], widx = [];
  for (let i = 0; i < riv.length; i++) { wpos.push(Lw[i][0], wy, Lw[i][1], Rw[i][0], wy, Rw[i][1]); if (i) { const a = (i - 1) * 2; widx.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
  { const n = wpos.length / 3, [xa, xb, za, zb] = [LAY.OLD_EAST, 1500, -1300, 1500]; wpos.push(xa, wy, za, xb, wy, za, xb, wy, zb, xa, wy, zb); widx.push(n, n + 1, n + 2, n, n + 2, n + 3); } lakeWater(wpos, widx); // Dublin Bay, the lake in the park
  W.water = r.waterMesh(new Float32Array(wpos), new Uint32Array(widx));
  const L2w = offset(riv, rh + 0.6), R2w = offset(riv, -rh - 0.6);
  const onBridge = (x, z) => W.bridges.some(bz => pointInPoly(x, z, bz.poly));
  for (let i = 0; i + 1 < riv.length; i++) {
    b.at(riv[i][0], riv[i][1]);
    // walls facing the water
    b.wall(Lw[i + 1][0], Lw[i + 1][1], Lw[i][0], Lw[i][1], -3.2, 0.12, L.granite, C('#9a958c'), 1.4, 1.1);
    b.wall(Rw[i][0], Rw[i][1], Rw[i + 1][0], Rw[i + 1][1], -3.2, 0.12, L.granite, C('#9a958c'), 1.4, 1.1);
    // parapets (granite) with gaps for bridges
    const near = W.bridges.some(q => Math.hypot(q.c[0] - riv[i][0], q.c[1] - riv[i][1]) < q.w + 26), cut = near ? 12 : 1, part = (p, q, k) => [p[0] + (q[0] - p[0]) * k / cut, p[1] + (q[1] - p[1]) * k / cut]; // short pieces near a bridge, so the wall ends exactly there
    for (const [P0, P1, O0, O1] of [[Lw[i], Lw[i + 1], L2w[i], L2w[i + 1]], [Rw[i + 1], Rw[i], R2w[i + 1], R2w[i]]]) for (let k = 0; k < cut; k++) {
      const A = part(P0, P1, k), B = part(P0, P1, k + 1), OA = part(O0, O1, k), OB = part(O0, O1, k + 1);
      const mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2; if (onBridge(mx, mz) || onBridge((OA[0] + OB[0]) / 2, (OA[1] + OB[1]) / 2)) continue;
      b.wall(B[0], B[1], A[0], A[1], 0.12, 1.0, L.granite, C('#a7a197'), 1.5, 0.4);
      b.wall(OA[0], OA[1], OB[0], OB[1], 0.12, 1.0, L.granite, C('#a7a197'), 1.5, 0.4);
      b.quad([A[0], 1.0, A[1]], [B[0], 1.0, B[1]], [OB[0], 1.0, OB[1]], [OA[0], 1.0, OA[1]], [[0, 0], [1, 0], [1, 0.2], [0, 0.2]], L.granite, C('#b9b3a8'));
    }
  }

  // ---------- houses along streets ----------
  const cleared = [], onPlot = pts => LAY.PLOTS.some(q => { for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { const p = lerp2(lerp2(pts[0], pts[1], i / 4), lerp2(pts[3], pts[2], i / 4), j / 4); if (pointInPoly(p[0], p[1], q)) return true; } return q.some(p => pointInPoly(p[0], p[1], pts)); }); // houses in the way of the later places
  const fronts = [], houses = [], D = LAY.DAWSON, half = D.cw / 2 + D.pw, bare = new Builder(), plots = {}, onDawson = pts => { for (let d = 0, n = lengthOf(D.pts); d < n; d += 1.5) { const A = along(D.pts, d); for (const o of [-half, 0, half]) if (pointInPoly(A.p[0] + A.d[1] * o, A.p[1] - A.d[0] * o, pts)) return true; } return false; }, westSide = z => { for (let i = 1; i < D.pts.length; i++) { const [p, q] = [D.pts[i - 1], D.pts[i]]; if (z <= q[1]) return p[0] + (q[0] - p[0]) * (z - p[1]) / (q[1] - p[1]) - half - 0.25; } return 1e9; };
  for (const s of streets) {
    if (s.id === 'green') { // remember what was free before, so that the blocks elsewhere in the city keep their random numbers
      for (let z = LAY.OLD_NORTH; z < LAY.BOUNDS.z1; z += 6) for (let x = LAY.BOUNDS.x0; x < LAY.OLD_EAST; x += 6) if (x > -110 && x < 230 && z > 300 && g.free([[x, z], [x + 6, z], [x + 6, z + 6], [x, z + 6]])) early.add(x + ',' + z);
      markWalk(s); markRoad(s); markGreen(g);
    }
    if (s.style === 'none') continue;
    for (const side of [1, -1]) {
      if (s.riverSide && side > 0) continue; // quay: river on the left side
      if (s.southNone && side < 0) continue;
      const pw = side > 0 ? s.pwL : s.pwR;
      const line = offset(s.pts, side * (s.cw / 2 + pw + 0.05));
      const len = lengthOf(line); let d = 1;
      while (d < len - 3) {
        const A = along(line, d); if (!A) break;
        let style = s.style === 'mixed' ? (R() < 0.5 ? 'rules' : 'georgian') : s.style === 'quay' ? (R() < 0.75 ? 'georgian' : 'render') : s.style;
        let w = style === 'doors' ? 7.5 : style === 'rules' ? 9 + R() * 4 : style === 'stone' ? 12 + R() * 8 : 6 + R() * 4;
        let placed = false;
        for (let tries = 0; tries < 3 && !placed; tries++, w *= 0.7) {
          if (w < 4.5) break;
          const B = along(line, d + w); if (!B) break;
          const dir = norm(B.p[0] - A.p[0], B.p[1] - A.p[1]);
          const inward = [dir[1] * side, -dir[0] * side]; // away from street
          const depth = style === 'doors' ? 13 : style === 'rules' ? 10 : style === 'stone' ? 14 + R() * 6 : 9 + R() * 6;
          const pts = [A.p, B.p, [B.p[0] + inward[0] * depth, B.p[1] + inward[1] * depth], [A.p[0] + inward[0] * depth, A.p[1] + inward[1] * depth]];
          const shrink = shrinkPoly(pts, 0.35);
          if (!g.free(shrink)) continue;
          let to = b, deep = depth; if (onDawson(pts)) { if (s.id === 'grafton') { deep = Math.min(depth, westSide(A.p[1]) - A.p[0], westSide(B.p[1]) - B.p[0]); if (deep < 1.5) to = bare; } else to = bare; } // in the way of Dawson Street: less deep, or left out
          const gone = s.id === 'green' && A.p[0] < -60 && B.p[0] < -60 && (A.p[1] + B.p[1]) / 2 < LAY.MALL, smoke = CHIMNEYS.length; if (gone) to = bare; // the shopping centre stands here
          const off = onPlot(pts), sills = WINDOWS.length, bright = BRIGHT_DOORS.length; if (off) to = bare; // a later place stands here
          const pub = pubFor(s.id, A.p, B.p), was = SHOP_DOORS.length; if (pub) to = bare; // a pub stands here instead, see pubs.js
          const h = style === 'doors' ? terraceHouse(to, A.p, B.p, inward, depth, doors++, s.id === 'green' ? R6 : R4) : makeHouse(to, style, A.p, B.p, inward, deep, s.id === 'jones' || s.id === 'sandycove' ? R5 : R, s);
          if (pub) { (plots[pub.id] = plots[pub.id] || []).push({ A: A.p, B: B.p, inward, depth: deep }); for (const o of SHOP_DOORS.slice(was)) o.swap = pub.id; }
          if (off) { CHIMNEYS.length = smoke; WINDOWS.length = sills; BRIGHT_DOORS.length = bright; SHOP_DOORS.length = was; cleared.push(pts); }
          if (!pub && to === b) fronts.push({ street: s.id, A: A.p, B: B.p, inward });
          g.occupy(pts, h);
          if (gone) { razed.push(A.p, B.p); CHIMNEYS.length = smoke; g.fillPoly(pts, k => { g.occ[k] = 0; g.tall[k] = 0; }); } else if (!off) houses.push({ pts, h, style }); placed = true; d += w + (style !== 'doors' && R() < 0.08 ? 3 : 0.0);
        }
        if (!placed) d += 2;
      }
    }
  }
  // ---------- the Four Courts, on the north quay ----------
  { const line = offset(riv, rh + 7 + 4.5 + 3 + 0.05), l = LAY.COURTS.w, on = x => { const i = line.findIndex(p => p[0] > x), [p, q] = [line[i - 1], line[i]]; return [x, p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0])]; }, a = on(LAY.COURTS.x - l / 2), e = on(LAY.COURTS.x + l / 2), at = [(a[0] + e[0]) / 2, Math.min((a[1] + e[1]) / 2, on(LAY.COURTS.x)[1])], yaw = Math.atan2(a[1] - e[1], e[0] - a[0]), s = Math.sin(yaw), c = Math.cos(yaw), box = [[-l / 2, 0.4], [l / 2, 0.4], [l / 2, -28], [-l / 2, -28]].map(([u, v]) => [at[0] + u * c + v * s, at[1] - u * s + v * c]);
    for (let z = LAY.OLD_NORTH; z < LAY.BOUNDS.z1; z += 6) for (let x = LAY.BOUNDS.x0; x < LAY.OLD_EAST; x += 6) if (Math.abs(x + 3 - at[0]) < l / 2 + 12 && Math.abs(z + 3 - at[1]) < 40 && g.free([[x, z], [x + 6, z], [x + 6, z + 6], [x, z + 6]])) { early.add(x + ',' + z); split.add(z); }
    buildCourts(b, g, W, { at, w: l, yaw }); houses.push({ pts: box, h: 13, style: 'stone' }); }
  { const z = razed.map(p => p[1]), a = Math.min(...z), e = Math.max(...z), x = razed[0][0]; buildMall(b, g, W, { at: [x, (a + e) / 2], w: e - a, yaw: Math.PI / 2 }); houses.push({ pts: [[x, a], [x, e], [x - 17, e], [x - 17, a]], h: 14, style: 'stone' }); } // the shopping centre
  // ---------- Dawson Street: its ground is cleared, then new fronts on both sides ----------
  { for (let z = 198; z < 352; z += 6) for (let x = -30; x < 60; x += 6) if (g.free([[x, z], [x + 6, z], [x + 6, z + 6], [x, z + 6]])) early.add(x + ',' + z);
    const s = { ...D, pwL: D.pw, pwR: D.pw }, L1 = offset(D.pts, half), L2 = offset(D.pts, -half); g.fillPoly([...L1, ...L2.slice().reverse()], k => { g.occ[k] = 0; g.tall[k] = 0; }); streets.push(s); markWalk(s); markRoad(s); const R7 = rng(1854);
    for (const side of [1, -1]) { const line = side > 0 ? L1 : L2, len = lengthOf(line); let d = side > 0 ? 9 : 14; while (d < len - 2.5) { const w = Math.min(7 + R7() * 3, len - 0.6 - d), A = along(line, d), B = along(line, d + w), dir = norm(B.p[0] - A.p[0], B.p[1] - A.p[1]), inward = [dir[1] * side, -dir[0] * side]; let deep = 0; const box = q => [A.p, B.p, [B.p[0] + inward[0] * q, B.p[1] + inward[1] * q], [A.p[0] + inward[0] * q, A.p[1] + inward[1] * q]];
      for (const q of [10, 7, 5, 3.5, 2.2]) if (!deep && w > 4.5 && g.free(shrinkPoly(box(q), 0.3))) deep = q; let h = 14;
      if (deep) h = makeHouse(b, 'georgian', A.p, B.p, inward, deep, R7, D); else { const yaw = Math.atan2(-inward[0], -inward[1]), c = Math.cos(yaw), q = Math.sin(yaw), x = (A.p[0] + B.p[0]) / 2, z = (A.p[1] + B.p[1]) / 2; front(b, x - w / 2, x + w / 2, z, 14, yaw, Math.max(1, Math.round(w / 3.2)), R7, 0.3); }
      g.occupy(box(deep || 0.5), h); houses.push({ pts: box(deep || 0.5), h, style: 'georgian' }); d += w; } } }
  // ---------- later places: their ground is cleared, new streets get fronts (the blocks elsewhere keep their random numbers) ----------
  { const near = LAY.PLOTS.map(q => [Math.min(...q.map(p => p[0])) - 22, Math.max(...q.map(p => p[0])) + 22, Math.min(...q.map(p => p[1])) - 22, Math.max(...q.map(p => p[1])) + 22]);
    for (let z = LAY.OLD_NORTH - 240; z < LAY.BOUNDS.z1; z += 6) for (let x = LAY.BOUNDS.x0; x < LAY.OLD_EAST; x += 6) if (near.some(q => x + 6 > q[0] && x < q[1] && z + 6 > q[2] && z < q[3]) && g.free([[x, z], [x + 6, z], [x + 6, z + 6], [x, z + 6]])) { early.add(x + ',' + z); split.add(z); }
    for (const q of [...cleared, ...LAY.PLOTS]) g.fillPoly(q, k => { if (!g.walk[k]) { g.occ[k] = 0; g.tall[k] = 0; } });
    for (const q of LAY.PLOTS) g.fillPoly(q, k => { if (!g.walk[k]) g.occ[k] = 1; });
    const R8 = rng(1875); { const i = streets.findIndex(s => s.id === 'college'), old = streets.splice(i, 1)[0]; for (let c = carriage.length; c--;) if (carriage[c].s === old) carriage.splice(c, 1); g.fillPoly([[-2, 155.5], [11.3, 155.5], [11.3, 160.4], [-2, 160.4]], k => { g.occ[k] = 0; g.tall[k] = 0; g.walk[k] = 1; g.h[k] = 1; }); } // College Street gets its new line
    for (const D of LAY.LANES) { const s = { ...D, pwL: D.pw, pwR: D.pw }; streets.push(s); markWalk(s); markRoad(s); for (const e of [1, -1]) { const from = D.side[e > 0 ? 0 : 1], line = offset(D.pts, e * (D.cw / 2 + D.pw + 0.12)), len = Math.min(lengthOf(line), D.until?.[e > 0 ? 0 : 1] ?? 1e9); if (from === null) continue; let d = from;
      while (d < len - 4.5) { const w = Math.min(6 + R8() * 3.5, len - d), A = along(line, d), B = along(line, d + w), dir = norm(B.p[0] - A.p[0], B.p[1] - A.p[1]), inward = [dir[1] * e, -dir[0] * e], box = q => [A.p, B.p, [B.p[0] + inward[0] * q, B.p[1] + inward[1] * q], [A.p[0] + inward[0] * q, A.p[1] + inward[1] * q]], deep = [12, 9, 7, 5, 3.5].find(q => g.free(shrinkPoly(box(q), 0.3))); if (!deep) { d += 1.5; continue; }
        const h = makeHouse(b, D.style, A.p, B.p, inward, deep, R8, D); g.occupy(box(deep), h); houses.push({ pts: box(deep), h, style: D.style }); d += w; } } } }
  // ---------- the houses of the two quays: shops and front doors towards the river ----------
  { const [xa, xb] = LAY.QUAY_HOUSES, far = rh + 14.55; for (let z = LAY.OLD_NORTH; z < LAY.BOUNDS.z1; z += 6) for (let x = LAY.BOUNDS.x0; x < 160; x += 6) if (riv.some(p => { const d = Math.hypot(p[0] - x - 3, p[1] - z - 3); return d > far - 6 && d < far + 20; }) && g.free([[x, z], [x + 6, z], [x + 6, z + 6], [x, z + 6]])) { early.add(x + ',' + z); split.add(z); }
    const R9 = rng(1820); for (const s of quays) { const e = 1, line = offset(s.pts, s.cw / 2 + s.pwL + 0.05), len = lengthOf(line), end = xb[s.id === 'quayN' ? 0 : 1]; let d = 1;
      while (d < len - 5) { const w = 6 + R9() * 4, A = along(line, d), B = along(line, d + w); if (!A || !B) break; if (Math.min(A.p[0], B.p[0]) < xa || Math.max(A.p[0], B.p[0]) > end) { d += 2; continue; }
        const dir = norm(B.p[0] - A.p[0], B.p[1] - A.p[1]), inward = [dir[1] * e, -dir[0] * e], box = q => [A.p, B.p, [B.p[0] + inward[0] * q, B.p[1] + inward[1] * q], [A.p[0] + inward[0] * q, A.p[1] + inward[1] * q]], deep = [12, 9, 7, 5, 3.5].find(q => g.free(shrinkPoly(box(q), 0.3))); if (!deep) { d += 1; continue; }
        const style = R9() < 0.72 ? 'georgian' : 'render', h = makeHouse(b, style, A.p, B.p, inward, deep, R9, s); g.occupy(box(deep), h); houses.push({ pts: box(deep), h, style }); d += w; } } }
  // ---------- filler blocks behind facades ----------
  const FS = 6, R0 = R;
  for (const [from, to, R] of [[LAY.OLD_NORTH, LAY.BOUNDS.z1, R0], [LAY.OLD_NORTH - FS * 40, LAY.OLD_NORTH, R5]]) for (let z = from; z < to; z += FS) {
    let run = null;
    const flush = () => { if (run && (early.size && z > 197 || split.has(z))) { const all = run, on = x => g.free([[x, z], [x + FS, z], [x + FS, z + FS], [x, z + FS]]); for (let x = all.x0; x < all.x1; x += FS) { if (!on(x)) continue; let e = x + FS; while (e < all.x1 && on(e)) e += FS; run = { ...all, x0: x, x1: e }; block(); x = e; } run = null; } else block(); };
    const block = () => { if (run) { const h = run.h; const w = run.x1 - run.x0; b.at((run.x0 + run.x1) / 2, z + FS / 2);
      b.box((run.x0 + run.x1) / 2, z + FS / 2, w, FS, 0, h, 0, plain(run, w, h)); { const n = Math.max(1, Math.round(w / 3)), F = Math.round(h / 3.3); for (let f = 0; f < F; f++) for (let i = 0; i < n; i++) WINDOWS.push({ p: [run.x0 + (i + 0.5) * w / n, (f + 0.166) * h / F, z + FS + 0.075], n: [0, 1] }); } gable(b, (run.x0 + run.x1) / 2, z + FS / 2, w, FS, h, 1.7, 0, L.brick, run.col);
      g.occupy([[run.x0, z], [run.x1, z], [run.x1, z + FS], [run.x0, z + FS]], h, true); run = null; } };
    for (let x = LAY.BOUNDS.x0; x < LAY.OLD_EAST; x += FS) {
      const cell = [[x, z], [x + FS, z], [x + FS, z + FS], [x, z + FS]];
      if (g.free(cell) || early.has(x + ',' + z)) {
        if (!run) { const h = 8 + Math.floor(R() * 4) * 2; run = { x0: x, x1: x + FS, h, col: [[200, 200, 200, 255], [170, 150, 140, 255], [215, 205, 190, 255]][Math.floor(R() * 3)] }; }
        else { run.x1 = x + FS; if (run.x1 - run.x0 > 30 + R() * 20) flush(); }
      } else flush();
    }
    flush();
  }

  for (const q of LAY.PLOTS) g.fillPoly(q, k => { g.occ[k] = 0; g.tall[k] = 0; });
  buildSites(b, g, W, { tree, lamp, bench }, bridgeHeight); buildPlaces(b, g, W, { tree, lamp, bench }, bridgeHeight, d => along(LAY.STREETS[0].pts, d)); buildLiberties(b, g, W, { tree, lamp, bench }); buildGaol(b, g, W, { tree, lamp, bench }); buildRiverside(b, g, W, { tree, lamp, bench }); buildGreenside(b, g, W, { tree, lamp, bench }); buildEastside(b, g, W, { tree, lamp, bench }); buildTrail(b, g, W, { tree, lamp, bench }); buildLast(b, g, W, { tree, lamp, bench }); buildParkGate(b, g, W, { tree, lamp });
  // ---------- street furniture ----------
  const lampCol = C('#1f3b2e', 0.25);
  for (const s of streets) {
    if (s.surf === 'cobble' || s.id === 'merchants') continue;
    for (const side of [1, -1]) {
      const pw = side > 0 ? s.pwL : s.pwR; if (!pw && s.surf !== 'paving') continue;
      const line = offset(s.pts, side * (s.cw / 2 + (pw ? 0.7 : -1.2))); const len = lengthOf(line);
      for (let d = 8 + (side > 0 ? 0 : 11); d < len - 4; d += 22) {
        const A = along(line, d); if (!A || !g.walkable(A.p[0], A.p[1]) || onBridge(A.p[0], A.p[1])) continue;
        lamp(b, A.p[0], A.p[1], lampCol); g.fillCircle(A.p[0], A.p[1], 0.25, k => g.walk[k] = 0);
      }
    }
  }
  // trees: O'Connell median, quays (north), College Green, parks
  W.noTree.push(...LAY.CLEAR, ...W.stages.map(q => q.pos));
  const treeAt = (x, z, s = 1) => { if (!g.walkable(x, z)) return; if (W.noTree.some(q => Math.hypot(q[0] - x, q[1] - z) < 8)) return tree(new Builder(), x, z, s, R); tree(b, x, z, s, R); g.fillCircle(x, z, 0.4, k => g.walk[k] = 0); };
  { const s = LAY.STREETS[0]; const len = lengthOf(s.pts); for (let d = 26; d < len - 6; d += 15) { const A = along(s.pts, d); if (Math.hypot(A.p[0] - LAY.P.spire[0], A.p[1] - LAY.P.spire[1]) < 10) continue; if (Math.hypot(A.p[0] + 4, A.p[1] + 36) < 9) continue; if (Math.hypot(A.p[0] - LAY.P.gpo[0] - 25, A.p[1] - LAY.P.gpo[1]) < 10) continue; treeAt(A.p[0], A.p[1], 0.9); } }
  { const line = offset(riv, rh + 1.6); const len = lengthOf(line); for (let d = 10; d < len; d += 18) { const A = along(line, d); if (onBridge(A.p[0], A.p[1])) continue; if (A.p[0] < -500 || A.p[0] > 250) continue; treeAt(A.p[0], A.p[1], 1.1); } }
  for (const [x, z] of [[-70, 175], [-70, 200], [-48, 213]]) treeAt(x, z, 1);
  for (let x = -512; x < -440; x += 14) for (const z of [452, 492]) treeAt(x + R() * 4, z + R() * 3, 1.2);
  for (const [x, z] of [[20, 236], [120, 180], [140, 232], [-290, 352], [-312, 354]]) treeAt(x, z, 1.1);
  // Merrion Square: autumn trees along the kerb and wet leaves on the ground
  { const s = streets.find(q => q.id === 'merrion'); for (const side of [1, -1]) { const line = offset(s.pts, side * (s.cw / 2 + 0.8)); const len = lengthOf(line);
    for (let d = 20 + (side > 0 ? 0 : 7); d < len - 4; d += 15) { const A = along(line, d), [x, z] = A.p; if (!g.canStand(x, z, 0.45)) continue; tree(b, x, z, 1.05, R4, L.autumn, ['#ffffff', '#ffd9a8', '#ffb48a']); g.fillCircle(x, z, 0.4, k => g.walk[k] = 0); }
    for (let d = 6; d < len - 2; d += 2.6) { const A = along(line, d), k = (R4() - 0.4) * 3.2 * -side, x = A.p[0] + A.d[1] * k, z = A.p[1] - A.d[0] * k, y = g.ground(x, z) + 0.012; if (!g.walkable(x, z)) continue; b.at(x, z); const q = 0.8 + R4() * 0.7, a = R4() * 6.3, c = Math.cos(a) * q, e = Math.sin(a) * q;
      b.quad([x - c, y, z - e], [x - e, y, z + c], [x + c, y, z + e], [x + e, y, z - c], [[0, 0], [0, 1], [1, 1], [1, 0]], L.fallen, WHITE, [0, 1, 0]); } } }
  // benches
  for (const [x, z, yaw, empty] of [[-480, 470, 0], [-462, 470, 0], [-498, 470, 0], [-150, 136, Math.PI / 2], [-60, 210, 0.3], [130, 200, -Math.PI / 2], [-300, 324, Math.PI], [-72, 188, Math.PI / 2], [118, 228, -Math.PI / 2], [-286, 346, -Math.PI / 2], [-462, 486, Math.PI, 1], [-776, -40, Math.PI / 2, 1], [-776, -112, Math.PI / 2], [-776, -8, Math.PI / 2]]) {
    if (!g.walkable(x, z)) continue; bench(b, x, z, yaw); W.benches.push([x, z, yaw, empty]); g.fillCircle(x, z, 0.8, k => g.walk[k] = 0);
  }

  buildGreen(b, g, W, { tree, lamp, bench }); buildMolly(b, g, W); buildFestive(b, g, W, streets); buildMarket(b, g, W); libertyStalls(b, g, W); buildPubs(b, g, W, plots, SHOP_DOORS);

  // ---------- info boards ----------
  for (const st0 of LAY.STATIONS) {
    const st = { ...st0 };
    if (st.id === 'hapenny') { const hb = W.bridges.find(q => q.id === 'hapenny'); if (hb) { st.pos = [hb.c[0] - hb.n[0] * 15.8 + hb.t[0] * 4.2, hb.c[1] - hb.n[1] * 15.8 + hb.t[1] * 4.2]; st.look = hb.c; } }
    const [x, z] = g.nearestWalkable(st.pos[0], st.pos[1], 25);
    const yaw = Math.atan2(st.look[0] - x, st.look[1] - z);
    infoBoard(b, x, z, yaw + Math.PI);
    g.fillCircle(x, z, 0.6, k => g.walk[k] = 0);
    W.stations.push({ ...st, pos: [x, z], yaw });
  }

  for (const w of [...WALKS, LANE]) streets.push({ id: w.id, name: w.name || "St Stephen's Green", pts: w.pts, cw: w.w, pw: 0, pwL: 0, pwR: 0 }); // for the people who walk there
  buildLuas(b, g, W); buildFamine(b, g);
  { // Bewley's Cafe in a shop on the west side of Grafton Street: a dark board and a clock over the door
    const [near] = SHOP_DOORS.filter(q => !q.swap && q.n[0] > 0.7 && q.p[0] > -50 && q.p[0] < -20).sort((a, c) => Math.abs(a.p[1] - 285) - Math.abs(c.p[1] - 285)); if (near) { const yaw = Math.atan2(near.n[0], near.n[1]), [x, z] = near.p; b.at(x, z); const k = kit(b, x, z, yaw), pic = (u0, u1, y0, y1, v, a) => k.quad(u0, u1, y0, y1, v, L.decor, WHITE, [[0.754, 0.75 + a[1]], [0.996, 0.75 + a[1]], [0.996, 0.75 + a[0]], [0.754, 0.75 + a[0]]]);
      k.box(-2.4, 2.4, 2.95, 3.75, 0.02, 0.28, L.white, C('#1a1210')); pic(-1.5, 1.5, 2.98, 3.72, 0.285, [0.012, 0.115]); for (const e of [-1, 1]) { k.box(e * 1.05 - 0.12, e * 1.05 + 0.12, 0, 2.95, 0.02, 0.2, L.white, C('#1a1210')); k.lantern(e * 1.95, 2.55, 0.42, 0.8); } k.box(-2.5, 2.5, 3.75, 3.85, 0, 0.38, L.white, C('#d9ae45', 0.5)); k.light(0, 2.6, 1, 0.8);
      const at = k.P(0, 0, 1.3), [px, pz] = g.nearestWalkable(at[0], at[2], 5); W.bewleys = { pos: [px, pz], yaw }; } }
  buildShops(b, g, W, fronts);
  for (const D of [LAY.DAWSON, ...LAY.LANES]) { // Dawson Street and the later streets: asphalt and pavements, where the city leaves room for them
    const len = lengthOf(D.pts), at = (d, o) => { const A = along(D.pts, Math.min(d, len - 0.01)); return [A.p[0] + A.d[1] * o, A.p[1] - A.d[0] * o]; }, c = D.cw / 2;
    for (let d = 0; d < len; d += 2) for (const [o0, o1, y, lay, sc] of [[-c, c, D.surf === 'cobble' ? 0.03 : 0.008, L[D.surf], SURF_SCALE[D.surf]], [c, c + D.pw, 0.12, L.paving, 3], [-c - D.pw, -c, 0.12, L.paving, 3]]) {
      const m = at(d + 1, (o0 + o1) / 2), k = g.idx(...m); if (k < 0 || g.occ[k] || Math.abs(g.h[k] / 100 - y) > 0.05) continue; b.at(...m); b.poly([at(d, o0), at(d + 2, o0), at(d + 2, o1), at(d, o1)], y, lay, WHITE, sc);
      if (y > 0.1) { const e = o0 > 0 ? o0 : o1; curbAlong(b, at(d, e), at(d + 2, e), 0, y); }
    }
  }
  measureGround(b, g); layRails(b, g); W.closed = solidify(b, g); W.shops = SHOP_DOORS;
  W.meshes = b.finish(r); W.lights = b.lights; W.tris = b.tris; W.houses = houses.length; W.fronts = HOUSE_FRONTS; W.lm = lm;
  W.getGround = (x, z) => g.ground(x, z);
  return W;
}

export const SPAN = 15.8; // half the length of the raised part of a bridge
export function bridgeHeight(br, s) {
  const a = Math.min(1, Math.abs(s) / SPAN); // level again at the quay
  if (br.kind === 'hapenny') return 0.12 + Math.max(0, 1 - a * a) * 1.9;
  if (br.kind === 'stone') return 0.02 + 0.1 * Math.min(1, Math.max(0, (br.len - Math.abs(s)) / (br.len - SPAN))) + Math.max(0, 1 - a * a) * 0.35;
  return 0.12 + Math.max(0, 1 - a * a) * 0.9;
}
function lerp2(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }
function shrinkPoly(pts, m) { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  return pts.map(([x, z]) => { const d = Math.hypot(x - cx, z - cz) || 1; return [x + (cx - x) / d * m, z + (cz - z) / d * m]; }); }
function curbAlong(b, A, B, y0, y1) { b.wall(A[0], A[1], B[0], B[1], y0, y1, L.granite, C('#a9a59c'), Math.hypot(B[0] - A[0], B[1] - A[1]) / 2, 0.05); }

const DOORS = ['#b71c1c', '#1a237e', '#1b5e20', '#f9a825', '#4a148c', '#004d40', '#e65100', '#212121', '#0d47a1', '#c2185b'];
// houses that no street has a front for: rows of windows instead of bare brick
const plain = (run, w, h) => { const layer = (Math.round(run.x0 / 6) + h) % 3 ? L.brickBay : L.brickBay2, floors = Math.round(h / 3.3), side = ur => ({ layer, col: run.col, ur, vr: floors }), long = side(Math.max(1, Math.round(w / 3))); return { front: long, back: long, left: side(2), right: side(2) }; };
/** A pitched roof of slate; the ridge runs along the width. */
function gable(b, cx, cz, w, d, y, rise, yaw, layer, col) {
  const c = Math.cos(yaw), s = Math.sin(yaw), P = (u, h, v) => [cx + u * c + v * s, y + h, cz - u * s + v * c], e = 0.25, W = w / 2, D = d / 2 + e, k = w / 3, m = Math.hypot(D, rise) / 3, slate = C('#7f848c'), drop = -rise * e / (d / 2);
  b.quad(P(-W, drop, D), P(W, drop, D), P(W, rise, 0), P(-W, rise, 0), [[0, m], [k, m], [k, 0], [0, 0]], L.slate, slate); b.quad(P(W, drop, -D), P(-W, drop, -D), P(-W, rise, 0), P(W, rise, 0), [[0, m], [k, m], [k, 0], [0, 0]], L.slate, slate);
  const t = [[0, rise / 3], [d / 3, rise / 3], [d / 6, 0]]; b.tri(P(W, 0, d / 2), P(W, 0, -d / 2), P(W, rise, 0), t, layer, col); b.tri(P(-W, 0, -d / 2), P(-W, 0, d / 2), P(-W, rise, 0), t, layer, col);
}
const RENDERS = ['#e3c16f', '#c75b39', '#6d9dc5', '#8fbf9f', '#d98fa0', '#f2e3c6', '#b5a3d1', '#e07a5f', '#81b29a', '#f4a261'];
const SHOPS = ['#1b4332', '#7f1d1d', '#1e3a5f', '#3f3f46', '#78350f', '#14532d', '#831843', '#0f172a'];
export const SHOP_DOORS = []; // where people go in and out
export const HOUSE_FRONTS = []; // the street side of every house: middle x, z, yaw, width w, height gh of the ground floor, its picture and how often that repeats
export const WINDOWS = []; // window sills of the brick houses: p = middle of the sill, n = [x, z] out of the wall
const CHIMNEYS = []; // the tops of those that smoke
// A,B on the facade line (left to right seen from street), inward = into the block
function makeHouse(b, style, A, B, inward, depth, R, street) {
  const w = Math.hypot(B[0] - A[0], B[1] - A[1]); const dir = norm(B[0] - A[0], B[1] - A[1]);
  const cx = (A[0] + B[0]) / 2 + inward[0] * depth / 2, cz = (A[1] + B[1]) / 2 + inward[1] * depth / 2;
  const yaw = Math.atan2(-inward[0], -inward[1]); // local +z points to the street
  b.at(cx, cz);
  if (style === 'rules') { R(); return grammarHouse(b, A, B, inward, depth, SHOP_DOORS); }
  const floors = style === 'stone' ? 3 + Math.floor(R() * 2) : 3 + Math.floor(R() * 2);
  const gh = style === 'stone' ? 5 : 4.2, fh = style === 'stone' ? 4.2 : 3.4; const H = gh + floors * fh;
  const bayW = style === 'stone' ? 3.2 : 2.7; const bays = Math.max(1, Math.round(w / bayW));
  const upLayer = style === 'render' ? L.renderBay : style === 'stone' ? L.classicBay : (R() < 0.55 ? L.brickBay : L.brickBay2);
  const upCol = style === 'render' ? C(RENDERS[Math.floor(R() * RENDERS.length)]) : style === 'stone' ? C(['#ffffff', '#e8e2d4', '#cfd3d6'][Math.floor(R() * 3)]) : WHITE;
  const sideLayer = style === 'stone' ? L.portland : style === 'render' ? L.white : L.brick;
  const sideCol = style === 'render' ? upCol : style === 'stone' ? C('#ddd5c3') : WHITE;
  const o = { layer: sideLayer, col: sideCol, ur: depth / 3, vr: H / 3 }, gableEnd = { layer: upLayer, col: upCol, ur: Math.max(1, Math.round(depth / 3.6)), vr: floors }; // windows on every side
  if (style !== 'stone' && depth > 3) gable(b, cx, cz, w, depth - 0.7, H, Math.min(2.2, depth * 0.24), yaw, sideLayer, sideCol);
  b.box(cx, cz, w, depth, gh, H, yaw, { front: { layer: upLayer, col: upCol, ur: bays, vr: floors }, back: { layer: upLayer, col: upCol, ur: bays, vr: floors }, left: gableEnd, right: gableEnd, top: { layer: L.slate, col: C('#7b7f86'), scale: 3 } });
  // ground floor
  const gcol = style === 'render' || street.id === 'templebar' ? C(SHOPS[Math.floor(R() * SHOPS.length)]) : C(SHOPS[Math.floor(R() * SHOPS.length)]);
  let gLayer = L.shop, gur = Math.max(1, Math.round(w / 5));
  if (style === 'georgian' && R() < 0.45) { gLayer = L.door; gur = bays; }
  if (street.id === 'templebar' || street.id === 'fleet' || (style === 'render' && R() < 0.5)) { gLayer = L.pub; gur = Math.max(1, Math.round(w / 5)); }
  if (style === 'stone') { gLayer = L.portland; gur = w / 3; }
  const doorCol = C(DOORS[Math.floor(R() * DOORS.length)]);
  const gc = gLayer === L.door ? doorCol : gLayer === L.portland ? C('#e2dacb') : gcol;
  b.box(cx, cz, w, depth, 0, gh, yaw, { front: { layer: gLayer, col: gc, ur: gur, vr: gLayer === L.portland ? gh / 3 : 1 }, back: { ...o, vr: gh / 3 }, left: { ...o, vr: gh / 3 }, right: { ...o, vr: gh / 3 } });
  if (style !== 'stone') for (let f = 0; f < floors; f++) for (let i = 0; i < bays; i++) { const u = ((i + 0.5) / bays - 0.5) * w, k = 0.075; WINDOWS.push({ p: [(A[0] + B[0]) / 2 + u * Math.cos(yaw) - inward[0] * k, gh + (f + (style === 'render' ? 0.188 : 0.166)) * fh, (A[1] + B[1]) / 2 - u * Math.sin(yaw) - inward[1] * k], n: [-inward[0], -inward[1]] }); }
  HOUSE_FRONTS.push({ x: (A[0] + B[0]) / 2, z: (A[1] + B[1]) / 2, yaw, w, gh, ground: gLayer, gur });
  dressFront(b, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], yaw, w, { layer: upLayer, gh, fh, bays, floors, ground: gLayer, gur, col: gc });
  // in the evening the lit shop or pub shines onto the street
  if (gLayer === L.shop || gLayer === L.pub) { const pub = gLayer === L.pub, k = Math.floor(gur / 2), u = (k + (pub ? 0.508 : 0.824)) / gur, p = [(A[0] + B[0]) / 2 - inward[1] * (u - 0.5) * w, (A[1] + B[1]) / 2 + inward[0] * (u - 0.5) * w]; SHOP_DOORS.push({ p, n: [-inward[0], -inward[1]], kind: pub ? 'pub' : 'shop' });
    if (pub) { const q = (h, y0, y1, o, layer, col, uv) => b.quad(...[[-h, y0], [h, y0], [h, y1], [-h, y1]].map(([e, y]) => [p[0] - inward[1] * e - inward[0] * o, y, p[1] + inward[0] * e - inward[1] * o]), uv || [[0, 1], [1, 1], [1, 0], [0, 0]], layer, col, [-inward[0], 0, -inward[1]]); q(0.6, 0.1, 2.6, 0.012, L.white, C('#2a1a14', 0.3)); q(0.4, 0.45, 2.35, 0.02, L.shop, WHITE, [[0.74, 0.98], [0.91, 0.98], [0.91, 0.32], [0.74, 0.32]]); } }
  if (gLayer === L.shop || gLayer === L.pub) b.lights.push([(A[0] + B[0]) / 2 - inward[0] * 1.1, 2.7, (A[1] + B[1]) / 2 - inward[1] * 1.1, 0.55, gLayer === L.shop ? 0.45 : -0.2]);
  // parapet/cornice band
  const s = Math.sin(yaw), c = Math.cos(yaw);
  const fx = (A[0] + B[0]) / 2 + inward[0] * -0.15, fz = (A[1] + B[1]) / 2 + inward[1] * -0.15;
  b.block(fx, fz, w, 0.35, H - 0.3, H + 0.15, yaw, L.portland, C('#d8d0bf'));
  // chimney stacks on Georgian houses
  if (style !== 'stone' && R() < 0.7) { const lx = (R() - 0.5) * w * 0.6; if (H > 0 && Math.round(Math.abs(cx * 7 + cz * 3)) % 3 === 0) CHIMNEYS.push([cx + lx * c, H + 3.7, cz - lx * s]); // every third one smokes
    b.block(cx + lx * c, cz - lx * s, 1.2, 0.8, H, H + 3.1, yaw, L.brick, WHITE); for (const e of [-0.32, 0.32]) b.cyl(cx + (lx + e) * c, cz - (lx + e) * s, H + 3.1, H + 3.6, 0.15, 0.12, 6, L.white, C('#a85c3e')); }
  // hanging flower baskets in Temple Bar
  if (street.id === 'templebar' || street.id === 'fleet') {
    for (let k = 0; k < 2; k++) { const lx = (k ? 0.3 : -0.3) * w; const px = (A[0] + B[0]) / 2 + dir[0] * lx - inward[0] * 0.8, pz = (A[1] + B[1]) / 2 + dir[1] * lx - inward[1] * 0.8;
      b.quad([px - dir[0] * 0.6, gh + 0.2, pz - dir[1] * 0.6], [px + dir[0] * 0.6, gh + 0.2, pz + dir[1] * 0.6], [px + dir[0] * 0.6, gh + 1.3, pz + dir[1] * 0.6], [px - dir[0] * 0.6, gh + 1.3, pz - dir[1] * 0.6], [[0, 1], [1, 1], [1, 0], [0, 0]], L.flowers, WHITE, [-inward[0], 0, -inward[1]]); }
  }
  return Math.round(H);
}
export function lamp(b, x, z, col) {
  b.at(x, z); b.lights.push([x, 5.4, z, 1]);
  b.faraway(() => { const far = (y0, y1, r0, r1, c) => b.cyl(x, z, y0, y1, r0, r1, 5, L.white, c, 1, 1, false, true); far(0, 5.2, 0.09, 0.05, col); far(5.18, 5.76, 0.15, 0.24, C('#fff3c4')); far(5.76, 6.1, 0.29, 0.02, col); });
  b.nearby(() => {
  b.cyl(x, z, 0, 0.5, 0.16, 0.12, 6, L.white, col);
  b.cyl(x, z, 0.5, 5.2, 0.07, 0.05, 5, L.white, col);
  b.cyl(x, z, 5.14, 5.22, 0.07, 0.17, 12, L.white, col); b.cyl(x, z, 5.22, 5.74, 0.15, 0.24, 16, L.white, C('#fff3c4'), 1, 1, false); // a round lantern, wider at the top
  b.cyl(x, z, 5.74, 5.8, 0.29, 0.29, 16, L.white, col); b.cyl(x, z, 5.8, 5.93, 0.28, 0.14, 16, L.white, col, 1, 1, false); b.cyl(x, z, 5.93, 6.03, 0.14, 0.035, 16, L.white, col); b.cyl(x, z, 6.03, 6.16, 0.03, 0.008, 12, L.white, col); });
}
const limb = (x, z, s, a, d, y) => { const c = Math.cos(a), e = Math.sin(a), p = (q, h, w) => [x + (c * q - e * w) * s, h * s, z + (e * q + c * w) * s]; return [p(0, 2.6, 0.08), p(0, 2.6, -0.08), p(d, y, -0.03), p(d, y, 0.03)]; };
export function tree(b, x, z, s, R, leaf = L.leaves, tints = ['#9cc06a', '#b2cf7a', '#8bb35c']) {
  b.at(x, z);
  b.cyl(x, z, 0, 4.4 * s, 0.22 * s, 0.11 * s, 6, L.wood, C('#8a7560'), 1, 2, false);
  const rot = R() * 3; const cols = tints.map(t => C(t));
  for (const [a, d, y] of [[rot, 1.1, 4.5], [rot + 2.2, 1.2, 4.9], [rot + 4.1, 1.0, 4.3]]) b.quad(...limb(x, z, s, a, d, y), [[0, 1], [0.2, 1], [0.2, 0], [0, 0]], L.wood, C('#8a7560'));
  const mid = [x, 5.1 * s, z]; b.cross(x, 5.3 * s, z, 4.5 * s, leaf, cols[0], 3, rot, mid); // the crown: one big and seven smaller clouds of leaves, no two trees alike
  for (let i = 0; i < 7; i++) { const a = rot + i * 2.4, up = (i * 0.37 + rot) % 1, d = (1.75 - up * 0.95) * s, q = (2.0 + ((i * 0.61 + rot) % 1) * 0.9) * s; b.cross(x + Math.cos(a) * d, (3.9 + up * 3.4) * s, z + Math.sin(a) * d, q, leaf, cols[i % 3], 2, a, mid); }
}
function bench(b, x, z, yaw) {
  b.at(x, z); const s = Math.sin(yaw), c = Math.cos(yaw);
  b.block(x, z, 1.8, 0.45, 0.42, 0.5, yaw, L.wood, WHITE);
  b.block(x - s * 0.22, z - c * 0.22, 1.8, 0.08, 0.5, 0.95, yaw, L.wood, WHITE);
  for (const lx of [-0.75, 0.75]) b.block(x + lx * c, z - lx * s, 0.08, 0.45, 0, 0.42, yaw, L.white, C('#2b2b2b', 0.2));
}
function infoBoard(b, x, z, yaw) {
  b.at(x, z); const s = Math.sin(yaw), c = Math.cos(yaw); const post = C('#123d2b', 0.2);
  for (const lx of [-0.65, 0.65]) b.block(x + lx * c, z - lx * s, 0.1, 0.1, 0, 2.3, yaw, L.white, post);
  b.box(x, z, 1.4, 0.08, 0.8, 2.2, yaw, { front: { layer: L.info, col: WHITE, ur: 1, vr: 1 }, back: { layer: L.info, col: WHITE, ur: 1, vr: 1 }, left: { layer: L.white, col: post }, right: { layer: L.white, col: post }, top: { layer: L.white, col: post } });
  b.prism(x, z, 1.6, 0.35, 2.3, 2.55, yaw, L.white, post, L.white, post);
}
