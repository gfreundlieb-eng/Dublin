// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// A hurling match that plays itself in Croke Park, eight a side, with referee, umpires and supporters
// at the side of the pitch. Uses its own seeded random numbers, so the rest of the city stays the same.
import { Character } from './character.js';
import { dress } from './outfits.js';
import { CROKE } from './layout.js';
import { rng } from './math.js';
import { Builder, C } from './builder.js';
import { L } from './textures.js';

const TEAMS = [ // `to`: the end it plays towards, -1 = Hill 16
  { name: 'Dublin', to: -1, shirt: '#6fb7e6', trim: '#1b2a55', shorts: '#1b2a55', cry: ['Come on, the Dubs!', 'Up the Dubs!', 'Come on, Dublin!'] },
  { name: 'Galway', to: 1, shirt: '#7a1f35', trim: '#f2efe8', shorts: '#e9e6df', cry: ['Come on, Galway!', 'Galway abú!', 'Well done, Galway!'] },
];
const PLACES = [[0, -0.95], [-0.45, -0.6], [0.45, -0.6], [-0.3, -0.12], [0.3, -0.12], [-0.55, 0.42], [0, 0.55], [0.55, 0.42]]; // goalkeeper first; share of half the pitch, own goal at -1
const PALE = ['#f3d1b8', '#e8b896', '#d9a27c'], HAIR = ['#2a1a12', '#4a2f1d', '#6e3420', '#1d1410'];
const flat = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]);

