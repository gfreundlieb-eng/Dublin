// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Biscuit the dog, who follows the player and understands English, gulls on the quays that fly up and like chips, and
// seals in the bay. Own seeded random numbers; S.dogHome = the dog stays with Tadhg.
import { Builder, C } from './builder.js';
import { L } from './textures.js';
import { rng } from './math.js';
import { BAY } from './layout.js';

const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
/** a * b for 4x4 matrices in columns. */
export const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
export const at = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
export const rx = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
export const ry = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
export const rz = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
const ORDERS = [['sit', '🪑', 'Sit!', 'Sitz!'], ['paw', '🐾', 'Give me your paw!', 'Gib Pfötchen!'], ['roll', '🔄', 'Roll over!', 'Roll dich!'], ['fetch', '🪵', 'Fetch the stick!', 'Hol den Stock!'], ['good', '❤️', "Who's a good boy?", 'Wer ist ein braver Hund?'], ['home', '🏠', 'Go home to Tadhg!', 'Geh heim zu Tadhg!']];

/** What a furry animal is built with: fur and smooth eggs. */
export const pelts = R => {
  // rough fur: short, bent tufts all over an egg, combed backwards and down. n = how many, l = how long, w = how wide
  const fur = (b, c, q, n, l, w, cols, lie = [0, -0.55, -0.75], keep = () => true) => { n = Math.round(n * 1.9); w *= 0.62; for (let i = 0; i < n; i++) { const y = 1 - (i + 0.5) / n * 2, a = i * 2.39996, r = Math.sqrt(1 - y * y), d = [Math.sin(a) * r, y, Math.cos(a) * r]; if (!keep(d)) continue; const p = d.map((v, k) => c[k] + v * q[k] * 0.93), e = d.map((v, k) => v / q[k]), el = Math.hypot(...e), N = e.map(v => v / el), k0 = 0.75 + 0.5 * R(), dn = lie[0] * N[0] + lie[1] * N[1] + lie[2] * N[2], F = lie.map((v, k) => v - N[k] * dn + (R() - 0.5) * 0.5), fl = Math.hypot(...F) || 1, f = F.map(v => v / fl), s = [N[1] * f[2] - N[2] * f[1], N[2] * f[0] - N[0] * f[2], N[0] * f[1] - N[1] * f[0]], at = (t, u, h) => p.map((v, k) => v + f[k] * l * k0 * t + s[k] * w * u + N[k] * h * l), col = cols[i % cols.length], lit = N.map((v, k) => v * 0.8 + f[k] * 0.3);
    const way = u => N.map((v, k) => v * 0.9 + s[k] * u * 0.3 + f[k] * 0.12), put = (t, u, h) => b.v(at(t, u, h), way(u), [0.5, 0.5], L.white, col), A = put(0, 0, 0.1), B = put(0, 1, 0), O = put(0, -1, 0), M = put(0.5, 0.95, 0.12), Q = put(0.5, -0.95, 0.12), D = put(0.5, 0, 0.26), T = put(1, 0, 0.08); b.cur.idx.push(A, M, B, A, D, M, O, D, A, O, Q, D, D, T, M, Q, T, D); b.tris += 6; } };
  /** An egg with a smooth skin. */
  const e = (b, c, q, col, n = 14, m = 9) => { const w = n + 1, i0 = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, t = j / m * Math.PI, d = [Math.sin(a) * Math.sin(t), -Math.cos(t), Math.cos(a) * Math.sin(t)], g = d.map((v, k) => v / q[k]), l = Math.hypot(...g); i0.push(b.v(d.map((v, k) => c[k] + v * q[k]), g.map(v => v / l), [0.5, 0.5], L.white, col)); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * w + i; b.cur.idx.push(i0[a], i0[a + 1], i0[a + w + 1], i0[a], i0[a + w + 1], i0[a + w]); b.tris += 2; } };
  return { fur, e };
};

