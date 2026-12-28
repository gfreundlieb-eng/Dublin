// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// Shape grammar: town houses that grow from rules, for O'Connell Street and the shopping streets around it.
//   house -> shop, body, crown        body -> bays side by side, the middle one or every second one is special
//   special bay -> bay window | window with a small gable | balcony      crown -> balustrade | mansard with dormers | curved gable | stepped front
// The kinds follow what really stands there since the rebuilding after 1916 and 1922: Portland stone, red brick
// with stone around the windows, and a few smooth fronts of the 1930s. No two neighbours come out alike.
import { C, WHITE } from './builder.js';
import { L } from './textures.js';
import { rng } from './math.js';
import { ledge, dressFront } from './facade.js';
import { rod } from './green.js';

const STONE = C('#b3ad9f'), PALE = C('#c2bcae'), IRON = C('#1a1b1f', 0.3), SLATE = C('#6f747d'), LEAD = C('#8d9298', 0.2), UV = [[0, 0.1], [0.1, 0.1], [0.1, 0], [0, 0]];
const SHOPS = ['#1b4332', '#6d1b1f', '#1e3a5f', '#3f3f46', '#6b3410', '#14532d', '#6b1836', '#0f172a', '#8a6d2f'];
/** kind -> what it is made of and which rules may follow. */
const KINDS = {
  bank: { wall: L.classicBay, side: L.portland, cols: ['#99958d', '#8f8b81', '#898885'], fh: 3.9, pillars: 0.8, special: ['gable', 'balcony', 'plain'], crown: ['balustrade', 'balustrade', 'mansard'], quoins: 0 },
  brick: { wall: L.brickBay, side: L.brick, cols: ['#ffffff', '#e9c9b6', '#f0dcc8'], fh: 3.5, pillars: 0.2, special: ['oriel', 'gable', 'balcony'], crown: ['mansard', 'curved', 'balustrade'], quoins: 0.8 },
  brick2: { wall: L.brickBay2, side: L.brick, cols: ['#ffffff', '#d8b8a8'], fh: 3.5, pillars: 0.5, special: ['gable', 'oriel', 'plain'], crown: ['curved', 'mansard'], quoins: 0.5 },
  smooth: { wall: L.renderBay, side: L.white, cols: ['#958f7f', '#878a87', '#8f7f6a', '#82776c', '#787f82'], fh: 3.4, pillars: 0.9, special: ['oriel', 'plain'], crown: ['stepped', 'balustrade', 'stepped'], quoins: 0 },
};
const ORDER = ['bank', 'brick', 'smooth', 'bank', 'brick2', 'brick', 'bank'];
let last = '';

