// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Ducks and swans on the lake in St Stephen's Green. They swim about by themselves and come over when the
// player stands at the water; people on the shore feed them. Own seeded random numbers.
import { Character } from './character.js';
import { dress } from './outfits.js';
import { rng } from './math.js';
import { Builder, C } from './builder.js';
import { L } from './textures.js';
import { GREEN } from './layout.js';
import { shore, onLake, egg } from './green.js';

const SAY = ['Look, the ducks are hungry!', 'Quack, quack!', 'In 1916 the fighting stopped for the ducks!', 'My granny brought me here to feed the ducks.', 'Lovely, isn\'t it?', 'That one is a swan!'];
const [LX, LZ] = GREEN.lake, inLake = (x, z) => onLake(x, z) && !(Math.abs(x - GREEN.bridge.x) < 3.4);

export class Ducks {
  constructor({ r, crowd, models, grid }) {
    this.crowd = crowd; const R = this.R = rng(2207); this.near = false; this.feast = 0; // seconds in which all of them come at once, js/ducktruce.js
    this.sayT = 3; this.model = new Float32Array(16); this.model[15] = 1; this.quack = 0;
    const mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; }, bird = (body, wing, head, beak, neck, k) => mesh(b => { // looks along +z
      egg(b, [0, 0.1 * k, 0], [0.15 * k, 0.12 * k, 0.27 * k], C(body)); for (const s of [-1, 1]) egg(b, [s * 0.11 * k, 0.14 * k, -0.03 * k], [0.06 * k, 0.08 * k, 0.2 * k], C(wing), L.white, 6, 4); egg(b, [0, 0.17 * k, -0.27 * k], [0.05 * k, 0.04 * k, 0.09 * k], C(wing), L.white, 5, 3);
      for (let i = 0; i <= 4; i++) { const t = i / 4; egg(b, [0, 0.16 * k + neck * t, 0.2 * k + Math.sin(t * 3.1) * 0.05 * k], [0.05 * k, 0.06 * k + neck * 0.1, 0.055 * k], C(i > 1 || body === head ? head : '#e8e4da'), L.white, 6, 4); }
      egg(b, [0, 0.2 * k + neck, 0.23 * k], [0.06 * k, 0.06 * k, 0.075 * k], C(head), L.white, 7, 4); egg(b, [0, 0.18 * k + neck, 0.32 * k], [0.03 * k, 0.014 * k, 0.06 * k], C(beak), L.white, 5, 3); });
    this.mesh = [bird('#9a948a', '#6f675c', '#1f5a3c', '#e0b030', 0.1, 1), bird('#8a6d4c', '#6b5238', '#7a5f42', '#c98a30', 0.1, 0.94), bird('#f4f3ee', '#ffffff', '#f4f3ee', '#e07a28', 0.42, 1.75)];
    this.birds = []; for (let i = 0; i < 18; i++) { const kind = i > 14 ? 2 : i % 2; let x, z; do { const a = R() * 6.283, q = Math.sqrt(R()) * 0.85, p = shore(a); x = LX + (p[0] - LX) * q; z = LZ + (p[1] - LZ) * q; } while (!inLake(x, z)); this.birds.push({ kind, x, z, yaw: R() * 6.28, v: 0.3, turn: 0, t: R() * 4, w: R() * 6 }); }
    // people at the water with bread, some with children
    this.people = []; let uid = 9000; for (const [a, small] of [[1.9, 0], [1.93, 1], [2.9, 0], [5.0, 0], [5.03, 1], [4.7, 0], [0.4, 0], [0.43, 1]]) { const [x, z] = shore(a, 1.25), to = shore(a); if (!grid.canStand(x, z, 0.2)) continue; const body = R() < 0.5 ? 'm' : 'f', ch = new Character(models[body], { body, skin: ['#f3d1b8', '#e8b896', '#d9a27c', '#a8744e'][Math.floor(R() * 4)], beard: false, patCol: '#ffffff', ...dress(R, body, 'stand'), prop: small ? null : R() < 0.5 ? 'bag' : 'phone' });
      Object.assign(ch, { uid: uid++, greetT: 0, far: 1e9, animAcc: 0, kind: 'static', pos: [x, grid.ground(x, z), z], yaw: Math.atan2(to[0] - x, to[1] - z) }); if (small) ch.scale = 0.7; ch.a.t = R() * 2; ch.play(small ? 'offer' : 'idle', 0.01); crowd.all.push(ch); this.people.push(ch); }
  }
  update(dt, player) {
    const [px, , pz] = player.pos; this.near = Math.hypot(px - LX, pz - LZ) < 125; if (!this.near) return; dt = Math.min(dt, 0.05); const R = this.R; this.quack = 0; if (this.feast > 0) this.feast -= dt; const hungry = this.feast > 0 || onLake(px + (LX - px) * 0.12, pz + (LZ - pz) * 0.5) || Math.hypot(px - LX, (pz - LZ) * 2.4) < 66;
    for (const b of this.birds) {
      b.t -= dt; b.w += dt * 3; const d = Math.hypot(px - b.x, pz - b.z), come = hungry && d < (this.feast > 0 ? 80 : 34); if (b.t <= 0) { b.t = 2 + R() * 4; b.turn = (R() - 0.5) * 0.9; b.go = 0.15 + R() * 0.45; }
      const want = come ? (d < 3.2 ? 0.05 : (b.kind === 2 ? 0.8 : 1.1) * (this.feast > 0 ? 2.2 : 1)) : b.go || 0.3; b.v += (want - b.v) * Math.min(1, dt * 1.5); const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw); let turn = b.turn;
      if (come) { let a = Math.atan2(px - b.x, pz - b.z) - b.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); turn = Math.max(-1.6, Math.min(1.6, a * 1.6)); }
      for (const o of this.birds) if (o !== b) { const x = o.x - b.x, z = o.z - b.z, q = Math.hypot(x, z), room = (b.kind === 2 || o.kind === 2) ? 1.1 : 0.62; if (q < room && q > 0.001) { b.x -= x / q * (room - q) * 0.5; b.z -= z / q * (room - q) * 0.5; } }
      if (!inLake(b.x + fx * 1.1, b.z + fz * 1.1)) { let a = Math.atan2(LX + (b.x - LX) * 0.6 - b.x, LZ - b.z) - b.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (!come) turn = Math.sign(a || 1) * 1.8; b.v = Math.min(b.v, come ? 0.02 : 0.25); }
      b.yaw += turn * dt; const nx = b.x + fx * b.v * dt, nz = b.z + fz * b.v * dt; if (inLake(nx, nz)) { b.x = nx; b.z = nz; } else if (!inLake(b.x, b.z)) { b.x += (LX - b.x) * dt * 0.05; b.z += (LZ - b.z) * dt * 0.3; if (Math.abs(b.x - GREEN.bridge.x) < 3.4) b.x += Math.sign(b.x - GREEN.bridge.x || 1) * dt; }
      if (come && d < 9 && b.kind < 2 && R() < dt * 0.28) this.quack = [b.x, b.z];
    }
    this.sayT -= dt; if (this.sayT <= 0) { this.sayT = 6 + R() * 4; const f = this.people.filter(q => q.far < 11 && !(q.scale < 1)); if (f.length) this.crowd.say(f[Math.floor(R() * f.length)], SAY); }
  }
  draw(r) { if (!this.near) return; const m = this.model; for (const b of this.birds) { const s = Math.sin(b.yaw), c = Math.cos(b.yaw); m[0] = c; m[2] = -s; m[5] = 1; m[8] = s; m[10] = c; m[12] = b.x; m[13] = 0.12 + Math.sin(b.w) * 0.012; m[14] = b.z; r.drawMesh(this.mesh[b.kind], m); } }
}
