// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Running: the pose of a runner, from an easy run (k = 0) to a sprint (k = 1). It is calculated from
// the angles of hip, knee and foot over one stride instead of the jog clip, whose runner bounced 25 cm
// at each step. The clip still gives the time in the stride and the small turns of hips and shoulders.
import { m4 } from './math.js';

const D = Math.PI / 180, STEP = 28 / 30; // seconds of one stride (two steps) in the jog clip
// one leg over a stride from landing to landing, in degrees: time, thigh forward, knee bent, toes down
const EASY = [[0, 24, 14, -8], [0.1, 12, 34, 0], [0.2, -6, 36, 8], [0.32, -24, 20, 46], [0.42, -20, 56, 78], [0.54, 6, 92, 84], [0.66, 32, 88, 48], [0.78, 42, 58, 12], [0.9, 34, 22, -10]];
const FAST = [[0, 27, 18, -3], [0.07, 14, 32, 2], [0.14, -5, 34, 14], [0.22, -30, 14, 56], [0.32, -26, 58, 92], [0.45, 6, 114, 104], [0.57, 44, 116, 66], [0.69, 66, 88, 22], [0.82, 56, 46, -2], [0.92, 38, 18, -10]];
const LEAVE = [0.32, 0.22]; // when the foot leaves the ground

