// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// The boat on the Liffey: five stages along the quays, one boat that goes up and down the river and through the bridges, and a job.
// Orla, the guide, has lost her voice: the player answers what the passengers ask, with her cards, ten places in all.
// S.boat = { on: 1, said: { convention: 1, … }, end: 1, rode: 1 }. While somebody rides, luas.rider is set (rider.boat), so that everything
// which waits during a ride on the tram waits here, too. Sources: evidence/door.md, iteration 95.
import { Builder, C, WHITE } from './builder.js';
import { L } from './textures.js';
import { local } from './sites.js';
import { rod } from './green.js';
import { m4, rng } from './math.js';
import { riverUV } from './riversideart.js';
import { dress } from './outfits.js';

const WATER = -2.4, FLOOR = 0.06, FULL = [[0, 1], [1, 1], [1, 0], [0, 0]], LANE = 8.8, clamp01 = v => Math.max(0, Math.min(1, v)), soft = t => t * t * (3 - 2 * t);
/** From east to west. side: 1 = north quay, -1 = south quay. The first and the last are where the boat turns round. */
export const STAGES = [{ id: 'docks', name: 'The Docks', x: 264, side: -1, near: 'Diving Bell, tall ship' }, { id: 'bachelor', name: "Bachelor's Walk", x: -78, side: 1, near: "O'Connell Bridge, Ha'penny Bridge" }, { id: 'wood', name: 'Wood Quay', x: -452, side: -1, near: 'Christ Church, Dublinia' }, { id: 'usher', name: "Usher's Quay", x: -782, side: -1, near: 'Smithfield, Thomas Street' }, { id: 'heuston', name: 'Heuston', x: -1118, side: -1, near: 'Phoenix Park, Heuston Station' }];
const LAST = STAGES.length - 1, TURN = [282, -1148];

/** What the passengers ask, and where. card = what Orla has written down; the first answer is right. */
export const TALKS = [
  { id: 'convention', x: 256, icon: '🥁', name: 'The Convention Centre', card: 'design: Kevin Roche · opening: 2010', say: "What's that glass building behind us? It looks like a drum!", a: ['It was designed by Kevin Roche and opened in 2010.', 'It was design from Kevin Roche and opened in 2010.', 'It designed Kevin Roche and has opened in 2010.'], no: 'Passive: was + DESIGNED. And who did it? BY …' },
  { id: 'custom', x: 200, icon: '🏛️', name: 'The Custom House', card: 'work finished: 1791 · offices, not a palace', say: 'Wow! Is that a palace?', a: ['No, it was built for offices. It was finished in 1791.', 'No, it was build for offices. It was finish in 1791.', 'No, it has built for offices. It has finished in 1791.'], no: 'build – built – BUILT. Passive in the past: WAS built, WAS finished.' },
  { id: 'liberty', x: 104, icon: '🏢', name: 'Liberty Hall', card: 'opening: 1965 · 59 metres', say: 'And how long has that tower been here?', a: ['It has been here since 1965.', 'It is here since 1965.', 'It has been here for 1965.'], no: 'It began in the past and is still true: HAS BEEN. SINCE + a year, FOR + a number of years.' },
  { id: 'hapenny', x: -140, icon: '🌉', name: "The Ha'penny Bridge", card: 'price to cross: half a penny · until 1919', say: "Why is it called the Ha'penny Bridge?", a: ['Because people had to pay half a penny to cross it.', 'Because people must paid half a penny to cross it.', 'Because people had to paid half a penny for cross it.'], no: 'must in the past: HAD TO + PAY.' },
  { id: 'sunlight', x: -318, icon: '🧼', name: 'Sunlight Chambers', card: 'pictures: washing · owner: a soap company', say: 'Look at the coloured pictures on that house! What are those people doing?', a: ["They're washing clothes. The house was built for a soap company.", "They wash clothes at the moment. The house was built from a soap company.", "They're wash clothes. The house was build for a soap company."], no: 'What are they doing? They ARE washING. The house was built FOR the company.' },
  { id: 'wood', x: -422, icon: '🛶', name: 'Wood Quay', card: 'find: a Viking town · 1970s', say: 'Is it true that there were Vikings here?', a: ['Yes, a whole Viking town was found under the ground here.', 'Yes, a whole Viking town was find under the ground here.', 'Yes, a whole Viking town has found under the ground here.'], no: 'find – found – FOUND. The town did not find anything: it WAS found.' },
  { id: 'adam', x: -566, icon: '🍺', name: "Adam and Eve's", card: 'name: from an old pub · secret Mass', say: "Excuse me, is that church really called Adam and Eve's?", a: ["Yes, it's named after an old pub.", "Yes, it's named to an old pub.", 'Yes, it names after an old pub.'], no: 'It IS named AFTER something.' },
  { id: 'fourcourts', x: -622, icon: '⚖️', name: 'The Four Courts', card: 'a court · more than 200 years', say: "What's that big building with the green dome?", a: ["That's the Four Courts. It has been a court for more than 200 years.", "That's the Four Courts. It is a court since more than 200 years.", "That's the Four Courts. It has been a court since more than 200 years."], no: 'A number of years: FOR 200 years. And it still is a court: it HAS BEEN …' },
  { id: 'joyce', x: -905, icon: '📖', name: 'The house of “The Dead”', card: 'bridge: James Joyce · house: his story', say: 'That white bridge is lovely! Has it got a name?', a: ["It's named after James Joyce. One of his stories is set in the house next to it.", "It's named after James Joyce. One of his stories plays in the house next to it.", "It's called after James Joyce. One of his stories happens on the house next to it."], no: 'A story does not “play” in a place. It IS SET in a place.' },
  { id: 'barge', x: -1048, icon: '🛢️', name: 'The Guinness barge', card: 'barrels · to the port · by boat', say: 'What are all those barrels for?', a: ['They were filled with Guinness and taken to the port by boat.', 'They were filled with Guinness and taken to the port with the boat from here since 1961.', 'They filled with Guinness and took to the port by boat.'], no: 'The barrels did not do it themselves: they WERE filled and (were) TAKEN. And: BY boat.' },
];
const ORLA = { body: 'f', top: 'jacket', topCol: '#12487a', hair: 'waves', hairCol: '#b4562a', skin: '#f3d1b8', hat: 'none', scarf: '#f2c230' };

