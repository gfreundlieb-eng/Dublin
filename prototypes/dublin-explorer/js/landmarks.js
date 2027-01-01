// Hand-built landmarks of central Dublin
import { C, WHITE } from './builder.js';
import { L } from './textures.js';
import * as LAY from './layout.js';
import { bridgeHeight, SPAN } from './world.js';

const norm = (x, z) => { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; };
function frame(cx, cz, yaw) { const s = Math.sin(yaw), c = Math.cos(yaw); return (lx, lz) => [cx + lx * c + lz * s, cz - lx * s + lz * c]; }
function rectPts(cx, cz, w, d, yaw) { const P = frame(cx, cz, yaw); return [P(-w / 2, d / 2), P(w / 2, d / 2), P(w / 2, -d / 2), P(-w / 2, -d / 2)]; }
const STONE = C('#ddd6c6'), GRAN = C('#b9b5ab'), IRON = C('#f2efe8', 0.25), BRONZE = '#5f6b4f';

function signQuad(b, P, lx0, lx1, lz, y0, y1, row, yaw, layer = L.signs) {
  const a = P(lx0, lz), c = P(lx1, lz); const v0 = row * 64 / 512, v1 = (row + 1) * 64 / 512;
  b.quad([a[0], y0, a[1]], [c[0], y0, c[1]], [c[0], y1, c[1]], [a[0], y1, a[1]], [[0.02, v1], [0.98, v1], [0.98, v0], [0.02, v0]], layer, WHITE, [Math.sin(yaw), 0, Math.cos(yaw)]);
}
function flag(b, x, y, z, yaw, h = 6) {
  b.at(x, z); b.cyl(x, z, y, y + h, 0.07, 0.05, 6, L.white, C('#e0e0e0', 0.3));
  const d = [Math.cos(yaw), -Math.sin(yaw)]; const fw = 2.4, fh = 1.2, top = y + h - 0.1;
  const cols = ['#169b62', '#ffffff', '#ff883e'];
  for (let i = 0; i < 3; i++) {
    const a0 = i * fw / 3, a1 = (i + 1) * fw / 3; const w0 = Math.sin(a0 * 1.6) * 0.15, w1 = Math.sin(a1 * 1.6) * 0.15;
    const A = [x + d[0] * a0 - d[1] * w0, z + d[1] * a0 + d[0] * w0], B = [x + d[0] * a1 - d[1] * w1, z + d[1] * a1 + d[0] * w1];
    b.quad([A[0], top - fh, A[1]], [B[0], top - fh, B[1]], [B[0], top, B[1]], [A[0], top, A[1]], [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, C(cols[i]));
  }
}
function columnRow(b, P, xs, lz, y0, y1, r, col) { for (const lx of xs) { const p = P(lx, lz); b.at(p[0], p[1]); b.cyl(p[0], p[1], y0, y0 + 0.5, r * 1.35, r * 1.35, 8, L.portland, col, 1, 0.2); b.cyl(p[0], p[1], y0 + 0.5, y1 - 0.6, r, r * 0.88, 10, L.portland, col, 1, 2); b.block(p[0], p[1], r * 2.6, r * 2.6, y1 - 0.6, y1, 0, L.portland, col); } }

export function buildLandmarks(b, g, W, R) {
  const out = {};
  const occupy = (pts, h) => g.occupy(pts, h, true);
  const occCircle = (x, z, r, h) => { const pts = []; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; pts.push([x + Math.cos(a) * r, z + Math.sin(a) * r]); } occupy(pts, h); };

  // ---------------- O'Connell Street axis ----------------
  const oc = LAY.STREETS.find(s => s.id === 'oconnell');
  const od = norm(oc.pts[1][0] - oc.pts[0][0], oc.pts[1][1] - oc.pts[0][1]); const left = [od[1], -od[0]]; // west side normal
  const projOC = (p) => { const t = (p[0] - oc.pts[0][0]) * od[0] + (p[1] - oc.pts[0][1]) * od[1]; return [oc.pts[0][0] + od[0] * t, oc.pts[0][1] + od[1] * t]; };

  // ---------------- GPO ----------------
  {
    const c0 = projOC(LAY.P.gpo); const half = oc.cw / 2 + oc.pw; const depth = 30, w = 50;
    const fc = [c0[0] + left[0] * (half + 0.2), c0[1] + left[1] * (half + 0.2)];
    const cx = fc[0] + left[0] * depth / 2, cz = fc[1] + left[1] * depth / 2; const yaw = Math.atan2(-left[0], -left[1]);
    const P = frame(cx, cz, yaw); b.at(cx, cz);
    const facade = C('#cfccc4');
    b.box(cx, cz, w, depth, 0, 5.4, yaw, { front: { layer: L.granite, col: facade, ur: w / 3, vr: 1.8 }, left: { layer: L.granite, col: facade, ur: depth / 3, vr: 1.8 }, right: { layer: L.granite, col: facade, ur: depth / 3, vr: 1.8 }, back: { layer: L.granite, col: facade, ur: w / 3, vr: 1.8 } });
    b.box(cx, cz, w, depth, 5.4, 15.4, yaw, { front: { layer: L.classicBay, col: facade, ur: 15, vr: 2 }, left: { layer: L.classicBay, col: facade, ur: 9, vr: 2 }, right: { layer: L.classicBay, col: facade, ur: 9, vr: 2 }, back: { layer: L.classicBay, col: facade, ur: 15, vr: 2 }, top: { layer: L.slate, col: C('#8d9196') } });
    // ground floor windows on granite: shop-like dark openings
    for (let i = -6; i <= 6; i++) { if (Math.abs(i) <= 2) continue; const p0 = P(i * 3.6 - 0.9, depth / 2 + 0.03), p1 = P(i * 3.6 + 0.9, depth / 2 + 0.03); b.quad([p0[0], 0.9, p0[1]], [p1[0], 0.9, p1[1]], [p1[0], 4.4, p1[1]], [p0[0], 4.4, p0[1]], [[0.08, 1], [0.92, 1], [0.92, 0.25], [0.08, 0.25]], L.pub, C('#e4e1d8')); }
    b.block(...P(0, depth / 2 + 0.3), w + 0.6, 0.8, 15.4, 16.4, yaw, L.portland, STONE); // cornice
    for (let i = -24; i <= 24; i += 1.2) { const p = P(i, depth / 2); b.cyl(p[0], p[1], 16.4, 17.3, 0.12, 0.12, 5, L.portland, STONE, 1, 0.3, false); } // balustrade
    b.block(...P(0, depth / 2), w, 0.4, 17.3, 17.6, yaw, L.portland, STONE);
    // portico
    const pw = 24, pd = 5; const pc = P(0, depth / 2 + pd / 2);
    b.block(pc[0], pc[1], pw + 1, pd + 1, 0, 0.45, yaw, L.granite, GRAN); // steps/podium
    g.fillPoly(rectPts(pc[0], pc[1], pw + 1, pd + 1, yaw), k => { if (g.walk[k]) g.h[k] = 45; }); // one stands on the steps, not in them
    columnRow(b, P, [-10, -6, -2, 2, 6, 10], depth / 2 + pd - 0.8, 0.45, 12.6, 0.65, STONE);
    b.block(...P(0, depth / 2 + pd / 2), pw, pd, 12.6, 14.4, yaw, L.portland, STONE); // entablature
    b.prism(...P(0, depth / 2 + pd / 2), pw, pd, 14.4, 17.6, yaw, L.portland, STONE, L.slate, C('#9aa0a6'));
    signQuad(b, P, -9, 9, depth / 2 + pd + 0.05, 12.9, 14.1, 4, yaw);
    for (const [lx, y] of [[0, 17.6], [-11, 14.4], [11, 14.4]]) { const p = P(lx, depth / 2 + pd - 1); W.statues.push({ pos: [p[0], y, p[1]], yaw, kind: 'f', clip: lx === 0 ? 'offer' : 'idle', t: 0.6, scale: 1.25, mat: 'stone' }); }
    flag(b, ...P(-16, 0).flatMap((v, i) => i === 0 ? [v, 17.6] : [v]), yaw, 7);
    occupy(rectPts(cx, cz, w, depth, yaw), 18);
    for (const lx of [-10, -6, -2, 2, 6, 10]) { const p = P(lx, depth / 2 + pd - 0.8); occCircle(p[0], p[1], 0.9, 13); }
    out.gpo = { front: P(0, depth / 2 + pd + 2), yaw };
  }

  // ---------------- The Spire ----------------
  {
    const [x, z] = LAY.P.spire; b.at(x, z);
    b.cyl(x, z, 0, 10, 1.5, 1.38, 24, L.white, C('#d7dbe0', 0.9), 1, 1, false);
    b.cyl(x, z, 10, 120, 1.38, 0.075, 24, L.white, C('#c9cdd2', 0.85), 1, 1, false);
    b.cyl(x, z, 0, 0.25, 2.6, 2.6, 24, L.granite, GRAN, 6, 0.1);
    occCircle(x, z, 2.0, 120);
  }

  // ---------------- O'Connell Monument ----------------
  {
    const t = 18; const x = oc.pts[0][0] + od[0] * t, z = oc.pts[0][1] + od[1] * t; b.at(x, z);
    const yaw = Math.atan2(-od[0], -od[1]); // facing the bridge
    b.cyl(x, z, 0.15, 1.3, 3.4, 3.2, 16, L.granite, GRAN, 4, 0.4);
    b.cyl(x, z, 1.3, 2.0, 2.9, 2.7, 16, L.granite, GRAN, 4, 0.3);
    b.cyl(x, z, 2.0, 5.4, 2.3, 2.3, 16, L.white, C(BRONZE, 0.35), 1, 1);
    b.cyl(x, z, 5.4, 6.2, 2.5, 2.0, 16, L.granite, GRAN, 4, 0.3);
    b.cyl(x, z, 6.2, 8.6, 1.5, 1.4, 16, L.granite, GRAN, 3, 0.8);
    W.statues.push({ pos: [x, 8.6, z], yaw, kind: 'm', clip: 'talk', t: 1.2, scale: 1.45, mat: 'bronze' });
    for (const a of [0.785, 2.356, 3.927, 5.498]) W.statues.push({ pos: [x + Math.cos(a + yaw) * 3.02, 1.33, z + Math.sin(a + yaw) * 3.02], yaw: Math.PI / 2 - a - yaw, kind: 'f', clip: 'sit', t: 0.4, scale: 1.4, mat: 'bronze', seated: true });
    occCircle(x, z, 3.6, 10);
    out.monument = [x, z];
  }

  // ---------------- bridges ----------------
  for (const br of W.bridges) buildBridge(b, br);

  // ---------------- Temple Bar pub & Merchant's Arch ----------------
  {
    const [px, pz] = LAY.P.templeBarPub; const yaw = Math.PI; // facade faces north (-z)
    const w = 15, d = 13, zc = 123.6 + d / 2 + 0.2, xc = px + 1.5; const P = frame(xc, zc, yaw); b.at(xc, zc);
    const red = C('#b4141c'), H = 12.4;
    b.box(xc, zc, w, d, 0, 4.2, yaw, { front: { layer: L.pub, col: red, ur: 3, vr: 1 }, left: { layer: L.pub, col: red, ur: 2.6, vr: 1 }, right: { layer: L.white, col: red }, back: { layer: L.white, col: red } });
    b.box(xc, zc, w, d, 4.2, H, yaw, { front: { layer: L.renderBay, col: red, ur: 5, vr: 2.3 }, left: { layer: L.renderBay, col: red, ur: 4, vr: 2.3 }, right: { layer: L.white, col: red }, back: { layer: L.white, col: red }, top: { layer: L.slate, col: C('#777c82') } });
    signQuad(b, P, -6.8, 6.8, d / 2 + 0.06, 3.45, 4.15, 0, yaw);
    const fyaw = yaw - Math.PI / 2; const P2 = frame(xc, zc, fyaw); // east side (Temple Lane)
    signQuad(b, P2, -5.8, 5.8, w / 2 + 0.06, 3.45, 4.15, 0, fyaw);
    b.block(...P(0, d / 2 + 0.15), w + 0.4, 0.3, H - 0.3, H + 0.2, yaw, L.white, C('#2b2b2b'));
    for (let k = -2; k <= 2; k++) { const p = P(k * 3, d / 2 + 0.7); b.quad([p[0] - 0.6, 4.4, p[1]], [p[0] + 0.6, 4.4, p[1]], [p[0] + 0.6, 5.6, p[1]], [p[0] - 0.6, 5.6, p[1]], [[0, 1], [1, 1], [1, 0], [0, 0]], L.flowers, WHITE, [0, 0, -1]); }
    occupy(rectPts(xc, zc, w, d, yaw), 13);
    // street name plate on the corner
    signQuad(b, P2, 4.4, 6.6, w / 2 + 0.08, 2.4, 2.95, 1, fyaw);
    out.pub = [xc, zc];
  }
  {
    // Merchant's Arch: granite-faced building with a passage from the quay to Temple Bar
    const lane = LAY.STREETS.find(s => s.id === 'merchants'); const x = (lane.pts[0][0] + lane.pts[1][0]) / 2; const z0 = lane.pts[0][1] + 4, z1 = lane.pts[1][1] - 2.5;
    const zc = (z0 + z1) / 2, d = z1 - z0; b.at(x, zc);
    for (const sx of [-1, 1]) { const cx = x + sx * (2.25 + 3); b.block(cx, zc, 6, d, 0, 4, 0, L.granite, C('#d3cfc6')); occupy(rectPts(cx, zc, 6, d, 0), 9); }
    b.box(x, zc, 16.5, d, 4, 9.5, 0, { front: { layer: L.classicBay, col: C('#e4e0d6'), ur: 5, vr: 1.3 }, back: { layer: L.classicBay, col: C('#e4e0d6'), ur: 5, vr: 1.3 }, left: { layer: L.granite, col: GRAN }, right: { layer: L.granite, col: GRAN }, top: { layer: L.slate, col: C('#7b7f86') } });
    b.box(x, zc, 4.5, d, 3.6, 4, 0, { bottom: { layer: L.granite, col: GRAN } });
    for (const sx of [-1, 1]) b.wall(x + sx * 2.25, sx > 0 ? z1 : z0, x + sx * 2.25, sx > 0 ? z0 : z1, 0, 4, L.granite, C('#c9c4b9'), d / 3, 1.3);
    g.fillPoly(rectPts(x, zc, 16.5, d, 0), k => { g.tall[k] = Math.max(g.tall[k], 9); });
  }

  // ---------------- Bank of Ireland (Parliament House) at College Green ----------------
  {
    const cx = -46, cz = 146, w = 44, d = 30, yaw = Math.PI / 2 + 0.35; const P = frame(cx, cz, yaw); b.at(cx, cz);
    if (g.free(rectPts(cx, cz, w + 6, d, yaw))) {
      b.box(cx, cz, w, d, 0, 12, yaw, { front: { layer: L.portland, col: STONE, ur: w / 3, vr: 4 }, back: { layer: L.portland, col: STONE, ur: w / 3, vr: 4 }, left: { layer: L.portland, col: STONE, ur: d / 3, vr: 4 }, right: { layer: L.portland, col: STONE, ur: d / 3, vr: 4 }, top: { layer: L.slate, col: C('#8d9196') } });
      columnRow(b, P, [-18, -14, -10, -6, -2, 2, 6, 10, 14, 18], d / 2 + 2.5, 0.2, 10.6, 0.5, STONE);
      b.block(...P(0, d / 2 + 1.5), w, 3, 10.6, 12, yaw, L.portland, STONE);
      b.prism(...P(0, d / 2 + 1.5), 16, 3, 12, 14.6, yaw, L.portland, STONE, L.slate, C('#9aa0a6'));
      occupy(rectPts(cx, cz, w, d, yaw), 13);
      for (const lx of [-18, -14, -10, -6, -2, 2, 6, 10, 14, 18]) { const p = P(lx, d / 2 + 2.5); occCircle(p[0], p[1], 0.7, 11); }
    }
  }

  // ---------------- Trinity College ----------------
  {
    const fx = -2; // west front line (facing west, onto College Green)
    const wz0 = 156, wz1 = 216, gz0 = 182, gz1 = 193, depth = 13; const yaw = -Math.PI / 2; // local +z = west
    const wing = (z0, z1, was = z0) => { const zc = (z0 + z1) / 2, wl = z1 - z0, cx = fx + depth / 2; b.at(cx, zc);
      b.box(cx, zc, wl, depth, 0, 5, yaw, { front: { layer: L.granite, col: GRAN, ur: wl / 3, vr: 1.7 }, back: { layer: L.granite, col: GRAN, ur: wl / 3, vr: 1.7 }, left: { layer: L.granite, col: GRAN }, right: { layer: L.granite, col: GRAN } });
      b.box(cx, zc, wl, depth, 5, 15.5, yaw, { front: { layer: L.classicBay, col: C('#efe9dc'), ur: Math.round(wl / 3.3), vr: 2.5 }, back: { layer: L.classicBay, col: C('#efe9dc'), ur: Math.round(wl / 3.3), vr: 2.5 }, left: { layer: L.portland, col: STONE }, right: { layer: L.portland, col: STONE }, top: { layer: L.slate, col: C('#80858b') } });
      occupy([[fx, was], [fx + depth, was], [fx + depth, z1], [fx, z1]], 17); };
    wing(160.5, gz0, wz0); wing(gz1, wz1); // the ground up to the old line stays taken until the houses of the city stand, see COLLEGE in layout.js
    const cz = (gz0 + gz1) / 2, gw = gz1 - gz0, cx = fx + depth / 2; b.at(cx, cz);
    b.box(cx, cz, gw, depth, 6, 18.5, yaw, { front: { layer: L.portland, col: STONE, ur: 4, vr: 4 }, back: { layer: L.portland, col: STONE, ur: 4, vr: 4 }, left: { layer: L.portland, col: STONE }, right: { layer: L.portland, col: STONE }, top: { layer: L.slate, col: C('#80858b') } });
    b.box(cx, cz, gw, depth, 5.6, 6, yaw, { bottom: { layer: L.portland, col: STONE } });
    const P = frame(cx, cz, yaw);
    columnRow(b, P, [-5.2, -1.8, 1.8, 5.2], depth / 2 + 0.8, 6, 16, 0.5, STONE);
    b.prism(...P(0, depth / 2 + 0.6), 13, 1.6, 18.5, 21.5, yaw, L.portland, STONE, L.slate, C('#9aa0a6'));
    signQuad(b, P, -5.5, 5.5, depth / 2 + 0.05, 4.4, 5.4, 5, yaw);
    for (const sz of [gz0, gz1]) b.wall(fx + depth, sz, fx, sz, 0, 6, L.granite, GRAN, 4, 2); // passage walls
    g.fillPoly(rectPts(cx, cz, gw, depth, yaw), k => { g.tall[k] = Math.max(g.tall[k], 18); });
    // ranges around Front Square
    const range = (x0, z0, x1, z1, h, layer, taken, tone = '#ece5d6') => { const cxr = (x0 + x1) / 2, czr = (z0 + z1) / 2, wr = x1 - x0, dr = z1 - z0; b.at(cxr, czr);
      const f = { layer: layer || L.classicBay, col: C(tone), ur: Math.max(1, Math.round(wr / 3.3)), vr: Math.round(h / 4.2) }, s = { layer: L.classicBay, col: C(tone), ur: Math.max(1, Math.round(dr / 3.3)), vr: Math.round(h / 4.2) };
      b.box(cxr, czr, wr, dr, 0, h, 0, { front: f, back: f, left: s, right: s, top: { layer: L.slate, col: C('#80858b') } }); { const [a, c, e, f] = taken || [x0, z0, x1, z1]; occupy([[a, c], [e, c], [e, f], [a, f]], h); } };
    range(fx + depth, 162, 180, 166.5, 14, null, [fx + depth, 150, 160, 166.5], '#8c8576');
    // Campanile
    { const x = 52, z = 191; b.at(x, z); b.block(x, z, 8, 8, 0.13, 1.2, 0, L.granite, GRAN);
      for (const [dx, dz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) b.block(x + dx, z + dz, 1.8, 1.8, 1.2, 9, 0, L.portland, STONE);
      b.block(x, z, 8, 8, 9, 11, 0, L.portland, STONE); b.block(x, z, 5.6, 5.6, 11, 17.5, 0, L.portland, STONE);
      for (const [dx, dz] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) b.cyl(x + dx, z + dz, 11, 17.5, 0.35, 0.3, 8, L.portland, STONE);
      b.block(x, z, 6.6, 6.6, 17.5, 18.4, 0, L.portland, STONE); b.cyl(x, z, 18.4, 25, 2.9, 0.3, 16, L.copper, WHITE, 3, 1); b.cyl(x, z, 25, 27, 0.25, 0.05, 6, L.white, C('#c9a43a', 0.6));
      for (const [dx, dz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) occCircle(x + dx, z + dz, 1.2, 27); }
    // Old Library
    { const [lx, lz] = LAY.P.oldLibrary; const w = 60, d = 15; const x0 = lx - w / 2 + 4, x1 = x0 + w; const cxl = (x0 + x1) / 2, czl = lz + 2; b.at(cxl, czl);
      const yawL = Math.PI; // facade north (-z)
      b.box(cxl, czl, w, d, 5.2, 19, yawL, { front: { layer: L.classicBay, col: C('#e9e2d2'), ur: 18, vr: 3 }, back: { layer: L.classicBay, col: C('#e9e2d2'), ur: 18, vr: 3 }, left: { layer: L.portland, col: STONE }, right: { layer: L.portland, col: STONE }, top: { layer: L.slate, col: C('#7b8087') } });
      b.box(cxl, czl + 1.6, w, d - 3.2, 0, 5.2, yawL, { front: { layer: L.white, col: C('#46413a') }, back: { layer: L.portland, col: STONE }, left: { layer: L.portland, col: STONE }, right: { layer: L.portland, col: STONE } });
      const PL = frame(cxl, czl, yawL); b.box(cxl, czl, w, d, 4.8, 5.2, yawL, { bottom: { layer: L.portland, col: STONE } });
      const xs = []; for (let k = -w / 2 + 2; k <= w / 2 - 2; k += 4) xs.push(k); columnRow(b, PL, xs, d / 2 - 0.6, 0.13, 5.0, 0.35, STONE);
      b.block(...PL(0, d / 2 + 0.2), w + 0.6, 0.6, 19, 19.8, yawL, L.portland, STONE);
      occupy(rectPts(cxl, czl, w, d, yawL), 20); g.loosen(rectPts(cxl, czl, w, d, yawL)); // the arches on the ground floor are open
      out.library = [x0, lz]; }
    // east & south ranges of the campus
    range(100, 244, 170, 262, 13); range(4, 244, 34, 262, 13); range(160, 166.5, 166, 244, 14, null, [160, 166.5, 180, 244]);
  }

  // ---------------- Dublin Castle ----------------
  {
    const brick = (x0, z0, x1, z1, h, front) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0; b.at(cx, cz);
      const f = { layer: L.brickBay, col: WHITE, ur: Math.max(1, Math.round(w / 2.7)), vr: Math.round(h / 3.4) }, s = { layer: L.brickBay, col: WHITE, ur: Math.max(1, Math.round(d / 2.7)), vr: Math.round(h / 3.4) };
      b.box(cx, cz, w, d, 0, h, 0, { front: f, back: f, left: s, right: s, top: { layer: L.slate, col: C('#7d8288') } });
      b.block(cx, cz, w + 0.3, d + 0.3, h - 0.2, h + 0.4, 0, L.portland, STONE, true); occupy([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], h); };
    brick(-380, 262, -330, 274, 11); brick(-318, 262, -290, 274, 11);
    brick(-380, 274, -366, 330, 11); brick(-302, 274, -290, 300, 11);
    // State Apartments (south range)
    { const x0 = -366, x1 = -302, z0 = 316, z1 = 330, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; b.at(cx, cz);
      b.box(cx, cz, x1 - x0, z1 - z0, 0, 14, 0, { front: { layer: L.brickBay2, col: WHITE, ur: 22, vr: 4 }, back: { layer: L.brickBay2, col: WHITE, ur: 22, vr: 4 }, left: { layer: L.brick, col: WHITE }, right: { layer: L.brick, col: WHITE }, top: { layer: L.slate, col: C('#7d8288') } });
      const P = frame(cx, cz, Math.PI); columnRow(b, P, [-6, -2, 2, 6], 8.2, 0.13, 6, 0.35, STONE); b.block(...P(0, 8), 14, 2.6, 6, 7, Math.PI, L.portland, STONE);
      occupy([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 14); }
    // Bedford Tower
    { const x = -348, z = 268; b.at(x, z); b.block(x, z, 10, 12, 0, 15, 0, L.portland, STONE); b.block(x, z, 6.5, 6.5, 15, 20, 0, L.portland, STONE);
      for (const [sx, sz] of [[0, -3.26], [0, 3.26], [-3.26, 0], [3.26, 0]]) { b.at(x + sx, z + sz); b.cyl(x + sx, z + sz, 17.5, 17.55, 1.3, 1.3, 16, L.white, C('#f5f1e6')); }
      b.cyl(x, z, 20, 22, 3.0, 3.0, 12, L.portland, STONE); b.cyl(x, z, 22, 27, 2.9, 0.4, 12, L.copper, WHITE, 3, 1); b.cyl(x, z, 27, 28.5, 0.2, 0.05, 6, L.white, C('#c9a43a', 0.6));
      const P = frame(x, z, 0); columnRow(b, P, [-3.5, -1.2, 1.2, 3.5], 6.3, 0.13, 9.5, 0.4, STONE); b.prism(...P(0, 6.3), 9, 1.2, 9.5, 11.5, 0, L.portland, STONE);
      flag(b, x, 28, z, 0, 4); occupy(rectPts(x, z, 10, 12, 0), 28); }
    // gate over the passage (Cork Hill)
    { const x = -324, z = 268; b.at(x, z); b.box(x, z, 12, 12, 5.5, 11, 0, { front: { layer: L.portland, col: STONE, ur: 4, vr: 2 }, back: { layer: L.portland, col: STONE, ur: 4, vr: 2 }, left: { layer: L.portland, col: STONE }, right: { layer: L.portland, col: STONE }, top: { layer: L.portland, col: STONE }, bottom: { layer: L.portland, col: STONE } });
      for (const sx of [-6, 6]) b.wall(x + sx, sx < 0 ? 262 : 274, x + sx, sx < 0 ? 274 : 262, 0, 5.5, L.granite, GRAN, 4, 2);
      W.statues.push({ pos: [x, 11, z - 6.3], yaw: Math.PI, kind: 'f', clip: 'idle', t: 0.4, scale: 1.2, mat: 'bronze' });
      g.fillPoly(rectPts(x, z, 12, 12, 0), k => { g.tall[k] = Math.max(g.tall[k], 11); }); }
    // Record Tower (medieval) & Chapel Royal
    { const x = -282, z = 308; b.at(x, z); b.cyl(x, z, 0, 19, 7.2, 6.8, 24, L.rubble, WHITE, 6, 5); b.cyl(x, z, 19, 19.2, 7.6, 7.6, 24, L.rubble, WHITE, 6, 0.1);
      for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; b.block(x + Math.cos(a) * 7.1, z + Math.sin(a) * 7.1, 1.4, 0.8, 19.2, 20.8, -a + Math.PI / 2, L.rubble, WHITE); }
      for (const a of [0.4, 1.9, 3.5, 5.0]) for (const y of [6, 12]) { const px = x + Math.cos(a) * 7.05, pz = z + Math.sin(a) * 7.05; b.at(px, pz); b.block(px, pz, 0.9, 0.3, y, y + 1.8, Math.PI / 2 - a, L.white, C('#2a2a2a')); }
      occCircle(x, z, 7.6, 21); }
    { const x0 = -276, x1 = -256, z0 = 314, z1 = 332, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; b.at(cx, cz);
      b.box(cx, cz, x1 - x0, z1 - z0, 0, 12, 0, { front: { layer: L.gothic, col: C('#b6b0a3'), ur: 4, vr: 1.5 }, back: { layer: L.gothic, col: C('#b6b0a3'), ur: 4, vr: 1.5 }, left: { layer: L.gothic, col: C('#b6b0a3'), ur: 4, vr: 1.5 }, right: { layer: L.gothic, col: C('#b6b0a3'), ur: 4, vr: 1.5 } });
      b.prism(cx, cz, z1 - z0, x1 - x0, 12, 17, Math.PI / 2, L.gothic, C('#b6b0a3'), L.slate, C('#6f747a'));
      if (g.free(shrink([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]))) occupy([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 17); }
    // Dubhlinn Gardens (lawn)
    { const [gx, gz] = [-300, 338], r = 16; b.at(gx, gz); const pts = []; for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2; pts.push([gx + Math.cos(a) * r, gz + Math.sin(a) * r]); }
      b.poly(pts, 0.16, L.grass, WHITE, 4); const pts2 = []; for (let k = 0; k < 32; k++) { const a = k / 32 * Math.PI * 2; pts2.push([gx + Math.cos(a) * (r + 1.5), gz + Math.sin(a) * (r + 1.5)]); }
      b.poly(pts2, 0.145, L.paving, C('#cfc7b8'), 3); out.garden = [gx, gz]; }
  }

  // ---------------- St Patrick's Cathedral ----------------
  {
    const stoneC = C('#a8a394'); const [px, pz] = LAY.P.patricks;
    const nx0 = -528, nx1 = -458, nz0 = 515, nz1 = 537, czn = (nz0 + nz1) / 2;
    const nave = (x0, x1, z0, z1, hw, hr, roofC) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0; b.at(cx, cz);
      b.box(cx, cz, w, d, 0, hw, 0, { front: { layer: L.gothic, col: stoneC, ur: Math.round(w / 4), vr: 1 }, back: { layer: L.gothic, col: stoneC, ur: Math.round(w / 4), vr: 1 }, left: { layer: L.gothic, col: stoneC, ur: Math.round(d / 4), vr: 1 }, right: { layer: L.gothic, col: stoneC, ur: Math.round(d / 4), vr: 1 } });
      b.prism(cx, cz, Math.min(w, d), Math.max(w, d), hw, hw + hr, w > d ? Math.PI / 2 : 0, L.rubble, stoneC, L.slate, roofC || C('#62676d')); };
    // aisles (low) and clerestory (high)
    nave(nx0, nx1, nz0, nz1, 9, 2.5);
    nave(nx0, nx1 - 6, czn - 6, czn + 6, 17, 6);
    // transept
    nave(-505, -489, 506, 546, 15, 6);
    // buttresses
    for (let x = nx0 + 3; x < nx1 - 2; x += 6) for (const z of [nz0 - 0.7, nz1 + 0.7]) { b.at(x, z); b.block(x, z, 1.2, 1.4, 0, 8, 0, L.rubble, stoneC); }
    // tower + spire (top at 43 m)
    { const x = -534, z = czn; b.at(x, z); b.block(x, z, 12, 12, 0, 30, 0, L.rubble, stoneC, true);
      for (const [dx, dz] of [[-5.5, -5.5], [5.5, -5.5], [-5.5, 5.5], [5.5, 5.5]]) b.block(x + dx, z + dz, 1.5, 1.5, 30, 32, 0, L.rubble, stoneC);
      b.pyramid(x, z, 10, 10, 30, 43, 0, L.slate, C('#7c8187'));
      for (const [ang] of [[0], [Math.PI / 2], [Math.PI], [-Math.PI / 2]]) { const P = frame(x, z, ang); const p0 = P(-1.2, 6.05), p1 = P(1.2, 6.05); b.quad([p0[0], 22, p0[1]], [p1[0], 22, p1[1]], [p1[0], 27, p1[1]], [p0[0], 27, p0[1]], [[0, 1], [1, 1], [1, 0], [0, 0]], L.white, C('#2d2d2d')); } }
    for (const f of ['occupy', 'loosen']) g[f]([[nx0 - 1, nz0 - 1.5], [nx1, nz0 - 1.5], [nx1, nz1 + 1.5], [nx0 - 1, nz1 + 1.5]], 26);
    occupy([[-505, 506], [-489, 506], [-489, 546], [-505, 546]], 21);
    occupy([[-540, czn - 6], [-528, czn - 6], [-528, czn + 6], [-540, czn + 6]], 43);
    // park paths
    b.at(-478, 470);
    b.poly([[-520, 468], [-436, 466], [-436, 472], [-520, 474]], 0.09, L.paving, C('#d8d0c2'), 3);
    b.poly([[-482, 448], [-476, 448], [-476, 500], [-482, 500]], 0.095, L.paving, C('#d8d0c2'), 3);
    out.cathedral = [px, pz];
  }
  // ---------------- Smithfield Square & Generator Hostel (start) ----------------
  {
    // Generator Dublin: brick building on the east side of the square, facade facing west
    const cx = -745, cz = -65, w = 38, d = 24, h = 19, yaw = -Math.PI / 2; const P = frame(cx, cz, yaw); b.at(cx, cz);
    const brickF = { layer: L.brickBay, col: C('#a4553f'), ur: Math.round(w / 2.7), vr: 5 };
    b.box(cx, cz, w, d, 0, h, yaw, { front: brickF, back: { ...brickF, ur: Math.round(w / 2.7) }, left: { ...brickF, ur: Math.round(d / 2.7) }, right: { ...brickF, ur: Math.round(d / 2.7) }, top: { layer: L.slate, col: C('#5d6166') } });
    b.block(...P(0, 0), w + 0.4, d + 0.4, h - 0.3, h + 0.5, yaw, L.white, C('#3a3a3a'));
    // glazed ground floor + door, canopy, signs
    { const a = P(-w / 2 + 0.6, d / 2 + 0.06), c = P(w / 2 - 0.6, d / 2 + 0.06); b.quad([a[0], 0.12, a[1]], [c[0], 0.12, c[1]], [c[0], 3.6, c[1]], [a[0], 3.6, a[1]], [[0, 1], [w / 4, 1], [w / 4, 0], [0, 0]], L.shop, C('#2b2b2b'), [Math.sin(yaw), 0, Math.cos(yaw)]); }
    { const a = P(-2, d / 2 + 0.09), c = P(2, d / 2 + 0.09); b.quad([a[0], 0.12, a[1]], [c[0], 0.12, c[1]], [c[0], 3.2, c[1]], [a[0], 3.2, a[1]], [[0, 1], [2, 1], [2, 0], [0, 0]], L.door, C('#1e1e1e'), [Math.sin(yaw), 0, Math.cos(yaw)]); }
    b.block(...P(0, d / 2 + 1.4), 9, 2.8, 3.7, 4.0, yaw, L.white, C('#222222'));
    signQuad(b, P, -7, 7, d / 2 + 0.12, 4.4, 6.15, 0, yaw, L.signs2);
    signQuad(b, P, -w / 2 + 1.2, -w / 2 + 4.4, d / 2 + 0.12, 2.6, 3.0, 2, yaw, L.signs2);
    occupy(rectPts(cx, cz, w, d, yaw), h);
    out.generator = [cx, cz];
    // Jameson chimney with its viewing platform (east side, north of the hostel)
    { const x = -743, z = -112; b.at(x, z); b.cyl(x, z, 0, 36, 2.7, 1.9, 20, L.brick, C('#9b4a36'), 4, 10); b.cyl(x, z, 36, 38.6, 2.4, 2.4, 20, L.white, C('#8fb3c4', 0.6), 4, 1);
      b.cyl(x, z, 38.6, 39.0, 2.7, 2.7, 20, L.white, C('#333333')); occCircle(x, z, 3, 39); }
    // twelve 26.5 m lighting masts along the west side of the square
    for (let k = 0; k < 12; k++) {
      const x = -780.6, z = -165 + k * 16.2; b.at(x, z); b.lights.push([x + 1.6, 7.5, z, 1.5]);
      b.block(x, z, 1.0, 1.0, 0, 0.35, 0, L.granite, GRAN);
      b.cyl(x, z, 0.35, 26.5, 0.27, 0.17, 10, L.white, C('#6f7479', 0.55), 1, 6);
      b.quad([x + 0.25, 12, z - 0.9], [x + 0.25, 12, z + 0.9], [x + 1.4, 16.5, z + 0.9], [x + 1.4, 16.5, z - 0.9], [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, C('#d8dde0', 0.5), [-0.97, 0.24, 0]);
      b.quad([x + 1.4, 16.5, z - 0.9], [x + 1.4, 16.5, z + 0.9], [x + 0.25, 12, z + 0.9], [x + 0.25, 12, z - 0.9], [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, C('#a9b0b5', 0.5), [0.97, -0.24, 0]);
      b.cyl(x, z, 26.5, 27.3, 0.45, 0.8, 10, L.white, C('#3d4245', 0.5));
      g.fillCircle(x, z, 0.65, i => { g.walk[i] = 0; });
    }
  }

  // ---------------- Guinness Storehouse (St James's Gate brewery) ----------------
  {
    const cx = -1101, cz = 374, w = 48, d = 32, h = 32, yaw = Math.PI; const P = frame(cx, cz, yaw); b.at(cx, cz);
    const brickF = (len) => ({ layer: L.brickBay2, col: C('#7e4232'), ur: Math.round(len / 3.2), vr: 7 });
    b.box(cx, cz, w, d, 0, h, yaw, { front: brickF(w), back: brickF(w), left: brickF(d), right: brickF(d), top: { layer: L.slate, col: C('#4d4f52') } });
    // stone bands (floors) and cornice
    for (const y of [4.6, 18.4]) b.block(cx, cz, w + 0.3, d + 0.3, y, y + 0.35, yaw, L.portland, C('#c9bfae'), false);
    b.block(cx, cz, w + 0.6, d + 0.6, h - 0.2, h + 0.7, yaw, L.portland, C('#c9bfae'));
    // round glass Gravity Bar on the roof
    b.cyl(cx, cz, h + 0.7, h + 6.8, 7.6, 7.6, 28, L.white, C('#9cc3d3', 0.55), 6, 1);
    for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2; const px = cx + Math.cos(a) * 7.62, pz = cz + Math.sin(a) * 7.62; b.at(px, pz); b.block(px, pz, 0.18, 0.18, h + 0.7, h + 6.8, -a, L.white, C('#2c2c2c')); }
    b.cyl(cx, cz, h + 6.8, h + 7.4, 8.0, 7.2, 28, L.white, C('#2a2a2a'));
    // entrance: glazing, canopy, sign
    { const a = P(2, d / 2 + 0.06), c = P(16, d / 2 + 0.06); b.quad([a[0], 0.12, a[1]], [c[0], 0.12, c[1]], [c[0], 4.0, c[1]], [a[0], 4.0, a[1]], [[0, 1], [4, 1], [4, 0], [0, 0]], L.shop, C('#1c1c1c'), [Math.sin(yaw), 0, Math.cos(yaw)]); }
    b.block(...P(9, d / 2 + 1.6), 15, 3.2, 4.0, 4.35, yaw, L.white, C('#1b1b1b'));
    signQuad(b, P, 2, 16, d / 2 + 0.12, 4.75, 6.5, 1, yaw, L.signs2);
    occupy(rectPts(cx, cz, w, d, yaw), h + 7);
    // brewery buildings around it (brick halls with tall windows)
    for (const [x, z, bw, bd, bh] of [[-1150, 372, 34, 30, 22], [-1052, 380, 30, 40, 18], [-1103, 410, 50, 24, 26]]) {
      if (!g.free(rectPts(x, z, bw, bd, 0))) continue; b.at(x, z);
      const f = (len) => ({ layer: L.brickBay2, col: C('#86493a'), ur: Math.round(len / 3.4), vr: Math.round(bh / 4) });
      b.box(x, z, bw, bd, 0, bh, 0, { front: f(bw), back: f(bw), left: f(bd), right: f(bd), top: { layer: L.slate, col: C('#55585b') } }); occupy(rectPts(x, z, bw, bd, 0), bh);
    }
    out.storehouse = [cx, cz];
  }
  return out;
}
function shrink(pts) { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length; return pts.map(([x, z]) => [x + Math.sign(cx - x) * 0.4, z + Math.sign(cz - z) * 0.4]); }

/** The three arches of a stone bridge: half as wide as r, h above the water at y. */
export const ARCH = { r: 3.9, h: 2.2, y: -2.4 };
const n0 = (br, i) => br.n[i];
/** A piece of the side of a stone bridge, open where an arch is. */
function stoneFace(b, br, pt, prof, s0, s1, sgn) {
  const low = s => { const d = Math.abs(s - Math.max(-9, Math.min(9, Math.round(s / 9) * 9))); return d < ARCH.r ? ARCH.y + ARCH.h * Math.sqrt(1 - (d / ARCH.r) ** 2) : ARCH.y - 0.5; }, n = 5, GR = C('#b0aba1');
  for (let i = 0; i < n; i++) { const a = s0 + (s1 - s0) * i / n, e = s0 + (s1 - s0) * (i + 1) / n, p = pt(a, sgn * br.w), q = pt(e, sgn * br.w), ya = low(a), ye = low(e), ta = prof(a) + 0.12, te = prof(e) + 0.12, uv = (s, y) => [s / 1.5, -y / 1.5], A = [p[0], ya, p[1]], B = [q[0], ye, q[1]], E = [q[0], te, q[1]], F = [p[0], ta, p[1]];
    if (sgn > 0) b.quad(A, B, E, F, [uv(a, ya), uv(e, ye), uv(e, te), uv(a, ta)], L.granite, GR); else b.quad(B, A, F, E, [uv(e, ye), uv(a, ya), uv(a, ta), uv(e, te)], L.granite, GR); }
}
function buildBridge(b, br) {
  const { c, t, n, len, w, kind } = br; b.at(c[0], c[1]);
  const pt = (s, u) => [c[0] + n[0] * s + t[0] * u, c[1] + n[1] * s + t[1] * u]; // s across river (north +), u along river
  const prof = (s) => bridgeHeight(br, s);
  const N = 44; const st = (i) => -len + 2 * len * i / N;
  const deckLayer = kind === 'stone' ? L.asphalt : L.paving, deckCol = kind === 'hapenny' ? C('#bdb6a8') : WHITE;
  // deck surface + underside + side faces
  for (let i = 0; i < N; i++) {
    const s0 = st(i), s1 = st(i + 1), y0 = prof(s0), y1 = prof(s1);
    const inner = kind === 'stone' ? w - 4 : w;
    const A = pt(s0, -inner), B = pt(s0, inner), Cc = pt(s1, inner), D = pt(s1, -inner);
    b.quad([A[0], y0 + 0.01, A[1]], [D[0], y1 + 0.01, D[1]], [Cc[0], y1 + 0.01, Cc[1]], [B[0], y0 + 0.01, B[1]], [[A[0] / 3, A[1] / 3], [D[0] / 3, D[1] / 3], [Cc[0] / 3, Cc[1] / 3], [B[0] / 3, B[1] / 3]], deckLayer, deckCol);
    if (kind === 'stone') for (const sgn of [-1, 1]) { const a1 = pt(s0, sgn * (w - 4)), a2 = pt(s0, sgn * w), b1 = pt(s1, sgn * (w - 4)), b2 = pt(s1, sgn * w);
      b.quad([a1[0], y0 - 0.05, a1[1]], [b1[0], y1 - 0.05, b1[1]], [b1[0], y1 + 0.13, b1[1]], [a1[0], y0 + 0.13, a1[1]], [[0, 0.2], [1, 0.2], [1, 0], [0, 0]], L.granite, C('#a9a59c'), [-t[0] * sgn, 0, -t[1] * sgn]); // the kerb
      if (sgn > 0) b.quad([a1[0], y0 + 0.13, a1[1]], [b1[0], y1 + 0.13, b1[1]], [b2[0], y1 + 0.13, b2[1]], [a2[0], y0 + 0.13, a2[1]], [[0, 0], [1, 0], [1, 1], [0, 1]], L.paving, WHITE);
      else b.quad([a2[0], y0 + 0.13, a2[1]], [b2[0], y1 + 0.13, b2[1]], [b1[0], y1 + 0.13, b1[1]], [a1[0], y0 + 0.13, a1[1]], [[0, 0], [1, 0], [1, 1], [0, 1]], L.paving, WHITE); }
    for (const sgn of [-1, 1]) {
      const p0 = pt(s0, sgn * w), p1 = pt(s1, sgn * w); const bot = kind === 'stone' ? -2.4 : y0 - 0.5, bot1 = kind === 'stone' ? -2.4 : y1 - 0.5;
      if (kind === 'stone' && br.over(...pt((s0 + s1) / 2, sgn * w))) stoneFace(b, br, pt, prof, s0, s1, sgn); else {
      const lay = kind === 'stone' ? L.granite : L.white, col = kind === 'stone' ? C('#b0aba1') : kind === 'hapenny' ? IRON : C('#e6e8ea', 0.3);
      if (sgn > 0) b.quad([p0[0], bot, p0[1]], [p1[0], bot1, p1[1]], [p1[0], y1 + 0.12, p1[1]], [p0[0], y0 + 0.12, p0[1]], [[0, 1], [1, 1], [1, 0], [0, 0]], lay, col);
      else b.quad([p1[0], bot1, p1[1]], [p0[0], bot, p0[1]], [p0[0], y0 + 0.12, p0[1]], [p1[0], y1 + 0.12, p1[1]], [[0, 1], [1, 1], [1, 0], [0, 0]], lay, col); }
      if (!br.over(...pt((s0 + s1) / 2, sgn * w))) continue; // on the quay people walk past, so no wall there
      // parapet / railing
      if (kind === 'stone') { const q0 = pt(s0, sgn * (w + 0.5)), q1 = pt(s1, sgn * (w + 0.5));
        b.quad(sgn > 0 ? [p0[0], y0 + 0.12, p0[1]] : [p1[0], y1 + 0.12, p1[1]], sgn > 0 ? [p1[0], y1 + 0.12, p1[1]] : [p0[0], y0 + 0.12, p0[1]], sgn > 0 ? [p1[0], y1 + 1.15, p1[1]] : [p0[0], y0 + 1.15, p0[1]], sgn > 0 ? [p0[0], y0 + 1.15, p0[1]] : [p1[0], y1 + 1.15, p1[1]], [[0, 0.4], [1, 0.4], [1, 0], [0, 0]], L.granite, C('#c4beb3'));
        b.quad([p0[0], y0 + 1.15, p0[1]], [p1[0], y1 + 1.15, p1[1]], [q1[0], y1 + 1.15, q1[1]], [q0[0], y0 + 1.15, q0[1]], [[0, 0], [1, 0], [1, 0.2], [0, 0.2]], L.granite, C('#c4beb3')); }
      else { const lay2 = L.railing, h = 1.1; const pp0 = pt(s0, sgn * (w - 0.05)), pp1 = pt(s1, sgn * (w - 0.05));
        b.quad([pp0[0], y0, pp0[1]], [pp1[0], y1, pp1[1]], [pp1[0], y1 + h, pp1[1]], [pp0[0], y0 + h, pp0[1]], [[0, 1], [len * 2 / N / 2.4, 1], [len * 2 / N / 2.4, 0], [0, 0]], lay2, kind === 'hapenny' ? IRON : C('#bfc5ca'), [t[0] * sgn, 0, t[1] * sgn]); }
    }
  }
  if (kind === 'stone') { // the vaults under the bridge: open from one side to the other, boats go through (js/liffeyboat.js)
    const n = 10, parts = Math.max(2, Math.round(w / 3)), DIM = C('#8f8b83');
    for (const sc of [-9, 0, 9]) for (let q = 0; q < n; q++) { const p = i => { const a = Math.PI * i / n; return [sc + Math.cos(a) * ARCH.r, ARCH.y + Math.sin(a) * ARCH.h]; }, [sa, ya] = p(q), [sb, yb] = p(q + 1), m = Math.PI * (q + 0.5) / n, up = [-n0(br, 0) * Math.cos(m), -Math.sin(m), -n0(br, 1) * Math.cos(m)];
      for (let k = 0; k < parts; k++) { const u0 = -w + 2 * w * k / parts, u1 = -w + 2 * w * (k + 1) / parts, [A, B, E, F] = [pt(sa, u0), pt(sa, u1), pt(sb, u1), pt(sb, u0)]; b.at(...A); b.quad([A[0], ya, A[1]], [B[0], ya, B[1]], [E[0], yb, E[1]], [F[0], yb, F[1]], [[u0 / 1.4, q * 0.6], [u1 / 1.4, q * 0.6], [u1 / 1.4, q * 0.6 + 0.6], [u0 / 1.4, q * 0.6 + 0.6]], L.granite, DIM, up); } }
    b.at(c[0], c[1]);
    if (br.id === 'oconnellBridge') for (const s of [-6, -1, 4]) { const p = pt(s, 0); b.at(p[0], p[1]); b.cyl(p[0], p[1], 0.12, 0.6, 0.6, 0.5, 8, L.granite, GRAN); b.cyl(p[0], p[1], 0.6, 6.5, 0.12, 0.1, 6, L.white, C('#1f2a24', 0.3)); for (const a of [0, Math.PI]) { const q = [p[0] + t[0] * Math.cos(a) * 0.9, p[1] + t[1] * Math.cos(a) * 0.9]; b.block(q[0], q[1], 0.45, 0.45, 5.6, 6.2, 0, L.white, C('#fff1bd')); } }
  }
  if (kind === 'hapenny') {
    // the elliptical cast-iron arch with lattice spandrels
    const archY = (s) => -1.5 + 3.0 * Math.sqrt(Math.max(0, 1 - (s / SPAN) ** 2));
    for (const sgn of [-1, 1]) for (const u of [w, w * 0.4, -w * 0.4]) {
      const uu = sgn * u; if (u < w && sgn < 0) continue;
      for (let i = 0; i < N; i++) { const s0 = st(i), s1 = st(i + 1); const a = pt(s0, uu), bb = pt(s1, uu); const y0 = archY(s0), y1 = archY(s1);
        b.quad([a[0], y0 - 0.25, a[1]], [bb[0], y1 - 0.25, bb[1]], [bb[0], y1 + 0.05, bb[1]], [a[0], y0 + 0.05, a[1]], [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, IRON, [t[0] * sgn, 0, t[1] * sgn]); }
    }
    for (const sgn of [-1, 1]) for (let s = -len + 1; s < len; s += 1.1) { const a = pt(s, sgn * w); const y0 = archY(s), y1 = prof(s); if (y1 - y0 < 0.2) continue; b.block(a[0], a[1], 0.07, 0.07, y0, y1, 0, L.white, IRON, false); }
    // three lamp arches over the walkway
    for (const s of [-len * 0.5, 0, len * 0.5]) {
      const yb = prof(s);
      for (const sgn of [-1, 1]) { const p = pt(s, sgn * (w - 0.1)); b.cyl(p[0], p[1], yb, yb + 3.0, 0.09, 0.07, 6, L.white, IRON); }
      const segs = 10; let prev = null;
      for (let q = 0; q <= segs; q++) { const a = Math.PI * q / segs; const u = Math.cos(a) * (w - 0.1); const y = yb + 3.0 + Math.sin(a) * 1.25 + (q === segs / 2 ? 0.35 : 0); const p = pt(s, u);
        if (prev) { b.quad([prev[0], prev[2] - 0.05, prev[1]], [p[0], y - 0.05, p[1]], [p[0], y + 0.05, p[1]], [prev[0], prev[2] + 0.05, prev[1]], [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, IRON, [n[0], 0, n[1]]); }
        prev = [p[0], p[1], y]; }
      const top = pt(s, 0); b.lights.push([top[0], yb + 3.8, top[1], 0.8]); b.block(top[0], top[1], 0.38, 0.38, yb + 3.55, yb + 4.05, 0, L.white, C('#fff3c4')); b.pyramid(top[0], top[1], 0.5, 0.5, yb + 4.05, yb + 4.35, 0, L.white, IRON);
    }
    // the name of the bridge on an iron frame between the posts of the first and the last lamp arch, to be read from both banks
    for (const e of [-1, 1]) {
      const s = e * len * 0.5, y = prof(s) + 2.98, side = Math.atan2(t[0], t[1]), q = pt(s, 0), at = (u, o) => pt(s + e * o, u * e), nn = [n[0] * e, 0, n[1] * e]; // a bar from post to post, two short hangers, the plate below
      b.block(q[0], q[1], 0.07, 2 * w - 0.2, y - 0.04, y + 0.04, side, L.white, IRON, false); b.block(q[0], q[1], 0.05, 2.36, y - 0.7, y - 0.12, side, L.white, IRON, false);
      for (const u of [-0.95, 0.95]) { const h = pt(s, u); b.block(h[0], h[1], 0.05, 0.05, y - 0.14, y, side, L.white, IRON, false); }
      const A = at(1.1, 0.032), B = at(-1.1, 0.032); b.quad([A[0], y - 0.67, A[1]], [B[0], y - 0.67, B[1]], [B[0], y - 0.15, B[1]], [A[0], y - 0.15, A[1]], [[0.02, 4 * 64 / 512], [0.98, 4 * 64 / 512], [0.98, 3 * 64 / 512], [0.02, 3 * 64 / 512]], L.signs, WHITE, nn);
    }
  }
}
