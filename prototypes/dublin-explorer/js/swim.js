// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// The Christmas swim at the Forty Foot: swimmers with Santa hats run, jump, splash, climb out and queue
// again, others watch and cheer. The player can jump in too. Own seeded random numbers.
import { Character } from './character.js';
import { dress } from './outfits.js';
import { BAY } from './layout.js';
import { rng } from './math.js';
import { Builder, C } from './builder.js';
import { L } from './textures.js';

const { edge: E, steps: ST, sea: Y } = BAY, UP = 0.1, DEEP = Y - 1.32; // DEEP: feet of somebody who floats upright
/** The steps as they are built in seaside.js, for the feet: 36 cm down every 70 cm. */
const STAIRS = { lift: 0.4, quick: 22, smooth: x => x < E.x ? UP : UP - (Math.min(7, Math.floor((x - E.x) / 0.7)) + 1) * 0.36 };
const COLD = ["It's freezing!", 'Brrr! So cold!', 'Happy Christmas!', 'Come in, it is lovely!', 'Woohoo!'], CHEER = ['Well done!', 'Happy Christmas!', 'You are mad!', 'Nollaig shona!', 'Do you want some tea?'];
const SKIN = ['#f3d1b8', '#e8b896', '#d9a27c', '#a8744e'], HAIR = ['#2a1a12', '#4a2f1d', '#6e3420', '#1d1410'], ROBES = ['#6b2234', '#2b549c', '#7a2a30', '#28345c', '#30483a'], SWIM = ['#b3262e', '#1f3a6b', '#25272d', '#2b7a5a'];