// ------------------------------------------------------------------ the way
/** The river as a line one can measure: at(s, o) = the point s metres from the west end, o metres to the north of the middle. */
function measure(river) {
  const at = [0]; for (let i = 1; i < river.length; i++) at.push(at[i - 1] + Math.hypot(river[i][0] - river[i - 1][0], river[i][1] - river[i - 1][1])); const len = at[at.length - 1];
  const find = s => { let a = 0, e = at.length - 2; while (a < e) { const m = (a + e + 1) >> 1; if (at[m] <= s) a = m; else e = m - 1; } return a; };
  return { len, dir(s) { const i = find(Math.max(0, Math.min(len - 0.01, s))), p = river[i], q = river[i + 1], l = at[i + 1] - at[i] || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; }, at(s, o = 0) { const i = find(Math.max(0, Math.min(len - 0.01, s))), p = river[i], q = river[i + 1], l = at[i + 1] - at[i] || 1, t = (s - at[i]) / l, a = this.dir(s - 3), b = this.dir(s + 3), x = a[0] + b[0], z = a[1] + b[1], n = Math.hypot(x, z) || 1; return [p[0] + (q[0] - p[0]) * t + z / n * o, p[1] + (q[1] - p[1]) * t - x / n * o]; }, near(x, z = null) { let d = 1e9, s = 0; river.forEach((p, i) => { const e = z === null ? Math.abs(p[0] - x) : Math.hypot(p[0] - x, p[1] - z); if (e < d) { d = e; s = at[i]; } }); return s; } };
}
/** One round: along the middle, over to the stages, a narrow curve at both ends. stops = where the boat waits, in the order of the round. */
function round(m, bridges) {
  const S = STAGES.map(q => ({ ...q, s: m.near(q.x) })), E = m.near(TURN[0]), W = m.near(TURN[1]), bump = (s, list) => list.reduce((o, q) => o + q.side * LANE * soft(clamp01(1 - (Math.abs(s - q.s) - 5) / 26)), 0), mid = S.slice(1, -1), pts = [], stops = [], add = (s, o) => pts.push(m.at(s, o));
  const toEnd = (s, q, e) => q.side * LANE * soft(clamp01(1 - (e > 0 ? q.s - s : s - q.s) / 32));
  const curve = (s0, e) => { const n = 14, r = LANE / 2; for (let i = 1; i < n; i++) { const a = i / n * Math.PI; add(s0 + e * Math.sin(a) * r, -LANE + r - Math.cos(a) * r); } };
  for (let s = W; s < E; s++) { for (const [i, q] of S.entries()) if (i < LAST && Math.abs(s - q.s) <= 0.5 && !stops.some(t => t.stage === i)) stops.push({ stage: i, dir: 1, i: pts.length }); add(s, bump(s, mid) + toEnd(s, S[0], 1)); }
  curve(E, 1); for (let s = E; s > W; s--) { for (const [i, q] of S.entries()) if (i > 0 && Math.abs(s - q.s) <= 0.5 && !stops.some(t => t.stage === i && t.dir < 0)) stops.push({ stage: i, dir: -1, i: pts.length }); add(s, bump(s, mid) + toEnd(s, S[LAST], -1)); } curve(W, -1);
  // straight through the middle arch: a bridge is not exactly at right angles to the river
  for (const q of bridges) for (const p of pts) { const x = p[0] - q.c[0], z = p[1] - q.c[1], d = Math.abs(x * q.t[0] + z * q.t[1]), o = x * q.n[0] + z * q.n[1], k = soft(clamp01((q.w + 26 - d) / 18)); if (k > 0 && Math.abs(o) < 3) { p[0] -= q.n[0] * o * k; p[1] -= q.n[1] * o * k; } }
  const at = [0]; for (let i = 1; i <= pts.length; i++) { const p = pts[i - 1], q = pts[i % pts.length]; at.push(at[i - 1] + Math.hypot(q[0] - p[0], q[1] - p[1])); } const len = at[pts.length];
  return { len, stops: stops.map(t => ({ ...t, s: at[t.i] })), at(s) { s = ((s % len) + len) % len; let a = 0, e = pts.length - 1; while (a < e) { const k = (a + e + 1) >> 1; if (at[k] <= s) a = k; else e = k - 1; } const p = pts[a], q = pts[(a + 1) % pts.length], t = (s - at[a]) / (at[a + 1] - at[a] || 1); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; } };
}

