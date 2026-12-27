// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Loose movement: what people do with their hips, shoulders and arms while they walk and stand. In the walk clip the
// hips hardly turn and the arms stay bent; in the idle clip the hips do not move at all. This comes on top of the clips.
import { m4 } from './math.js';

const D = Math.PI / 180, ROT = m4.create(), OUT = m4.create(), TAU = Math.PI * 2;
const WALK = 40 / 30; // seconds of one stride (two steps) in the walk clip; the left foot is in front at 0
const near = (v, to, q) => v + (to - v) * q, clamp = (v, a) => Math.max(-a, Math.min(a, v));

/** The bones that hang on a bone, with the bone itself. */
function tree(m, name) {
  const all = m.trees ||= {}; if (all[name]) return all[name];
  const l = all[name] = [m.bone(name)]; for (let b = 0; b < m.nb; b++) if (l.includes(m.parents[b])) l.push(b); return l;
}
/** Turn a part of the body about its joint: x = forward, y = to the left, z = the left side goes up (small angles, radians). */
function turn(ch, name, x, y, z) {
  const W = ch.world, l = tree(ch.m, name), i = l[0] * 16, p = [W[i + 12], W[i + 13], W[i + 14]], a = [x / 2, y / 2, z / 2], w = Math.sqrt(Math.max(0, 1 - a[0] * a[0] - a[1] * a[1] - a[2] * a[2]));
  m4.fromRT(ROT, [a[0], a[1], a[2], w], [0, 0, 0]);
  for (const b of l) { const M = W.subarray(b * 16, b * 16 + 16); M[12] -= p[0]; M[13] -= p[1]; M[14] -= p[2]; m4.mul(OUT, ROT, M); M.set(OUT); M[12] += p[0]; M[13] += p[1]; M[14] += p[2]; }
}
/** Which leg carries the weight: -1 right, 1 left, changed every few seconds. */
function weight(S, dt) {
  S.wait -= dt; if (S.wait < 0) { S.n = (S.n + 0.618) % 1; S.wait = 4.5 + 5 * S.n; S.from = S.s; S.to = -Math.sign(S.to) * (0.6 + 0.4 * S.n); S.u = 0; }
  S.u = Math.min(1, S.u + dt / 1.5); const u = S.u; return S.s = S.from + (S.to - S.from) * u * u * u * (10 - 15 * u + 6 * u * u);
}
/** How the body answers when it gets faster, slower or changes direction: a soft spring that swings past a little. */
function inertia(ch, S, dt, gait) {
  if (dt <= 0) return; const P = ch.pos, c = Math.cos(ch.yaw), s = Math.sin(ch.yaw); if (!S.p) { S.p = [P[0], P[2]]; S.yaw = ch.yaw; }
  const vx = (P[0] - S.p[0]) / dt, vz = (P[2] - S.p[1]) / dt; let dy = ch.yaw - S.yaw; dy -= Math.round(dy / TAU) * TAU; S.p = [P[0], P[2]]; S.yaw = ch.yaw;
  const v = vx * s + vz * c; if (Math.abs(v) > 15) { S.v = S.lean = S.dl = S.bank = S.db = S.spin = 0; return; } // put somewhere else
  const was = S.v; S.v = near(S.v, v, Math.min(1, dt * 9)); const acc = (S.v - was) / dt; S.spin = near(S.spin, dy / dt, Math.min(1, dt * 8));
  const lean = gait ? clamp(acc * 0.014, 0.13) : 0, bank = gait ? clamp(S.spin * S.v * 0.0085, 0.15) : 0;
  for (let left = Math.min(dt, 0.1); left > 1e-5; left -= 0.016) { const t = Math.min(left, 0.016); S.dl += ((lean - S.lean) * 70 - S.dl * 10) * t; S.lean += S.dl * t; S.db += ((bank - S.bank) * 70 - S.db * 12) * t; S.bank += S.db * t; }
}