/** The parts of a dog, 45 cm at the shoulder. cols = coat, dark, light, white, nose and eyes. */
export function hound(mesh, { fur, e }, [brown, dark, gold, white, black], collar = '#1f6b3a') {
  return { body: mesh(b => { e(b, [0, 0.37, -0.02], [0.105, 0.115, 0.25], brown); e(b, [0, 0.36, 0.15], [0.112, 0.13, 0.13], brown); e(b, [0, 0.33, 0.2], [0.085, 0.1, 0.1], white); e(b, [0, 0.38, -0.2], [0.1, 0.11, 0.11], brown); e(b, [0, 0.46, 0.24], [0.07, 0.11, 0.075], brown); e(b, [0, 0.44, 0.275], [0.055, 0.1, 0.06], white); fur(b, [0, 0.37, -0.02], [0.105, 0.115, 0.25], 230, 0.07, 0.015, [brown, gold, brown, dark]); fur(b, [0, 0.38, -0.2], [0.1, 0.11, 0.11], 130, 0.065, 0.015, [brown, gold, brown]); fur(b, [0, 0.36, 0.15], [0.112, 0.13, 0.13], 110, 0.07, 0.017, [brown, gold, gold]); fur(b, [0, 0.32, 0.2], [0.085, 0.11, 0.1], 110, 0.055, 0.014, [white], [0, -1, 0.1], d => d[2] > 0.35); fur(b, [0, 0.47, 0.24], [0.07, 0.11, 0.075], 60, 0.055, 0.015, [brown, gold]); b.cyl(0, 0.245, 0.462, 0.49, 0.097, 0.093, 18, L.white, C(collar)); e(b, [0, 0.452, 0.342], [0.014, 0.016, 0.004], C('#d9b25a', 0.4), 10, 6); }),
      head: mesh(b => { e(b, [0, 0.03, 0.03], [0.08, 0.077, 0.09], brown); e(b, [0, -0.002, 0.115], [0.043, 0.038, 0.072], white); e(b, [0, 0.055, 0.075], [0.02, 0.05, 0.05], white, 10, 6); e(b, [0, 0.02, 0.186], [0.021, 0.017, 0.016], black, 10, 7); fur(b, [0, 0.03, 0.02], [0.08, 0.077, 0.088], 90, 0.05, 0.014, [brown, gold, brown], [0, -0.3, -0.9], d => d[2] < 0.45); fur(b, [0, -0.004, 0.12], [0.043, 0.036, 0.062], 80, 0.04, 0.009, [white], [0, -0.9, 0.25], d => d[2] < 0.86); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) e(b, [s * (0.026 + i * 0.008), 0.069 + 0.004 * (i % 2), 0.1 - i * 0.006], [0.007, 0.007, 0.016], gold, 6, 5); for (let i = 0; i < 5; i++) e(b, [(i - 2) * 0.013, 0.105 + 0.008 * (i % 2), 0.045 + 0.01 * (i % 3)], [0.01, 0.02, 0.018], gold, 6, 5); for (const s of [-1, 1]) { e(b, [s * 0.034, 0.045, 0.1], [0.0155, 0.017, 0.012], black, 10, 8); e(b, [s * 0.034 + 0.005, 0.052, 0.1105], [0.0042, 0.0045, 0.003], C('#ffffff', 0.6), 6, 5); e(b, [s * 0.072, 0.088, 0.015], [0.026, 0.02, 0.034], dark, 10, 6); e(b, [s * 0.088, 0.052, 0.034], [0.014, 0.046, 0.034], dark, 10, 6); fur(b, [s * 0.088, 0.05, 0.032], [0.016, 0.046, 0.034], 26, 0.034, 0.011, [dark, brown], [0, -1, 0.1]); } }),
      leg: mesh(b => { e(b, [0, -0.06, 0], [0.042, 0.1, 0.055], brown, 10, 7); e(b, [0, -0.18, 0.005], [0.024, 0.1, 0.028], brown, 8, 6); e(b, [0, -0.275, 0.018], [0.03, 0.03, 0.042], white, 8, 6); fur(b, [0, -0.09, 0], [0.036, 0.13, 0.045], 48, 0.05, 0.013, [brown, gold], [0, -1, -0.2]); fur(b, [0, -0.215, 0.006], [0.024, 0.06, 0.028], 26, 0.034, 0.011, [gold, white], [0, -1, -0.1]); }), tail: mesh(b => { for (let i = 0; i < 6; i++) e(b, [0, 0.02 + i * 0.034, -0.02 - i * 0.02 + i * i * 0.004], [0.022 - i * 0.002, 0.03, 0.024 - i * 0.002], brown, 8, 5); fur(b, [0, 0.1, -0.055], [0.022, 0.1, 0.035], 44, 0.055, 0.013, [brown, gold], [0, 0.6, -0.9]); }), stick: mesh(b => { e(b, [0, 0, 0], [0.17, 0.013, 0.013], dark, 6, 8); }) };
}
/** Draws a dog; d = { pos, yaw, v, step, sit, act, t, has }. */
export function poseHound(r, D, d, time) {
  const run = Math.min(1, d.v / 5), go = Math.min(1, d.v / 1.2), s = d.step, sit = d.sit, roll = d.act === 'roll' ? Math.min(1, d.t / 1.8) : 0, rl = roll * roll * (3 - 2 * roll) * 6.283, bob = Math.abs(Math.sin(s)) * (0.012 + 0.05 * run) * go, wag = Math.sin(time * (d.act === 'good' ? 22 : 13)) * (0.35 + 0.4 * sit);
  let m = mul(at(d.pos[0], d.pos[1] + bob - Math.sin(Math.min(Math.PI, rl / 2)) * 0.13, d.pos[2]), ry(d.yaw)); if (roll) m = mul(m, mul(at(0, 0.3, 0), mul(rz(rl), at(0, -0.3, 0)))); const B = mul(m, mul(at(0, 0.32 - 0.2 * sit, -0.2), mul(rx(-0.62 * sit + Math.sin(s) * 0.09 * run), at(0, -0.32, 0.2)))); r.drawMesh(D.body, B);
  const nod = Math.sin(time * 2) * 0.04 + (d.has ? 0.1 : 0), H = mul(B, mul(at(0, 0.55, 0.27), mul(rx(0.62 * sit + nod - 0.1), rz(d.act === 'good' || d.act === 'paw' ? 0.28 : Math.sin(time * 0.7) * 0.1)))); r.drawMesh(D.head, H); if (d.has) r.drawMesh(D.stick, mul(H, at(0, -0.03, 0.15)));
  for (const [i, [x, z, f]] of [[0.062, 0.17, 0], [-0.062, 0.17, 0.5], [0.062, -0.2, 0.55], [-0.062, -0.2, 0.05]].entries()) { const front = i < 2; let a = Math.sin(s + f * Math.PI * 2 * (1 - run * 0.5) + (front ? 0 : run * 1.6)) * (0.42 + 0.35 * run) * go; if (sit) a = a * (1 - sit) + (front ? 0.62 : -1.0) * sit; if (d.act === 'paw' && i === 1) a = -0.95 + Math.sin(time * 5) * 0.08; if (roll && roll < 1) a = (front ? -0.8 : 0.8); r.drawMesh(D.leg, mul(B, mul(at(x, 0.31, z), rx(a)))); }
  r.drawMesh(D.tail, mul(B, mul(at(0, 0.42, -0.29), mul(rz(wag), rx(-0.5 + 0.2 * run)))));
}
export class Animals {
  constructor({ r, grid, sound }) {
    this.grid = grid; this.sound = sound; const R = this.R = rng(1957), mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; }, brown = C('#a9723d'), dark = C('#a26c3a'), gold = C('#ae7640'), white = C('#efe6d6'), black = C('#17130f', 0.1), cream = C('#d9b98c');
    const { fur, e } = pelts(R);
    // the dog, 45 cm at the shoulder, looks along +z; the legs hang from their joint, head and tail turn at theirs
    this.dog = hound(mesh, { fur, e }, [brown, dark, gold, white, black]);
    this.d = { pos: [0, 0, 0], yaw: 0, v: 0, step: 0, sit: 0, act: null, t: 0, idle: 0, on: false }; this.trail = [];
    // gulls: standing they have folded wings, flying two that beat
    const gull = (b, open) => { e(b, [0, 0.19, 0], [0.075, 0.075, 0.17], C('#f3f3ef')); e(b, [0, 0.29, 0.12], [0.05, 0.052, 0.06], C('#f8f8f4'), 10, 7); e(b, [0, 0.24, 0.1], [0.045, 0.07, 0.05], C('#f3f3ef'), 10, 6); e(b, [0, 0.28, 0.2], [0.014, 0.014, 0.045], C('#e8b32a'), 8, 5); for (const s of [-1, 1]) { e(b, [s * 0.04, 0.305, 0.145], [0.008, 0.009, 0.008], black, 6, 4); if (!open) { e(b, [s * 0.062, 0.21, -0.03], [0.03, 0.06, 0.17], C('#a9b2ba'), 10, 6); e(b, [s * 0.035, 0.21, -0.2], [0.018, 0.02, 0.09], black, 8, 4); b.cyl(s * 0.03, 0.01, 0, 0.13, 0.007, 0.007, 5, L.white, C('#e2a08c')); e(b, [s * 0.03, 0.008, 0.03], [0.022, 0.007, 0.035], C('#e2a08c'), 6, 4); } } if (open) e(b, [0, 0.19, -0.2], [0.06, 0.012, 0.09], C('#f8f8f4'), 8, 4); };
    this.gull = [mesh(b => gull(b, false)), mesh(b => gull(b, true)), mesh(b => { for (let i = 0; i < 6; i++) e(b, [0.1 + i * 0.1, 0, -0.02 - i * i * 0.006], [0.075, 0.012, 0.085 - i * 0.009], i > 4 ? black : C('#a9b2ba'), 8, 5); })];
    this.gulls = []; const put = (x, z, n, far) => { for (let i = 0; i < n; i++) { const p = grid.nearestWalkable(x + (R() - 0.5) * far, z + (R() - 0.5) * far, 5); if (p) this.gulls.push({ home: [p[0], grid.ground(...p), p[1]], pos: [p[0], grid.ground(...p), p[1]], yaw: R() * 6.28, fly: 0, t: R() * 4, peck: 0, w: R() * 6, r: 5 + R() * 6, a: R() * 6.28 }); } };
    put(-20, 24, 4, 16); put(22, -20, 3, 14); put(-130, 100, 4, 18); put(-170, 56, 3, 16); put(250, -66, 5, 22); put(445, 320, 5, 26); put(-20, 250, 2, 14); put(-60, 200, 3, 16); put(-330, 118, 3, 14);
    // seals: only head and back come out of the water
    this.seal = mesh(b => { e(b, [0, 0.05, 0], [0.13, 0.17, 0.15], C('#5e6068')); e(b, [0, 0.03, 0.13], [0.075, 0.06, 0.07], C('#7d7f86')); e(b, [0, 0.055, 0.195], [0.022, 0.016, 0.014], black, 8, 5); for (const s of [-1, 1]) e(b, [s * 0.06, 0.1, 0.112], [0.022, 0.024, 0.018], black, 8, 6); e(b, [0, -0.13, -0.3], [0.2, 0.17, 0.42], C('#55575f')); });
    this.seals = [[482, 301], [485.5, 311], [492, 297], [489, 320], [498, 308]].map(([x, z], i) => ({ x, z, x0: x, z0: z, yaw: -1.5, up: i % 2, t: 2 + i * 1.7, w: i })); this.biteT = 40;
  }
  /** Is the dog in the city? 'lost' = waiting to be found, true = with the player. */
  mode() { const s = this.ui.S(), f = s.friends?.tadhg; return !f || !f.n ? null : f.n === 1 && !f.item ? 'lost' : s.dogHome ? null : true; }
  near(p) { return this.d.on === true && !this.d.act && Math.hypot(this.d.pos[0] - p[0], this.d.pos[2] - p[2]) < 2.6; }
  order(k) { const d = this.d, p = this.ui.player(); if (k === 'home') { this.ui.S().dogHome = 1; this.ui.save(); this.ui.toast('Biscuit runs home. Talk to Tadhg when you want him back.'); this.sound.play('bark', 0.7); return; } d.act = k; d.t = 0; this.sound.play('bark', 0.7, { rate: 0.95 + this.R() * 0.15 }); if (k === 'fetch') { const a = p.yaw; let q = null; for (let i = 11; i > 2 && !q; i--) { const x = p.pos[0] + Math.sin(a) * i, z = p.pos[2] + Math.cos(a) * i; let ok = true; for (let j = 1; j <= i * 2; j++) if (!this.grid.canStand(p.pos[0] + Math.sin(a) * j / 2, p.pos[2] + Math.cos(a) * j / 2, 0.25)) { ok = false; break; } if (ok) q = [x, this.grid.ground(x, z), z]; } if (!q) { d.act = 'sit'; return this.ui.toast('There is no room here to throw a stick.'); } d.to = q; d.from = [p.pos[0], p.pos[1] + 1.3, p.pos[2]]; d.has = false; p.play?.('wave', 0.15); } if (k === 'paw' || k === 'good' || k === 'sit') d.look = p; this.ui.did('dog'); }
  /** The card with the words Biscuit knows. */
  open() { const { openModal, head, esc, easy, closeModal, canSpeak, say } = this.ui; openModal(`${head('🐕', 'Biscuit', 'He understands English!')}<div class="body"><p>What do you say to him?</p><div class="ans">${ORDERS.map(([k, i, t, de]) => `<button data-d="${k}">${i} ${esc(t)}${easy() ? ` <span class="de">${esc(de)}</span>` : ''}</button>`).join('')}</div></div>`, c => c.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { closeModal(); if (canSpeak()) say(ORDERS.find(o => o[0] === b.dataset.d)[2], { body: this.ui.S().look.body }); this.order(b.dataset.d); })); }
  update(dt, player, room, riding) {
    dt = Math.min(dt, 0.06); this.time = (this.time || 0) + dt; this.runDog(dt, player, room || riding); const p = player.pos, R = this.R; if (room) return;
    for (const g of this.gulls) {
      const d = Math.hypot(g.home[0] - p[0], g.home[2] - p[2]); g.far = d; if (d > 90) continue; g.w += dt * 9; g.t -= dt;
      if (!g.fly) { if (g.t <= 0) { g.t = 1 + R() * 3.5; g.peck = R() < 0.35 ? 1 : 0; if (!g.peck) g.to = g.yaw + (R() - 0.5) * 2.4; } g.peck = Math.max(0, g.peck - dt * 1.3); if (g.to !== undefined) g.yaw += turn(g.to - g.yaw) * Math.min(1, dt * 5); const q = Math.min(d, this.d.on === true ? Math.hypot(this.d.pos[0] - g.pos[0], this.d.pos[2] - g.pos[2]) * 0.8 : 99); if (q < 2.6) { g.fly = 0.001; g.stay = 7 + R() * 6; g.a = Math.atan2(g.pos[0] - p[0], g.pos[2] - p[2]); g.c = [g.pos[0], g.pos[2]]; if (R() < 0.6) this.sound.play('gull', 0.4, { at: [g.pos[0], g.pos[2]], end: 50, rate: 1.05 }); } }
      else { g.fly += dt; const k = Math.min(1, g.fly / 2.2), back = g.fly > g.stay ? Math.min(1, (g.fly - g.stay) / 2.6) : 0; if (back >= 1 && d > 3.4) { g.fly = 0; g.pos = [...g.home]; g.t = 1; continue; } g.a += dt * 0.85; const e = back >= 1 ? 0.3 : 1 - back, s = k * k * (3 - 2 * k) * e, x = g.home[0] + Math.sin(g.a) * g.r * s, z = g.home[2] + Math.cos(g.a) * g.r * s, y = g.home[1] + (3.2 + g.r * 0.45) * s; const vx = x - g.pos[0], vz = z - g.pos[2]; if (Math.hypot(vx, vz) > 0.002) g.yaw += turn(Math.atan2(vx, vz) - g.yaw) * Math.min(1, dt * 7); g.pos = [x, y, z]; }
    }
    // now and then one of them wants the player's lunch
    this.biteT -= dt; if (this.biteT <= 0 && !riding) { const g = this.gulls.find(q => q.far < 14 && !q.fly); if (g) { this.biteT = 150 + R() * 120; g.dive = 1; g.fly = 0.001; g.stay = 5; this.sound.play('gull', 0.7); this.ui.toast(['🐦 Watch out! That gull is looking at your sandwich!', "🐦 A gull has stolen somebody's chips! Never feed them.", '🐦 “Mine! Mine!” The gulls of Dublin are always hungry.'][Math.floor(R() * 3)]); } else this.biteT = 6; }
    this.bay = Math.hypot(p[0] - 480, p[2] - 312) < 90; if (this.bay) for (const s of this.seals) { s.t -= dt; s.w += dt; if (s.t <= 0) { s.up = s.up ? 0 : 1; s.t = s.up ? 7 + R() * 9 : 3 + R() * 4; if (s.up) { s.x = s.x0 + (R() - 0.5) * 4; s.z = s.z0 + (R() - 0.5) * 4; } } s.h = (s.h || 0) + (s.up - (s.h || 0)) * Math.min(1, dt * 1.6); s.yaw += turn(Math.atan2(p[0] - s.x, p[2] - s.z) - s.yaw) * Math.min(1, dt * 1.5); }
  }
  runDog(dt, player, hidden) {
    const d = this.d, m = this.mode(), p = player.pos; if (m !== d.on) { d.on = m; d.act = null; this.trail = []; if (m === true) d.pos = [...d.pos]; } if (!m) return; d.hidden = hidden && m === true; d.t += dt;
    if (m === 'lost') { const q = this.grid.nearestWalkable(...this.ui.lostAt(), 5); d.pos = [q[0], this.grid.ground(...q), q[1]]; d.yaw += turn(Math.atan2(p[0] - d.pos[0], p[2] - d.pos[2]) - d.yaw) * Math.min(1, dt * 3); d.sit += (1 - d.sit) * Math.min(1, dt * 4); d.v = 0; return; }
    const far = Math.hypot(p[0] - d.pos[0], p[2] - d.pos[2]); if (hidden || far > 22) { const a = player.yaw + 2.5, x = p[0] + Math.sin(a) * 1.1, z = p[2] + Math.cos(a) * 1.1, ok = !hidden && this.grid.canStand(x, z, 0.2); d.pos = ok ? [x, this.grid.ground(x, z), z] : [...p]; this.trail = []; d.yaw = player.yaw; if (hidden) return; }
    // he runs along the way the player has gone, so he never has to find his own through a wall
    const T = this.trail, l = T[T.length - 1]; if (!l || Math.hypot(l[0] - p[0], l[1] - p[2]) > 0.35) { T.push([p[0], p[2]]); if (T.length > 120) T.shift(); } let goal = null, want = 0, sit = 0;
    if (d.act === 'fetch') { if (!d.has) { goal = [d.to[0], d.to[2]]; want = d.t > 0.7 ? 6.5 : 0; if (Math.hypot(goal[0] - d.pos[0], goal[1] - d.pos[2]) < 0.35) { d.has = true; this.sound.play('bark', 0.6, { rate: 1.1 }); } } else { goal = [p[0], p[2]]; want = 5.5; if (far < 1.3) { d.act = 'sit'; d.t = 0; d.has = false; this.ui.toast('🐕 Good boy! Biscuit has brought the stick back.'); } } if (d.t > 14) { d.act = null; d.has = false; } }
    else if (d.act) { sit = d.act === 'roll' ? 0 : 1; if (d.t > (d.act === 'sit' ? 8 : 3.2) || far > 3.6) d.act = null; }
    else { while (T.length > 1 && Math.hypot(T[0][0] - d.pos[0], T[0][1] - d.pos[2]) < 0.45) T.shift(); if (far > 1.7) { goal = T[0] || [p[0], p[2]]; want = Math.min(8.5, 1 + (far - 1.3) * 2.6); d.idle = 0; } else { d.idle += dt; sit = d.idle > 2.5 ? 1 : 0; } }
    if (!goal && far < 0.6 && !d.act) { let k = 0; for (; k < 8; k++) { const a = player.yaw + 1.6 + k * 0.8, x = p[0] + Math.sin(a), z = p[2] + Math.cos(a); if (this.grid.canStand(x, z, 0.2)) { goal = [x, z]; want = 1.4; sit = 0; break; } } }
    if (goal && d.sit > 0.4) want = 0; d.v += (want - d.v) * Math.min(1, dt * (want < d.v ? 9 : 5)); d.sit += (sit - d.sit) * Math.min(1, dt * 6); let face = d.act && d.act !== 'fetch' || d.idle > 1 ? Math.atan2(p[0] - d.pos[0], p[2] - d.pos[2]) : null;
    if (goal && d.v > 0.05) { const x = goal[0] - d.pos[0], z = goal[1] - d.pos[2], q = Math.hypot(x, z) || 1, s = Math.min(q, d.v * dt); d.pos[0] += x / q * s; d.pos[2] += z / q * s; face = Math.atan2(x, z); } if (face !== null) d.yaw += turn(face - d.yaw) * Math.min(1, dt * 9); const y = this.grid.ground(d.pos[0], d.pos[2]); d.pos[1] += (y - d.pos[1]) * Math.min(1, dt * 14); d.step += dt * (4 + d.v * 2.6);
  }
  /** One gull in the air; flap = angle of the wings. */
  bird(r, x, y, z, yaw, f) { const m = mul(at(x, y, z), ry(yaw)), w = mul(m, at(0.03, 0.22, 0.02)); r.drawMesh(this.gull[1], m); r.drawMesh(this.gull[2], mul(w, rz(f))); r.drawMesh(this.gull[2], mul(mul(m, at(-0.03, 0.22, 0.02)), mul(ry(Math.PI), mul(rz(f), FLIP)))); }
  /** A piece of the dog at its joint. */
  draw(r, cam) {
    const d = this.d, D = this.dog; if (d.on && !d.hidden && Math.hypot(d.pos[0] - cam[0], d.pos[2] - cam[2]) < 70) {
      poseHound(r, D, d, this.time);
      if (d.act === 'fetch' && !d.has) { const u = Math.min(1, d.t / 0.9), q = [0, 1, 2].map(i => d.from[i] + (d.to[i] - d.from[i]) * u); q[1] += Math.sin(u * Math.PI) * 1.8 + 0.03; r.drawMesh(D.stick, mul(at(...q), mul(ry(d.yaw), rz(u < 1 ? d.t * 14 : 0)))); }
    }
    for (const g of this.gulls) { if (g.far === undefined || g.far > 85) continue; const m = mul(at(...g.pos), ry(g.yaw)); if (!g.fly) { r.drawMesh(this.gull[0], g.peck > 0 ? mul(m, mul(at(0, 0.12, 0), mul(rx(Math.sin(g.peck * Math.PI) * 0.75), at(0, -0.12, 0)))) : m); continue; } r.drawMesh(this.gull[1], m); const f = Math.sin(g.w * (g.fly < 2 ? 1.5 : 0.9)) * (g.fly < 2 || g.fly > g.stay ? 0.65 : 0.25) + 0.1, w = mul(m, at(0.03, 0.22, 0.02)); r.drawMesh(this.gull[2], mul(w, rz(f))); r.drawMesh(this.gull[2], mul(mul(m, at(-0.03, 0.22, 0.02)), mul(ry(Math.PI), mul(rz(f), FLIP)))); }
    if (this.bay) for (const s of this.seals) if (s.h > 0.03) r.drawMesh(this.seal, mul(mul(at(s.x, BAY.sea + 0.13 - 0.85 * (1 - s.h) + Math.sin(s.w * 1.3) * 0.04, s.z), ry(s.yaw)), BIG));
  }
}
const BIG = new Float32Array([1.45, 0, 0, 0, 0, 1.45, 0, 0, 0, 0, 1.45, 0, 0, 0, 0, 1]);
const FLIP = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1]); // the left wing is the right one, turned and mirrored