// ------------------------------------------------------------------ stages
/** A floating stage with a gangway, a sign on the pavement. W.stages = where one gets on. */
export function buildStages(b, g, W) {
  const m = measure(W.river), WOOD = C('#8a6f4d'), IRON = C('#2b3a46', 0.4), BLUE = C('#12487a', 0.3), YEL = C('#f2c230'); W.stages = [];
  STAGES.forEach((q, n) => { const s = m.near(q.x), [x, z] = m.at(s, q.side * 14), [dx, dz] = m.dir(s), k = local(b, g, { at: [x, z], yaw: Math.atan2(dz * q.side, -dx * q.side) }), { block, Q, P } = k; // v < 0 over the water, v > 0 on the quay
    // which way is the land? local v points along (sin yaw, cos yaw)
    block(0, -1.95, 13, 2.5, -2.75, -1.98, C('#4f5a60', 0.2), L.white); block(0, -1.95, 13, 2.5, -1.98, -1.9, WOOD, L.wood); block(0, -3.22, 13, 0.1, -2.35, -2.05, YEL, L.white); for (const u of [-6, -2, 2, 6]) { const p = P(u, -0.55); k.here(u, -0.55); b.cyl(...p, -3.2, 0.5, 0.14, 0.14, 8, L.white, IRON); b.cyl(...p, 0.5, 0.62, 0.17, 0.1, 8, L.white, YEL); }
    { const a = [4.6, 1.02], e = [-3.6, -1.88], v0 = -1.55, v1 = -0.2, A = Q(a[0], a[1], v0), B = Q(a[0], a[1], v1), E = Q(e[0], e[1], v1), F = Q(e[0], e[1], v0), up = [0, 1, 0]; k.here(0, -1); b.quad(A, B, E, F, [[0, 0], [1, 0], [1, 6], [0, 6]], L.wood, WOOD, up); b.quad(B, A, F, E, FULL, L.white, IRON); for (const v of [v0, v1]) { rod(b, Q(a[0], a[1] + 0.95, v), Q(e[0], e[1] + 0.95, v), 0.035, WHITE, 5); for (let i = 0; i <= 5; i++) { const t = i / 5, u = a[0] + (e[0] - a[0]) * t, y = a[1] + (e[1] - a[1]) * t; rod(b, Q(u, y, v), Q(u, y + 0.95, v), 0.03, WHITE, 4); } } }
    block(4.6, 0.28, 1.5, 0.66, 0.98, 1.05, WOOD, L.wood); block(4.6, 0.85, 1.4, 0.5, 0.1, 0.55, GRAN, L.granite); for (const u of [3.8, 5.4]) block(u, 0.3, 0.1, 0.1, 1, 2.1, BLUE, L.white);
    // the sign: to be seen from both directions of the pavement
    { const u = 2.4, v = 1.02; k.here(u, v); b.cyl(...P(u, v), 0.1, 3.5, 0.055, 0.05, 8, L.white, IRON); block(u, v, 0.1, 1.1, 2.45, 3.55, BLUE, L.white); for (const f of [2, -2]) k.face([v - 0.52, v + 0.52, u + Math.sign(f) * 0.06], 2.48, 3.52, 0, f, riverUV('stop'), L.riverside); block(u + 1.1, 0.62, 2, 0.08, 1.05, 1.62, BLUE, L.white); for (const f of [1, -1]) k.face([u + 0.14, u + 2.06, 0.62 + f * 0.05], 1.09, 1.58, 0, f, riverUV('tours'), L.riverside); g.fillCircle(...P(u, v), 0.28, i => { g.walk[i] = 0; }); }
    for (const [u, v] of [[0, -2], [2.4, 1.8]]) { const p = P(u, v); b.lights.push([p[0], 2.2, p[1], 0.7]); } { const u = 0.4, p = g.nearestWalkable(...P(u, 1.75), 5); W.stages.push({ i: n, id: q.id, name: q.name, pos: p, yaw: k.yaw, orla: P(-1.7, 1.5) }); } });
}
const GRAN = C('#a7a197');

