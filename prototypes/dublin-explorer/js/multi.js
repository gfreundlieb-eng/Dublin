// Shared world: everybody who has the game open at the same time sees the others walking around.
// Uses the artifact's live room (presence = my position, look and name). Everything another page
// sends is untrusted: it is checked and clamped here, and names are only ever shown as text.
// Without a room (signed out, public link, local file) the game simply stays single-player.
import { Character } from './character.js';
import { readHunt } from './hunt.js';
import { paceOf } from './run.js';

const ANIM = { i: 'idle', w: 'walk', j: 'jog', u: 'jumpLoop', s: 'jumpStart', l: 'jumpLand', d: 'dance', v: 'wave', b: 'sit' }; // b = on a bike
const CODE = Object.fromEntries(Object.entries(ANIM).map(([k, v]) => [v, k]));
const num = (v, lo, hi, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const cleanName = (v) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, '').trim().slice(0, 16) : '') || 'Explorer';

export class Multi {
  constructor({ models, encodeLook, decodeLook, bounds }) {
    this.models = models; this.encodeLook = encodeLook; this.decodeLook = decodeLook; this.bounds = bounds;
    this.room = null; this.remote = new Map(); this.last = null; this.sendT = 0; this.online = 1; this.listeners = []; this.hunt = null; this.hunters = []; /* others in a scavenger hunt: { peer, name, ch, h } */
  }
  async start() {
    const c = window.claude; if (!c || typeof c.use !== 'function') return false;
    let room = null; try { room = await c.use('room'); } catch { room = null; }
    if (!room) return false;
    this.room = room;
    room.onPeers(ch => this.sync(ch.peers), () => { this.room = null; this.remote.clear(); this.hunters = []; this.online = 1; this.emitChange(); });
    return true;
  }
  onChange(fn) { this.listeners.push(fn); }
  emitChange() { for (const f of this.listeners) try { f(this.online); } catch { /* ignore */ } }
  sync(peers) {
    const seen = new Set(); const B = this.bounds; let count = 0; const hunters = [];
    for (const p of peers) {
      if (p.kind !== 'viewer') continue;
      const s = p.presence || {}; if (s.dx !== 1) { if (p.sameTab) count++; continue; }
      count++; const h = p.sameTab ? null : readHunt(s.h); if (h) hunters.push({ peer: p.peer, name: cleanName(s.n), h });
      if (p.sameTab || !s.g) continue; // me, or still in the character creator
      const look = this.decodeLook(Array.isArray(s.k) ? s.k : []); const key = JSON.stringify(look);
      let r = this.remote.get(p.peer);
      if (!r || r.lookKey !== key) {
        const ch = new Character(this.models[look.body], look); ch.play('idle', 0.01); ch.remote = true; ch.far = 1e9;
        const old = r; r = { ch, lookKey: key, tx: 0, ty: 0, tz: 0, tr: 0, anim: 'idle', sm: 1, fresh: true };
        if (old) { ch.pos = [...old.ch.pos]; ch.yaw = old.ch.yaw; r.fresh = false; }
        this.remote.set(p.peer, r);
      }
      r.name = cleanName(s.n);
      r.tx = num(s.x, B.x0, B.x1); r.tz = num(s.z, B.z0, B.z1); r.ty = num(s.y, -6, 60); r.tr = num(s.r, -10, 10);
      r.anim = ANIM[s.a] || 'idle'; if (r.anim !== 'sit') r.ch.ride = null; else r.ch.ride ||= { a: 0 }; r.sm = num(s.m, 0, 3, 1);
      if (r.fresh) { r.ch.pos = [r.tx, r.ty, r.tz]; r.ch.yaw = r.tr; r.fresh = false; }
      seen.add(p.peer);
    }
    this.hunters = hunters.map(o => ({ ...o, ch: seen.has(o.peer) ? this.remote.get(o.peer)?.ch : null }));
    for (const k of [...this.remote.keys()]) if (!seen.has(k)) this.remote.delete(k);
    const online = Math.max(1, count); if (online !== this.online) { this.online = online; this.emitChange(); }
  }
  // my state, at most ~8 times a second and only when something changed
  publish(dt, inGame, name, look, player) {
    if (!this.room) return; this.sendT -= dt; if (this.sendT > 0) return; this.sendT = 0.12;
    const cur = player.b || player.a; const a = player.ride ? 'b' : CODE[cur.clip] || 'i';
    const st = { dx: 1, g: inGame ? 1 : 0, n: cleanName((this.star ? '⭐' : '') + name), k: this.encodeLook(look),
      x: Math.round(player.pos[0] * 100) / 100, y: Math.round(player.pos[1] * 100) / 100, z: Math.round(player.pos[2] * 100) / 100,
      r: Math.round(player.yaw * 100) / 100, a, m: Math.round((player.speedMul || 1) * 100) / 100, ...(this.hunt ? { h: this.hunt } : {}) };
    const L = this.last;
    if (L && L.g === st.g && L.n === st.n && L.a === st.a && Math.abs(L.x - st.x) < 0.03 && Math.abs(L.z - st.z) < 0.03 && Math.abs(L.y - st.y) < 0.03 && Math.abs(L.r - st.r) < 0.03 && JSON.stringify(L.k) === JSON.stringify(st.k) && JSON.stringify(L.h) === JSON.stringify(st.h)) return;
    this.last = st; this.room.presence(st).catch(() => {});
  }
  // smooth the others' movement between updates
  update(dt, px, pz) {
    const k = 1 - Math.exp(-dt * 10);
    for (const r of this.remote.values()) {
      const c = r.ch; const dx = r.tx - c.pos[0], dz = r.tz - c.pos[2]; if (c.ride) c.ride.a += Math.min(1, Math.hypot(dx, dz) * k) / 0.34 * 0.42;
      if (dx * dx + dz * dz > 64) { c.pos[0] = r.tx; c.pos[2] = r.tz; c.pos[1] = r.ty; }
      else { c.pos[0] += dx * k; c.pos[2] += dz * k; c.pos[1] += (r.ty - c.pos[1]) * k; }
      let d = r.tr - c.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; c.yaw += d * k;
      const once = r.anim === 'jumpStart' || r.anim === 'jumpLand';
      if (r.anim === 'jog') c.run(Math.max(2.5, Math.min(12, paceOf(r.sm))) * c.scale, 0.15); else { c.play(r.anim, 0.15, once); c.speedMul = r.sm; }
      c.far = Math.hypot(c.pos[0] - px, c.pos[2] - pz);
      if (c.far < 80) c.update(dt);
    }
  }
  get chars() { return [...this.remote.values()].map(r => r.ch); }
  tags() { return [...this.remote.entries()].map(([peer, r]) => ({ peer, name: r.name, ch: r.ch })); }
}
