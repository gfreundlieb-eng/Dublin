// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// The runaway pony: Duchess has left her yard in Queen Street. The player follows her trail through six streets and says what must, might or can't
// have happened; at the canal she is found, and then one rides her home. Afterwards she can be ridden whenever one likes. Jodie, the
// others and the whole story are invented; the places are real (trail.js). S.pony = { on: 1, got: { gate: 1, … }, at: [x, z, yaw], end: 1 }.
import { Builder, C } from './builder.js';
import { L } from './textures.js';
import { mul, at, rx, ry, rz, pelts } from './animals.js';
import { loft } from './deer.js';
import { rod } from './green.js';
import { rng } from './math.js';
import { HORSEYARD, FOOTPARK, POWDER, HUNGRY, STMARY, CANAL } from './layout.js';

const PI = Math.PI, spot = (q, u, v, turn = 0) => { const c = Math.cos(q.yaw), s = Math.sin(q.yaw); return [q.at[0] + u * c + v * s, q.at[1] - u * s + v * c, q.yaw + turn]; };
const HOME = spot(HORSEYARD, -4.4, -4.6, 0.5), FOUND = spot(CANAL, 11.4, -4, PI / 2 - 0.3);
const PEOPLE = {
  jodie: { who: 'Jodie', role: 'has a horse yard in Queen Street', body: 'f', face: '👩‍🌾', icon: '🐴', at: "Jodie's stables", exact: spot(HORSEYARD, 1.3, -3, -0.2), look: { top: 'jacket', topCol: '#3f5a3a', bottomCol: '#6d5a40', hair: 'pony', hairCol: '#8a4a24', skin: '#f3d1b8', hat: 'none' } },
  mags: { who: 'Mags', role: 'grows vegetables in the park', body: 'f', face: '👵', icon: '🥕', at: 'Bridgefoot Street Park', exact: spot(FOOTPARK, 2.8, -7, -0.2), look: { top: 'jumper', topCol: '#a5533a', bottomCol: '#3a4a5a', hair: 'buns', hairCol: '#c8c0b0', skin: '#f0cdb2', hat: 'straw', glasses: true } },
  fiachra: { who: 'Fiachra', role: 'tells visitors about old Dublin', body: 'm', face: '🧔', icon: '🛢️', at: 'the old crane in Winetavern Street', exact: spot(POWDER, 1, -2.2, 0.2), look: { top: 'coat', topCol: '#4a2f1f', bottomCol: '#2f2a26', hair: 'waves', hairCol: '#3a2418', skin: '#e8b896', hat: 'cap', hatCol: '#6d5a40', beard: true } },
  tuite: { who: 'Mr Tuite', role: "gardener at King's Inns", body: 'm', face: '👨‍🌾', icon: '🌼', at: "King's Inns", exact: spot(HUNGRY, 7.9, -1.8, 0.1), look: { top: 'jacket', topCol: '#5a6a44', bottomCol: '#4a4034', hair: 'buzz', hairCol: '#b8b0a0', skin: '#f0cdb2', hat: 'cap', hatCol: '#4a5a3a' } },
  zofia: { who: 'Zofia', role: 'waitress at The Church', body: 'f', face: '👩‍🍳', icon: '💐', at: 'The Church', exact: spot(STMARY, -2.8, -0.9, 0.1), look: { top: 'jacket', topCol: '#1d2024', bottomCol: '#1d2024', hair: 'waves', hairCol: '#d8b070', skin: '#f3d1b8', hat: 'none' } },
  dessie: { who: 'Dessie', role: 'looks after the lock', body: 'm', face: '👴', icon: '⚓', at: 'the Royal Canal', exact: spot(CANAL, 5.2, -4, 0.2), look: { top: 'jumper', topCol: '#25405a', bottomCol: '#3a3630', hair: 'buzz', hairCol: '#c8c0b0', skin: '#e8b896', hat: 'cap', hatCol: '#25324a', beard: true } },
};
/** What the player concludes. want = how sure one is; told = the answer. */
export const LINES = [
  { id: 'gate', at: 'jodie', say: 'I was feeding the others. When I turned round, the gate was open and she was gone!', want: 'You are sure about the reason. What do you say?', a: ['Somebody must have forgotten to lock it.', 'Somebody must forgot to lock it.', "Somebody can't have forgotten to lock it."], no: 'You are sure about something in the past: MUST HAVE + third form.', told: 'That somebody was me. Please don\'t tell anybody! She loves carrots, and there is a garden in the park in Bridgefoot Street, over the river. Have a look there, will you?', card: 'The gate was not locked. She loves carrots → the park' },
  { id: 'rabbit', at: 'mags', say: 'Look at that! All my carrots are gone! Was it a rabbit?', want: 'The footprints are as big as cups. So you are sure: no rabbit!', a: ["It can't have been a rabbit.", 'It must have been a rabbit.', "It can't has been a rabbit."], no: "Sure that it was NOT so: CAN'T HAVE + third form.", told: 'A pony? In my carrots? Well … she has good taste. I only saw a grey tail, there at the gate.', card: 'She ate nine carrots.' },
  { id: 'river', at: 'mags', say: 'And where is she now?', want: 'It is possible, but you are not sure.', a: ['She might have gone to the river.', 'She must have gone to the river.', 'She might went to the river.'], no: 'Only possible, not sure: MIGHT HAVE + third form.', told: 'Could be! Carrots make you thirsty. There is a man with an old crane at the bottom of Winetavern Street, near the river. He sees everything. Ask him!', card: 'Thirsty? → the old crane in Winetavern Street' },
  { id: 'bells', at: 'fiachra', say: 'A pony? Yes! She was drinking from my barrel. Then the bells of Christ Church started, and whoosh, off she went!', want: 'You are sure about the reason.', a: ['The bells must have frightened her.', 'The bells must frightened her.', 'The bells might be frightened her.'], no: 'MUST + HAVE + third form: must HAVE frightened.', told: "The poor thing! She ran over the bridge and up Church Street, as far as King's Inns. That is where the lawyers are. One of them shouted: “Objection!”", card: "The bells frightened her → King's Inns" },
  { id: 'flowers', at: 'tuite', say: 'Forty flowers this morning, and now there are two! Was that the Hungry Tree?', want: 'Trees eat slowly. You are sure who it was.', a: ['Duchess must have eaten them.', 'Duchess must have ate them.', 'Duchess must has eaten them.'], no: 'Eat, ate, EATEN. And after MUST it is always HAVE, never “has”.', told: 'So that is her name! Then a white wedding car came by, full of flowers. She walked behind it, all the way to The Church in Liffey Street.', card: 'She followed a car full of flowers → The Church' },
  { id: 'guests', at: 'zofia', say: 'A white car, a bride, and a grey pony with a flower in her mouth! Everybody took photos, and nobody stopped her.', want: 'Why did nobody stop her? You are sure.', a: ['They must have thought that she was the wedding pony.', 'They must have think that she was the wedding pony.', 'They must thought that she was the wedding pony.'], no: 'Think, thought, THOUGHT: they must HAVE THOUGHT.', told: "That's it! And then she ate the bride's bouquet. The bride laughed until she cried. Later I saw her on the road to Croke Park, where the canal is. The pony, not the bride!", card: 'She ate the bouquet → the Royal Canal' },
  { id: 'her', at: 'dessie', say: 'I have a small grey visitor over there. She has been eating my grass for an hour. Whose is she?', want: 'You look at the pony, and you are sure.', a: ['That must be Duchess!', "That can't be Duchess!", 'That must to be Duchess!'], no: 'Sure about NOW: MUST + BE, without “to”.', told: 'Duchess! Listen, she knows her name. Look at her ears!', card: 'Found!' },
  { id: 'tired', at: 'dessie', say: 'But she does not move. She only looks at me.', want: 'She has walked through half the city. What is the reason?', a: ['She must be tired.', 'She must being tired.', "She can't be tired."], no: 'MUST + BE. And after such a long way you are quite sure.', told: 'Then ride her home, nice and slowly. I have just talked to Jodie on the phone. She says: whoever finds Duchess may ride her!', card: 'Now ride her home!' },
  { id: 'home', at: 'jodie', say: 'Duchess! You bold girl! I was so worried … Is she hungry, do you think?', want: 'Think of everything you have found out!', a: ["She can't be hungry. She has eaten carrots, flowers and a bouquet!", "She can't to be hungry. She has eaten carrots, flowers and a bouquet!", "She mustn't to be hungry. She has eaten carrots, flowers and a bouquet!"], no: "Sure that it is NOT so: CAN'T + BE, without “to”." },
];
const LINKS = { 'small:hungry': 'The Hungry Tree: he eats even more slowly', 'small:behan': 'Brendan Behan on his bench at the canal', 'small:henrietta': '14 Henrietta Street: one house, two worlds' };
const turned = a => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (v, a, b) => v < a ? a : v > b ? b : v;