// ------------------------------------------------------------------ the boat, front = +z, y = 0 at the water
function hull(b) {
  const WHI = C('#e9e4d6', 0.35), BLUE = C('#12487a', 0.4), RED = C('#8c2a24', 0.2), DECK = C('#a88a62'), FR = C('#f3f1ea', 0.4), SEAT = C('#7a4a2a', 0.2), GLASS = C('#8fa9b4', 0.7), rows = [[-6.4, 1.45], [-6.1, 1.75], [-3, 1.92], [2.4, 1.92], [4.4, 1.6], [5.8, 0.9], [6.7, 0.1]], top = z => 0.62 + Math.max(0, z - 2) ** 2 * 0.026;
  for (let i = 0; i + 1 < rows.length; i++) { const [za, a] = rows[i], [ze, e] = rows[i + 1]; for (const s of [1, -1]) { const P = (z, w, y) => [s * w, y, z], strip = (ya0, ya1, col, k0 = 1, k1 = 1, out = 0) => { const q = [P(za, a * k0 + out, ya0(za)), P(ze, e * k0 + out, ya0(ze)), P(ze, e * k1 + out, ya1(ze)), P(za, a * k1 + out, ya1(za))]; if (s > 0) b.quad(q[1], q[0], q[3], q[2], FULL, L.white, col); else b.quad(q[0], q[1], q[2], q[3], FULL, L.white, col); }, y = v => () => v;
      strip(y(-0.5), y(0.1), RED, 0.86, 0.94); strip(y(0.1), z => top(z) - 0.16, BLUE, 0.94, 1); strip(z => top(z) - 0.16, top, WHI, 1, 1.02); { const q = [P(za, a * 0.95, FLOOR), P(ze, e * 0.95, FLOOR), P(ze, e * 0.96, top(ze)), P(za, a * 0.96, top(za))]; if (s > 0) b.quad(q[0], q[1], q[2], q[3], FULL, L.white, WHI); else b.quad(q[1], q[0], q[3], q[2], FULL, L.white, WHI); const r = [P(za, a * 1.02, top(za)), P(ze, e * 1.02, top(ze)), P(ze, e * 0.95, top(ze)), P(za, a * 0.95, top(za))]; b.quad(...r, FULL, L.wood, DECK, [0, 1, 0]); } }
    b.quad([-a, FLOOR, za], [a, FLOOR, za], [e, FLOOR, ze], [-e, FLOOR, ze], [[0, za / 2], [2, za / 2], [2, ze / 2], [0, ze / 2]], L.wood, DECK, [0, 1, 0]); }
  b.quad([1.45, -0.5, -6.4], [-1.45, -0.5, -6.4], [-1.47, 0.62, -6.4], [1.47, 0.62, -6.4], FULL, L.white, BLUE); b.quad([-1.4, FLOOR, -6.38], [1.4, FLOOR, -6.38], [1.4, 0.62, -6.38], [-1.4, 0.62, -6.38], FULL, L.white, WHI); b.quad([1, 0.16, -6.42], [-1, 0.16, -6.42], [-1, 0.46, -6.42], [1, 0.46, -6.42], riverUV('boat'), L.riverside, WHITE);
  b.quad([-0.95, 0.62 + 0.08, 4.9], [0.95, 0.7, 4.9], [0.1, 1.2, 6.6], [-0.1, 1.2, 6.6], FULL, L.wood, DECK, [0, 1, 0]); b.quad([0.95, FLOOR, 4.88], [-0.95, FLOOR, 4.88], [-0.95, 0.72, 4.88], [0.95, 0.72, 4.88], FULL, L.white, WHI);
  // the glass roof, low enough for the bridges
  const Y = 1.74; for (const z of [-2.6, -0.8, 1, 2.8, 4.2]) for (const s of [1, -1]) rod(b, [s * (z > 4 ? 1.55 : 1.78), 0.6, z], [s * (z > 4 ? 1.4 : 1.55), Y, z], 0.04, FR, 5); for (const s of [1, -1]) rod(b, [s * 1.55, Y, -2.7], [s * 1.42, Y, 4.3], 0.05, FR, 6); for (const z of [-2.7, -1, 0.7, 2.4, 4.3]) rod(b, [-1.5, Y, z], [1.5, Y, z], 0.045, FR, 5); for (const x of [-0.95, 0.95]) for (const y of [Y + 0.03, Y + 0.06]) { const a = x - 0.42, e = x + 0.42; if (y > Y + 0.04) b.quad([a, y, 4.3], [e, y, 4.3], [e, y, -2.7], [a, y, -2.7], FULL, L.white, GLASS, [0, 1, 0]); else b.quad([e, y, 4.3], [a, y, 4.3], [a, y, -2.7], [e, y, -2.7], FULL, L.white, C('#b9a27a'), [0, -1, 0]); }
  for (const z of [-2.3, -1.1, 0.1, 1.3, 2.5, -4.6]) for (const s of z < -4 ? [0] : [1, -1]) { const x = s * 1.08, w = s ? 1.1 : 2.5; b.block(x, z, w, 0.44, 0.4 + FLOOR, 0.46 + FLOOR, 0, L.wood, SEAT); b.block(x, z - 0.26, w, 0.06, 0.4 + FLOOR, 0.86 + FLOOR, 0, L.wood, SEAT); for (const e of [-1, 1]) b.block(x + e * (w / 2 - 0.08), z, 0.06, 0.4, FLOOR, 0.4 + FLOOR, 0, L.white, FR); }
  b.block(0, 4.35, 0.9, 0.35, FLOOR, 0.95, 0, L.white, BLUE); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283, e = (i + 1) / 10 * 6.283; rod(b, [Math.cos(a) * 0.24, 1.02 + Math.sin(a) * 0.24, 4.12], [Math.cos(e) * 0.24, 1.02 + Math.sin(e) * 0.24, 4.12], 0.025, C('#5a3a22'), 4); }
  for (const s of [1, -1]) for (let i = 0; i < 9; i++) b.ball(s * 1.6, Y - 0.05, -2.5 + i * 0.83, 0.045, L.white, C(['#fff3c4', '#ffd166', '#ffb38a'][i % 3])); for (const s of [1, -1]) { const x = s * 1.78; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, e = (i + 1) / 12 * 6.283; rod(b, [x, 0.34 + Math.cos(a) * 0.2, -5.4 + Math.sin(a) * 0.2], [x, 0.34 + Math.cos(e) * 0.2, -5.4 + Math.sin(e) * 0.2], 0.05, C(i % 3 ? '#d8432e' : '#f4f1e6'), 4); } }
  rod(b, [0, 0.6, -6.3], [0, 1.7, -6.5], 0.03, FR, 5); ['#169b62', '#f4f1e6', '#ff883e'].forEach((c, i) => { const z = -6.5 - i * 0.24, q = [[0.01, 1.3, z], [0.01, 1.28, z - 0.24], [0.01, 1.66, z - 0.24], [0.01, 1.68, z]]; b.quad(...q, FULL, L.white, C(c)); b.quad(q[1], q[0], q[3], q[2], FULL, L.white, C(c)); });
}
const SEATS = [[0, 3.75, 'skip'], [-1.32, 1.3], [-0.84, 1.3], [1.08, 0.1], [-1.1, -1.1], [0.84, -2.3], [1.34, -2.3]], MINE = [-0.62, -4.6], HERS = [0.62, -4.6];

