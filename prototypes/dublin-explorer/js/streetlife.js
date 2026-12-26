// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// What people do besides walking: go into shops and pubs and come out again, wait for the Luas, get on and off.
// Nobody is added: a walker near the player takes on an errand, and whoever disappears indoors starts again far away as a walker.
import { Builder, C, WHITE } from './builder.js';
import { L } from './textures.js';
import { rng, m4 } from './math.js';

const DOOR_W = 1.0, DOOR_H = 2.35, REACH = 110, INSIDE = 0.8;
const GLASS = [[0.74, 0.98], [0.91, 0.98], [0.91, 0.32], [0.74, 0.32]]; // the lit glass of the shop picture

export class StreetLife {
  constructor({ r, crowd, grid, W, tune, luas }) {
    Object.assign(this, { r, crowd, grid, tune, luas }); this.R = rng(1922); this.next = 2; this.recruit = 0; this.model = m4.create(); this.busy = []; crowd.life = this;
    this.doors = []; for (const d of W.shops) { const out = [d.p[0] + d.n[0] * 0.95, d.p[1] + d.n[1] * 0.95], j = this.joint(out[0], out[1], 8); if (j) this.doors.push({ ...d, out, path: j, yaw: Math.atan2(d.n[0], d.n[1]), y: Math.max(0, grid.ground(...out)), open: 0, hold: 0 }); }
    this.stops = W.luas.map(s => { const t = [Math.cos(s.yaw), -Math.sin(s.yaw)], n = [-Math.sin(s.yaw), -Math.cos(s.yaw)], spots = []; // t = along the rails, n = away from them
      for (let i = 0; i < 40 && spots.length < 8; i++) { const a = (this.R() - 0.5) * 15, b = -0.45 + this.R() * 1.3, x = s.pos[0] + t[0] * a + n[0] * b, z = s.pos[1] + t[1] * a + n[1] * b; if (Math.abs(a) > 0.9 && grid.canStand(x, z, 0.25) && crowd.clearLine(x, z, s.pos[0] + t[0] * 0.6 * Math.sign(a), s.pos[1] + t[1] * 0.6 * Math.sign(a)) && spots.every(q => Math.hypot(q[0] - x, q[1] - z) > 0.85)) spots.push([x, z]); }
      return { ...s, t, n, spots, path: s.path, join: spots.length ? this.joint(...spots[0], 14) : null }; });
    const mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; }, UV = [[0, 1], [1, 1], [1, 0], [0, 0]];
    // the leaf turns on its left edge (x = 0); frame of wood, lit glass on both sides
    const leaf = col => mesh(b => { for (const [x0, x1, y0, y1] of [[0, 0.1, 0, DOOR_H], [DOOR_W - 0.1, DOOR_W, 0, DOOR_H], [0.1, DOOR_W - 0.1, 0, 0.3], [0.1, DOOR_W - 0.1, DOOR_H - 0.12, DOOR_H]]) b.block((x0 + x1) / 2, 0, x1 - x0, 0.05, y0, y1, 0, L.white, C(col, 0.3)); for (const s of [1, -1]) { const q = [[0.1, 0.3, 0.01 * s], [DOOR_W - 0.1, 0.3, 0.01 * s], [DOOR_W - 0.1, DOOR_H - 0.12, 0.01 * s], [0.1, DOOR_H - 0.12, 0.01 * s]]; b.quad(...(s > 0 ? q : [q[1], q[0], q[3], q[2]]), GLASS, L.shop, WHITE); } b.block(DOOR_W - 0.15, 0, 0.03, 0.16, 0.95, 1.25, 0, L.white, C('#c9a43a', 0.7)); });
    this.leaf = { shop: leaf('#d9d6cc'), pub: leaf('#2a1a14') };
    // open doors of the tram: a lit opening, the two halves pushed aside; looks along +x
    this.gap = mesh(b => { const q = (z0, z1, y0, y1, x, l, col, uv = UV) => b.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], uv, l, col); q(-0.62, 0.62, 0.3, 2.42, 0.045, L.shop, WHITE, GLASS); for (const s of [1, -1]) { q(s * 0.92 - 0.3, s * 0.92 + 0.3, 0.3, 2.42, 0.06, L.white, C('#8f959d', 0.4)); q(s * 0.92 - 0.22, s * 0.92 + 0.22, 0.95, 2.32, 0.066, L.white, C('#ffe3b0')); } });
  }
  /** The nearest way for walkers that can be reached in a straight line. */
  joint(x, z, max) { let best = null; for (const q of this.crowd.paths) { const p = q.project(x, z); if (p.d < max && p.d < (best?.d ?? 1e9)) { const o = q.at(p.s, {}); if (this.crowd.clearLine(x, z, o.x, o.z)) best = { d: p.d, q }; } } return best?.q; }
  /** Somebody who may be sent on an errand. */
  idle(c) { return c.kind === 'walker' && !c.task && !c.mate && c.style !== 'jog'; }
  /** Somebody out of sight. */
  spare() { const l = this.crowd.movers.filter(c => this.idle(c) && c.far > 78); return l[Math.floor(this.R() * l.length)]; }
  start(c, task) { c.task = task; c.pause = 0; c.wait = 0; c.stuck = 0; this.busy.push(c); return c; }
  /** Back to walking along the pavement from where the person stands. */
  release(c, path) { c.folded = false; const pr = path.project(c.pos[0], c.pos[2]); c.task = null; c.path = path; c.s = Math.max(0.1, Math.min(path.len - 0.1, pr.s)); c.lat = pr.lat; c.dir = this.R() < 0.5 ? 1 : -1; c.o = {}; c.dodge = 0; c.nextPause = 10 + this.R() * 30; c.lane = this.crowd.laneFor(path); path.at(c.s, c.o); }
  /** Out of sight: starts again somewhere far from the player. */
  vanish(c) { c.task = null; c.folded = false; const p = this.crowd.player.pos; if (!this.crowd.respawn(c, p[0], p[2])) { c.pos[0] = c.pos[2] = 9000; c.far = 9000; } }
  /** One step towards a place; true on arrival. Waits a little when somebody stands in the way. */
  go(c, x, z, dt, free = false) {
    const dx = x - c.pos[0], dz = z - c.pos[2], d = Math.hypot(dx, dz); if (d < 0.12) { c.vNow = 0; return true; } const fx = dx / d, fz = dz / d; let v = c.base;
    if (!free && c.wait < 1.6) for (const q of [...this.crowd.near, this.crowd.player]) { if (q === c) continue; const rx = q.pos[0] - c.pos[0], rz = q.pos[2] - c.pos[2], f = rx * fx + rz * fz; if (f > 0.05 && f < 0.85 && f < d + 0.2 && Math.abs(rx * fz - rz * fx) < 0.42) { v = 0; break; } }
    c.wait = v ? Math.max(0, c.wait - dt * 0.4) : c.wait + dt; c.vNow += (v - c.vNow) * Math.min(1, dt * 5); const k = Math.min(d, c.vNow * dt); c.pos[0] += fx * k; c.pos[2] += fz * k; c.yawT = Math.atan2(fx, fz);
    if (!free) { const y = this.grid.smooth(c.pos[0], c.pos[2]); c.pos[1] += (y - c.pos[1]) * 0.25; } return false;
  }
  /** Called by the crowd in place of its own walking while a person is on an errand. */
  step(c, dt) {
    const k = c.task, d = k.door; k.age = (k.age || 0) + dt;
    if (k.type === 'enter') { if (k.stage === 0) { if (this.go(c, d.out[0], d.out[1], dt)) k.stage = 1; if (k.age > 25) this.release(c, d.path); } else { d.hold = 0.5; c.folded = true; if (d.open < 0.6) { c.vNow = 0; c.yawT = d.yaw + Math.PI; } else if (this.go(c, d.p[0] - d.n[0] * INSIDE, d.p[1] - d.n[1] * INSIDE, dt, true)) this.vanish(c); } return; }
    if (k.type === 'leave') { if (k.stage === 0) { d.hold = 0.4; c.vNow = 0; if (d.open > 0.6) k.stage = 1; } else { if (Math.hypot(c.pos[0] - d.out[0], c.pos[2] - d.out[1]) > 0.3) d.hold = 0.4; if (this.go(c, d.out[0], d.out[1], dt, true)) this.release(c, d.path); } return; }
    const s = k.stop, tr = s.tram;
    if (k.type === 'wait') { if (!this.go(c, k.spot[0], k.spot[1], dt)) return; const come = this.luas.trams.find(t => t.path === s.path && !(t.wait > 0) && Math.hypot(t.lamp[0] - s.pos[0], t.lamp[2] - s.pos[1]) < 60); c.yawT = Math.atan2(-s.n[0] - s.t[0] * (come ? 1.1 : k.turn), -s.n[1] - s.t[1] * (come ? 1.1 : k.turn)); return; }
    if (k.type === 'board') { if (k.delay > 0) { k.delay -= dt; c.vNow = 0; return; } if (!tr) { Object.assign(k, { type: 'wait', age: 0 }); return; } const near = Math.hypot(c.pos[0] - k.at[0], c.pos[2] - k.at[1]) < 1.1; c.folded = near; if (near) c.pos[1] += (tr.pos[1] + 0.25 - c.pos[1]) * Math.min(1, dt * 6); if (this.go(c, k.at[0], k.at[1], dt, near)) this.vanish(c); return; }
    if (k.delay > 0) { k.delay -= dt; c.vNow = 0; if (!tr) this.vanish(c); return; } if (this.go(c, k.to[0], k.to[1], dt, true)) this.release(c, s.join); else c.pos[1] += (this.grid.smooth(k.to[0], k.to[1]) - c.pos[1]) * Math.min(1, dt * 3); // gets off
  }
  /** Middle of every tram door on the side of the stop. */
  tramDoors(t) { const o = [], n = t.cars.length; t.cars.forEach((c, i) => { const s = Math.sin(c.yaw), k = Math.cos(c.yaw); for (const z of i === 0 ? [-0.24] : i === n - 1 ? [0.24] : [-0.95, 1.35]) o.push({ p: [c.pos[0] + k * 1.2 + s * z, c.pos[2] - s * 1.2 + k * z], y: c.pos[1], yaw: c.yaw }); }); return o; }
  /** People already stand at the stops when a place comes into view. */
  prime() { this.busy = this.busy.filter(c => c.task); const p = this.crowd.player?.pos; if (!p) return; for (const s of this.stops) if (Math.hypot(s.pos[0] - p[0], s.pos[1] - p[2]) < REACH) this.fill(s, true); }
  fill(s, now) {
    const want = Math.min(s.spots.length, Math.round(this.tune.stop_people)), on = this.busy.filter(c => c.task?.stop === s && (c.task.type === 'wait' || c.task.type === 'board')); if (!s.join || s.tram) return;
    for (let i = on.length; i < want; i++) {
      const spot = s.spots.find(q => !on.some(c => c.task.spot === q)); if (!spot) return; const task = { type: 'wait', stop: s, spot, turn: (this.R() - 0.5) * 1.6 };
      let c = now ? null : this.crowd.movers.filter(m => this.idle(m) && Math.hypot(m.pos[0] - spot[0], m.pos[2] - spot[1]) < 16 && this.crowd.clearLine(m.pos[0], m.pos[2], ...spot)).sort((a, b) => a.far - b.far)[0];
      if (!c && (now || Math.hypot(spot[0] - this.crowd.player.pos[0], spot[1] - this.crowd.player.pos[2]) > 76)) { c = this.spare(); if (c) { c.pos[0] = spot[0]; c.pos[2] = spot[1]; c.pos[1] = this.grid.smooth(...spot); c.far = 0; } }
      if (!c) return; on.push(this.start(c, task)); if (!now) return;
    }
  }
  visit(p) {
    const l = this.doors.filter(d => { const q = Math.hypot(d.p[0] - p[0], d.p[1] - p[2]); return q > 4 && q < 42 && d.hold <= 0 && !this.busy.some(c => c.task?.door === d); }); if (!l.length) return; const d = l[Math.floor(this.R() * l.length)];
    if (this.R() < 0.5) { const c = this.crowd.movers.filter(m => this.idle(m) && Math.hypot(m.pos[0] - d.out[0], m.pos[2] - d.out[1]) < 12 && this.crowd.clearLine(m.pos[0], m.pos[2], ...d.out)).sort((a, b) => Math.hypot(a.pos[0] - d.out[0], a.pos[2] - d.out[1]) - Math.hypot(b.pos[0] - d.out[0], b.pos[2] - d.out[1]))[0]; if (c) { this.start(c, { type: 'enter', door: d, stage: 0 }); return; } }
    const c = this.spare(); if (!c) return; c.pos[0] = d.p[0] - d.n[0] * INSIDE; c.pos[2] = d.p[1] - d.n[1] * INSIDE; c.pos[1] = d.y; c.yaw = c.yawT = d.yaw; c.vNow = 0; if (d.kind === 'shop' && !c.look.prop) { c.look.prop = 'bag'; c.applyLook(); } c.folded = true; this.start(c, { type: 'leave', door: d, stage: 0 });
  }
  update(dt, player) {
    const p = player.pos; if (!this.crowd.player) return; this.busy = this.busy.filter(c => c.task);
    for (const c of this.busy) if (c.far > REACH + 10) this.vanish(c); // the player has gone elsewhere
    const v = this.tune.shop_visits; if (v > 0 && (this.next -= dt) <= 0) { this.next = 60 / v * (0.6 + this.R() * 0.8); this.visit(p); }
    for (const d of this.doors) { d.hold -= dt; if (d.hold > 0 || d.open > 0.001) d.open = Math.max(0, Math.min(1, d.open + (d.hold > 0 ? 1 : -1) * dt * 2.4)); }
    const every = (this.recruit -= dt) <= 0; if (every) this.recruit = 2;
    for (const s of this.stops) { const dist = Math.hypot(s.pos[0] - p[0], s.pos[1] - p[2]), t = this.luas.trams.find(q => q.path === s.path && q.at === s.stop && q.wait > 0 && q.v === 0) || null;
      if (t && !s.tram && dist < REACH - 20) this.arrive(s, t, dist); s.tram = t;
      if (t && !this.luas.rider && t.wait < 0.7 && s.extra > 0 && this.busy.some(c => c.task?.stop === s && (c.task.type === 'board' || (c.task.type === 'off' && c.task.delay > 0)))) { s.extra -= dt; t.wait = 0.7; } // the doors stay open for whoever is on the way
      if (every && dist < REACH - 20) this.fill(s, false); }
  }
  arrive(s, t, dist) {
    s.extra = 5; const doors = this.tramDoors(t).filter(d => Math.hypot(d.p[0] - s.pos[0], d.p[1] - s.pos[1]) < 13); if (!doors.length || !s.join) return; const put = (d, k) => [d.p[0] + s.n[0] * k, d.p[1] + s.n[1] * k];
    this.busy.filter(c => c.task?.stop === s && c.task.type === 'wait').forEach(c => { const d = [...doors].sort((a, b) => Math.hypot(a.p[0] - c.pos[0], a.p[1] - c.pos[2]) - Math.hypot(b.p[0] - c.pos[0], b.p[1] - c.pos[2]))[0]; Object.assign(c.task, { type: 'board', at: put(d, -0.55), delay: 1.4 + this.R() * 1.4 }); });
    if (dist < 75) for (let i = 0, n = 2 + Math.floor(this.R() * 3); i < n; i++) { const c = this.spare(), d = doors[Math.floor(this.R() * doors.length)], to = put(d, 1.7 + this.R() * 0.5); if (!c || !this.grid.canStand(...to, 0.2)) continue; const a = put(d, -0.6); c.pos[0] = a[0]; c.pos[2] = a[1]; c.pos[1] = d.y + 0.25; c.yaw = c.yawT = Math.atan2(s.n[0], s.n[1]); c.vNow = 0; c.folded = true; this.start(c, { type: 'off', stop: s, to, delay: 0.3 + i * 0.55 }); }
  }
  put(mesh, x, y, z, yaw) { const s = Math.sin(yaw), k = Math.cos(yaw); this.model.set([k, 0, -s, 0, 0, 1, 0, 0, s, 0, k, 0, x, y, z, 1]); this.r.drawMesh(mesh, this.model); }
  draw(cam) {
    for (const d of this.doors) if (d.open > 0.01) { const h = [d.p[0] + d.n[1] * DOOR_W / -2 + d.n[0] * 0.05, d.p[1] + d.n[0] * DOOR_W / 2 + d.n[1] * 0.05], e = d.open * d.open * (3 - 2 * d.open); this.put(this.leaf[d.kind], h[0], d.y + 0.02, h[1], d.yaw - e * 1.55); }
    for (const s of this.stops) if (s.tram && Math.hypot(s.pos[0] - cam[0], s.pos[1] - cam[2]) < 80) for (const d of this.tramDoors(s.tram)) this.put(this.gap, d.p[0], d.y, d.p[1], d.yaw);
  }
}
