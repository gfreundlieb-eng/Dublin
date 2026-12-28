// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// The way home from a day trip: a carriage of the DART in the evening, with the lights of the coast going by outside.
// carriage() builds the room (rooms.js), Ride moves what is outside the windows: a long strip that repeats, the far shore,
// and platforms where the train stops. Only the names and the order of the stations are real, the houses are made up.
import { Builder, C, WHITE } from './builder.js';
import { L } from './textures.js';
import { rng } from './math.js';
import { pelts, at } from './animals.js';
import { rideUV, STOPS } from './rideart.js';

const UV = [[0, 0], [1, 0], [1, 1], [0, 1]], EVEN = [[0.5, 0.3], [0.5, 0.3], [0.5, 0.3], [0.5, 0.3]], ROOM = C('#ffcc80'), LIT = C('#fff3c4'), DARK = C('#23262b', 0.3), GREEN = C('#1f8a4c', 0.35), LIME = C('#b9d23a', 0.3), STEEL = C('#c9ced1', 0.7), CREAM = C('#c9c4b6', 0.15);
const LEN = 200; // length of the strip outside

/** A tartan blanket over the knees of somebody who sits at 0/0 and looks to +z. */
export function rugOn(b) { const P = [[1.02, -0.17], [0.86, -0.1], [0.72, -0.04], [0.67, 0.06], [0.63, 0.16], [0.46, 0.21], [0.28, 0.21]], W = 0.27, col = [C('#8a2a34'), C('#c9a24a'), C('#8a2a34'), C('#2f5a4a')], n = 8; for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < n; j++) { const a = -W + 2 * W * j / n, f = -W + 2 * W * (j + 1) / n, y = u => 0.03 * Math.cos(u / W * 1.5); b.quad([a, P[i + 1][0] + y(a), P[i + 1][1]], [f, P[i + 1][0] + y(f), P[i + 1][1]], [f, P[i][0] + y(f), P[i][1]], [a, P[i][0] + y(a), P[i][1]], UV, L.white, col[(i + j) % 4 === 0 ? 1 : (i + (j >> 1)) % 2 ? 0 : 3]); } }