export class LiffeyBoat {
  constructor({ r, W, tune, models, Character, luas }) {
    Object.assign(this, { r, W, tune, luas }); this.river = measure(W.river); this.way = round(this.river, W.bridges); const b = new Builder(); b.at(0, 0); hull(b); this.mesh = b.finish(r); this.model = m4.create(); this.t = 0; this.v = 0; this.wait = 6; this.pos = [0, WATER, 0]; this.yaw = 0; this.roll = 0; this.asked = new Set();
    this.s = this.way.stops.find(q => q.stage === 1).s; this.bridges = W.bridges.map(q => ({ c: q.c, w: q.w, t: q.t })); this.lamp = [0, 0, 0, 0.5]; W.lights.push(this.lamp); const R = rng(1816);
    const person = (body, look, at) => { const c = new Character(models[body], { skin: ['#f3d1b8', '#e8b896', '#8d5a3a', '#d9a27c'][Math.floor(R() * 4)], beard: false, pattern: 0, patCol: '#ffffff', ...dress(R, body, 'stand'), prop: null, body, ...look }); c.seat = at; c.pos = [0, -50, 0]; c.a.t = R() * 2; c.play('sit', 0.01); c.far = 1e9; return c; };
    this.folk = SEATS.map(([x, z, k], i) => person(k || i % 2 ? 'm' : 'f', k ? { top: 'coat', topCol: '#1f2d44', hair: 'buzz', hairCol: '#c9c6be', beard: true, hat: 'cap', hatCol: '#1f2d44', skin: '#e2ab88' } : { hat: 'none' }, [x, z])); this.orla = person('f', ORLA, HERS); this.place(0);
  }
  get S() { const S = this.ui.S(), q = S.boat = S.boat || {}; q.said = q.said || {}; return q; }
  get riding() { return !!this.luas.rider?.boat; }
  count() { return TALKS.filter(q => this.S.said[q.id]).length; }
  figures() { return this.riding ? [...this.folk, this.orla] : this.folk; }
  goal() { return this.S.end ? null : 'chat:boat-orla'; }
  cast() { const q = this.W.stages[1]; return [{ id: 'boat-orla', quay: 'boat', pack: 'way', who: 'Orla', icon: '⛴️', body: 'f', look: ORLA, exact: [...q.orla, q.yaw], open: () => this.meet(), isDone: () => !!this.S.end, info: 'The guide of the Liffey boat', shown: () => !this.riding }]; }

