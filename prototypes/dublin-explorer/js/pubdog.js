// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Crisps, a wheaten terrier: sleeps, rolled up, beside the stool of Mr. G. Breathes, dreams, and lifts the head when somebody strokes the fur.
import { Builder, C } from './builder.js';
import { L } from './textures.js';
import { rng } from './math.js';
import { mul, at, rx, ry, rz, pelts } from './animals.js';

const HEAD = [0.2, 0.075, 0.13], TAIL = [-0.03, 0.05, 0.2];
export class PubDog {
  constructor() { this.t = 0; this.up = 0; this.petT = 0; this.zT = 3; }
  /** The meshes are made when the first pub is opened. The dog lies around 0, 0. */
  build(r) {
    const { fur, e } = pelts(rng(1862)), mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; }, W = C('#a98553'), G = C('#9c7743'), D = C('#86632f'), P = C('#bfa170'), K = C('#17120f', 0.2), coat = [W, G, P, W, D], arc = [[2.5, 0.105], [3.3, 0.112], [4.1, 0.11], [4.9, 0.108], [5.7, 0.1], [6.35, 0.088]], ring = 0.165;
    const body = mesh(b => { // from the hips around the back to the chest
      for (const [a, q] of arc) { const c = [Math.sin(a) * ring, q * 0.86, Math.cos(a) * ring], l = [Math.cos(a) * -0.8, -0.35, Math.sin(a) * 0.8]; e(b, c, [q, q * 0.88, q], W); fur(b, c, [q, q * 0.88, q], 95, 0.062, 0.017, coat, l, d => d[1] > -0.75); }
      e(b, [0, 0.06, 0], [0.12, 0.06, 0.12], G); fur(b, [0, 0.06, 0], [0.12, 0.06, 0.12], 60, 0.05, 0.016, coat, [0.3, -0.4, 0.5], d => d[1] > 0);
      e(b, [-0.02, 0.05, 0.13], [0.09, 0.05, 0.06], G); fur(b, [-0.02, 0.05, 0.13], [0.09, 0.05, 0.06], 44, 0.045, 0.014, coat, [0.8, -0.4, 0.2]); // the thigh
      for (const [x, z, a] of [[0.12, 0.235, 0.5], [0.2, 0.25, 0.1]]) { e(b, [x, 0.03, z], [0.032, 0.029, 0.07], P, 10, 7); fur(b, [x, 0.034, z - 0.03], [0.034, 0.03, 0.06], 24, 0.03, 0.011, [P, W], [Math.sin(a), -0.4, 1]); }
      e(b, [0.06, 0.028, 0.16], [0.06, 0.026, 0.03], P, 10, 7); b.cyl(0.115, 0.115, 0.06, 0.155, 0.062, 0.058, 14, L.white, C('#a5242c')); });
    const head = open => mesh(b => { // looks along +z; the chin lies on the paws
      e(b, [0, 0.045, 0], [0.078, 0.072, 0.082], W); e(b, [0, 0.014, 0.085], [0.047, 0.042, 0.068], P); e(b, [0, 0.036, 0.15], [0.021, 0.016, 0.015], K, 10, 7);
      fur(b, [0, 0.045, -0.005], [0.078, 0.072, 0.082], 105, 0.048, 0.015, coat, [0, -0.45, -0.85], d => d[2] < 0.4); fur(b, [0, 0.008, 0.09], [0.047, 0.038, 0.06], 95, 0.05, 0.011, [P, W, P], [0, -0.85, 0.5], d => d[2] < 0.75 && d[1] < 0.75);
      for (const s of [-1, 1]) { if (open) { e(b, [s * 0.034, 0.062, 0.07], [0.0155, 0.017, 0.012], K, 10, 8); e(b, [s * 0.034 + 0.005, 0.069, 0.0805], [0.0042, 0.0045, 0.003], C('#ffffff', 0.6), 6, 5); } else e(b, [s * 0.036, 0.055, 0.0765], [0.018, 0.0042, 0.0055], K, 8, 5);
        e(b, [s * 0.075, 0.075, -0.002], [0.02, 0.03, 0.036], G, 10, 7); fur(b, [s * 0.082, 0.05, 0.004], [0.018, 0.045, 0.036], 40, 0.04, 0.012, [D, G], [s * 0.3, -1, 0.15]); }
      fur(b, [0, 0.088, 0.045], [0.05, 0.02, 0.03], 34, 0.036, 0.011, [P, W], [0, -0.35, 0.8], d => d[1] > -0.2); }); // a fringe over the eyes
    this.mesh = { body, shut: head(false), open: head(true), tail: mesh(b => { for (let i = 0; i < 5; i++) e(b, [0.02 + i * 0.03, 0, i * i * -0.002], [0.024, 0.02 - i * 0.002, 0.02 - i * 0.002], W, 8, 5); fur(b, [0.08, 0, -0.008], [0.09, 0.02, 0.02], 46, 0.045, 0.013, coat, [1, -0.1, 0.1]); }) };
  }
  pet() { this.petT = 4.5; }
  update(dt, room, p, tell) {
    const q = room.pup; if (!q) return; this.t += dt; this.petT = Math.max(0, this.petT - dt); this.up += ((this.petT > 0 ? 1 : 0) - this.up) * Math.min(1, dt * 4); q.far = Math.hypot(q.pos[0] - p[0], q.pos[2] - p[2]); this.zT -= dt; if (this.zT <= 0) { this.zT = 9; if (q.far < 5 && !this.petT) tell(q, 'Zzz …'); }
  }
  draw(r, room) {
    const q = room.pup; if (!q) return; if (!this.mesh) this.build(r); const M = this.mesh, breath = 1 + 0.022 * Math.sin(this.t * 1.9), u = this.up, m = mul(at(...q.pos), ry(q.yaw)), B = new Float32Array(m); B[5] *= breath; r.drawMesh(M.body, B);
    const dream = this.t % 17 < 1.2 ? Math.sin(this.t * 26) * 0.02 : 0; // the nose twitches in a dream
    r.drawMesh(u > 0.35 ? M.open : M.shut, mul(m, mul(at(HEAD[0], HEAD[1] + 0.085 * u + (breath - 1) * 0.12, HEAD[2]), mul(ry(0.15 + 0.35 * u + dream), mul(rx(0.1 - 0.42 * u), rz(-0.2 + 0.32 * u))))));
    r.drawMesh(M.tail, mul(m, mul(at(...TAIL), ry(-0.35 + u * Math.sin(this.t * 14) * 0.45)))); }
}
