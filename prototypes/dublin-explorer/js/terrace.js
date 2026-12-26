// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// A terraced house as on Merrion Square: red brick, a bright door under an arched window, stone steps
// up to it, black railings, small iron balconies and ivy. Built from the painted walls of textures.js.
import { C, WHITE } from './builder.js';
import { L } from './textures.js';
import { sills } from './facade.js';

const COLOURS = ['#d01818', '#f2ac10', '#1550c8', '#7a30c0', '#0f7d45', '#e0527f', '#18191c', '#2aa3b8'];
const BLACK = C('#1a1b1f', 0.3), STONE = C('#cfc8b8');
export const SETBACK = 2.6; // metres between the pavement and the wall, for steps and railings

/** Every painted door: [x, y, z, is it red]. */
export const BRIGHT_DOORS = [];
/** A to B = front of the plot along the pavement, inward = away from the street, n = number of the house in its row, R = seeded random numbers. */
export function terraceHouse(b, A, B, inward, depth, n, R) {
  const right = [-inward[1], inward[0]], w = Math.hypot(B[0] - A[0], B[1] - A[1]), O = (B[0] - A[0]) * right[0] + (B[1] - A[1]) * right[1] > 0 ? A : B; // left end, seen from the street
  const P = (u, y, v = 0) => [O[0] + right[0] * u + inward[0] * (SETBACK - v), y, O[1] + right[1] * u + inward[1] * (SETBACK - v)]; // v = metres in front of the wall
  const N = [-inward[0], 0, -inward[1]], face = (u0, u1, y0, y1, v, layer, col, uv = [n * 5 + Math.round(u0), 0, n * 5 + Math.round(u0) + 1, 1]) => b.quad(P(u0, y0, v), P(u1, y0, v), P(u1, y1, v), P(u0, y1, v), [[uv[0], uv[3]], [uv[2], uv[3]], [uv[2], uv[1]], [uv[0], uv[1]]], layer, col, N);
  const mid = (u, v) => { const p = P(u, 0, v); return [p[0], p[2]]; }, yaw = Math.atan2(-inward[0], -inward[1]);
  const base = 1.1, first = 5.1, fh = 3.6, floors = 2 + (n % 3 === 1 ? 1 : 0), H = first + floors * fh, bay = w / 3, d = n % 2 ? 0 : 2; // d = bay of the door, so that two doors stand side by side
  const wall = n % 4 === 2 ? L.brickBay2 : L.brickBay, deep = depth - SETBACK, c = mid(w / 2, -deep / 2), side = { layer: L.brick, col: WHITE, ur: deep / 3, vr: H / 3 };
  b.at(...mid(w / 2, 0));
  b.box(c[0], c[1], w, deep, 0, H, yaw, { front: null, back: { ...side, ur: w / 3 }, left: side, right: side, top: { layer: L.slate, col: C('#7b7f86'), scale: 3 } });
  face(0, w, 0, base, 0, L.granite, C('#b9b3a6'), [0, 0, w / 3, base / 3]);
  for (let i = 0; i < 3; i++) {
    const u0 = i * bay, u1 = u0 + bay, m = (u0 + u1) / 2;
    if (i !== d) face(u0, u1, base, first, 0, wall, WHITE);
    else { // the door bay: painted arch, stone columns in front, steps and their railings
      { const [r, g, e] = C(COLOURS[n % COLOURS.length]); BRIGHT_DOORS.push([...P(m, 2.4), r > 120 && g < 70 && e < 70]); }
      face(u0, u1, base, first, 0, L.door, C(COLOURS[n % COLOURS.length]), [n + 0.12, 0, n + 0.88, 1]);
      for (const s of [-1, 1]) { const p = mid(m + s * 0.76, 0.1); b.block(p[0], p[1], 0.17, 0.2, base, base + 2.35, yaw, L.portland, STONE); const q = mid(m + s * 0.76, 0.12); b.block(q[0], q[1], 0.25, 0.26, base + 2.35, base + 2.5, yaw, L.portland, STONE); }
      const hood = 10, pt = (k, r) => { const a = Math.PI * k / hood; return [m + Math.cos(a) * r, base + 2.5 + Math.sin(a) * r]; };
      for (let k = 0; k < hood; k++) { const [x0, y0] = pt(k, 0.72), [x1, y1] = pt(k + 1, 0.72), [X0, Y0] = pt(k, 0.92), [X1, Y1] = pt(k + 1, 0.92), uv = [[0, 0], [0.1, 0], [0.1, 0.1], [0, 0.1]];
        b.quad(P(x0, y0, 0.16), P(X0, Y0, 0.16), P(X1, Y1, 0.16), P(x1, y1, 0.16), uv, L.portland, STONE, N); b.quad(P(X0, Y0, 0.16), P(X0, Y0, 0), P(X1, Y1, 0), P(X1, Y1, 0.16), uv, L.portland, STONE); b.quad(P(x0, y0, 0), P(x0, y0, 0.16), P(x1, y1, 0.16), P(x1, y1, 0), uv, L.portland, C('#8f897c')); }
      const steps = 6; for (let k = 0; k < steps; k++) { const v = 0.7 + (steps - 1 - k) * 0.32, p = mid(m, v / 2); b.block(p[0], p[1], 1.9, v, k * base / steps, (k + 1) * base / steps, yaw, L.granite, C('#c9c3b6')); }
      for (const s of [-1, 1]) { const u = m + s * 0.98; for (const [v0, y0, v1, y1] of [[0, base, 0.7, base], [0.7, base, 2.4, 0.1]]) { const q = [P(u, y0, v0), P(u, y1, v1), P(u, y1 + 0.95, v1), P(u, y0 + 0.95, v0)], uv = [[0, 1], [(v1 - v0) / 2.4, 1], [(v1 - v0) / 2.4, 0], [0, 0]]; b.quad(...q, uv, L.railing, BLACK); } }
      const l = P(m, base + 2.6, 0.5); b.lights.push([l[0], l[1], l[2], 0.3]);
    }
    for (let f = 0; f < floors; f++) face(u0, u1, first + f * fh, first + (f + 1) * fh, 0, wall, WHITE);
    { // iron balcony on the first floor
      const y = first + 0.35, a = m - 0.75, z = m + 0.75, v = 0.42, uv = (n) => [[0, 1], [n, 1], [n, 0], [0, 0]], p = mid(m, v / 2);
      b.block(p[0], p[1], 1.5, v, y - 0.08, y, yaw, L.white, BLACK); b.quad(P(a, y, v), P(z, y, v), P(z, y + 0.85, v), P(a, y + 0.85, v), uv(0.62), L.railing, BLACK, N); for (const u of [a, z]) b.quad(P(u, y, 0), P(u, y, v), P(u, y + 0.85, v), P(u, y + 0.85, 0), uv(0.18), L.railing, BLACK); }
    if (i !== d) { // low wall and railing along the pavement
      const p = mid(m, SETBACK - 0.2); b.block(p[0], p[1], bay, 0.3, 0, 0.45, yaw, L.granite, C('#a9a396')); face(u0, u1, 0.45, 1.45, SETBACK - 0.2, L.railing, BLACK, [0, 0, bay / 2.4, 1]); }
  }
  { const m = (d + 0.5) * bay, away = d === 0 ? 1 : -1; for (let k = 0; k < 5; k++) { const u = m + away * (1.25 + R() * 0.5), y = 0.9 + k * 0.55 + R() * 0.3, s = 0.9 - k * 0.1; face(u - s, u + s, y - s, y + s, 0.2 + R() * 0.25, L.leaves, C(k % 2 ? '#5f8a4a' : '#4c7540')); } }
  sills(b, P, wall, 0, first, 3, bay, floors, fh); for (let i = 0; i < 3; i++) if (i !== d) sills(b, P, wall, i * bay, base, 1, bay, 1, first - base);
  { const p = mid(w / 2, 0.05); b.block(p[0], p[1], w, 0.35, H - 0.35, H + 0.1, yaw, L.portland, C('#d8d0bf')); }
  { const p = mid(d === 0 ? 0.6 : w - 0.6, -deep / 2); b.block(p[0], p[1], 0.8, 1.8, H, H + 1.8, yaw, L.brick, WHITE); }
  return Math.round(H);
}