/** Loosen the pose of a Character after its clip. walk, stand = how much (0 = just the clips, 1 = normal). */
export function loosen(ch, dt, walk, stand) {
  const clip = ch.cur.clip, m = ch.m, W = ch.world, run = clip === 'jog', goes = clip === 'walk' || clip === 'walkFormal', stands = clip === 'idle' || clip === 'talk';
  const n = ((ch.uid ?? 0) * 0.618) % 1, S = ch.loose ||= { w: goes ? 1 : 0, i: stands ? 1 : 0, r: 0, t: n * 20, n, wait: 1 + 6 * n, s: n < 0.5 ? -0.7 : 0.7, from: 0, to: n < 0.5 ? -0.7 : 0.7, u: 1, v: 0, lean: 0, dl: 0, bank: 0, db: 0, spin: 0 };
  const q = Math.min(1, dt * 6 || 0); S.t += dt; S.w = near(S.w, goes ? 1 : 0, q); S.i = near(S.i, stands ? 1 : 0, q); S.r = near(S.r, run ? 1 : 0, q); inertia(ch, S, dt, goes || run || stands);
  if (ch.ride || clip === 'sit' || clip === 'sitTalk') return; const fixed = ch.extras.some(e => e[2]) ? 0.3 : 1; // things held in front of the body do not swing with it
  const w = S.w * walk * fixed * Math.max(0.5, Math.min(1.1, 0.45 + 0.6 * (goes ? ch.speedMul : 1))), i = S.i * stand * fixed, k = Math.max(S.w, S.i, S.r) * Math.max(walk, stand); if (w + i < 0.01 && Math.abs(S.lean) + Math.abs(S.bank) < 0.003) return;
  const legs = m.legs, keep = {}; for (const e of ['r', 'l']) { const f = legs[e][2] * 16, t = m.bone('ball_' + e) * 16; keep[e] = [W.slice(f, f + 16), W.slice(t, t + 16)]; }
  const st = goes ? ch.cur : ch.a, p = st.t / WALK, a = Math.cos(p * TAU), side = Math.cos((p - 0.27) * TAU), s = weight(S, dt), breath = Math.sin(S.t * 1.5), slow = Math.sin(S.t * 0.43 + n * 9), P = m.pelvis * 16;
  // hips: walking they go forward with the leg and drop over the leg in the air; standing they rest on one leg
  const dx = 0.034 * s * i, dy = -0.007 * Math.abs(s) * i - 0.006 * w; for (const b of tree(m, 'pelvis')) { W[b * 16 + 12] += dx; W[b * 16 + 13] += dy; }
  turn(ch, 'pelvis', 0, -5.5 * D * a * w, (2.6 * side * w + 3.6 * s * i) * D);
  // back: the shoulders turn against the hips, the back is straighter than in the clip, and it breathes
  const up = -(5.5 * w + 0.7 * breath * i) * D, y = 9 * D * a * w + 2.4 * D * slow * i, z = -(3.4 * side * w + 5 * s * i) * D, lx = S.lean * k, lz = -S.bank * k;
  turn(ch, 'spine_01', up * 0.2 + lx * 0.5, y * 0.3, z * 0.4 + lz * 0.6); turn(ch, 'spine_02', up * 0.3 + lx * 0.3, y * 0.35, z * 0.3 + lz * 0.25); turn(ch, 'spine_03', up * 0.5 + lx * 0.2, y * 0.35, z * 0.3 + lz * 0.15);
  turn(ch, 'neck_01', -up * 0.5 - lx * 0.4 + 0.012 * w * Math.cos(p * 2 * TAU), -3.5 * D * a * w + (ch.gaze == null ? clamp(S.spin * 0.07, 0.3) * k : 0) + 1.6 * D * i * Math.sin(S.t * 0.31), 0.8 * s * i * D - lz * 0.55);
  for (const e of ['l', 'r']) turn(ch, 'clavicle_' + e, 0, 0, (e === 'l' ? 1 : -1) * 0.7 * D * breath * i);
  if (w > 0.02) for (const e of ['r', 'l']) { // arms: two pendulums, the elbow bends when the arm comes forward
    const d = e === 'r' ? -1 : 1, [ua, la, h] = m.arms[e], at = b => [W[b * 16 + 12], W[b * 16 + 13], W[b * 16 + 14]], len = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]), A = at(ua), E = at(la), H = at(h), l1 = len(A, E), l2 = len(E, H);
    const g = Math.cos((p - 0.03) * TAU) * -d, o = Math.cos((p - 0.09) * TAU) * -d, th = (3 + 19 * g) * D, be = (15 + 13 * o) * D, c = Math.min(1, w), out = 0.055 + (ch.apart?.hands || 0) * 0.8 + 0.01 * g;
    ch.reach(m.arms[e], [A[0] + d * out, A[1] - Math.cos(th) * l1 - Math.cos(th + be) * l2 + 0.008, A[2] + Math.sin(th) * l1 + Math.sin(th + be) * l2].map((v, j) => near(H[j], v, 0.85 * c)), [d * 0.35, 0, -1]); }
  if (w + i > 0.01) for (const e of ['r', 'l']) { // the feet stay where they were, only the foot in the air is not lifted as high as in a march
    const f = legs[e][2] * 16, t = m.bone('ball_' + e) * 16, [F, T] = keep[e]; for (let j = 0; j < 12; j++) { W[f + j] = F[j]; W[t + j] = T[j]; } for (let j = 12; j < 15; j++) W[t + j] = W[f + j] + T[j] - F[j];
    const fly = Math.max(0, F[13] - 0.1), down = Math.min(0.5 * fly, Math.max(0, T[13] - 0.045)) * Math.min(1, w); ch.reach(legs[e], [F[12], F[13] - down, F[14]], [(e === 'r' ? -1 : 1) * 0.12, 0, 1]); }
  for (const b of tree(m, 'pelvis')) ch.skin(b);
}
