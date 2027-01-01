// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Bikes to rent: stations in the city where one takes a bike for the day, and riding it. One can get off anywhere; the
// bike waits there, or one takes another at the next station. Prices and tickets: purse.js. How it rides: game.js.
import { Builder, C, WHITE } from './builder.js';
import { L } from './textures.js';
import { bicycle, spokes, crank, rod } from './traffic.js';
import { m4 } from './math.js';
import { site, egg } from './place.js';

/** Where the stations are: near these places (the real ones stand close by, not on the same spot). */
export const DOCKS = [
  { name: 'Smithfield', near: [-752, -52] }, { name: 'Four Courts', near: [-560, 86] }, { name: 'Temple Bar', near: [-196, 114] }, { name: "O'Connell Street", near: [-44, -118] }, { name: 'Trinity College', near: [-26, 188] },
  { name: "St Stephen's Green", near: [-34, 380] }, { name: "St Patrick's Cathedral", near: [-480, 486] }, { name: 'Guinness Storehouse', near: [-1084, 350] }, { name: 'Croke Park', near: [156, -380] }, { name: 'Custom House Quay', near: [266, -66] },
];
const SLOTS = 4, GAP = 0.85, PAINT = '#1c7f78';
/** Souvenirs, small, at x, y, z. */
const GOODS = {
  card: (b, x, y, z) => { b.block(x, z, 0.12, 0.006, y - 0.03, y + 0.07, 0.3, L.white, C('#e9f2f4')); b.block(x, z + 0.004, 0.1, 0.004, y - 0.02, y + 0.03, 0.3, L.white, C('#3f8f58')); },
  magnet: (b, x, y, z) => { b.block(x, z, 0.07, 0.02, y, y + 0.08, -0.4, L.white, C('#c23a2c', 0.4)); },
  keysheep: (b, x, y, z) => { egg(b, [x, y + 0.03, z], [0.06, 0.05, 0.05], C('#f4f0e6'), 10, 7); egg(b, [x, y + 0.055, z + 0.05], [0.024, 0.028, 0.026], C('#1f1c1c'), 8, 6); },
  socks: (b, x, y, z) => { rod(b, [x - 0.03, y, z], [x + 0.02, y + 0.11, z], 0.026, C('#1f8a4c')); rod(b, [x + 0.02, y, z + 0.03], [x + 0.05, y + 0.1, z + 0.02], 0.026, C('#f1ead8')); },
  pen: (b, x, y, z) => { rod(b, [x, y - 0.02, z], [x + 0.03, y + 0.14, z + 0.02], 0.007, C('#d9b45a', 0.6)); },
  tales: (b, x, y, z) => { b.block(x, z, 0.1, 0.035, y - 0.04, y + 0.1, 0.2, L.white, C('#1f6b3a', 0.2)); b.block(x, z + 0.019, 0.05, 0.004, y + 0.01, y + 0.06, 0.2, L.white, C('#e3b23c', 0.4)); },
};

