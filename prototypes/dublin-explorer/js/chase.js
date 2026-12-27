// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// The chase after closing time: borrowed cars, the shamrocks one is wanted with, and the Gardaí who run round corners.
import { Character } from './character.js';
import { GARDA } from './outfits.js';
import { rng } from './math.js';
const R0 = 60, N = R0 * 2 + 1, turn = (a, b) => { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; };
const D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
export const CARNAMES = { taxi: 'the taxi', bus: 'the BUS', garda: 'the GARDA CAR', fish: 'the fish van', bread: 'the bread van', jeep: 'the jeep', jeepgreen: 'the jeep', mini: 'the mini', miniyellow: 'the mini', estate: 'the family car' };

export class Chase {
  constructor(late) { this.late = late; this.R = rng(1916); this.reset(); this.way = new Int16Array(N * N); this.q = new Int32Array(N * N); this.free = new Uint8Array(N * N); }
  reset() { this.level = 0; this.calm = 0; this.heat = 0; this.guards = []; this.car = null; this.patrol = null; this.wayT = 0; this.newT = 0; this.hold = 0; this.stolen = []; }
  get stars() { return Math.min(5, Math.ceil(this.level - 0.001)); }
  /** Something the Gardaí do not like. */
  crime(n) { const was = this.stars; this.level = Math.min(5, this.level + n); this.calm = 0; this.heat = 14 + this.stars * 5; if (this.stars > was) { this.late.siren(); this.newT = Math.min(this.newT, 1.2); } }
  // ------------------------------------------------------------------ the way to the player, in squares of one metre
  field(p) {
    const g = this.late.ui.grid(), W = this.way, Q = this.q, F = this.free; this.ox = Math.round(p[0]) - R0; this.oz = Math.round(p[2]) - R0; W.fill(-1);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) F[j * N + i] = g.canStand(this.ox + i, this.oz + j, 0.36) ? 1 : 0;
    let a = 0, b = 0; for (let r = 0; r < 4 && !b; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const k = (R0 + j) * N + R0 + i; if (F[k] && W[k] < 0) { W[k] = 0; Q[b++] = k; } }
    while (a < b) { const k = Q[a++], i = k % N, j = (k - i) / N, d = W[k] + 1; for (let e = 0; e < 4; e++) { const x = i + D8[e][0], z = j + D8[e][1]; if (x < 0 || z < 0 || x >= N || z >= N) continue; const n = z * N + x; if (F[n] && W[n] < 0) { W[n] = d; Q[b++] = n; } } } this.seen = b;
  }
  at(x, z) { const i = Math.round(x) - this.ox, j = Math.round(z) - this.oz; return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i; }
  /** Where somebody at x, z has to go next, or null. */
  next(x, z) {
    let k = this.at(x, z); if (k < 0) return null; if (this.way[k] < 0) { let b = 1e9, o = -1; for (const [a, c] of D8) { const n = this.at(x + a, z + c); if (n >= 0 && this.way[n] >= 0 && this.way[n] < b) { b = this.way[n]; o = n; } } if (o < 0) return null; k = o; }
    for (let s = 0; s < 3; s++) { const i = k % N, j = (k - i) / N; let b = this.way[k], o = k; for (const [a, c] of D8) { const u = i + a, v = j + c; if (u < 0 || v < 0 || u >= N || v >= N) continue; const n = v * N + u; if (this.way[n] < 0 || this.way[n] >= b || (a && c && (!this.free[j * N + u] || !this.free[v * N + i]))) continue; b = this.way[n]; o = n; } if (o === k) break; k = o; }
    return [this.ox + k % N, this.oz + Math.floor(k / N)];
  }
  /** A place the player does not see at once: 26 to 44 squares of way from here, rather behind the camera. */
  spot(cam) { let best = -1, s = -1; const yaw = cam.yaw; for (let t = 0; t < 40; t++) { const k = this.q[Math.floor(this.R() * this.seen)], d = this.way[k]; if (d < 24 || d > 46) continue; const x = k % N - R0, z = Math.floor(k / N) - R0, v = (x * Math.sin(yaw) + z * Math.cos(yaw)) / (Math.hypot(x, z) || 1) + this.R() * 0.3; if (v > s || best < 0) { s = v; best = k; } } return best < 0 ? null : [this.ox + best % N, this.oz + Math.floor(best / N)]; }
  guard() {
    const { ui } = this.late, i = this.guards.length, body = i % 2 ? 'f' : 'm', q = this.spot(ui.cam); if (!q) return; const c = new Character(ui.models()[body], { body, skin: ['#f3d1b8', '#d9a27c', '#a8744e'][i % 3], ...GARDA, hair: body === 'f' ? 'buns' : 'buzz', patCol: '#ffffff', pattern: 0 });
    c.uid = 9900 + (this.badge = ((this.badge || 0) + 1) % 90); c.pos = [q[0], ui.grid().ground(...q), q[1]]; c.yaw = 0; c.v = 0; c.far = 30; c.tired = 0; c.play('idle', 0.01); this.guards.push(c);
  }
  // ------------------------------------------------------------------ borrowed cars
  /** The nearest vehicle one could get into. */
  near(p) { let best = null, b = 1e9; for (const c of this.late.ui.traffic().cars) { if (c.rider || c === this.patrol || c.own) continue; const s = Math.sin(c.yaw), k = Math.cos(c.yaw), x = p[0] - c.pos[0], z = p[2] - c.pos[2], d = Math.max(Math.abs(x * k - z * s) - c.half[0], Math.abs(x * s + z * k) - c.half[1]); if (d < 1.7 && d < b) { b = d; best = c; } } return best; }
  take(c) { const T = this.late.ui.traffic(), fresh = !this.stolen.includes(c); T.claim(c); this.car = c; this.v = 0; if (fresh) { this.stolen.push(c); this.crime(c.kind === 'garda' ? 3 : c.kind === 'bus' ? 2 : 1.2); } return fresh; }
  /** Get out on the side where there is room. */
  getOut() { const c = this.car, g = this.late.ui.grid(), p = this.late.ui.player().pos; if (!c) return; const s = Math.sin(c.yaw), k = Math.cos(c.yaw); let q = null; for (const [u, f] of [[1, 0.4], [-1, 0.4], [1, -1], [-1, -1], [0, 1.4], [0, -1.4]]) { const a = u * (c.half[0] + 0.75), b = u ? f : f * c.half[1] + Math.sign(f) * 0.4, x = c.pos[0] + a * k + b * s, z = c.pos[2] - a * s + b * k; if (g.canStand(x, z)) { q = [x, z]; break; } } q ||= g.nearestWalkable(c.pos[0], c.pos[2], 10); p[0] = q[0]; p[2] = q[1]; p[1] = g.ground(...q); this.late.ui.traffic().park(c); this.car = null; }
  /** How many points of the car stand where no car can stand. */
  jam(c, x, z, yaw) { const g = this.late.ui.grid(), s = Math.sin(yaw), k = Math.cos(yaw), w = c.half[0] * 0.75, l = c.half[1] * 0.9; let n = 0; for (const f of [-1, -0.33, 0.33, 1]) for (const u of [-1, 1]) if (!g.walkable(x + u * w * k + f * l * s, z - u * w * s + f * l * k)) n++;
    for (const o of this.late.ui.traffic().cars) { if (o === c || o.rider) continue; const dx = o.pos[0] - x, dz = o.pos[2] - z; if (Math.abs(dx) > 9 || Math.abs(dz) > 9) continue; const a = Math.sin(o.yaw), b = Math.cos(o.yaw); for (const f of [-1, 0, 1]) for (const u of [-1, 1]) { const X = x + u * w * k + f * l * s - o.pos[0], Z = z - u * w * s + f * l * k - o.pos[2]; if (Math.abs(X * b - Z * a) < o.half[0] && Math.abs(X * a + Z * b) < o.half[1]) n++; } } return n; }
  /** One step of driving: dir = where the player wants to go (yaw), m = how much. */
  drive(dt, dir, m, run) {
    const c = this.car, t = this.late.ui.tune, off = m > 0.12 ? turn(dir, c.yaw) : 0, back = Math.abs(off) > 2.3 && this.v < 3; let want = m > 0.12 ? (run ? t.late_drive * 1.25 : t.late_drive) * Math.min(1, m * 1.15) * (c.kind === 'bus' ? 0.75 : 1) : 0;
    if (back) want = -4; else want *= Math.max(0.25, 1 - Math.max(0, Math.abs(off) - 0.3) * 0.6); this.v += Math.max(-(this.v > 0 && want <= 0 ? 16 : 9) * dt, Math.min(7 * dt, want - this.v)); if (!want && Math.abs(this.v) < 0.2) this.v = 0;
    const aim = back ? turn(off + Math.PI, 0) : off, rate = t.late_steer * Math.min(1, Math.abs(this.v) / 5) * (c.kind === 'bus' ? 0.6 : 1), yaw = c.yaw + Math.max(-rate * dt, Math.min(rate * dt, aim)), was = this.jam(c, c.pos[0], c.pos[2], c.yaw), n = Math.max(1, Math.ceil(Math.abs(this.v) * dt / 0.3)); let hit = false;
    if (this.jam(c, c.pos[0], c.pos[2], yaw) <= was) c.yaw = yaw; for (let i = 0; i < n && !hit; i++) { hit = true; for (const a of [0, 0.35, -0.35, 0.8, -0.8]) { const d = this.v * dt / n * Math.cos(a), x = c.pos[0] + Math.sin(c.yaw + a) * d, z = c.pos[2] + Math.cos(c.yaw + a) * d; if (this.jam(c, x, z, c.yaw) > was) continue; c.pos[0] = x; c.pos[2] = z; hit = false; break; } }
    if (hit) { if (Math.abs(this.v) > 4) { this.late.bump(c); this.crime(0.15); } this.v *= -0.25; }
    const g = this.late.ui.grid(), l = c.half[1] * 0.6, s = Math.sin(c.yaw), k = Math.cos(c.yaw), f = Math.max(0, g.ground(c.pos[0] + s * l, c.pos[2] + k * l)), b = Math.max(0, g.ground(c.pos[0] - s * l, c.pos[2] - k * l)), e = Math.min(1, dt * 8); c.pos[1] += ((f + b) / 2 - c.pos[1]) * e; c.pitch = (c.pitch || 0) + (Math.atan2(f - b, 2 * l) - (c.pitch || 0)) * e; c.v = Math.abs(this.v); this.late.ui.traffic().shine(c);
    this.shove(c);
  }
  /** Nobody gets hurt: everybody jumps out of the way. */
  shove(c) {
    if (Math.abs(this.v) < 0.5) return; const g = this.late.ui.grid(), s = Math.sin(c.yaw), k = Math.cos(c.yaw), dir = Math.sign(this.v), reach = c.half[1] + 0.5 + Math.abs(this.v) * 0.12, w = c.half[0] + 0.45;
    for (const q of [...this.late.ui.crowd().near, ...this.guards]) { if (q.ride || q.kind === 'sitter') continue; const x = q.pos[0] - c.pos[0], z = q.pos[2] - c.pos[2], a = x * k - z * s, f = (x * s + z * k) * dir; if (Math.abs(a) > w || f < -c.half[1] || f > reach) continue; const side = Math.sign(a) || 1; let put = false;
      for (const e of [side, -side]) { const X = q.pos[0] + (e * w * 1.05 - a) * k, Z = q.pos[2] - (e * w * 1.05 - a) * s; if (!g.walkable(X, Z)) continue; if (q.kind === 'walker' && q.o) { q.lat += (X - q.pos[0]) * q.o.dz - (Z - q.pos[2]) * q.o.dx; q.pause = Math.max(q.pause, 1.5); } q.pos[0] = X; q.pos[2] = Z; put = true; break; } if (!put) this.v *= 0.5;
      if (!(q.fright > this.late.t)) { q.fright = this.late.t + 5; this.late.scare(q); if (Math.abs(this.v) > 5) this.crime(0.12); } }
  }
  // ------------------------------------------------------------------ every moment
  update(dt) {
    const L = this.late, ui = L.ui, p = this.car ? this.car.pos : ui.player().pos, T = ui.traffic(), g = ui.grid(), lv = this.stars; T.expire(ui.player().pos, 70);
    if (this.level <= 0) { if (this.guards.length) this.guards = this.guards.filter(c => { c.far = Math.hypot(c.pos[0] - p[0], c.pos[2] - p[2]); c.v = 0; c.play('idle', 0.3); c.update(dt); return c.far < 60 && !(c.off = (c.off || 0) + dt, c.off > 14); }); if (this.patrol) { T.park(this.patrol); this.patrol = null; } return; }
    this.wayT -= dt; if (this.wayT <= 0) { this.wayT = 0.5; this.field(p); } this.newT -= dt; this.heat -= dt; const more = this.heat > 0; for (const c of this.guards) c.off = 0; // others only come for a while after the last piece of mischief
    this.guards = this.guards.filter(c => Math.hypot(c.pos[0] - p[0], c.pos[2] - p[2]) < 80); if (this.guards.length < Math.min(5, lv + 1) && this.newT <= 0 && more) { this.newT = this.guards.length ? 5 : 2; this.guard(); }
    let close = 1e9; for (const c of this.guards) {
      c.far = Math.hypot(c.pos[0] - p[0], c.pos[2] - p[2]); close = Math.min(close, c.far); const to = c.far < 5 && ui.crowd().clearLine(c.pos[0], c.pos[2], p[0], p[2]) ? [p[0], p[2]] : this.next(c.pos[0], c.pos[2]); c.tired = (c.tired + dt) % 11; const top = c.tired > 9 ? 2.4 : ui.tune.late_guards + lv * 0.25; let v = 0;
      if (to && c.far > 0.75) { const dx = to[0] - c.pos[0], dz = to[1] - c.pos[2], l = Math.hypot(dx, dz) || 1; v = top; c.yaw += turn(Math.atan2(dx, dz), c.yaw) * Math.min(1, dt * 9); let x = c.pos[0] + dx / l * Math.min(l, v * dt), z = c.pos[2] + dz / l * Math.min(l, v * dt); for (const o of this.guards) if (o !== c) { const a = x - o.pos[0], b = z - o.pos[2], d = Math.hypot(a, b); if (d < 0.8 && d > 0.01) { x += a / d * dt * 1.5; z += b / d * dt * 1.5; } } if (g.walkable(x, z)) { c.pos[0] = x; c.pos[2] = z; } else if (g.walkable(x, c.pos[2])) c.pos[0] = x; else if (g.walkable(c.pos[0], z)) c.pos[2] = z; }
      c.v += (v - c.v) * Math.min(1, dt * 6); if (c.v > 3) c.run(c.v, 0.2); else if (c.v > 0.4) { c.play('walk', 0.2); c.speedMul = c.v / 1.75; } else { c.play('idle', 0.2); c.speedMul = 1; } c.pos[1] += (g.smooth(c.pos[0], c.pos[2]) - c.pos[1]) * Math.min(1, dt * 12); c.footing = c.far < 14 ? g : null; if (c.far < 60) c.update(dt); }
    if (lv >= 3 && !this.patrol && more) { const c = T.cars.filter(q => q.kind === 'garda' && !q.own && q !== this.car && !q.parked).map(q => [Math.hypot(q.pos[0] - p[0], q.pos[2] - p[2]), q]).sort((a, b) => a[0] - b[0])[0]; if (c) { this.patrol = c[1]; T.claim(c[1]); c[1].v = 0; if (c[0] > 55) { const s = this.spot(ui.cam); if (s) { c[1].pos[0] = s[0]; c[1].pos[2] = s[1]; } } } }
    const o = this.patrol; if (o) { const far = Math.hypot(o.pos[0] - p[0], o.pos[2] - p[2]); close = Math.min(close, far * 0.7); const to = this.next(o.pos[0], o.pos[2]); if (to && far > 5.5) { const w = Math.atan2(to[0] - o.pos[0], to[1] - o.pos[2]), d = turn(w, o.yaw); o.yaw += d * Math.min(1, dt * 4); const v = ui.tune.late_patrol * (more ? 1 : 0.4) * Math.max(0.3, 1 - Math.abs(d) * 0.7); o.v += (v - o.v) * Math.min(1, dt * 2); const x = o.pos[0] + Math.sin(w) * o.v * dt, z = o.pos[2] + Math.cos(w) * o.v * dt; if (g.walkable(x, z)) { o.pos[0] = x; o.pos[2] = z; } } else o.v *= 1 - Math.min(1, dt * 4); o.pos[1] += (Math.max(0, g.ground(o.pos[0], o.pos[2])) - o.pos[1]) * Math.min(1, dt * 8); T.shine(o); if (far > 85 && more) { const s = this.spot(ui.cam); if (s) { o.pos[0] = s[0]; o.pos[2] = s[1]; } } if (lv < 3 && far > 25) { T.park(o); this.patrol = null; } }
    // out of sight: the shamrocks fall off, one after the other
    if (close > ui.tune.late_hide) this.calm += dt; else this.calm = Math.max(0, this.calm - dt * 2); if (this.calm > 6) { this.level = Math.max(0, this.level - dt * 0.3); if (this.level <= 0) L.away(); }
    const slow = !this.car || Math.abs(this.v) < 2.2, got = slow && (this.guards.some(c => c.far < (this.car ? this.car.half[0] + 1.7 : 1.05)) || (o && this.car && Math.hypot(o.pos[0] - p[0], o.pos[2] - p[2]) < 6)); this.hold = got ? this.hold + dt : 0; if (this.hold > (this.car ? 1.1 : 0.25)) L.caught();
  }
  figures() { return this.guards; }
  end() { const T = this.late.ui.traffic(); if (this.car) { T.park(this.car); this.car = null; } if (this.patrol) T.park(this.patrol); T.expire([1e6, 0, 1e6], 0); this.reset(); }
}