export class Swim {
  constructor({ r, crowd, models, grid }) {
    this.crowd = crowd; const R = this.R = rng(2512), pick = a => a[Math.floor(R() * a.length)]; let uid = 7000; this.splashes = []; this.near = false; this.wait = 2; this.sayT = 4;
    const add = (body, look, x, z, yaw, clip) => { const skin = pick(SKIN), ch = new Character(models[body], { body, skin, hairCol: pick(HAIR), hair: body === 'm' ? pick(['parted', 'buzz']) : pick(['long', 'buns']), beard: body === 'm' && R() < 0.3, pattern: 0, patCol: '#ffffff', top: 'tee', topCol: '#25272d', bottom: 'trousers', bottomCol: '#1d1f24', shoeCol: '#1b1a1a', hat: 'none', ...look });
      Object.assign(ch, { uid: uid++, greetT: 0, far: 1e9, animAcc: 0, kind: 'static', pos: [x, UP, z], yaw }); ch.a.t = R() * 2; ch.play(clip, 0.01); crowd.all.push(ch); return ch; };
    this.swimmers = []; for (let i = 0; i < 7; i++) { const s = this.slot(i), ch = add(i % 2 ? 'f' : 'm', {}, s[0], s[1], Math.PI / 2, 'idle'); ch.robe = pick(ROBES); ch.suit = pick(SWIM); this.wear(ch, true); ch.st = { phase: 'queue', z: 0 }; this.swimmers.push(ch); }
    this.queue = [...this.swimmers]; this.fans = [];
    for (const [x, z, yaw, prop, hat, top] of [[467, 303.5, 1.0, 'phone', 'santa', 'coat'], [468.2, 304.4, 1.2, null, 'beanie', 'jacket'], [465.8, 304.6, 1.2, 'cup', 'santa', 'robe'], [463, 301, 0.9, null, 'none', 'hoodie'], [461.6, 301.6, 1.4, 'cup', 'santa', 'coat'], [470.6, 325.5, 1.2, 'phone', 'beanie', 'jacket'], [469.4, 326.4, 1.3, null, 'santa', 'robe'], [470.4, 328, 1.6, null, 'santa', 'hoodie'], [463, 331.5, 1.2, 'cup', 'cap', 'coat'], [464, 332.7, 1.0, null, 'santa', 'robe'], [462, 333.4, 1.4, null, 'none', 'jacket'], [459, 306, 2.2, 'bag', 'santa', 'coat'], [460.3, 305, -2.2, null, 'santa', 'jacket'],
      [451.2, 337.8, 0, 'cup', 'santa', 'hoodie'], [452.6, 338, 0.2, null, 'beanie', 'coat'], [453.9, 338.2, -0.3, 'cup', 'none', 'jacket'], [471, 305.6, 1.5, null, 'santa', 'robe'], [470.2, 306.8, 1.3, 'phone', 'none', 'coat'], [466.8, 326.6, 1.1, null, 'santa', 'hoodie'], [467.8, 328.8, 1.5, 'flag', 'santa', 'jacket'], [472, 337.6, 0.6, null, 'none', 'robe'], [470.8, 338.6, 0.9, 'cup', 'santa', 'robe'], [462.4, 322, 1.4, null, 'santa', 'coat'], [461, 321.3, 1.4, 'phone', 'beanie', 'jacket'], [460.2, 310.4, 1.5, null, 'santa', 'robe'], [459, 311.2, 1.5, 'cup', 'none', 'coat'], [462.3, 311, 1.5, null, 'cap', 'hoodie'], [455, 326, 1.2, null, 'none', 'coat'], [448, 318, 1.3, 'umbrella', 'none', 'coat'], [447, 319.2, 1.6, null, 'cap', 'jacket'], [432, 316, 1.4, 'phone', 'none', 'jacket']]) {
      if (!grid.canStand(x, z, 0.2)) continue; const body = R() < 0.5 ? 'm' : 'f', look = { ...dress(R, body, 'stand'), hat, prop, top }; if (top === 'robe') Object.assign(look, { topCol: pick(ROBES), bottom: 'shorts', shoeCol: '#c98f68' }); const ch = add(body, look, x, z, yaw, 'idle'); if (R() < 0.2) ch.scale = 0.74; ch.actT = R() * 6; this.fans.push(ch); }
    { const [x, z] = BAY.stall; this.seller = add('f', { top: 'jacket', topCol: '#7a2a30', hat: 'santa', hair: 'long' }, x, z - 0.95, 0, 'talk'); }
    // splash: drops of water in two layers, a dense plume and a wide spray; the foam is drawn by the water shader (r.foam)
    const col = C('#e4edf2'), spray = (n, wide, high, big) => { const b = new Builder(); b.at(0, 0); for (let i = 0; i < n; i++) { const a = R() * 6.283, q = wide * Math.sqrt(R()), y = high * (0.15 + R() * 0.85) * (1 - q / wide * 0.45), k = big * (0.4 + R() * 0.8), x = Math.cos(a) * q, z = Math.sin(a) * q;
      const T = [x, y + k * 0.42, z], B = [x, y - k * 0.3, z], o = R() * 6, M = [0, 1, 2].map(m => [x + Math.cos(o + m * 2.094) * k * 0.6, y, z + Math.sin(o + m * 2.094) * k * 0.6]), uv = [[0, 0], [1, 0], [1, 1]]; for (let m = 0; m < 3; m++) { const w = (m + 1) % 3; b.tri(M[w], M[m], T, uv, L.white, col, [0, 1, 0]); b.tri(M[m], M[w], B, uv, L.white, col, [0, 1, 0]); } } return b.finish(r)[0]; };
    this.plume = spray(260, 0.5, 1, 0.045); this.spray = spray(170, 1, 0.8, 0.026); r.foam = new Float32Array(48);
    this.model = new Float32Array(16); this.model[15] = 1; this.wet = new Set();
  }
  slot(i) { return [466.5 - i * 1.25, 316 + Math.sin(i * 1.7) * 0.5]; }
  wear(ch, robe) { Object.assign(ch.look, robe ? { top: 'robe', topCol: ch.robe, shirtCol: ch.look.skin } : { top: 'tee', topCol: ch.suit }, { bottom: 'shorts', bottomCol: ch.suit, shoeCol: ch.look.skin, hat: 'santa' }); ch.applyLook(); }
  walk(ch, x, z, dt, speed) {
    const dx = x - ch.pos[0], dz = z - ch.pos[2], d = Math.hypot(dx, dz); if (d < 0.08) return true; const s = Math.min(d, speed * dt); ch.pos[0] += dx / d * s; ch.pos[2] += dz / d * s; this.turn(ch, Math.atan2(dx, dz), dt); return d - s < 0.08;
  }
  turn(ch, yaw, dt) { let t = yaw - ch.yaw; while (t > Math.PI) t -= Math.PI * 2; while (t < -Math.PI) t += Math.PI * 2; ch.yaw += t * Math.min(1, dt * 9); }
  /** One step of a jump into the sea, for swimmers and for the player. Returns true once back on land. */
  dip(ch, dt) {
    const s = ch.st, p = ch.pos; s.t = (s.t || 0) + dt; const next = q => { s.phase = q; s.t = 0; };
    if (s.phase === 'run') { ch.run(4.6, 0.15); if (this.walk(ch, E.x - 0.35, s.z, dt, 4.6)) { next('air'); s.vy = 4; s.vx = 3 + s.z % 1; ch.yaw = Math.PI / 2; ch.play('jumpLoop', 0.12); } }
    else if (s.phase === 'air') { ch.footing = null; s.vy -= 9.8 * dt; p[0] += s.vx * dt; p[1] += s.vy * dt; if (p[1] < Y - 0.3) { this.splashes.push({ x: p[0], z: p[2], t: 0 }); s.x = p[0]; next('under'); this.wet.add(ch); } }
    else if (s.phase === 'under') { const t = Math.min(1, s.t / 1.1); p[1] = Y - 0.3 + (DEEP - Y + 0.3) * t - Math.sin(t * Math.PI) * 1.1; p[0] = s.x + t * 0.6; if (t === 1) { next('float'); ch.play('wave', 0.2); ch.speedMul = 1; if (ch.far < 30) this.crowd.say(ch, COLD); } }
    else if (s.phase === 'float') { p[1] = DEEP + Math.sin(s.t * 3) * 0.05; if (s.t > 2.4) next('swim'); }
    else if (s.phase === 'swim') { ch.play('walk', 0.3); p[1] = DEEP + Math.sin(s.t * 3) * 0.05; if (this.walk(ch, ST.x, ST.z, dt, ch.uid === 1 ? 3.4 : 1.5)) next('climb'); }
    else if (s.phase === 'climb') { const t = Math.min(1, s.t / 3.4); ch.play('walk', 0.2); ch.speedMul = 0.8; this.turn(ch, -Math.PI / 2, dt); p[0] = ST.x + (E.x - 0.9 - ST.x) * t; p[1] = Math.max(Math.min(DEEP + s.t * 1.2, UP), Math.min(UP, UP - 0.12 - (p[0] - E.x) / 0.7 * 0.36)); ch.footing = STAIRS; if (p[1] > Y - 0.4) this.wet.delete(ch); if (t === 1) { p[1] = UP; ch.footing = null; next('out'); return true; } }
    return false;
  }
  update(dt, player) {
    this.near = Math.hypot(player.pos[0] - E.x, player.pos[2] - 318) < 130; if (!this.near) return; dt = Math.min(dt, 0.05); const R = this.R;
    for (const s of this.splashes) s.t += dt / 1.25; this.splashes = this.splashes.filter(s => s.t < 1);
    this.wait -= dt; const first = this.queue[0];
    if (this.wait <= 0 && first && first.st.phase === 'queue' && first.ready) { const pair = R() < 0.35 && this.queue[1]?.ready ? 2 : 1; for (let i = 0; i < pair; i++) { const c = this.queue.shift(); this.wear(c, false); c.st = { phase: 'run', z: 311 + R() * 4 + i * 6 }; } this.wait = 4 + R() * 3.5; this.cheer = 2.6; }
    this.queue.forEach((c, i) => { const [x, z] = this.slot(i); c.ready = this.walk(c, x, z, dt, 1.4); if (c.ready) { this.turn(c, Math.PI / 2, dt); c.play(i === 1 ? 'talk' : 'idle', 0.3); } else { c.play('walk', 0.25); } c.speedMul = c.ready ? 1 : 0.8; });
    for (const c of this.swimmers) { if (c.st.phase === 'queue') continue;
      if (c.st.phase === 'out') { c.play('walk', 0.25); c.speedMul = 0.85; const way = [[467, 331], [458.5, 324]], w = way[c.st.w || 0]; if (this.walk(c, w[0], w[1], dt, 1.5)) { c.st.w = (c.st.w || 0) + 1; if (c.st.w === 1) this.wear(c, true); if (c.st.w >= way.length) { c.st = { phase: 'queue' }; this.queue.push(c); } } }
      else this.dip(c, dt); }
    this.cheer = Math.max(0, (this.cheer || 0) - dt);
    for (const f of this.fans) { f.actT -= dt; if (f.actT <= 0) { f.actT = 3 + R() * 5; f.act = R() < 0.3 ? 'talk' : 'idle'; f.glad = R() < 0.6; } const free = !f.look.prop; f.play(this.cheer > 0 && f.glad && free ? (f.uid % 2 ? 'wave' : 'dance') : f.act && free ? f.act : 'idle', 0.35); }
    this.sayT -= dt; if (this.sayT <= 0) { this.sayT = 6 + R() * 5; const f = this.fans.filter(q => q.far < 14); if (f.length) this.crowd.say(f[Math.floor(R() * f.length)], CHEER); }
  }
  draw(r) {
    if (!this.near) { r.foam.fill(0); return; } const m = this.model, put = (mesh, x, y, z, a, h) => { m[0] = a; m[5] = h; m[10] = a; m[12] = x; m[13] = y; m[14] = z; r.drawMesh(mesh, m); };
    const foam = []; for (const s of this.splashes) { const t = s.t, up = Math.max(0, 1 - (2.1 * t - 0.75) ** 2 / 1.0), sink = Math.max(0, t - 0.45) * 2.2; if (t < 0.85) { put(this.plume, s.x, Y - 0.25 - sink, s.z, 0.55 + t * 0.9, 0.3 + 1.7 * up); put(this.spray, s.x, Y - 0.25 - sink * 0.9, s.z, 0.6 + t * 2.1, 0.3 + 2.1 * up); } foam.push([s.x, s.z, 0.7 + t * 1.9, 0.95 * (1 - t * t)]); }
    for (const c of this.wet) foam.push([c.pos[0], c.pos[2], 0.62 + Math.sin(r.time * 3 + c.uid) * 0.06, 0.7]);
    r.foam.fill(0); foam.slice(0, 12).forEach((f, i) => r.foam.set(f, i * 4));
  }
}