/** The middle of the benches along the carriage and the sides of the windows. */
export const BAYS = [-5.6, -2.7, 2.7, 5.6], CAR = { w: 4, d: 16, h: 2.55, env: { sky: [0.5, 0.46, 0.44], fogCol: [0.2, 0.17, 0.26], fog: [30, 190], skyTop: [0.1, 0.11, 0.25], skyHor: [0.78, 0.4, 0.26] } };
export function carriage(m, sophie) {
  const { w, d, h } = m, s = m.s, b = m.b; m.sky = true; m.rail = true; m.murmur = 0.05; m.quiet = true; m.floor(L.white, C('#5a6166', 0.3), 1); m.mat(0, 0, 1.1, d - 0.4, 0.008, L.white, C('#3d474c', 0.25)); m.ceil(C('#b5b2a8')); for (const z of [-d / 2 + 1.2, 0, d / 2 - 1.2]) m.mat(0, z, 1.1, 0.12, 0.012, L.white, C('#e6c83a'));
  // the sides: seven windows each, the one in the middle is a door
  for (const side of 'we') { const k = m.wall(side), e = d / 2, T = 0.07, y0 = 0.82, y1 = 1.98; k.box(-e, e, y1, h, 0, T, L.white, CREAM); for (let i = 0; i < 7; i++) { const u = (i - 3) * 2.2, W = i === 3 ? 0.62 : 0.86; if (i === 3) { for (const q of [-1, 1]) { k.box(u + q * 0.36 - 0.34, u + q * 0.36 + 0.34, 0, y0, 0, T, L.white, GREEN); k.box(u + q * 0.7 - 0.07, u + q * 0.7 + 0.07, 0, y1 + 0.06, 0, T + 0.05, L.white, LIME); } k.box(u - 0.025, u + 0.025, 0, y1, 0, T + 0.02, L.white, DARK); } else k.box(u - 1.1, u + 1.1, 0, y0, 0, T, L.white, CREAM);
      const a = i ? u - 1.1 : -e, f = i < 6 ? u + 1.1 : e; k.box(a, u - W, y0, y1, 0, T, L.white, i === 3 ? GREEN : CREAM); k.box(u + W, f, y0, y1, 0, T, L.white, i === 3 ? GREEN : CREAM); if (i === 3) { k.box(a, u - 0.77, 0, y0, 0, T, L.white, CREAM); k.box(u + 0.77, f, 0, y0, 0, T, L.white, CREAM); } for (const [p, q, g, o] of [[u - W, u + W, y0 - 0.04, y0 + 0.03], [u - W, u + W, y1 - 0.03, y1 + 0.03], [u - W - 0.03, u - W + 0.03, y0, y1], [u + W - 0.03, u + W + 0.03, y0, y1]]) k.box(p, q, g, o, 0, T + 0.03, L.white, DARK); }
    k.box(-e, -7.55, 0, y0, 0, T, L.white, CREAM); k.box(7.55, e, 0, y0, 0, T, L.white, CREAM); k.box(-e, e, y0 - 0.16, y0 - 0.12, T, T + 0.012, L.white, GREEN); for (const q of [-1, 1]) k.box(q * 4.5 - 3.1, q * 4.5 + 3.1, 2.06, 2.085, 0.06, 0.4, L.white, STEEL); for (const u of [-6.2, -3.4, 3.1, 6.3]) { const q = [C('#8a2a30'), C('#2a5a8a'), C('#c9a24a'), C('#4a5a3a')][Math.abs(Math.round(u * 3)) % 4]; k.box(u - 0.2, u + 0.2, 2.09, 2.27, 0.1, 0.34, L.white, q); k.box(u - 0.06, u + 0.06, 2.15, 2.19, 0.34, 0.36, L.white, DARK); for (const t of [-0.13, 0.13]) k.box(u + t - 0.015, u + t + 0.015, 2.085, 2.275, 0.095, 0.345, L.white, DARK); }
    k.quad(-1.2, 1.2, 2.1, 2.39, T + 0.02, L.ride, WHITE, rideUV(side === 'e' ? 'map' : 'show')); }
  // the ends: a door to the next carriage and pictures
  for (const side of 'ns') { const k = m.wall(side), e = w / 2; k.box(-e, e, 0, h, 0, 0.05, L.white, CREAM); k.box(-0.52, 0.52, 0, 2.1, 0.05, 0.08, L.white, GREEN); k.quad(-0.34, 0.34, 1.0, 1.9, 0.085, L.white, ROOM, EVEN); k.box(0.3, 0.36, 0.9, 1.1, 0.08, 0.14, L.white, STEEL); for (const [u, n] of [[-1.2, side === 'n' ? 'quiet' : 'gap'], [1.2, side === 'n' ? 'hills' : 'cliffs']]) { k.box(u - 0.4, u + 0.4, 1.0, 2.04, 0.05, 0.07, L.white, DARK); k.quad(u - 0.36, u + 0.36, 1.03, 2.01, 0.075, L.ride, WHITE, rideUV(n)); } }
  // benches face each other
  const cloth = rideUV('cloth'), bench = (x, z, yaw) => { const k = m.k(x, z, yaw); k.box(-0.52, 0.52, 0.08, 0.38, -0.2, 0.18, L.white, DARK); k.box(-0.54, 0.54, 0.38, 0.47, -0.26, 0.26, L.white, GREEN); k.quad(-0.5, 0.5, 0.5, 1.12, -0.165, L.ride, WHITE, cloth); k.box(-0.54, 0.54, 0.47, 1.18, -0.28, -0.17, L.white, GREEN); const P = k.P; b.quad(P(-0.5, 0.473, 0.24), P(0.5, 0.473, 0.24), P(0.5, 0.473, -0.17), P(-0.5, 0.473, -0.17), cloth, L.ride, WHITE, [0, 1, 0]); }, X = 1.36;
  for (const z of BAYS) for (const x of [-X, X]) { bench(x, z - 0.88, 0); bench(x, z + 0.88, Math.PI); m.close(x + Math.sign(x) * 0.1, z, 1.0, 2.3); }
  for (const z of BAYS) for (const e of [-1, 1]) for (const x of [-0.8, 0.8]) b.cyl(x, z + e * 1.12, 1.1, 2.12, 0.018, 0.018, 8, L.white, C('#e0c23a', 0.5), 1, 1, false);
  for (const z of [-0.95, 0.95]) for (const x of [-1.0, 1.0]) b.cyl(x, z, 0, h, 0.02, 0.02, 8, L.white, C('#e0c23a', 0.5), 1, 1, false);
  for (let z = -d / 2 + 1.4; z < d / 2 - 1; z += 2.2) { s.block(0, z, 0.34, 1.5, h - 0.04, h - 0.01, 0, L.white, LIT); m.light(0, h - 0.25, z, 0.34); }
  // garland along the ceiling: it is December
  { const { e } = pelts(rng(9)); for (const x of [-0.95, 0.95]) for (let i = 0; i < 46; i++) { const z = -d / 2 + 0.5 + i * (d - 1) / 45; e(s, [x, h - 0.12 - 0.09 * Math.abs(Math.sin(i * 0.52)), z], [0.024, 0.03, 0.024], [LIT, ROOM, C('#ff9a78'), LIT][i % 4], 6, 5); } }
  const sit = (z, dir, x, look) => m.sitter(x, z - dir * 0.88, dir > 0 ? 0 : Math.PI, look), Z = BAYS[2];
  // Sophie at the window; her head has found the glass
  const c = m.sophie = sit(Z, 1, -1.56, { ...sophie, prop: null }); c.own = { ...c.own, lid: 1 }; const wake = c.update.bind(c); c.nap = 1; c.update = dt => { c.tilt = [0, 0.1 * c.nap]; c.gaze = null; wake(dt); if (c.nap > 0.02) c.chin(0.12 * c.nap, 0.3 * c.nap); };
  const o = m.noreen = sit(BAYS[1], 1, 1.18, { body: 'f', top: 'coat', topCol: '#7a3a5a', hair: 'long', hairCol: '#d8d6ce', hat: 'beanie', hatCol: '#e8dcc0', bottom: 'trousers', prop: null }); o.lines = ['What a day! My feet are tired.', 'I can smell the sea on your coat.'];
  const l = [sit(BAYS[1], -1, -1.2, { top: 'hoodie', topCol: '#2f6e8a', prop: null }), sit(BAYS[1], 1, -1.5, { top: 'parka', topCol: '#b3702a', prop: null })]; m.team(l, ['Did you see the seals?', 'We got off at the wrong station!', 'I took a hundred photos today.', "Let's go again tomorrow!"]); m.team([sit(BAYS[0], 1, -1.3, { prop: null }), sit(BAYS[0], -1, 1.45, { top: 'coat', prop: null })], ['It gets dark so early now.', 'Home in ten minutes. Lovely.']); sit(BAYS[3], -1, 1.5, { top: 'jacket', prop: null });
  m.seats = BAYS.flatMap(z => [1, -1].flatMap(e => [-1.52, -1.2, 1.2, 1.52].map(x => [x, z - e * 0.88, e > 0 ? 0 : Math.PI])));
  m.spot('sleep', -0.35, Z - 0.55, 1.75); m.spots[m.spots.length - 1].at = [-1.3, 1.85, Z - 0.7]; m.spot('line', 0.4, 0.1, 2.3); m.spots[m.spots.length - 1].at = [1.7, 2.5, 0]; m.spot('safe', 0.35, BAYS[1] - 0.55, 1.75); m.spots[m.spots.length - 1].at = [1.15, 1.85, BAYS[1] - 0.6];
}