/** A smooth closed curve through the rows of a table; c = column. */
function curve(T, p, c) {
  p -= Math.floor(p); const n = T.length; let i = n - 1; while (i > 0 && T[i][0] > p) i--;
  const at = j => { const q = ((j % n) + n) % n; return [T[q][0] + Math.floor(j / n), T[q][c]]; }, [a, b, d, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const h = d[0] - b[0], u = (p - b[0]) / h, s = (d[1] - a[1]) / (d[0] - a[0]) * h, t = (e[1] - b[1]) / (e[0] - b[0]) * h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * s + (3 * u2 - 2 * u3) * d[1] + (u3 - u2) * t;
}
const leg = (p, k, wide) => [1, 2, 3].map(c => (curve(EASY, p, c) * (1 - k) + curve(FAST, p, c) * k) * D * (c === 1 ? wide : 1));

/** How fast the jog clip has to play at v metres per second: a runner takes longer steps rather than many more. */
export const cadence = v => (1.2 + 0.105 * v) * STEP;
/** The way back: metres per second from the speed of the clip (for players in other browsers). */
export const paceOf = c => (c / STEP - 1.2) / 0.105;
/** 0 = easy run, 1 = sprint. */
export const effort = v => Math.max(0, Math.min(1, (v - 5) / 3.6));

function measure(m) { // the foot as it stands on the ground, from the pose the body was made in
  const inv = m4.create(), one = b => { m4.invert(inv, m.ibm.subarray(b * 16, b * 16 + 16)); return Float32Array.from(inv); }, o = {};
  for (const s of ['r', 'l']) { const foot = one(m.legs[s][2]), ball = one(m.bone('ball_' + s)); o[s] = { foot, ball, to: [0, 1, 2].map(i => ball[12 + i] - foot[12 + i]), high: foot[13] }; }
  return o;
}
const ROT = m4.create(), OUT = m4.create();
/** Turn a stored matrix about the x axis (toes down) and blend it into the world matrix of a bone. */
function turned(W, b, from, a, w, pos) {
  m4.fromRT(ROT, [Math.sin(a / 2), 0, 0, Math.cos(a / 2)], [0, 0, 0]); m4.mul(OUT, ROT, from); const i = b * 16;
  for (let c = 0; c < 12; c += 4) { let l = 0; for (let j = 0; j < 3; j++) { const v = W[i + c + j] = W[i + c + j] * (1 - w) + OUT[c + j] * w; l += v * v; } l = Math.sqrt(l) || 1; for (let j = 0; j < 3; j++) W[i + c + j] /= l; }
  for (let j = 0; j < 3; j++) W[i + 12 + j] += (pos[j] - W[i + 12 + j]) * w;
}

const spin = (axis, a) => { const q = [0, 0, 0, Math.cos(a / 2)]; q[axis] = Math.sin(a / 2); return m4.fromRT(m4.create(), q, [0, 0, 0]); }, times = (...l) => l.reduce((a, b) => m4.mul(m4.create(), a, b));
/** Back, shoulders, arms and head. Everything starts from the pose the body was made in (arms straight out to the sides), so that sleeves and shoulders do not twist. */
function upper(ch, m, W, t, k, w) {
  const B = m.asMade ||= m.meta.bones.map((_, b) => Float32Array.from(m4.invert(m4.create(), m.ibm.subarray(b * 16, b * 16 + 16)))), id = m.trunk ||= ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head', 'clavicle_l', 'clavicle_r'].map(m.bone);
  const add = (p, R, from, to, f = 1) => { const v = [0, 1, 2].map(i => (B[to][12 + i] - B[from][12 + i]) * f); return [0, 1, 2].map(i => p[i] + R[i] * v[0] + R[4 + i] * v[1] + R[8 + i] * v[2]); };
  const put = (b, R, pos) => { m4.mul(OUT, R, B[b]); const i = b * 16; for (let c = 0; c < 12; c += 4) { let l = 0; for (let n = 0; n < 3; n++) { const v = W[i + c + n] = W[i + c + n] * (1 - w) + OUT[c + n] * w; l += v * v; } l = Math.sqrt(l) || 1; for (let n = 0; n < 3; n++) W[i + c + n] /= l; } for (let n = 0; n < 3; n++) W[i + 12 + n] += (pos[n] - W[i + 12 + n]) * w; };
  const [pel, s1, s2, s3, neck, head, cl, cr] = id, swing = p => Math.cos((p + 0.5 - 0.68 + 0.02 * k) * Math.PI * 2), qr = swing(t + 0.5), yaw = (0.15 + 0.07 * k) * qr, lean = 0.1 + 0.16 * k;
  const back = [[s1, 0.3, 0.55], [s2, 0.65, 0.8], [s3, 1, 1]]; let P = [0, 1, 2].map(i => W[pel * 16 + 12 + i] + [0, 1, 2].reduce((v, c) => v + W[pel * 16 + c * 4 + i] * ch.local[s1 * 16 + 12 + c], 0)), R = null, last = 0;
  for (const [b, y, l] of back) { if (R) P = add(P, R, last, b); R = times(spin(1, yaw * y), spin(0, lean * l)); put(b, R, P); last = b; }
  const N = add(P, R, s3, neck), RN = times(spin(1, yaw * 0.45), spin(0, lean * 0.75)); put(neck, RN, N); put(head, times(spin(1, yaw * 0.12), spin(0, 0.03)), add(N, RN, neck, head));
  for (const s of ['l', 'r']) { // arms swing from the shoulder against the legs; elbows bent, hands between hip and chest
    const side = s === 'r' ? -1 : 1, q = s === 'r' ? qr : swing(t), c = s === 'r' ? cr : cl, [a, e, h] = m.arms[s], up = (-14 + (27 + 13 * k) * q) * D + lean, bend = (88 + (9 + 9 * k) * q) * D, inn = side * (0.16 + 0.2 * Math.max(0, q));
    const RC = times(R, spin(1, -side * 0.1 * q), spin(2, -side * 0.14)), C = add(P, R, s3, c), A = add(C, RC, c, a, m.narrow[a]), out = spin(2, -side * (Math.PI / 2 - 0.17)), RA = times(R, spin(0, -up), spin(1, -inn * 0.4), out), E = add(A, RA, a, e), RL = times(R, spin(0, -up), spin(1, -inn), spin(0, -bend), out);
    put(c, RC, C); put(a, RA, A); put(e, RL, E); put(h, RL, add(E, RL, e, h));
  }
}

/** Change the pose of a Character that plays the jog clip. w = how much of it (0..1), v = metres per second. */
export function runPose(ch, v, w) {
  const k = effort(v), wide = Math.max(0.55, Math.min(1, 0.28 + 0.144 * v)); // joggers take smaller steps
  const m = ch.m, W = ch.world, G = m.ground ||= measure(m), t = (ch.cur.clip === 'jog' ? ch.cur : ch.a).t / STEP, at = b => [W[b * 16 + 12], W[b * 16 + 13], W[b * 16 + 14]];
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), [h, n, f] = m.legs.r.map(at), l1 = far(h, n), l2 = far(n, f), off = LEAVE[0] * (1 - k) + LEAVE[1] * k;
  const lift = (g, a) => g.high + Math.max(0, Math.sin(a)) * g.to[2] - Math.max(0, 1 - Math.cos(a)) * g.high * 0.6; // heel up, ball of the foot on the ground
  // how high the hips are: carried by the leg on the ground, a short flight between two steps
  const stand = p => { const [a, b, c] = leg(p, k, wide); return Math.cos(a) * l1 + Math.cos(b - a) * l2 + lift(G.r, c); };
  const half = (t % 0.5 + 0.5) % 0.5; let hip; if (half < off) hip = stand(half); else { const u = (half - off) / (0.5 - off), s = u * u * (3 - 2 * u); hip = stand(off) * (1 - s) + stand(0) * s + u * (1 - u) * 4 * (0.02 + 0.012 * k); }
  const P = m.pelvis, dy = (hip - (W[m.legs.r[0] * 16 + 13] + W[m.legs.l[0] * 16 + 13]) / 2) * w; for (let b = 0; b < m.nb; b++) W[b * 16 + 13] += dy;
  upper(ch, m, W, t, k, w); for (let b = 0; b < m.nb; b++) ch.skin(b);
  for (const s of ['l', 'r']) {
    const side = s === 'r' ? -1 : 1, p = t + (s === 'r' ? 0.5 : 0), [a, b, c] = leg(p, k, wide), H = at(m.legs[s][0]), F = at(m.legs[s][2]), g = G[s], ground = p - Math.floor(p) < off;
    const to = [side * 0.055, H[1] - Math.cos(a) * l1 - Math.cos(b - a) * l2, H[2] + Math.sin(a) * l1 - Math.sin(b - a) * l2]; if (ground) to[1] = lift(g, c); // no floating, no sinking
    ch.reach(m.legs[s], to.map((v, i) => F[i] + (v - F[i]) * w), [side * 0.08, 0.1, 1]);
    const foot = m.legs[s][2], A = at(foot), co = Math.cos(c), si = Math.sin(c), ball = [A[0] + g.to[0], A[1] + g.to[1] * co - g.to[2] * si, A[2] + g.to[1] * si + g.to[2] * co];
    turned(W, foot, g.foot, c, w, A); turned(W, m.bone('ball_' + s), g.ball, ground && c > 0 ? 0 : c * 0.8, w, ball); ch.skin(foot); ch.skin(m.bone('ball_' + s));
  }
}