export class Bikes {
  constructor({ r, W, grid, crowd, ways = [] }) {
    this.r = r; this.grid = grid; this.crowd = crowd; this.on = false; this.parked = null; this.from = -1; this.rider = null; this.wheel = 0; this.docks = []; this.model = m4.create();
    const mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; };
    this.mesh = { bike: mesh(b => { bicycle(b, false, PAINT); basket(b); }), wheel: mesh(spokes), crank: mesh(crank), stand: mesh(station) };
    const busy = [...W.stations.map(s => s.pos), ...W.luas.map(s => s.pos), ...W.pubs.map(s => [s.pos[0], s.pos[2]]), ...W.shopfronts.map(s => s.pos), ...W.dart.map(s => s.pos)];
    for (const d of DOCKS) { const p = site(grid, d.near, busy, ways, SLOTS * GAP / 2 + 0.55); if (!p) { console.warn('no place for the bikes at', d.name); continue; } this.docks.push({ ...d, ...p }); busy.push([p.x, p.z]); } this.city = this.docks; this.room = null;
  }
  /** Into a room with a station of its own (the Phoenix Park): the bike in the city waits where it stands. */
  into(room) { if (this.room === room) return; if (!this.room) this.left = { grid: this.grid, parked: this.parked, from: this.from }; this.room = room; this.grid = room.grid; this.docks = room.docks; this.parked = null; this.from = -1; }
  /** Back in the city. */
  home() { if (!this.room) return; Object.assign(this, this.left); this.docks = this.city; this.room = null; }
  /** What lies in the basket: the last five souvenirs. */
  load(ids = []) { const l = ids.slice(-5); if (!l.length) { this.goods = null; return; } const b = new Builder(); b.at(0, 0); l.forEach((id, i) => GOODS[id]?.(b, [-0.075, 0.08, 0, -0.08, 0.075][i], [0.98, 0.98, 1.05, 1.06, 1.07][i], [0.55, 0.56, 0.6, 0.65, 0.64][i])); this.goods = b.tris ? b.finish(this.r)[0] : null; }
  /** The station or the parked bike the player stands at. */
  near(p) { if (this.on) return null; if (this.parked && Math.hypot(this.parked.pos[0] - p[0], this.parked.pos[2] - p[2]) < 2.2) return { bike: true }; const i = this.docks.findIndex(d => Math.hypot(d.x - p[0], d.z - p[2]) < 3.4); return i < 0 ? null : { i, dock: this.docks[i] }; }
  mount(player, i = -1) {
    if (i >= 0) { this.from = i; const d = this.docks[i], [x, z] = this.grid.nearestWalkable(...d.front, 5); player.pos[0] = x; player.pos[2] = z; player.pos[1] = this.grid.ground(x, z); player.yaw = d.yaw; } else if (this.parked) { player.pos[0] = this.parked.pos[0]; player.pos[2] = this.parked.pos[2]; player.yaw = this.parked.yaw; }
    this.on = true; this.parked = null; this.rider = player; player.ride = { a: 0 }; player.footing = null; player.play('sit', 0.12); player.speedMul = 1;
  }
  /** On the back of the pony (pony.js); a rented bike goes on waiting where it stands. */
  saddle(player, pony) { player.pos[0] = pony.pos[0]; player.pos[2] = pony.pos[2]; player.yaw = pony.yaw; this.on = true; this.steed = pony; pony.ridden = true; pony.v = 0; this.rider = player; player.ride = { a: 0, seat: 1.36 }; player.footing = null; player.play('sit', 0.12); player.speedMul = 1; }
  leave(player) { if (!this.on) return; const pony = this.steed; this.on = false; this.rider = null; player.ride = null; player.tilt = null; if (pony) { this.steed = null; pony.ridden = false; } else { const [y, nose] = this.stand(player.pos[0], player.pos[2], player.yaw); this.parked = { pos: [player.pos[0], y, player.pos[2]], yaw: player.yaw, nose }; } player.play('idle', 0.15); const c = Math.cos(player.yaw), s = Math.sin(player.yaw); for (const u of pony ? [1.05, -1.05, 0.7, -0.7] : [0.75, -0.75]) { const x = player.pos[0] + u * c, z = player.pos[2] - u * s; if (this.grid.canStand(x, z)) { player.pos[0] = x; player.pos[2] = z; break; } } }
  roll(metres, v, sound) { if (this.steed) { const q = this.steed, p = this.rider; q.walk(metres, v, sound); q.pos[0] = p.pos[0]; q.pos[1] = p.pos[1]; q.pos[2] = p.pos[2]; q.yaw = p.yaw; p.ride.seat = (1.36 + q.bob()) / (p.scale || 1); return; } this.wheel += metres / 0.34; if (this.rider) this.rider.ride.a += metres / 0.34 * 0.42; }
  /** How high a wheel (radius 0.34) stands with its middle over x, z: what is under it or just before it, like a kerb, lifts it little by little. */
  under(x, z, s, c, base) { let y = -1e9; for (let i = -4; i <= 4; i++) { const u = i * 0.085, e = Math.max(0, Math.abs(u) - 0.08), X = x + s * u, Z = z + c * u, h = this.grid.canStand(X, Z) ? this.grid.ground(X, Z) : base; if (Math.abs(h - base) < 0.4) y = Math.max(y, h - 0.34 + Math.sqrt(0.1156 - e * e)); } return y > -1e9 ? y : base; }
  /** [height, nose down] of a bike that stands with both wheels on the ground. */
  stand(x, z, yaw) { const s = Math.sin(yaw), c = Math.cos(yaw), base = this.grid.smooth(x, z), back = this.under(x - 0.52 * s, z - 0.52 * c, s, c, base), front = this.under(x + 0.56 * s, z + 0.56 * c, s, c, base); return [back + (front - back) * 0.48, Math.atan2(back - front, 1.08)]; }
  /** pos, yaw and how far it leans; dy, dz = place on the bike, spin = turned like a wheel. */
  put(mesh, pos, yaw, lean, k, dy = 0, dz = 0, spin = 0, nose = 0) {
    const M = this.model, c = Math.cos(yaw), s = Math.sin(yaw), e = Math.cos(lean), f = Math.sin(lean), X = [c * e, f, -s * e], y0 = [-c * f, e, s * f], z0 = [s, 0, c], g = Math.cos(nose), h = Math.sin(nose), Y = y0.map((v, i) => v * g + z0[i] * h), Z = z0.map((v, i) => v * g - y0[i] * h), a = Math.cos(spin), b = Math.sin(spin); const U = Y.map((v, i) => v * a + Z[i] * b), F = Z.map((v, i) => v * a - Y[i] * b);
    M.set([X[0] * k, X[1] * k, X[2] * k, 0, U[0] * k, U[1] * k, U[2] * k, 0, F[0] * k, F[1] * k, F[2] * k, 0, pos[0] + (Y[0] * dy + Z[0] * dz) * k, pos[1] + (Y[1] * dy + Z[1] * dz) * k, pos[2] + (Y[2] * dy + Z[2] * dz) * k, 1]); this.r.drawMesh(mesh, M);
  }
  one(pos, yaw, lean, k = 1, wheel = 0, a = 0, nose = 0) { const m = this.mesh; this.put(m.bike, pos, yaw, lean, k, 0, 0, 0, nose); this.put(m.wheel, pos, yaw, lean, k, 0.34, -0.52, wheel, nose); this.put(m.wheel, pos, yaw, lean, k, 0.34, 0.56, wheel, nose); this.put(m.crank, pos, yaw, lean, k, 0.3, -0.02, a, nose); }
  /** Other players on bikes come with others = [Character]. */
  draw(cam, reach = 90, others = []) {
    for (const [i, d] of this.docks.entries()) { const far = Math.hypot(d.x - cam[0], d.z - cam[2]); if (far > reach) continue; const c = Math.cos(d.yaw), s = Math.sin(d.yaw); this.put(this.mesh.stand, [d.x, d.y, d.z], d.yaw, 0, 1);
      if (far < 55) for (let k = 0; k < SLOTS; k++) { if (k === 1 && this.from === i && (this.on || this.parked)) continue; const u = (k - (SLOTS - 1) / 2) * GAP; this.one([d.x + u * c, d.y, d.z - u * s], d.yaw, 0); } }
    const q = this.parked; if (q && Math.hypot(q.pos[0] - cam[0], q.pos[2] - cam[2]) < reach) { this.one(q.pos, q.yaw, 0.16, 1, 0, 0, q.nose); if (this.goods) this.put(this.goods, q.pos, q.yaw, 0.16, 1, 0, 0, 0, q.nose); }
    const p = this.rider; if (!this.room) this.pony?.draw(cam, reach); if (p && !this.steed) { this.one(p.pos, p.yaw, p.tilt?.[1] || 0, p.scale || 1, this.wheel, p.ride.a, p.tilt?.[0] || 0); if (this.goods) this.put(this.goods, p.pos, p.yaw, p.tilt?.[1] || 0, p.scale || 1, 0, 0, 0, p.tilt?.[0] || 0); }
    for (const o of others) if (o.ride && o.far < Math.min(reach, 60)) this.one(o.pos, o.yaw, 0, o.scale || 1, o.ride.a / 0.42, o.ride.a);
  }
}
function basket(b) {
  const w = C('#a8763e'), y0 = 0.9, y1 = 1.14, box = (y, k) => [[-0.15 * k, y, 0.48], [0.15 * k, y, 0.48], [0.17 * k, y, 0.48 + 0.24 * k], [-0.17 * k, y, 0.48 + 0.24 * k]];
  const lo = box(y0, 0.85), hi = box(y1, 1.1); for (const ring of [lo, box((y0 + y1) / 2, 0.98), hi]) ring.forEach((p, i) => rod(b, p, ring[(i + 1) % 4], 0.009, w)); for (let i = 0; i < 4; i++) for (const t of [0, 0.25, 0.5, 0.75]) { const m = r => r[i].map((v, k) => v + (r[(i + 1) % 4][k] - v) * t); rod(b, m(lo), m(hi), 0.006, w); }
  b.quad(lo[0], lo[1], lo[2], lo[3], [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, w); b.quad(lo[3], lo[2], lo[1], lo[0], [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, w);
}
/** A low rail with a post for each bike and a terminal with a lit screen at one end. */
function station(b) {
  const teal = C(PAINT, 0.3), dark = C('#23292d', 0.3), pale = C('#dfe6e4', 0.4), w = SLOTS * GAP / 2; b.block(0, 0.86, w * 2 + 0.5, 0.16, 0, 0.07, 0, L.white, dark);
  for (let k = 0; k < SLOTS; k++) { const u = (k - (SLOTS - 1) / 2) * GAP; b.block(u + 0.17, 0.86, 0.13, 0.12, 0.05, 0.74, 0, L.white, pale); b.block(u + 0.17, 0.86, 0.15, 0.14, 0.74, 0.82, 0, L.white, teal); b.block(u + 0.17, 0.795, 0.05, 0.01, 0.62, 0.67, 0, L.white, [120, 255, 150, 0]); }
  const x = w + 0.42; b.block(x, 0.2, 0.42, 0.26, 0, 1.75, 0, L.white, teal); b.block(x, 0.2, 0.46, 0.3, 1.75, 1.82, 0, L.white, dark); for (const s of [1, -1]) { b.block(x, 0.2 + s * 0.135, 0.3, 0.01, 1.12, 1.5, 0, L.white, [255, 226, 160, 0]); b.block(x, 0.2 + s * 0.135, 0.2, 0.02, 0.86, 1.0, 0, L.white, dark); }
  // a round sign with a small bicycle on it
  rod(b, [x, 1.8, 0.2], [x, 2.55, 0.2], 0.03, dark); for (const s of [1, -1]) { const z = 0.2 + s * 0.05, ring = (cx, cy, r, col, dz) => { const n = 14; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, e = (i + 1) / n * 6.2832, p = (q, t) => [x + cx + Math.cos(q) * r * t, 2.75 + cy + Math.sin(q) * r * t, z + s * dz], v = [p(a, 1), p(e, 1), p(e, 0.72), p(a, 0.72)]; b.quad(...(s > 0 ? v : v.reverse()), [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, col); } };
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832, e = (i + 1) / 18 * 6.2832, p = q => [x + Math.cos(q) * 0.3, 2.75 + Math.sin(q) * 0.3, z], o = [x, 2.75, z]; b.quad(...(s > 0 ? [o, p(a), p((a + e) / 2), p(e)] : [o, p(e), p((a + e) / 2), p(a)]), [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, teal); }
    ring(-0.12, -0.06, 0.085, WHITE, 0.012); ring(0.12, -0.06, 0.085, WHITE, 0.012); const P = (u, y) => [x + u, 2.75 + y, z + s * 0.012]; for (const [p, q] of [[P(-0.12, -0.06), P(-0.04, 0.06)], [P(-0.04, 0.06), P(0.08, 0.06)], [P(-0.12, -0.06), P(0.0, -0.06)], [P(0, -0.06), P(0.08, 0.06)], [P(0.12, -0.06), P(0.06, 0.12)], [P(0, -0.06), P(-0.05, 0.1)]]) rod(b, p, q, 0.009, WHITE); }
}