/** What goes by outside. The train drives towards -z. */
export class Ride {
  constructor(r, tune) {
    this.tune = tune; const mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; }, R = rng(1984), S = 0.5, GR = C('#2f3a30'), WA = C('#2b3553', 0.6); this.s = 0; this.v = 0; this.at = 0; this.wait = 6;
    const house = (b, x, z, w, h, col) => { b.block(x, z, 7, w, -1.2, h, 0, L.white, C(col)); b.prism(x, z, 7.4, w + 0.3, h, h + 2.1, 0, L.white, C(col), L.slate, C('#5a6470'), 2.4); b.block(x + 1.5, z - w / 2 + 0.7, 0.9, 0.7, h + 0.8, h + 2.9, 0, L.brick, C('#8a5a4a')); for (const y of h > 4 ? [0.4, 3.1] : [0.4]) for (const q of [-0.27, 0.27]) { const lit = R() < 0.8, a = z + q * w, X = x - 3.53; b.quad([X, y, a - 0.55], [X, y, a + 0.55], [X, y + 1.25, a + 0.55], [X, y + 1.25, a - 0.55], EVEN, L.white, lit ? [ROOM, C('#ffd9a0'), LIT][Math.floor(R() * 2.4)] : C('#39435a', 0.7)); b.block(X - 0.02, a, 0.05, 1.3, y - 0.1, y, 0, L.white, C('#e9e4d6')); } if (R() < 0.45) for (let i = 0; i < 12; i++) b.ball(x - 3.7, h - 0.12 - 0.12 * Math.abs(Math.sin(i * 0.9)), z - w / 2 + 0.3 + i * (w - 0.6) / 11, 0.06, L.white, [LIT, C('#ff9a78'), C('#9fe0a8')][i % 3], 1, 6, 4); };
    const bush = (b, x, z, k, col) => { for (let i = 0; i < 3; i++) b.ball(x + (R() - 0.5) * k, -1.1 + k * 0.5 + R() * 0.2, z + (R() - 0.5) * k * 1.4, k * (0.5 + R() * 0.2), L.white, C(col), 0.9, 7, 5); };
    this.near = mesh(b => {
      b.quad([-4.6, -1.3, 0], [70, -1.3, 0], [70, -1.3, -LEN], [-4.6, -1.3, -LEN], [[0, 0], [20, 0], [20, 50], [0, 50]], L.white, GR, [0, 1, 0]); for (const x of [-0.75, 0.75, -4.0, -2.9]) b.quad([x - 0.04, -1.2, 0], [x + 0.04, -1.2, 0], [x + 0.04, -1.2, -LEN], [x - 0.04, -1.2, -LEN], UV, L.white, STEEL, [0, 1, 0]);
      b.block(-4.7, -LEN / 2, 0.3, LEN, -1.4, -0.35, 0, L.granite, C('#77766f')); // the wall to the sea
      for (let z = -10; z > -LEN; z -= 40) { b.cyl(-4.3, z, -1.3, 5.6, 0.09, 0.07, 8, L.white, C('#5a656c', 0.4)); b.block(-2.2, z, 4.4, 0.07, 5.2, 5.28, 0, L.white, C('#5a656c', 0.4)); } for (const x of [-3.4, 0]) b.block(x, -LEN / 2, 0.02, LEN, 4.95, 4.97, 0, L.white, DARK);
      let z = -4; while (z > -LEN + 9) { const w = 6.5 + R() * 3.5, gap = R(); if (gap > 0.2) house(b, 16 + R() * 3, z - w / 2, w, R() < 0.5 ? 2.9 : 5.6, ['#d8c69c', '#c79a88', '#9fb7ba', '#d6d2c4', '#b8a4bc', '#a9bc96'][Math.floor(R() * 6)]); z -= w + 0.6 + R() * 5; }
      for (let q = -2; q > -LEN; q -= 2.4) if (R() < 0.75) bush(b, 8.6 + R() * 1.6, q, 0.8 + R() * 0.9, ['#26382a', '#30442c', '#3a4a30'][Math.floor(R() * 3)]);
      for (let q = -14; q > -LEN; q -= 28) { b.cyl(11.8, q, -1.3, 4.2, 0.06, 0.05, 8, L.white, DARK); b.ball(11.8, 4.3, q, 0.2, L.white, LIT, 0.8, 8, 6); } // street lamps
      for (let i = 0; i < 9; i++) { const q = -R() * LEN, x = 24 + R() * 26; b.cyl(x, q, -1.3, 3, 0.2, 0.12, 7, L.wood, C('#3a2f28')); for (let k = 0; k < 4; k++) b.ball(x + (R() - 0.5) * 2.4, 3.6 + R() * 2, q + (R() - 0.5) * 2.4, 1.3 + R() * 0.7, L.white, C('#2a3a30'), 0.9, 8, 6); } });
    this.far = mesh(b => { // the bay: lights of the south side, the two tall chimneys, a lighthouse on a wall
      b.quad([-190, -1.9, 260], [-4.6, -1.9, 260], [-4.6, -1.9, -260], [-190, -1.9, -260], UV, L.white, WA, [0, 1, 0]); for (let i = 0; i < 16; i++) { const z = -230 + i * 31, k = 6 + Math.sin(i * 1.7) * 4 + (i % 5) * 1.4; b.prism(-176, z, 46, 30, -2, k, Math.PI / 2, L.white, C('#3b3a56'), L.white, C('#3b3a56')); } for (let i = 0; i < 120; i++) { const z = -230 + R() * 460, y = -1.4 + R() ** 2 * 5; b.ball(-150 - R() * 6, y, z, 0.16 + R() * 0.16, L.white, i % 7 ? LIT : C('#ffb06a'), 1, 5, 4); }
      for (const z of [-34, -43]) { b.cyl(-120, z, -2, 27, 1.5, 1.05, 14, L.white, C('#8d8890')); for (const y of [20, 23.6]) b.cyl(-120, z, y, y + 1.8, 1.28, 1.24, 14, L.white, C('#a8474a')); for (const y of [27.3, 14]) b.ball(-118.6, y, z, 0.42, L.white, C('#ff7a6a'), 1, 6, 5); }
      b.block(-96, 40, 2, 90, -2, -1.2, 0, L.white, C('#4a4a58')); b.cyl(-96, -5, -2, 5, 1.5, 1.2, 12, L.white, C('#a83c3c')); b.ball(-96, 5.6, -5, 0.7, L.white, LIT, 1, 8, 6); for (let i = 0; i < 30; i++) { const x = -20 - R() * 120, z = (R() - 0.5) * 300; b.quad([x, -1.86, z + 1.6], [x + 0.5, -1.86, z + 1.6], [x + 0.5, -1.86, z - 1.6], [x, -1.86, z - 1.6], EVEN, L.white, C(i % 2 ? '#8a6a72' : '#c98a6a', 0.4), [0, 1, 0]); } });
    this.stop = mesh(b => { b.block(4.6, 0, 4.4, 44, -1.3, -0.04, 0, L.paving, C('#8f8b84')); b.quad([2.42, -0.03, 22], [2.7, -0.03, 22], [2.7, -0.03, -22], [2.42, -0.03, -22], UV, L.white, C('#e6c83a'), [0, 1, 0]); b.block(6.2, 5, 1.1, 9, 2.7, 2.82, 0, L.white, GREEN); b.block(6.75, 5, 0.06, 9, 0, 2.7, 0, L.white, C('#6f8f86', 0.5)); for (const z of [0.6, 5, 9.4]) b.cyl(5.8, z, 0, 2.7, 0.05, 0.05, 8, L.white, GREEN); b.block(6.4, 5, 0.42, 5, 0.42, 0.48, 0, L.wood, C('#8a5f3a')); b.block(6.4, 5, 0.5, 5.4, 2.6, 2.66, 0, L.white, LIT); for (const z of [-18, -9, 14, 21]) { b.cyl(5.9, z, 0, 3.7, 0.055, 0.045, 8, L.white, DARK); b.ball(5.9, 3.8, z, 0.19, L.white, LIT, 0.85, 9, 7); } for (const z of [-13, 12]) { b.cyl(6.1, z, 0, 0.5, 0.3, 0.36, 12, L.white, C('#7a4a34')); b.ball(6.1, 0.8, z, 0.42, L.white, C('#3a6a3a'), 0.9, 9, 6); } });
    this.names = STOPS.map((_, i) => mesh(b => { for (const z of [-4.4, 11.8]) { for (const q of [-1.3, 1.3]) b.cyl(5.4, z + q, 0, 2.25, 0.04, 0.04, 8, L.white, GREEN); b.quad([5.36, 1.62, z - 1.6], [5.36, 1.62, z + 1.6], [5.36, 2.02, z + 1.6], [5.36, 2.02, z - 1.6], rideUV('stop' + i), L.ride, WHITE); b.block(5.41, z, 0.06, 3.3, 1.58, 2.06, 0, L.white, GREEN); } }));
    // a tartan rug for somebody who sleeps
    this.rug = mesh(rugOn);
    this.all = [this.near, this.far, this.stop, ...this.names, this.rug]; this.begin(); void S;
  }
  /** A new ride: the train still stands in the station of Howth. */
  begin() { this.at = 0; this.s = 0; this.v = 0; this.wait = 5; this.rung = false; }
  get last() { return this.at === STOPS.length - 1; }
  /** Returns 'go' when the train leaves a station, 'stop' when it has arrived at one. */
  update(dt) {
    const T = this.tune, D = T.ride_leg, was = this.v; if (this.wait > 0) { if (this.last) return null; this.wait -= dt; return this.wait <= 0 ? 'go' : null; } const rest = D - this.s, brake = Math.sqrt(2 * 1.7 * Math.max(0, rest)); this.v = Math.min(T.ride_speed, brake, was + 1.8 * dt); this.s += Math.max(this.v, 0.25) * dt; if (rest > 0.06) return null; this.s = 0; this.v = 0; this.at++; this.wait = T.ride_stop; return 'stop';
  }
  draw(r) {
    const D = this.tune.ride_leg, way = this.at * D + this.s, o = way % LEN; for (const k of [1, 0]) r.drawMesh(this.near, at(0, 0, o + k * LEN - (k ? 0 : 0))); r.drawMesh(this.near, at(0, 0, o - LEN + 0)); r.drawMesh(this.far, at(0, 0, (way / (D * 9) - 0.5) * 120));
    for (const [i, z] of [[this.at, this.s], [this.at + 1, this.s - D]]) if (this.names[i] && Math.abs(z) < 150) { const m = at(0, 0, z); r.drawMesh(this.stop, m); r.drawMesh(this.names[i], m); }
  }
}