export class Pony {
  constructor({ r, grid }) {
    this.r = r; this.grid = grid; this.pos = [0, 0, 0]; this.yaw = 0; this.v = 0; this.step = 0; this.t = 0; this.up = 0; this.ridden = false; this.mode = 'lost'; this.off = [0, 0.5, 0.75, 0.25]; this.mesh();
    this.list = Object.entries(PEOPLE).map(([id, p]) => ({ id: 'pony-' + id, quay: 'pony', pack: 'way', who: p.who, icon: p.icon, body: p.body, look: { prop: null, ...p.look }, exact: p.exact, info: 'The runaway pony', open: () => this.open(id), isDone: () => this.S.end || !!this.S.on && !LINES.some(l => l.at === id && !this.has(l.id)) }));
  }
  mesh() {
    const R = rng(7), { fur, e } = pelts(R), r = this.r, make = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; }, A = C('#9a978f'), B = C('#b5b1a6'), D = C('#5c5a56'), M = C('#4a4742'), M2 = C('#64605a'), K = C('#0c0d10', 0.8), H = C('#2a2622'), T = C('#5a2f1a', 0.25), G = C('#24573a'), Y = C('#d9b45a', 0.5), SK = C('#6a625c');
    this.M = {
      body: make(b => { loft(b, [[-0.7, 0.99, 0.02, 0.03], [-0.67, 0.98, 0.13, 0.16], [-0.56, 0.96, 0.215, 0.25], [-0.38, 0.94, 0.25, 0.28], [-0.15, 0.91, 0.255, 0.275], [0.1, 0.9, 0.25, 0.272], [0.3, 0.92, 0.228, 0.28], [0.46, 0.96, 0.18, 0.25], [0.56, 1, 0.1, 0.16], [0.6, 1.01, 0.02, 0.03]].map(([z, y, w, h]) => [0, y, z, w, h]), A, B, 26);
        for (const z of [0.36, -0.45]) for (const s of [-1, 1]) e(b, [s * 0.13, 0.82, z], [0.1, 0.22, 0.14], A, 16, 11); // shoulders and haunches
        for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1, a = 0.55 + R() * 1.15, z = -0.58 + R() * 0.24 + (i % 3 === 0 ? 0.74 : 0); e(b, [s * Math.sin(a) * 0.247, 0.94 + Math.cos(a) * 0.268, z], [0.006, 0.024 + R() * 0.01, 0.028 + R() * 0.012], B, 7, 5); } // the dapples
        // blanket, saddle, girth, stirrups
        const band = (z0, z1, k, c, a0 = -1.25, a1 = 1.25) => { const n = 18, p = (z, a) => [Math.sin(a) * (0.256 + k), 0.905 + Math.cos(a) * (0.276 + k), z]; for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n; b.quad(p(z1, a), p(z1, q), p(z0, q), p(z0, a), [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, c); } };
        band(-0.3, 0.25, 0.012, G); band(-0.32, -0.29, 0.015, Y); band(0.24, 0.27, 0.015, Y); band(-0.02, 0.05, 0.02, T, 1.2, 5.08); band(-0.16, 0.17, 0.026, T, -0.95, 0.95); loft(b, [[-0.27, 1.27, 0.03, 0.01], [-0.23, 1.265, 0.17, 0.05], [-0.1, 1.215, 0.15, 0.04], [0.06, 1.21, 0.12, 0.04], [0.17, 1.25, 0.075, 0.05], [0.21, 1.27, 0.02, 0.02]].map(([z, y, w, h]) => [0, y, z, w, h]), T, T, 16);
        for (const s of [-1, 1]) { rod(b, [s * 0.25, 1.02, 0.05], [s * 0.325, 0.68, 0.09], 0.01, T, 6); const q = [[-0.05, 0.56], [-0.045, 0.64], [0, 0.69], [0.045, 0.64], [0.05, 0.56], [-0.05, 0.56]]; for (let i = 0; i < 5; i++) rod(b, [s * 0.33, q[i][1], 0.09 + q[i][0]], [s * 0.33, q[i + 1][1], 0.09 + q[i + 1][0]], 0.009, C('#b8bcc0', 0.9), 6); } }),
      // neck and head turn at the withers: [0, 1.05, 0.48]
      head: make(b => { loft(b, [[0, -0.1, -0.14, 0.15, 0.24], [0, 0.03, 0.0, 0.135, 0.22], [0, 0.17, 0.09, 0.108, 0.175], [0, 0.31, 0.17, 0.09, 0.145], [0, 0.42, 0.24, 0.08, 0.12], [0, 0.48, 0.28, 0.03, 0.05]], A, A, 20); loft(b, [[0, 0.5, 0.2, 0.02, 0.03], [0, 0.49, 0.235, 0.08, 0.09], [0, 0.455, 0.31, 0.092, 0.112], [0, 0.39, 0.4, 0.078, 0.092], [0, 0.32, 0.5, 0.06, 0.066], [0, 0.265, 0.585, 0.056, 0.058], [0, 0.23, 0.63, 0.048, 0.048], [0, 0.215, 0.652, 0.016, 0.018]], A, A, 20); e(b, [0, 0.235, 0.62], [0.052, 0.05, 0.045], SK, 14, 9);
        for (const s of [-1, 1]) { e(b, [s * 0.084, 0.47, 0.345], [0.013, 0.02, 0.024], K, 10, 8); e(b, [s * 0.08, 0.492, 0.345], [0.02, 0.01, 0.034], D, 9, 6); e(b, [s * 0.033, 0.243, 0.657], [0.012, 0.014, 0.009], K, 8, 6); e(b, [s * 0.052, 0.62, 0.235], [0.028, 0.082, 0.024], A, 11, 8); e(b, [s * 0.056, 0.615, 0.25], [0.017, 0.06, 0.014], SK, 9, 6); rod(b, [s * 0.075, 0.33, 0.44], [s * 0.095, 0.53, 0.26], 0.008, T, 6); rod(b, [s * 0.064, 0.26, 0.57], [s * 0.1, 0.17, -0.02], 0.007, T, 6); rod(b, [s * 0.1, 0.17, -0.02], [s * 0.07, 0.36, -0.2], 0.007, T, 6); }
        rod(b, [-0.076, 0.36, 0.46], [0.076, 0.36, 0.46], 0.009, T, 6); rod(b, [-0.09, 0.545, 0.29], [0.09, 0.545, 0.29], 0.009, T, 6);
        for (let i = 0; i < 9; i++) { const q = i / 8, y = 0.13 + q * 0.42, z = -0.19 + q * 0.38; e(b, [0.012, y, z], [0.03, 0.07, 0.055], M, 9, 6); fur(b, [0.02, y - 0.01, z - 0.005], [0.075, 0.055, 0.05], 34, 0.17, 0.014, [M, M2, M], [0.35, -1, -0.15], d => d[0] > -0.35); } fur(b, [0, 0.56, 0.27], [0.045, 0.03, 0.045], 40, 0.13, 0.012, [M, M2], [0, -0.8, 0.6], d => d[2] > -0.3); }),
      up: make(b => { e(b, [0, -0.02, 0], [0.085, 0.16, 0.115], A, 14, 10); b.cyl(0, 0, -0.43, -0.02, 0.05, 0.088, 14, L.white, A); e(b, [0, -0.43, 0.005], [0.054, 0.06, 0.058], A, 12, 8); }),
      low: make(b => { b.cyl(0, 0, -0.32, 0, 0.035, 0.048, 12, L.white, D); e(b, [0, -0.32, 0], [0.044, 0.045, 0.05], D, 11, 8); b.cyl(0, 0.01, -0.39, -0.31, 0.044, 0.04, 12, L.white, D); b.cyl(0, 0.015, -0.445, -0.38, 0.063, 0.05, 14, L.white, H); fur(b, [0, -0.35, -0.01], [0.043, 0.04, 0.045], 34, 0.075, 0.011, [M2, D], [0, -1, -0.25]); }),
      tail: make(b => { for (let i = 0; i < 7; i++) e(b, [0, -0.02 - i * 0.075, -0.03 - Math.sin(i * 0.35) * 0.09], [0.034 + Math.sin(i * 0.5) * 0.016, 0.065, 0.036 + Math.sin(i * 0.5) * 0.014], M, 9, 7); fur(b, [0, -0.28, -0.1], [0.05, 0.26, 0.05], 150, 0.22, 0.015, [M, M2, M], [0, -1, -0.12]); }),
    };
  }
  /** Where she is: lost, found at the canal (or where one got off), at home. */
  update(dt, p) {
    const S = this.S, mode = S.end ? 'home' : this.has('guests') ? 'found' : 'lost', put = q => { this.pos = [q[0], this.grid.ground(q[0], q[1]), q[1]]; this.yaw = q[2]; };
    if (mode !== this.mode) { const old = this.mode; this.mode = mode; if (mode === 'found') put(S.at || FOUND); else if (mode === 'home' && (old === 'lost' || !this.near(HOME, 16))) put(HOME); }
    if (mode === 'lost') return; this.t += dt;
    if (this.ridden) { if (!S.end) S.at = [this.pos[0], this.pos[2], this.yaw]; } else { this.v += (0 - this.v) * Math.min(1, dt * 5); if (mode === 'home' && !this.near(HOME, 6) && Math.hypot(this.pos[0] - p[0], this.pos[2] - p[2]) > 90) put(HOME); } // she finds her way home alone
    const up = this.ridden || this.v > 0.4 ? 1 : Math.hypot(this.pos[0] - p[0], this.pos[2] - p[2]) < 4.5 ? 0.85 : clamp(Math.sin(this.t * 0.3) * 3 - 1.2, 0, 0.8); this.up += (up - this.up) * Math.min(1, dt * 2.6);
  }
  near([x, z], d) { return Math.hypot(this.pos[0] - x, this.pos[2] - z) < d; }
  get here() { return this.mode !== 'lost'; }
  /** May one ride her, and does one stand next to her? */
  ready(p) { return this.here && !this.ridden && (this.S.end || this.has('tired')) && this.near([p[0], p[2]], 2.4); }
  place() { return this.here && (this.S.end || this.has('tired')) ? { pos: [this.pos[0], this.pos[2]] } : null; }
  /** She has carried somebody so far; the hooves are heard. */
  walk(metres, v, sound) { const k = v < 2.6 ? 1.7 : v < 8.5 ? 2.7 : 4.4, a = Math.floor(this.step * 2); this.v = v; this.step += metres / k; if (Math.floor(this.step * 2) !== a) sound?.play(a % 2 ? 'step0' : 'step1', v < 3 ? 0.35 : 0.5, { rate: 1.55 + (a % 3) * 0.08 }); }
  bob() { const go = clamp(this.v / 3, 0, 1); return Math.abs(Math.sin(this.step * 2 * PI)) * (0.02 + 0.045 * go) * go; }
  draw(cam, reach) {
    if (!this.here || Math.hypot(this.pos[0] - cam[0], this.pos[2] - cam[2]) > reach) return; const r = this.r, M = this.M, v = this.v, go = clamp(v / 1.2, 0, 1), fast = clamp((v - 9) / 4, 0, 1), s = this.step * 2 * PI, y = this.pos[1] + this.bob(), t = this.t;
    const B = mul(at(this.pos[0], y, this.pos[2]), mul(ry(this.yaw), mul(at(0, 0.9, 0), mul(rx(-Math.sin(s) * 0.09 * fast), at(0, -0.9, 0))))); r.drawMesh(M.body, B);
    const nod = (1 - this.up) * 1.5 + Math.sin(s * 2) * 0.05 * go + fast * 0.25 + Math.sin(t * 2.3) * 0.03 * (1 - this.up); r.drawMesh(M.head, mul(B, mul(at(0, 1.05, 0.48), mul(ry(Math.sin(t * 0.5) * 0.16 * (1 - go)), rx(nod)))));
    r.drawMesh(M.tail, mul(B, mul(at(0, 1.08, -0.67), mul(rz(Math.sin(t * 1.7) * 0.16), rx(0.12 + 0.5 * clamp(v / 12, 0, 1))))));
    // four legs: left front, right front, left back, right back; walk, trot and gallop have their own order
    const gait = v < 2.6 ? [0.25, 0.75, 0, 0.5] : v < 8.5 ? [0, 0.5, 0.5, 0] : [0, 0.14, 0.52, 0.64], big = v < 2.6 ? 0.42 : v < 8.5 ? 0.58 : 0.8;
    for (let i = 0; i < 4; i++) { this.off[i] += (gait[i] - this.off[i]) * 0.06; const f = i < 2, q = (this.step + this.off[i]) * 2 * PI, a = -Math.sin(q) * big * go + (f ? 0 : 0.1), k = Math.max(0, Math.cos(q)) * (0.35 + big) * go; const U = mul(B, mul(at(i % 2 ? -0.13 : 0.13, 0.86, f ? 0.36 : -0.47), rx(a))); r.drawMesh(M.up, U); r.drawMesh(M.low, mul(U, mul(at(0, -0.43, 0), rx(k - (f ? 0 : 0.1))))); }
  }

  cast() { return this.list; }
  get S() { const S = this.ui.S(), q = S.pony = S.pony || {}; q.got = q.got || {}; return q; }
  has(id) { return !!this.S.got[id]; }
  count() { return LINES.filter(l => this.has(l.id)).length; }
  next() { return this.S.end ? null : !this.S.on ? 'jodie' : LINES.find(l => !this.has(l.id))?.at || 'jodie'; }
  /** The way home begins at the pony. */
  goal() { const n = this.next(); return n && (this.has('tired') && !this.ridden && !this.near(HOME, 14) ? 'steed:0' : 'chat:pony-' + n); }
  notes() { const l = LINES.filter(q => q.card && this.has(q.id)); return l.length ? `<div style="margin:8px 0;padding:9px 12px;border-radius:8px;border:2px dashed #a08a6a;background:#fbf4e2;color:#2f2a22">🐾 <b>The trail</b>${l.map(q => `<br>• ${this.ui.esc(q.card)}`).join('')}</div>` : ''; }
  note() {
    const { esc } = this.ui, n = this.count(), p = PEOPLE[this.next()], ride = this.goal() === 'steed:0'; if (!this.S.on) return `<div class="note"><h3>🐴 The runaway pony (0/${LINES.length})</h3><p class="small">Somebody has lost a pony in Queen Street. Jodie is in her yard and needs help.</p><p><button class="gl" data-pony="1">Show me the way to Jodie</button></p></div>`;
    return `<div class="note"><h3>🐴 The runaway pony (${n}/${LINES.length})</h3>${this.S.end ? '<p class="small">Duchess is at home again. You may ride her whenever you like: she waits in the yard in Queen Street.</p>' : `<p class="small">Next: ${ride ? 'Duchess. Ride her home!' : `${esc(p.who)}, at ${esc(p.at)}.`}</p>${this.notes()}`}<p><button class="gl" data-pony="1">Show me the way</button></p></div>`;
  }
  bind(c) { c.querySelector('[data-pony]')?.addEventListener('click', () => this.ui.lead(this.S.end ? 'steed:0' : this.goal())); }

  open(id) {
    const p = PEOPLE[id], n = this.next(); if (this.S.end) return this.ui.toast({ jodie: '🐴 “Take her out for a ride! And lock the gate, please.”', mags: '🥕 “I have put a sign up: NO PONIES. She can\'t read, of course.”', fiachra: '🛢️ “She comes back every day for a drink.”', tuite: '🌼 “Two flowers are enough, really.”', zofia: '💐 “The bride has sent a photo. Duchess is in the middle!”', dessie: '⚓ “The grass has never been so short.”' }[id], 4600);
    if (!this.S.on) return id === 'jodie' ? this.begin() : this.talk(p, { zofia: 'I am sorry, we are closed today. There is a wedding!' }[id] || 'Somebody is looking for a pony, I hear. Jodie, in Queen Street. She has a yard there.', 'Show me the way to Jodie');
    if (this.has('tired') && id === 'jodie' && !this.near(HOME, 14)) return this.talk(p, 'You have found her? You are a star! But where is she? Please bring her home.', 'Show me the way to Duchess');
    if (n !== id) return this.talk(p, { jodie: 'Any news? Oh, I hope nothing has happened to her!', mags: this.has('river') ? 'Try the old crane in Winetavern Street!' : 'Mind my cabbages, please.', fiachra: this.has('bells') ? "Over the bridge, up Church Street, to King's Inns!" : 'Did you know that this street once exploded?', tuite: this.has('flowers') ? 'To The Church in Liffey Street. She followed the flowers.' : 'Do not feed the tree, please. It is on a diet.', zofia: this.has('guests') ? 'She went towards Croke Park, to the canal.' : 'Sorry, we are closed today. There is a wedding!', dessie: this.has('tired') ? 'Ride her home, nice and slowly.' : 'Quiet day at the lock. Only ducks.' }[id], this.goal() === 'steed:0' ? 'Show me the way to Duchess' : `Show me the way to ${PEOPLE[n].who}`);
    this.step1(LINES.find(l => !this.has(l.id)));
  }
  talk(p, text, go) { const { openModal, head, esc } = this.ui; openModal(`${head(p.icon, p.who, p.role)}<div class="body"><div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>“${esc(text)}”</span></div></div><div class="btnrow"><button class="btn" id="tGo">${esc(go)}</button><button class="btn sec" data-close>Later</button></div></div>`, c => { c.querySelector('#tGo').onclick = () => this.ui.lead(this.goal()); }); }
  quiz(id, q, next) { const p = PEOPLE[id]; this.ui.quiz({ icon: p.icon, title: p.who, sub: p.role, face: p.face, body: p.body, who: 'pony-' + id, mute: 1, ...q }, next); }
  begin() {
    this.quiz('jodie', { key: 'pony0', say: 'Have you seen a pony? Small, grey, very clever? Her name is Duchess. She has run away!', ask: 'You want to help. What do you say?', a: ['Can I help you look for her?', 'Can I help you looking for her?', 'Can I help you search her?'], no: 'HELP somebody DO something. And you look FOR somebody who is lost.' }, () => {
      const { openModal, head, sound, save } = this.ui; this.S.on = 1; save(); sound.play('found', 0.5);
      openModal(`${head('🐴', 'The runaway pony', 'Follow the trail through the city')}<div class="body"><div class="tour"><div class="av">👩‍🌾</div><div class="bubble"><span>“Oh, would you? Thank you! I can't leave the other horses alone. Look around and tell me what you think.”</span></div></div><p>🔎 A detective is sure, or not sure:</p><p><b>It must be …</b> = I am sure: yes!<br><b>It might be …</b> = It is possible.<br><b>It can't be …</b> = I am sure: no!</p><p class="small">For the past, add HAVE and the third form: <b>She must have gone. She can't have gone.</b></p><div class="btnrow"><button class="btn" id="tGo">Look around in the yard</button></div></div>`, c => { c.querySelector('#tGo').onclick = () => this.step1(LINES[0]); });
    });
  }
  step1(l) {
    this.quiz(l.at, { key: 'pony-' + l.id, say: l.say, ask: l.want, hint: '', extra: this.notes(), a: l.a, no: l.no }, () => {
      const { sound, save, addPoints, tune } = this.ui; if (!this.has(l.id)) { this.S.got[l.id] = 1; addPoints(tune.points_pony); save(); } sound.play(l.id === 'her' ? 'neigh' : 'right', 0.6); l.told ? this.answer(l) : this.finish();
    });
  }
  /** What the other one says; afterwards the next question or the way to the next place. */
  answer(l) { const { openModal, head, esc, lead } = this.ui, p = PEOPLE[l.at], n = LINES.find(q => !this.has(q.id)), same = n.at === l.at; openModal(`${head(p.icon, p.who, `Clue ${this.count()} of ${LINES.length - 1}`)}<div class="body"><p class="small">You: “${esc(l.a[0])}”</p><div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>“${esc(l.told).replace(/“/g, '‘').replace(/”/g, '’')}”</span></div></div>${this.notes()}<div class="btnrow"><button class="btn" id="tGo">${l.id === 'tired' ? '🐴 To Duchess!' : same ? 'Go on' : `To ${esc(PEOPLE[n.at].at)}!`}</button></div></div>`, c => { c.querySelector('#tGo').onclick = () => same ? this.step1(n) : lead(this.goal()); }); }
  finish() {
    const { openModal, head, sound, save, addPoints, tune, seen, lead } = this.ui; if (!this.S.end) { this.S.end = 1; delete this.S.at; addPoints(tune.points_pony * 3); if (/^(chat:pony|steed)/.test(this.ui.S().target || '')) this.ui.S().target = null; save(); } sound.play('found', 0.7); sound.play('neigh', 0.5);
    openModal(`${head('🐴', 'Home at last!', 'Duchess is back in her yard')}<div class="body"><div class="stamp">🐴 The runaway pony · +${tune.points_pony * 3} points</div><div class="tour"><div class="av">👩‍🌾</div><div class="bubble"><span>“Carrots, flowers and a wedding bouquet! No dinner for you today. And you, my friend: you may ride her whenever you like!”</span></div></div><p>🍀 <b>“You bold girl!”</b> In Ireland, <i>bold</i> does not only mean brave. It also means <b>naughty</b>: frech, ungezogen.</p><p class="small">Jodie, Duchess and this story are invented. But there really are small horse yards in the old streets of Dublin, and twice a year there is a horse fair in Smithfield, close by.</p><h3>The story goes on here:</h3><div class="btnrow" style="flex-direction:column;align-items:stretch">${Object.entries(LINKS).map(([i, t]) => `<button class="btn sec" data-l="${i}">${seen(i) ? '✓' : '➜'} ${t}</button>`).join('')}</div></div>`, c => { c.querySelectorAll('[data-l]').forEach(b => b.onclick = () => lead(b.dataset.l)); });
  }
}