  // ---------------------------------------------------------------- moving
  /** The stop the boat reaches next. */
  next() { const w = this.way, d = q => ((q.s - this.s) % w.len + w.len) % w.len; let best = null, bd = 1e9; for (const q of w.stops) { const e = d(q); if (e > 0.6 && e < bd && (!this.riding || q.stage === this.luas.rider.to)) { bd = e; best = q; } } return [best, bd]; }
  place(dt) {
    const w = this.way, a = w.at(this.s + 3), q = w.at(this.s - 3), p = w.at(this.s); this.pos[0] = p[0]; this.pos[2] = p[1]; this.pos[1] = WATER + Math.sin(this.t * 1.1) * 0.025; const yaw = Math.atan2(a[0] - q[0], a[1] - q[1]); let o = yaw - this.yaw; o = Math.atan2(Math.sin(o), Math.cos(o)); this.roll += ((dt ? Math.max(-0.05, Math.min(0.05, -o / dt * 0.12)) : 0) + Math.sin(this.t * 0.8) * 0.012 - this.roll) * Math.min(1, dt * 1.5); this.yaw = yaw; const l = this.at(0, 1.6, 0.8); this.lamp[0] = l[0]; this.lamp[1] = l[1]; this.lamp[2] = l[2];
    for (const c of [...this.folk, this.orla]) { const s = this.at(c.seat[0], FLOOR, c.seat[1]); c.pos[0] = s[0]; c.pos[1] = s[1]; c.pos[2] = s[2]; c.yaw = this.yaw; }
  }
  at(x, y, z) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw), y1 = y + x * Math.sin(this.roll); return [this.pos[0] + x * c + z * s, this.pos[1] + y1, this.pos[2] - x * s + z * c]; }
  update(dt, player, still) {
    dt = Math.min(dt, 0.05); const p = player.pos, far = Math.hypot(this.pos[0] - p[0], this.pos[2] - p[2]); for (const c of this.folk) c.far = far; this.orla.far = this.riding ? 1 : 1e9; if (still) return; this.t += dt; const top = this.tune.boat_speed;
    if (this.wait > 0) { this.wait -= dt; this.v = 0; } else { const [stop, d] = this.next(), w = this.way, turn = [w.at(this.s + 7), w.at(this.s - 7)], bend = Math.hypot(turn[0][0] - turn[1][0], turn[0][1] - turn[1][1]) < 12.6, want = Math.min(this.riding ? top : top * 0.6, Math.sqrt(2 * 1.1 * Math.max(0.02, d - 0.5)) + 0.05, bend ? 3.4 : 99); this.v += Math.max(-3 * dt, Math.min(1.5 * dt, want - this.v)); this.s = (this.s + this.v * dt) % w.len; if (d < 0.75) { this.wait = 9; this.there = stop.stage; } }
    this.place(dt); if (far < 75) { for (const c of this.folk) c.update(dt); if (this.riding) this.orla.update(dt); }
  }
  /** The passenger sits at the back; true when the boat has arrived. */
  carry(player) {
    const s = this.at(MINE[0], FLOOR, MINE[1]); player.pos[0] = s[0]; player.pos[1] = s[1]; player.pos[2] = s[2]; player.yaw = this.yaw; player.footing = null; player.play('sit', 0.1); player.speedMul = 1; const r = this.luas.rider; r.tram.yaw = this.yaw; if (this.there === r.to && this.wait > 0) return true;
    if (this.S.on && this.v > 0.5) { const q = TALKS.find(q => !this.S.said[q.id] && !this.asked.has(q.id) && Math.abs(this.pos[0] - q.x) < 6); if (q) { this.asked.add(q.id); this.ask(q); } } return false;
  }
  board(a, b, player) {
    const dir = b > a ? -1 : 1, stop = this.way.stops.find(q => q.stage === a && (a === 0 || a === LAST || q.dir === dir)); this.s = stop.s; this.v = 0; this.wait = 1.6; this.there = -1; this.asked.clear(); this.t += 1; this.luas.rider = { boat: true, from: a, to: b, tram: { yaw: 0, pos: this.pos } }; this.place(0); this.carry(player); player.pos[1] = this.pos[1] + FLOOR;
  }
  /** Where one gets off. */
  leave() { const q = this.W.stages[this.luas.rider.to]; this.luas.rider = null; this.wait = 8; return q; }
  /** How much of a bridge is above the boat: 0 = none, 1 = in the middle of the arch. */
  under() { let k = 0; for (const q of this.bridges) { const d = Math.abs((this.pos[0] - q.c[0]) * q.t[0] + (this.pos[2] - q.c[1]) * q.t[1]), side = Math.abs((this.pos[0] - q.c[0]) * q.t[1] - (this.pos[2] - q.c[1]) * q.t[0]); if (side < 40) k = Math.max(k, soft(clamp01((q.w + 21 - d) / 9))); } return k; }
  /** The camera of a passenger: free above the boat, close behind the bench under a bridge. */
  camera(cam, player, turn) {
    if (cam.boatYaw != null) cam.yaw += turn(this.yaw, cam.boatYaw); cam.boatYaw = this.yaw; const k = this.under(), p = player.pos, yaw = cam.yaw + turn(this.yaw + Math.PI, cam.yaw) * k, pitch = Math.max(0.12, cam.pitch) * (1 - k) + 0.02 * k, d = this.tune.boat_camera * (1 - k) + 2.6 * k, y = p[1] + 1.5 * (1 - k) + 1.22 * k, c = Math.cos(pitch); cam.curDist = d; cam.ty = null; cam.tgt = [p[0], y, p[2]]; cam.pos = [p[0] + Math.sin(yaw) * c * d, y + Math.sin(pitch) * d, p[2] + Math.cos(yaw) * c * d];
  }
  draw(cam, reach = 170) { if (Math.hypot(this.pos[0] - cam[0], this.pos[2] - cam[2]) > reach + 8) return; const c = Math.cos(this.yaw), s = Math.sin(this.yaw), a = Math.cos(this.roll), e = Math.sin(this.roll); this.model.set([c * a, e, -s * a, 0, -c * e, a, s * e, 0, s, 0, c, 0, this.pos[0], this.pos[1], this.pos[2], 1]); for (const m of this.mesh) this.r.drawMesh(m, this.model); }

  // ---------------------------------------------------------------- Orla and the passengers
  meet() {
    const { toast } = this.ui; if (this.S.end) return toast('⛴️ “My voice is back! But the passengers still ask for you.”', 4500); if (this.S.on) return this.menu(1);
    this.quiz({ k: 'hi', say: 'Hello! *cough* I am the guide on this boat, but I have lost my voice. Could you talk to the passengers for me?', ask: 'What do you say?', a: ["Of course! I'd love to help.", "Of course! I'm love to help.", 'Of course! I would like help you.'], no: "I'D LOVE TO help = I would love to help." }, () => this.start());
  }
  start() { this.S.on = 1; this.ui.save(); this.ui.sound.play('found', 0.5); this.ui.openModal(`${this.ui.head('⛴️', 'Guide for a day', 'Ten places, ten questions')}<div class="body"><p>Orla gives you her <b>cards</b>. There is a card for every place on the river.</p><p>The passengers ask you questions while the boat goes past. Look at the card and choose the best sentence.</p><p class="small">You need more than one trip: some places are up the river, some are down the river.</p><div class="btnrow"><button class="btn" id="bGo">Get on the boat</button><button class="btn sec" data-close>Later</button></div></div>`, c => { c.querySelector('#bGo').onclick = () => this.menu(this.near ?? 1); }); }
  quiz(q, next) { this.ui.quiz({ icon: '⛴️', title: 'Orla', sub: 'The guide of the Liffey boat', face: '👩‍🦰', body: 'f', who: 'boat-orla', mute: 1, key: 'boat-' + q.k, ...q }, next); }
  ask(q) {
    const i = TALKS.indexOf(q); this.quiz({ k: q.id, icon: q.icon, title: q.name, sub: `Orla’s card: ${q.card}`, face: ['👴', '👩', '👦', '🧕', '👨‍🦱'][i % 5], body: i % 2 ? 'f' : 'm', who: 'boat-passenger', say: q.say, ask: 'What do you tell the passengers?', a: q.a, no: q.no }, () => {
      const { save, addPoints, tune, toast, closeModal, sound } = this.ui; closeModal(); this.S.said[q.id] = 1; addPoints(tune.points_boat); save(); const n = this.count(); if (n < TALKS.length) return toast(`⛴️ The passengers nod. ${n} of ${TALKS.length} places. +${tune.points_boat} points`, 3200);
      this.S.end = 1; addPoints(tune.points_boat * 3); save(); sound.play('found', 0.7); this.ui.openModal(`${this.ui.head('⛴️', 'What a guide!', 'Ten of ten places')}<div class="body"><div class="tour"><div class="av">👩‍🦰</div><div class="bubble"><span>“They are clapping! You know the river better than I do. The boat is always free for you.”</span></div></div><p>You have answered all the questions on the Liffey. <b>+${tune.points_boat * 4} points</b></p><div class="btnrow"><button class="btn" data-close>Enjoy the ride</button></div></div>`); });
  }
  /** At a stage: where to? */
  menu(from) {
    const { openModal, head, esc, closeModal, go } = this.ui, here = STAGES[from], open = i => TALKS.filter(q => !this.S.said[q.id] && q.x < Math.max(here.x, STAGES[i].x) + 1 && q.x > Math.min(here.x, STAGES[i].x) - 1).length; this.near = from;
    openModal(`${head('⛴️', 'The Liffey boat', here.name)}<div class="body"><p>The boat goes under the bridges. The trip is free${this.S.on && !this.S.end ? ' for guides' : ' today'}.</p>${this.S.on ? '' : '<p>Orla, the guide, has lost her voice. <button class="gl" id="bHelp">Help her with the passengers</button></p>'}<p><b>Where would you like to go?</b></p><div class="btnrow" style="flex-direction:column;align-items:stretch">${STAGES.map((q, i) => i === from ? '' : `<button class="btn" style="padding:9px 14px;height:auto" data-to="${i}">${i < from ? '➡️ East' : '⬅️ West'}: ${esc(q.name)}<br><small style="font-weight:600;opacity:.9">${esc(q.near)}${this.S.on && open(i) ? ` · ${open(i)} open question${open(i) > 1 ? 's' : ''}` : ''}</small></button>`).join('')}</div></div>`, c => { c.querySelector('#bHelp')?.addEventListener('click', () => this.meet()); c.querySelectorAll('[data-to]').forEach(b => b.onclick = () => { closeModal(); go(from, +b.dataset.to); }); });
  }
  note() { const { esc } = this.ui, n = this.count(); return `<div class="note"><h3>⛴️ Guide on the Liffey (${n}/${TALKS.length})</h3><p class="small" style="margin:0 0 4px">${this.S.end ? 'You have answered every question on the river.' : this.S.on ? 'Take the boat and answer the passengers.' : "Orla waits at the boat stage on Bachelor's Walk."}</p><ul>${TALKS.filter(q => this.S.said[q.id]).map(q => `<li>${q.icon} <b>${esc(q.name)}:</b> ${esc(q.a[0])}</li>`).join('')}</ul>${this.S.end ? '' : '<p><button class="gl" data-boat="1">Show me the way to the boat</button></p>'}</div>`; }
  bind(c) { c.querySelector('[data-boat]')?.addEventListener('click', () => this.ui.lead('chat:boat-orla')); }
}