export class Hurling {
  constructor({ r, crowd, models, grid, tune }) {
    this.crowd = crowd; this.tune = tune; this.R = rng(1884); this.goals = [0, 0]; this.points = [8, 7]; this.wait = 0; this.sayT = 3;
    const R = this.R, pick = a => a[Math.floor(R() * a.length)], [cx, cz] = this.c = CROKE.c; this.X = CROKE.px - 1; this.Z = CROKE.pz - 1; let uid = 5000;
    const add = (body, look, x, z, yaw, clip) => { const ch = new Character(models[body], { body, skin: pick(PALE), hairCol: pick(HAIR), hair: body === 'm' ? 'buzz' : 'long', beard: false, pattern: 0, bottom: 'trousers', bottomCol: '#1d1f24', shoeCol: '#1b1a1a', hat: 'none', ...look });
      Object.assign(ch, { uid: uid++, greetT: 0, far: 1e9, animAcc: 0, kind: 'static', pos: [cx + x, 0.1, cz + z], yaw, seen: 115 }); ch.a.t = R() * 2; ch.play(clip, 0.01); crowd.all.push(ch); return ch; };
    this.men = []; TEAMS.forEach((t, k) => PLACES.forEach(([x, z], i) => { const ch = add('m', { top: 'tee', topCol: i ? t.shirt : t.trim, bottom: 'shorts', bottomCol: t.shorts, hat: 'helmet', hatCol: pick([t.trim, t.shirt, '#e9e6df', '#20242c']), prop: 'hurley' }, x * this.X, -z * this.Z * -t.to * -1, 0, 'idle');
      Object.assign(ch, { team: k, home: [x * this.X, z * this.Z * t.to], keeper: !i, v: 0, rest: 0, swing: 0, pace: 4.6 + R() * 0.9 }); ch.pos = [cx + ch.home[0], 0.1, cz + ch.home[1]]; this.men.push(ch); }));
    this.ref = add('m', { top: 'tee', topCol: '#d9d13a', bottom: 'shorts', bottomCol: '#1d1f24' }, 4, 3, 0, 'idle'); this.ref.v = 0;
    this.umpires = [1, -1].map(s => { const u = add('m', { top: 'coat', topCol: '#f1efe9', shirtCol: '#f1efe9', hat: 'cap', hatCol: '#e9e6df', prop: null }, CROKE.post + 1, s * (this.Z + 0.6), s > 0 ? Math.PI : 0, 'idle'); u.end = s; return u; });
    // supporters along the front of the stands, in the colours of their county
    this.fans = []; const ax = CROKE.px + CROKE.walk - 0.7, az = CROKE.pz + CROKE.walk - 0.7;
    for (const [x, z, k] of [[ax, 34, 0], [ax, 32.8, 0], [ax, 22, 0], [ax, 20.9, 0], [ax, 8, 0], [ax, -6, 0], [ax, -20, 0], [16, az, 0], [17.1, az, 0], [22, az, 1], [-13, az, 1], [-14.2, az, 1], [-20, az, 0], [-ax, 33, 1], [-ax, 31.8, 1], [-ax, 18, 1], [-ax, 16.8, 1], [-ax, 3, 1], [-ax, -12, 1], [-6, -az, 0], [-4.8, -az, 0], [5, -az, 0]]) {
      const [px, pz] = [cx + x, cz + z]; if (!grid.canStand(px, pz, 0.25)) continue; const t = TEAMS[k], body = R() < 0.5 ? 'm' : 'f', q = R();
      const look = { ...dress(R, body, 'stand'), top: q < 0.4 ? 'tee' : q < 0.7 ? 'hoodie' : 'jacket', topCol: t.shirt, shirtCol: t.trim, hat: R() < 0.45 ? 'beanie' : 'none', hatCol: t.trim, prop: R() < 0.55 ? 'flag' : null, propCol: t.shirt };
      const ch = add(body, look, x, z, Math.atan2(-x, -z), 'idle'); Object.assign(ch, { team: k, seen: 75, mood: look.prop ? 'idle' : R() < 0.35 ? 'dance' : 'idle', clapT: R() * 5 }); if (R() < 0.25) { ch.scale = 0.75; } this.fans.push(ch);
    }
    { const b = new Builder(); b.at(0, 0); b.cyl(0, 0, -0.07, 0, 0.03, 0.08, 7, L.white, C('#f4f1e6'), 1, 1, false); b.cyl(0, 0, 0, 0.07, 0.08, 0.03, 7, L.white, C('#f4f1e6')); this.mesh = b.finish(r)[0]; this.model = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
    this.ball = { p: [0, 0.2, 0], v: [6, 5, 2], by: null }; this.near = false;
  }
  get text() { return TEAMS.map((t, i) => `${t.name} ${this.goals[i]}-${String(this.points[i]).padStart(2, '0')}`).join('  :  '); }
  local(ch) { return [ch.pos[0] - this.c[0], 0, ch.pos[2] - this.c[1]]; }
  /** Send the ball so that it is at a place after a time. */
  hit(to, y, time) { const b = this.ball, p = b.p; b.v = [(to[0] - p[0]) / time, (y - p[1] + 4.9 * time * time) / time, (to[1] - p[2]) / time]; b.by = null; }
  /** A player runs to a place on the pitch. */
  run(ch, x, z, dt, speed) {
    const p = this.local(ch), dx = x - p[0], dz = z - p[2], d = Math.hypot(dx, dz), want = d < 0.4 ? 0 : Math.min(speed, d * 2.2); ch.v += (want - ch.v) * Math.min(1, dt * 5);
    let look = Math.atan2(this.ball.p[0] - p[0], this.ball.p[2] - p[2]); if (ch.v > 0.6) { const k = ch.v * dt / (d || 1); ch.pos[0] += dx * k; ch.pos[2] += dz * k; look = Math.atan2(dx, dz); }
    let t = look - ch.yaw; while (t > Math.PI) t -= Math.PI * 2; while (t < -Math.PI) t += Math.PI * 2; ch.yaw += t * Math.min(1, dt * 8);
    if (ch.v > 2.4) { ch.run(ch.v, 0.2); } else if (ch.v > 0.6) { ch.play('walk', 0.2); ch.speedMul = ch.v / 1.75; } else { ch.play('idle', 0.25); ch.speedMul = 1; }
  }
  strike(ch) {
    const R = this.R, p = this.local(ch), t = TEAMS[ch.team], goal = this.Z * t.to, d = Math.abs(goal - p[2]); this.ball.p = [p[0] + Math.sin(ch.yaw) * 0.7, 1.0, p[2] + Math.cos(ch.yaw) * 0.7]; ch.rest = 1.2;
    if (d < 34 && !ch.keeper) { const q = R(), time = 0.7 + d / 28; // a shot: goal, point or wide
      if (q < 0.08) this.hit([(R() - 0.5) * CROKE.post * 1.6, goal], 1.1, time * 0.7); else if (q < 0.68) this.hit([(R() - 0.5) * CROKE.post * 1.7, goal], 4 + R() * 2.5, time * 1.15); else this.hit([(R() < 0.5 ? -1 : 1) * (CROKE.post + 1 + R() * 5), goal], 3 + R() * 3, time * 1.1);
      return; }
    const mates = this.men.filter(m => m.team === ch.team && m !== ch && !m.keeper && (this.local(m)[2] - p[2]) * t.to > (ch.keeper ? 25 : 3)), m = mates[Math.floor(R() * mates.length)];
    const to = m ? this.local(m) : [p[0] * 0.5, 0, p[2] + t.to * 24]; this.hit([Math.max(-this.X + 2, Math.min(this.X - 2, to[0] + (R() - 0.5) * 6)), Math.max(-this.Z + 3, Math.min(this.Z - 3, to[2] + (R() - 0.5) * 6))], 0.3, Math.max(0.9, Math.min(2.3, flat(p, to) / 17)));
  }
  over(end) { // the ball has crossed an end line
    const b = this.ball, k = TEAMS.findIndex(t => t.to === end), inside = Math.abs(b.p[0]) < CROKE.post, goal = inside && b.p[1] < CROKE.bar; this.wait = 3.2; this.next = this.men.find(m => m.keeper && m.team !== k);
    if (inside) { if (goal) this.goals[k]++; else this.points[k]++; if (this.points[0] + this.points[1] > 50) { this.points = [0, 0]; this.goals = [0, 0]; } this.cheer = [k, 4]; this.umpires.find(u => u.end === end).flag = 2.8; }
    const loud = this.fans.filter(f => !inside || f.team === k).sort((x, y) => x.far - y.far)[0]; if (loud && loud.far < 30) this.crowd.sayText(loud, !inside ? 'Ah, it went wide!' : goal ? 'Goal! That is three points!' : 'Over the bar – one point!', 3.2);
  }
  update(dt, player) {
    this.near = Math.hypot(player.pos[0] - this.c[0], player.pos[2] - this.c[1]) < 150; if (!this.near) return; dt = Math.min(dt, 0.05);
    const b = this.ball, R = this.R, Z = this.Z, X = this.X, s = this.tune.match_speed; if (s <= 0) return; const dm = dt * s; if (this.shots) { for (const m of this.men) { if (m.keeper && m.home[1] < 0) { m.play('idle', 0.2); continue; } this.run(m, Math.sign(m.home[0] || 1) * (X - 0.6), m.home[1] * 0.7 + (m.team ? 1.2 : -1.2), dt, 5); } this.run(this.ref, 7, -Z + 9, dt, 4); if (this.cheer && (this.cheer[1] -= dt) <= 0) this.cheer = null; const hap = this.cheer ? this.cheer[0] : -1; for (const f of this.fans) f.play(f.team === hap && !f.look.prop ? 'dance' : 'idle', 0.35); return; } // somebody has free shots
    if (this.wait > 0) { this.wait -= dm; b.p[0] += b.v[0] * dm * 0.2; b.p[2] += b.v[2] * dm * 0.05; b.p[1] = Math.max(0.15, b.p[1] - 6 * dm); if (this.wait <= 0) { b.by = this.next; b.t = 1.6; } }
    else if (b.by) { const h = b.by, p = this.local(h), t = TEAMS[h.team]; b.t -= dm;
      b.p = [p[0] + Math.sin(h.yaw) * 0.55 - Math.cos(h.yaw) * 0.25, 1.05 + Math.abs(Math.sin(this.time * 9)) * 0.12, p[2] + Math.cos(h.yaw) * 0.55 + Math.sin(h.yaw) * 0.25];
      if (!h.keeper && !h.swing) { const foe = this.men.find(m => m.team !== h.team && m.rest <= 0 && flat(m.pos, h.pos) < 1.1); if (foe && R() < dm * 0.9) { b.by = null; h.rest = 0.9; b.v = [(R() - 0.5) * 8, 2.5, (R() - 0.5) * 8]; } }
      if (b.by && b.t <= 0.3 && !h.swing) h.swing = 0.001; if (b.by && b.t <= 0) this.strike(h); }
    else { b.v[1] -= 9.8 * dm; for (let i = 0; i < 3; i++) b.p[i] += b.v[i] * dm; if (b.p[1] < 0.16) { b.p[1] = 0.16; b.v[1] = Math.abs(b.v[1]) > 1.5 ? Math.abs(b.v[1]) * 0.45 : 0; b.v[0] *= 0.8; b.v[2] *= 0.8; }
      if (Math.abs(b.p[0]) > X) { b.p[0] = Math.sign(b.p[0]) * X; b.v[0] *= -0.4; } if (Math.abs(b.p[2]) >= Z) this.over(Math.sign(b.p[2])); }
    this.time = (this.time || 0) + dm;
    // who goes for the ball: the nearest man of each team, looking a little ahead
    const fall = b.by ? 0 : Math.min(1.2, Math.max(0, b.p[1] / 6)), aim = [b.p[0] + b.v[0] * fall, 0, b.p[2] + b.v[2] * fall], first = [0, 1].map(k => this.men.filter(m => m.team === k && !m.keeper && m.rest <= 0).sort((p, q) => flat(this.local(p), aim) - flat(this.local(q), aim))[0]);
    for (const m of this.men) {
      if (m.rest > 0) m.rest -= dm; if (m.swing) { m.swing += dm / 0.55; if (m.swing >= 1) m.swing = 0; }
      const t = TEAMS[m.team], mine = b.by === m; let x = m.home[0] + b.p[0] * 0.2, z = m.home[1] * 0.75 + b.p[2] * 0.4;
      if (m.keeper) { x = b.p[0] * 0.08; z = m.home[1]; if (mine) z += t.to * 2; }
      else if (mine) { x = this.local(m)[0] * 0.97 + Math.sin(this.time * 0.8 + m.uid) * 2; z = t.to * (Z - 6); }
      else if (this.wait <= 0 && first.includes(m)) { x = aim[0]; z = aim[2]; if (!b.by && b.p[1] < 2.3 && flat(this.local(m), b.p) < 1) { b.by = m; b.t = 0.9 + R() * 1.8; } }
      this.run(m, Math.max(-X, Math.min(X, x)), Math.max(-Z + 0.4, Math.min(Z - 0.4, z)), dm, mine ? m.pace * 0.92 : m.pace);
    }
    for (let i = 0; i < this.men.length; i++) for (let j = i + 1; j < this.men.length; j++) { const p = this.men[i].pos, q = this.men[j].pos, d = flat(p, q); if (d < 0.75 && d > 0.001) { const k = (0.75 - d) / d / 2; const ex = (p[0] - q[0]) * k, ez = (p[2] - q[2]) * k; p[0] += ex; p[2] += ez; q[0] -= ex; q[2] -= ez; } }
    this.run(this.ref, b.p[0] * 0.6 + 6, b.p[2] * 0.75, dm, 3.6);
    for (const u of this.umpires) { u.flag = Math.max(0, (u.flag || 0) - dm); u.sway = 0.22; const f = u.flag > 0 ? 'flag' : null; if (u.look.prop !== f) { u.look.prop = f; u.look.propCol = '#f4f4ee'; u.applyLook(); } }
    // supporters
    if (this.cheer && (this.cheer[1] -= dt) <= 0) this.cheer = null; const happy = this.cheer ? this.cheer[0] : -1;
    for (const f of this.fans) { f.clapT -= dt; if (f.clapT <= 0) { f.clapT = 4 + R() * 6; f.act = R() < 0.55 ? f.mood : 'idle'; } f.sway = f.team === happy ? 0.2 : 0.05; f.play(f.team === happy && !f.look.prop ? 'dance' : f.act || 'idle', 0.35); }
    this.sayT -= dt; if (this.sayT <= 0) { this.sayT = 6 + R() * 5; const f = this.fans.filter(q => q.far < 16); if (f.length) { const q = f[Math.floor(R() * f.length)]; this.crowd.say(q, TEAMS[q.team].cry); } }
  }
  draw(r) { if (!this.near) return; const b = this.ball.p, m = this.model; m[12] = this.c[0] + b[0]; m[13] = b[1] + 0.06; m[14] = this.c[1] + b[2]; r.drawMesh(this.mesh, m); }
}