/** A to B = the front as seen from the street, inward = away from it. Returns the height; doors gets the shop door, for people who go in. */
export function grammarHouse(b, A, B, inward, depth, doors) {
  const w = Math.hypot(B[0] - A[0], B[1] - A[1]), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], yaw = Math.atan2(-inward[0], -inward[1]), c = Math.cos(yaw), s = Math.sin(yaw), R = rng(Math.round(M[0] * 31 + M[1] * 17) + 90001), pick = a => a[Math.floor(R() * a.length)];
  const P = (u, y, v) => [M[0] + u * c + v * s, y, M[1] - u * s + v * c], out = d => (u, y, v) => P(u, y, v + d), N = [s, 0, c], e = w / 2;
  let kind = pick(ORDER); if (kind === last) kind = ORDER[(ORDER.indexOf(kind) + 1) % ORDER.length]; last = kind; const K = KINDS[kind], col = C(pick(K.cols)), trim = kind === 'smooth' ? C('#c6c1b5') : R() < 0.5 ? STONE : PALE, FL = kind === 'smooth' ? L.white : L.portland;
  const gh = 4.4, floors = (w > 8.5 ? 3 : 2) + (R() < 0.55 ? 1 : 0), fh = K.fh, H = gh + floors * fh, bays = Math.max(2, Math.round(w / 2.9)), bw = w / bays, odd = bays % 2 === 1;
  const face = (p, uv, layer, k, n) => b.quad(...p, uv, layer, k, n), slab = (u0, u1, y0, y1, v, d = 0, k = trim, layer = FL) => ledge(b, d ? out(d) : P, u0, u1, y0, y1, v, layer, k);
  b.at(M[0] + inward[0] * depth / 2, M[1] + inward[1] * depth / 2);
  // ---- the block behind the front
  const side = { layer: K.side, col: kind === 'smooth' ? col : kind === 'bank' ? C('#aaa395') : WHITE, ur: depth / 3, vr: H / 3 }, ends = { layer: K.wall, col, ur: Math.max(1, Math.round(depth / 3.4)), vr: floors }, mid = P(0, 0, -depth / 2);
  b.box(mid[0], mid[2], w, depth, gh, H, yaw, { front: { layer: K.wall, col, ur: bays, vr: floors }, back: ends, left: ends, right: ends, top: { layer: L.slate, col: C('#7b7f86'), scale: 3 } });
  // ---- shop
  const gur = Math.max(1, Math.round(w / 5)), gcol = C(pick(SHOPS)); b.box(mid[0], mid[2], w, depth, 0, gh, yaw, { front: { layer: L.shop, col: gcol, ur: gur, vr: 1 }, back: { ...side, vr: gh / 3 }, left: { ...side, vr: gh / 3 }, right: { ...side, vr: gh / 3 } });
  dressFront(b, M, yaw, w, { layer: K.wall, gh, fh, bays, floors, ground: L.shop, gur, col: gcol });
  { const u = (Math.floor(gur / 2) + 0.824) / gur - 0.5, p = P(u * w, 0, 0); doors.push({ p: [p[0], p[2]], n: [s, c], kind: 'shop' }); const l = P(0, 2.7, 1.1); b.lights.push([...l, 0.45, 0.45]); }
  // ---- body: which bays are special
  const special = pick(K.special), mids = R() < 0.6 || bays < 4 ? odd ? [(bays - 1) / 2] : [] : [...Array(bays).keys()].filter(i => i % 2 === (odd ? 1 : 0)), pairs = !odd && !mids.length ? [0, bays - 1] : mids, at = i => (i + 0.5) * bw - e;
  const free = new Set([...Array(bays).keys()]);
  if (special === 'oriel') for (const i of pairs) { free.delete(i); const u = at(i), h0 = gh + 0.5, h1 = gh + fh * Math.min(floors, 2 + (R() < 0.3 ? 1 : 0)) - 0.25, a = bw * 0.46, f = bw * 0.3, V = 0.75, n = Math.round((h1 - h0) / fh), T = [[-a, 0], [-f, V], [f, V], [a, 0]]; // a bay window over two floors
    for (let k = 0; k < 3; k++) { const [u0, v0] = T[k], [u1, v1] = T[k + 1], x0 = k === 1 ? 0.24 : 0.3, x1 = 1 - x0; for (let j = 0; j < n; j++) { const y0 = h0 + (h1 - h0) * j / n, y1 = h0 + (h1 - h0) * (j + 1) / n; face([P(u + u0, y0, v0), P(u + u1, y0, v1), P(u + u1, y1, v1), P(u + u0, y1, v0)], [[x0 + i, 0.96], [x1 + i, 0.96], [x1 + i, 0.06], [x0 + i, 0.06]], L.renderBay, trim); } }
    for (const [y, r] of [[h0 - 0.16, 0.06], [(h0 + h1) / 2 - 0.12, 0.05], [h1, 0.12]]) for (let k = 0; k < 3; k++) { const [u0, v0] = T[k], [u1, v1] = T[k + 1], g = r + 0.02, q = (x, v, up) => P(u + x * (1 + g * 0.5), y + up, v ? v + g : 0); face([q(u0, v0, 0), q(u1, v1, 0), q(u1, v1, 0.2), q(u0, v0, 0.2)], UV, FL, trim); }
    face([P(u - a, h0 - 0.16, 0), P(u + a, h0 - 0.16, 0), P(u + f, h0 - 0.16, V + 0.08), P(u - f, h0 - 0.16, V + 0.08)], UV, FL, C('#a39c8c')); b.quad(P(u - f, h1 + 0.2, V + 0.1), P(u + f, h1 + 0.2, V + 0.1), P(u + f * 0.8, h1 + 0.75, 0), P(u - f * 0.8, h1 + 0.75, 0), UV, L.white, LEAD); for (const z of [1, -1]) b.tri(P(u + z * a, h1 + 0.2, 0), P(u + z * f, h1 + 0.2, V + 0.1), P(u + z * f * 0.8, h1 + 0.75, 0), [[0, 0], [0.1, 0], [0.1, 0.1]], L.white, LEAD); }
  if (special === 'gable') for (const i of [...free]) { const u = at(i), y = gh + fh * 0.875, g = bw * 0.33, round = pairs.includes(i) === (kind !== 'brick2'); b.nearby(() => { slab(u - g, u + g, y, y + 0.09, 0.24); // a small gable or an arch over each window of the first floor
      if (round) for (let k = 0; k < 8; k++) { const t = q => { const a = Math.PI * (1 - q / 8); return [u + Math.cos(a) * g, y + 0.09 + Math.sin(a) * 0.32]; }, [x0, y0] = t(k), [x1, y1] = t(k + 1); b.tri(P(u, y + 0.09, 0.18), P(x1, y1, 0.18), P(x0, y0, 0.18), [[0, 0], [0.1, 0], [0.1, 0.1]], FL, trim); face([P(x0, y0, 0.24), P(x1, y1, 0.24), P(x1, y1, 0), P(x0, y0, 0)], UV, FL, trim); }
      else { b.tri(P(u - g, y + 0.09, 0.18), P(u + g, y + 0.09, 0.18), P(u, y + 0.46, 0.18), [[0, 0], [0.1, 0], [0.1, 0.1]], FL, trim); for (const z of [1, -1]) { const q = [P(u + z * g, y + 0.09, 0.25), P(u, y + 0.5, 0.25), P(u, y + 0.5, 0), P(u + z * g, y + 0.09, 0)]; face(z > 0 ? q : [q[1], q[0], q[3], q[2]], UV, FL, trim); } } }); }
  if (special === 'balcony') { const list = pairs.length ? pairs : [0]; for (const i of list) { const u = at(i), g = bw * 0.44, y = gh + 0.34, V = 0.6; slab(u - g, u + g, y - 0.14, y, V); b.nearby(() => { for (let k = 0; k <= 8; k++) rod(b, P(u - g + 0.04 + (2 * g - 0.08) * k / 8, y, V - 0.05), P(u - g + 0.04 + (2 * g - 0.08) * k / 8, y + 0.85, V - 0.05), 0.012, IRON, 4); for (const z of [-g + 0.04, g - 0.04]) for (const v of [0.12, 0.33]) rod(b, P(u + z, y, v), P(u + z, y + 0.85, v), 0.012, IRON, 4); rod(b, P(u - g + 0.02, y + 0.86, V - 0.05), P(u + g - 0.02, y + 0.86, V - 0.05), 0.024, IRON, 5); for (const z of [-g + 0.04, g - 0.04]) rod(b, P(u + z, y + 0.86, 0), P(u + z, y + 0.86, V - 0.05), 0.024, IRON, 5); for (const z of [-0.7, 0.7]) slab(u + g * z - 0.07, u + g * z + 0.07, y - 0.42, y - 0.14, 0.34); }); } }
  // ---- pillars or corner stones
  if (R() < K.pillars) { const y1 = gh + Math.min(floors, 3) * fh - (floors > 3 ? 0.1 : 0.35), n = R() < 0.5 && bays > 3 ? [0, 1, bays - 1, bays] : [...Array(bays + 1).keys()]; for (const i of n) { const u = Math.max(-e + 0.2, Math.min(e - 0.2, i * bw - e)); slab(u - 0.19, u + 0.19, gh + 0.1, y1, 0.14); slab(u - 0.27, u + 0.27, gh + 0.1, gh + 0.5, 0.2); slab(u - 0.27, u + 0.27, y1 - 0.32, y1, 0.22); } if (floors > 3) slab(-e, e, y1, y1 + 0.32, 0.34); }
  else if (R() < K.quoins) for (const z of [-1, 1]) for (let y = gh + 0.2, k = 0; y < H - 0.7; y += 0.52, k++) { const q = k % 2 ? 0.3 : 0.48; b.nearby(() => slab(z < 0 ? -e : e - q, z < 0 ? -e + q : e, y, y + 0.46, 0.05)); }
  if (kind === 'brick' || kind === 'brick2') for (let f = 1; f < floors; f++) slab(-e, e, gh + f * fh - 0.09, gh + f * fh + 0.07, 0.05); // bands of stone between the floors
  // ---- crown
  slab(-e, e, H - 0.36, H - 0.12, 0.28); slab(-e, e, H - 0.12, H + 0.08, 0.46); if (kind === 'bank') b.nearby(() => { for (let u = -e + 0.2; u < e - 0.1; u += 0.55) slab(u, u + 0.2, H - 0.52, H - 0.34, 0.2); });
  let top = H; const crown = pick(K.crown), box = (u0, u1, y0, y1, d) => { const p = P((u0 + u1) / 2, 0, -d / 2 + 0.02); b.block(p[0], p[2], u1 - u0, d, y0, y1, yaw, FL, trim); };
  if (crown === 'balustrade') { top = H + 1.05; box(-e, e, H + 0.08, H + 0.28, 0.36); box(-e, e, H + 0.86, H + 1.05, 0.36); for (let i = 0; i <= bays; i++) { const u = Math.max(-e + 0.2, Math.min(e - 0.2, i * bw - e)); box(u - 0.2, u + 0.2, H + 0.28, H + 0.86, 0.34); if (i === 0 || i === bays) { const q = P(u, 0, -0.16); b.cyl(q[0], q[2], H + 1.05, H + 1.2, 0.1, 0.16, 10, FL, trim); b.ball(q[0], H + 1.36, q[2], 0.2, FL, trim, 1.1, 10, 7); } }
    b.nearby(() => { for (let i = 0; i < bays; i++) for (let k = 1; k < 6; k++) { const q = P((i + k / 6) * bw - e, 0, -0.16); b.cyl(q[0], q[2], H + 0.28, H + 0.56, 0.05, 0.085, 6, FL, trim, 1, 1, false); b.cyl(q[0], q[2], H + 0.56, H + 0.86, 0.085, 0.05, 6, FL, trim, 1, 1, false); } }); b.faraway(() => box(-e, e, H + 0.28, H + 0.86, 0.12)); }
  if (crown === 'mansard') { const rise = 2.5, back = 1.3, m = 1.0; top = H + rise; const D = -depth + back; face([P(-e, H + 0.08, 0), P(e, H + 0.08, 0), P(e, top, -back), P(-e, top, -back)], [[0, m], [w / 3, m], [w / 3, 0], [0, 0]], L.slate, SLATE); face([P(e, H, -depth), P(-e, H, -depth), P(-e, top, D), P(e, top, D)], [[0, m], [w / 3, m], [w / 3, 0], [0, 0]], L.slate, SLATE); face([P(-e, top, -back), P(e, top, -back), P(e, top, D), P(-e, top, D)], UV, L.white, LEAD);
    for (const z of [1, -1]) { const q = [P(z * e, H, 0), P(z * e, H, -depth), P(z * e, top, D), P(z * e, top, -back)]; face(z > 0 ? q : [q[1], q[0], q[3], q[2]], [[0, 1], [depth / 3, 1], [depth / 3 - 0.4, 0], [0.4, 0]], K.side, side.col); }
    for (let i = 0; i < bays; i++) if (!odd || i % 2 === ((bays - 1) / 2) % 2 || bays < 4) { const u = at(i), g = 0.62, y0 = H + 0.35, y1 = H + 1.95, F = -0.12; face([P(u - g, y0, F), P(u + g, y0, F), P(u + g, y1, F), P(u - g, y1, F)], [[0.24 + i, 0.9], [0.76 + i, 0.9], [0.76 + i, 0.1], [0.24 + i, 0.1]], L.renderBay, trim, N); for (const z of [1, -1]) { const q = [P(u + z * g, y0, F), P(u + z * g, y0, -1.2), P(u + z * g, y1, -1.2), P(u + z * g, y1, F)]; face(z > 0 ? q : [q[1], q[0], q[3], q[2]], UV, L.white, LEAD); b.quad(...(z > 0 ? [P(u + 0.74, y1 - 0.04, F + 0.12), P(u + 0.74, y1 - 0.04, -1.3), P(u, y1 + 0.42, -1.3), P(u, y1 + 0.42, F + 0.12)] : [P(u - 0.74, y1 - 0.04, -1.3), P(u - 0.74, y1 - 0.04, F + 0.12), P(u, y1 + 0.42, F + 0.12), P(u, y1 + 0.42, -1.3)]), UV, L.white, LEAD); } b.tri(P(u - 0.74, y1 - 0.04, F + 0.03), P(u + 0.74, y1 - 0.04, F + 0.03), P(u, y1 + 0.42, F + 0.03), [[0, 0], [0.1, 0], [0.1, 0.1]], FL, trim); } }
  if (crown === 'curved') { const g = Math.min(e * 0.62, 2.6), y = H + 0.08, r = g * 0.52; top = y + 1.5 + r; // a gable with two curves, as the Dutch built them
    const line = []; for (let k = 0; k <= 6; k++) { const a = k / 6 * 1.5708; line.push([-g + (g - r) * Math.sin(a), y + 1.5 * (1 - Math.cos(a))]); } for (let k = 1; k <= 10; k++) { const a = Math.PI * (1 - k / 10); line.push([Math.cos(a) * r, y + 1.5 + Math.sin(a) * r]); } for (let k = 1; k <= 6; k++) { const a = (1 - k / 6) * 1.5708; line.push([g - (g - r) * Math.sin(a), y + 1.5 * (1 - Math.cos(a))]); }
    for (let k = 0; k + 1 < line.length; k++) { const [u0, y0] = line[k], [u1, y1] = line[k + 1]; if (Math.abs(u1 - u0) > 1e-4) for (const q of [1, -1]) { const V = q > 0 ? 0 : -0.35, p = [P(u0, y, V), P(u1, y, V), P(u1, y1, V), P(u0, y0, V)]; face(q > 0 ? p : [p[1], p[0], p[3], p[2]], [[u0 / 3, -y / 3], [u1 / 3, -y / 3], [u1 / 3, -y1 / 3], [u0 / 3, -y0 / 3]], K.side, col); } const p = [P(u0, y0 + 0.08, 0.1), P(u1, y1 + 0.08, 0.1), P(u1, y1 + 0.08, -0.42), P(u0, y0 + 0.08, -0.42)]; face(p, UV, FL, trim); const d = 0.12, l = Math.hypot(u1 - u0, y1 - y0) || 1, nx = (y1 - y0) / l * d, ny = -(u1 - u0) / l * d; face([P(u0 + nx, y0 + ny, 0.1), P(u1 + nx, y1 + ny, 0.1), P(u1, y1 + 0.08, 0.1), P(u0, y0 + 0.08, 0.1)], UV, FL, trim); }
    for (let k = 0; k < 16; k++) { const a = q => q / 16 * 6.2832, q = (r0, t) => P(Math.cos(a(t)) * r0, y + 1.25 + Math.sin(a(t)) * r0, 0.05); face([q(0.52, k), q(0.52, k + 1), q(0.38, k + 1), q(0.38, k)].reverse(), UV, FL, trim); b.tri(P(0, y + 1.25, 0.03), P(Math.cos(a(k)) * 0.4, y + 1.25 + Math.sin(a(k)) * 0.4, 0.03), P(Math.cos(a(k + 1)) * 0.4, y + 1.25 + Math.sin(a(k + 1)) * 0.4, 0.03), [[0, 0], [0.1, 0], [0.1, 0.1]], L.white, C('#26303c', 0.6)); }
    for (const z of [-1, 1]) if (e - g > 0.5) { const q = P(z * (e - 0.3), 0, -0.16); b.cyl(q[0], q[2], H + 0.08, H + 0.7, 0.16, 0.13, 10, FL, trim); b.ball(q[0], H + 0.86, q[2], 0.2, FL, trim, 1, 10, 7); } }
  if (crown === 'stepped') { top = H + 1.5; box(-e, e, H + 0.08, H + 0.55, 0.35); const g = odd ? bw * 0.55 : bw * 1.05; box(-g * 1.5, g * 1.5, H + 0.55, H + 1.0, 0.35); box(-g, g, H + 1.0, H + 1.5, 0.35); for (const u of [-g * 0.5, 0, g * 0.5]) slab(u - 0.09, u + 0.09, gh + (floors - 1) * fh + fh * 0.9, H + 1.5, 0.12, 0, trim); }
  // ---- chimney stacks on the brick houses
  if (kind !== 'smooth' && R() < 0.7) { const u = (R() < 0.5 ? -1 : 1) * (e - 0.6), p = P(u, 0, -depth * 0.55); b.block(p[0], p[2], 0.85, 1.9, H, H + 3.4, yaw, K.side, side.col); for (const k of [-0.6, 0, 0.6]) { const q = P(u, 0, -depth * 0.55 + k); b.cyl(q[0], q[2], H + 3.4, H + 3.95, 0.14, 0.11, 8, L.white, C('#a85c3e')); } }
  return Math.round(top);
}
