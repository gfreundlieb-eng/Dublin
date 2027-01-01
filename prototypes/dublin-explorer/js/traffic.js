// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Life in the streets: black taxis and a bus that keep left and stop for people, a postman and others on
// bicycles, and the people at the stalls, the trees and the chip shop. Own seeded random numbers.
import { Character } from './character.js';
import { dress } from './outfits.js';
import { STREETS, MERRION, P as PLACE } from './layout.js';
import { offset, along } from './world.js';
import { m4, rng } from './math.js';
import { Builder, C, WHITE } from './builder.js';
import { L } from './textures.js';
import { signUV } from './festive.js';
import { CARS, vehicle, halfOf } from './cars.js';

const UV = [[0, 0], [1, 0], [1, 1], [0, 1]], LIT = C('#fff3c4'), ROOM = C('#ffcc80'), TYRE = C('#15161a'), RED = C('#c81e1e', 0.6);
const SKIN = ['#f3d1b8', '#e8b896', '#d9a27c', '#a8744e'];
const SAY = { fruit: ['Six apples for two euro!', 'Sweet oranges! Five for two euro!', 'Bananas, lovely bananas!'], veg: ['Fresh carrots! Fresh potatoes!', 'Potatoes for your Christmas dinner!', 'Who wants the last cabbage?'], roses: ['Flowers, five euro a bunch!', 'Get your holly here!', 'Two bunches for nine euro, love!'], flowers: ['Flowers! Lovely fresh flowers!', 'Five euro for the roses!', 'A nice bunch for your mammy?'], pies: ['Hot chocolate! Mince pies!', 'Two mince pies for three euro!', 'Mind, it is hot!'], gifts: ['Christmas presents! Only ten euro!', 'Have a look, love!', 'Woolly hats and scarves!'],
  post: ['Good morning! Any letters?', 'A parcel for number fourteen!', 'Mind yourself!'], bike: ['Ding ding!', 'Sorry!', 'Watch out!'], queue: ["I'm starving!", 'One of each, please!', 'Salt and vinegar on the chips?', 'The queue is very long tonight.'] };
/** The postman: navy jacket and cap, with a moustache or beard. */
const POSTMAN = { top: 'jacket', topCol: '#1c2647', shirtCol: '#c9c4b6', bottom: 'trousers', bottomCol: '#161c33', shoeCol: '#121214', hat: 'cap', hatCol: '#1c2647', hair: 'buzz', hairCol: '#1d1410', beard: true, prop: null, skin: '#8a5a3a' };

// ------------------------------------------------------------------ models (front = +z)
const VIEW = [[0, 1], [1, 1], [1, 0], [0, 0]]; // a lit room, the right way up
const quad = (b, p, col, layer = L.white, uv = col === ROOM ? VIEW : UV) => b.quad(p[0], p[1], p[2], p[3], uv, layer, col);
/** A box whose upper side may be smaller: [half width, back, front] below and above. */
function hull(b, [w, k, f], y0, [W, K, F], y1, col, top = col) {
  quad(b, [[-w, y0, f], [w, y0, f], [W, y1, F], [-W, y1, F]], col); quad(b, [[w, y0, k], [-w, y0, k], [-W, y1, K], [W, y1, K]], col);
  quad(b, [[w, y0, f], [w, y0, k], [W, y1, K], [W, y1, F]], col); quad(b, [[-w, y0, k], [-w, y0, f], [-W, y1, F], [-W, y1, K]], col); quad(b, [[-W, y1, F], [W, y1, F], [W, y1, K], [-W, y1, K]], top);
}
function wheel(b, x, y, z, r, w, col = TYRE, hub = C('#8b9097', 0.6)) {
  const n = 12, p = (i, q, a) => [a, y + Math.sin(i / n * 6.2832) * q, z + Math.cos(i / n * 6.2832) * q];
  for (let i = 0; i < n; i++) { quad(b, [p(i, r, x + w), p(i, r, x - w), p(i + 1, r, x - w), p(i + 1, r, x + w)], col); for (const s of [1, -1]) { const a = x + w * s, e = a + 0.004 * s, o = s > 0 ? [i + 1, i] : [i, i + 1]; b.tri([a, y, z], p(o[0], r, a), p(o[1], r, a), UV, L.white, col); b.tri([e, y, z], p(o[0], r * 0.58, e), p(o[1], r * 0.58, e), UV, L.white, hub); } }
}
export function rod(b, p, q, r, col) {
  const d = q.map((v, i) => v - p[i]), l = Math.hypot(...d), w = d.map(v => v / l), h = Math.abs(w[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], x = (s, t) => [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]; let u = x(h, w); const ul = Math.hypot(...u); u = u.map(v => v / ul * r); const v = x(w, u);
  const at = (o, i) => { const c = [1, 0, -1, 0][i % 4], s = [0, 1, 0, -1][i % 4]; return o.map((k, j) => k + u[j] * c + v[j] * s); }; for (let i = 0; i < 4; i++) quad(b, [at(p, i), at(p, i + 1), at(q, i + 1), at(q, i)], col);
}
function taxi(b) {
  const body = C('#0c0d12', 0.12), glass = C('#1c222d', 0.3); hull(b, [0.88, -2.2, 2.15], 0.28, [0.9, -2.25, 2.2], 0.72, body); hull(b, [0.9, -2.25, 2.2], 0.72, [0.84, -2.1, 2], 0.98, body); hull(b, [0.82, -1.55, 0.95], 0.98, [0.66, -1.05, 0.35], 1.47, glass, body);
  for (const s of [1, -1]) { for (const [z0, z1, t0, t1] of [[-1.55, -1.42, -1.05, -0.95], [-0.33, -0.23, -0.35, -0.25], [0.85, 0.95, 0.27, 0.35]]) { const a = 0.825 * s, e = 0.665 * s, p = [[a, 0.98, z1], [a, 0.98, z0], [e, 1.48, t0], [e, 1.48, t1]]; quad(b, s > 0 ? p : [p[1], p[0], p[3], p[2]], body); }
    for (const z of [1.38, -1.4]) wheel(b, 0.8 * s, 0.32, z, 0.32, 0.1);
    quad(b, [[s * 0.62 - 0.17, 0.62, 2.215], [s * 0.62 + 0.17, 0.62, 2.215], [s * 0.62 + 0.16, 0.8, 2.17], [s * 0.62 - 0.16, 0.8, 2.17]], LIT); quad(b, [[s * 0.66 + 0.16, 0.62, -2.26], [s * 0.66 - 0.16, 0.62, -2.26], [s * 0.66 - 0.15, 0.82, -2.215], [s * 0.66 + 0.15, 0.82, -2.215]], RED); }
  b.block(0, 2.21, 1.7, 0.08, 0.32, 0.5, 0, L.white, C('#1c1e24', 0.1)); b.block(0, 2.23, 0.5, 0.02, 0.36, 0.47, 0, L.white, C('#e9e6dc')); b.block(0, -2.26, 0.5, 0.02, 0.5, 0.61, 0, L.white, C('#e9e6dc'));
  hull(b, [0.42, -0.42, -0.2], 1.47, [0.38, -0.38, -0.24], 1.68, LIT); quad(b, [[-0.38, 1.49, -0.19], [0.38, 1.49, -0.19], [0.36, 1.66, -0.225], [-0.36, 1.66, -0.225]], WHITE, L.town, signUV('taxi')); quad(b, [[0.38, 1.49, -0.43], [-0.38, 1.49, -0.43], [-0.36, 1.66, -0.395], [0.36, 1.66, -0.395]], WHITE, L.town, signUV('taxi'));
}
function bus(b) {
  const blue = C('#17305e', 0.1), yellow = C('#e8b21c', 0.1), dark = C('#14161c', 0.12); hull(b, [1.22, -4.6, 4.6], 0.32, [1.24, -4.65, 4.65], 1.15, blue); hull(b, [1.24, -4.65, 4.65], 1.15, [1.24, -4.6, 4.55], 2.5, dark); hull(b, [1.24, -4.6, 4.55], 2.5, [1.24, -4.6, 4.5], 3, yellow); hull(b, [1.24, -4.6, 4.5], 3, [1.2, -4.5, 4.3], 3.95, dark); hull(b, [1.2, -4.5, 4.3], 3.95, [1.1, -4.4, 4.15], 4.2, yellow);
  for (const s of [1, -1]) { const x = 1.25 * s, face = (z0, z1, y0, y1, X, col) => { const p = [[X, y0, z1], [X, y0, z0], [X, y1, z0], [X, y1, z1]]; quad(b, s > 0 ? p : [p[1], p[0], p[3], p[2]], col); };
    for (let i = 0; i < 6; i++) { const z = -4.35 + i * 1.42; if (!(s < 0 && i === 5)) face(z, z + 1.28, 1.3, 2.35, x, ROOM); face(z, z + 1.28, 3.1, 3.82, x, ROOM); } if (s < 0) face(2.85, 4.1, 0.45, 2.4, x, ROOM); // the door is on the left
    for (const z of [2.45, -2.6]) wheel(b, 1.12 * s, 0.48, z, 0.48, 0.13); quad(b, [[s * 0.95 - 0.16, 0.6, 4.66], [s * 0.95 + 0.16, 0.6, 4.66], [s * 0.95 + 0.16, 0.85, 4.66], [s * 0.95 - 0.16, 0.85, 4.66]], LIT); quad(b, [[s * 1.05 + 0.1, 0.8, -4.67], [s * 1.05 - 0.1, 0.8, -4.67], [s * 1.05 - 0.1, 1.1, -4.67], [s * 1.05 + 0.1, 1.1, -4.67]], RED); }
  quad(b, [[-1.12, 1.25, 4.66], [1.12, 1.25, 4.66], [1.12, 2.4, 4.6], [-1.12, 2.4, 4.6]], C('#2a3546', 0.35)); quad(b, [[-1.12, 3.08, 4.53], [1.12, 3.08, 4.53], [1.08, 3.85, 4.38], [-1.08, 3.85, 4.38]], ROOM); quad(b, [[-0.9, 2.52, 4.6], [0.9, 2.52, 4.6], [0.9, 2.95, 4.57], [-0.9, 2.95, 4.57]], WHITE, L.town, signUV('bus'));
}
export function bicycle(b, post, paint = '#7a2a30') {
  const f = C(post ? '#2c4a63' : paint, 0.1), dark = C('#1b1c20', 0.3), G = [0, 0.3, -0.02], S = [0, 0.8, -0.2], H = [0, 0.86, 0.36], F = [0, 0.34, 0.56], K = [0, 0.34, -0.52];
  for (const [p, q] of [[G, S], [S, H], [G, [0, 0.72, 0.4]]]) rod(b, p, q, 0.022, f); for (const s of [0.05, -0.05]) { rod(b, [s, 0.34, -0.52], [s * 0.4, 0.3, -0.02], 0.012, f); rod(b, [s, 0.34, -0.52], [s * 0.4, 0.76, -0.19], 0.012, f); rod(b, [s, 0.34, 0.56], [s, 0.74, 0.42], 0.014, f); }
  rod(b, [0, 0.7, 0.42], [0, 1.03, 0.33], 0.018, C('#c9ccd2', 0.7)); rod(b, [0, 1.03, 0.33], [0, 1.03, 0.42], 0.016, C('#c9ccd2', 0.7)); for (const s of [1, -1]) { rod(b, [0, 1.03, 0.42], [s * 0.27, 1.05, 0.38], 0.014, C('#c9ccd2', 0.7)); rod(b, [s * 0.2, 1.045, 0.39], [s * 0.3, 1.05, 0.33], 0.02, dark); }
  rod(b, S, [0, 0.93, -0.23], 0.016, C('#c9ccd2', 0.7)); hull(b, [0.03, -0.3, -0.05], 0.91, [0.075, -0.31, -0.06], 0.955, dark);
  for (const [z, a0, a1] of [[-0.52, 0.2, 2.9], [0.56, 0.7, 2.7]]) for (let i = 0; i < 6; i++) { const p = a => [0, 0.34 + Math.sin(a) * 0.375, z + Math.cos(a) * 0.375], q = p(a0 + (a1 - a0) * i / 6), t = p(a0 + (a1 - a0) * (i + 1) / 6); quad(b, [[-0.03, q[1], q[2]], [0.03, q[1], q[2]], [0.03, t[1], t[2]], [-0.03, t[1], t[2]]], f); quad(b, [[0.03, q[1], q[2]], [-0.03, q[1], q[2]], [-0.03, t[1], t[2]], [0.03, t[1], t[2]]], f); }
  b.block(0, post ? 0.62 : 0.45, 0.09, 0.05, 0.88, 0.97, 0, L.white, LIT); b.block(0, -0.818, 0.06, 0.03, 0.55, 0.62, 0, L.white, RED);
  if (post) { hull(b, [0.2, 0.44, 0.72], 0.98, [0.24, 0.4, 0.78], 1.24, C('#1e7a3c')); quad(b, [[-0.21, 1, 0.735], [0.21, 1, 0.735], [0.23, 1.22, 0.785], [-0.23, 1.22, 0.785]], WHITE, L.town, signUV('post')); for (let i = 0; i < 5; i++) b.block(-0.14 + i * 0.07, 0.59, 0.05, 0.24, 1.2, 1.29 + (i % 3) * 0.03, 0.06 * i, L.white, C(['#f1ece0', '#e3d3b0', '#ffffff'][i % 3])); }
}
export function spokes(b) {
  const n = 18, p = (i, q, x) => [x, Math.sin(i / n * 6.2832) * q, Math.cos(i / n * 6.2832) * q], w = 0.02;
  for (let i = 0; i < n; i++) { quad(b, [p(i, 0.34, w), p(i, 0.34, -w), p(i + 1, 0.34, -w), p(i + 1, 0.34, w)], TYRE); quad(b, [p(i, 0.31, -w), p(i, 0.31, w), p(i + 1, 0.31, w), p(i + 1, 0.31, -w)], C('#a9adb3', 0.6)); quad(b, [p(i + 1, 0.34, w), p(i + 1, 0.31, w), p(i, 0.31, w), p(i, 0.34, w)], TYRE); quad(b, [p(i, 0.34, -w), p(i, 0.31, -w), p(i + 1, 0.31, -w), p(i + 1, 0.34, -w)], TYRE); }
  for (let i = 0; i < 9; i++) rod(b, [i % 2 ? 0.025 : -0.025, 0, 0], p(i * 2, 0.315, 0), 0.0035, C('#b9bdc4', 0.6)); rod(b, [-0.05, 0, 0], [0.05, 0, 0], 0.025, C('#8b9097', 0.6));
}
export function crank(b) { const c = C('#9ba0a8', 0.6); for (const s of [1, -1]) { rod(b, [s * 0.07, 0, 0], [s * 0.07, s * 0.16, 0], 0.011, c); } rod(b, [-0.07, 0, 0], [0.07, 0, 0], 0.02, c); }

// ------------------------------------------------------------------ routes
/** A closed way with round corners, a point every half metre. */
function route(pts, r) {
  const n = pts.length, out = [], mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], dense = [];
  for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, la * 0.49, lc * 0.49), p = mix(b, a, k / la), q = mix(b, c, k / lc); for (let t = 0; t <= 12; t++) { const s = t / 12; dense.push(mix(mix(p, b, s), mix(b, q, s), s)); } }
  dense.push(dense[0]); let left = 0; for (let i = 0; i + 1 < dense.length; i++) { const p = dense[i], q = dense[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]); let d = left; while (d < l) { out.push(mix(p, q, d / l)); d += 0.5; } left = d - l; }
  return { pts: out, len: out.length * 0.5, at(s) { const m = out.length, f = ((s / 0.5) % m + m) % m, i = Math.floor(f), p = out[i], q = out[(i + 1) % m]; return mix(p, q, f - i); } };
}
/** Up one side of a street and down the other, always on the left. */
const loop = (pts, off, r) => route([...offset(pts, off), ...offset(pts.slice().reverse(), off)], r);

export class Traffic {
  constructor({ r, crowd, models, grid, W, tune }) {
    Object.assign(this, { r, crowd, grid, tune }); const R = this.R = rng(1987), pick = a => a[Math.floor(R() * a.length)]; let uid = 8000; this.sayT = 3;
    const mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; }; this.mesh = { taxi: mesh(taxi), bus: mesh(bus), post: mesh(b => bicycle(b, true)), bike: mesh(b => bicycle(b, false)), wheel: mesh(spokes), crank: mesh(crank) }; for (const k in CARS) this.mesh[k] = mesh(b => vehicle(b, CARS[k])); this.look = W.look; this.lookT = 0; this.looked = { true: 0, false: 0 };
    const add = (look, x, z, yaw, clip, body = R() < 0.5 ? 'm' : 'f') => { const ch = new Character(models[body], { body, skin: pick(SKIN), beard: body === 'm' && R() < 0.3, patCol: '#ffffff', ...dress(R, body, 'stand'), ...look }); Object.assign(ch, { uid: uid++, greetT: 0, far: 1e9, animAcc: 0, kind: 'static', pos: [x, grid.ground(x, z), z], yaw }); ch.a.t = R() * 2; ch.play(clip, 0.01); crowd.all.push(ch); return ch; };
    this.people = [];
    /** Another person takes the place of the seller at a stall; the customer in the middle makes room. */
    this.free = i => { const s = W.stalls[i], out = crowd.all.filter(c => c.stall === i); for (const c of out) crowd.all.splice(crowd.all.indexOf(c), 1); this.people = this.people.filter(c => !out.includes(c)); return s; };
    // stalls: a seller and customers with shopping bags
    for (const s of W.stalls) { const q = add({ top: 'jacket', hat: pick(['santa', 'cap', 'beanie']), prop: null }, s.seller[0], s.seller[2], s.yaw, 'talk'); q.say = SAY[s.kind]; q.stall = W.stalls.indexOf(s); this.people.push(q); s.front.forEach((p, i) => { if (!grid.canStand(p[0], p[2], 0.2)) return; const c = add({ prop: pick(['bag', 'bag', null, s.kind === 'pies' ? 'cup' : 'bag']), propCol: pick(['#a51d24', '#5f8f3a', '#e2ded2']), hat: pick(['none', 'beanie', 'cap', 'santa']) }, p[0], p[2], s.toStall + (R() - 0.5) * 0.5, i === 1 ? 'talk' : 'idle'); if (R() < 0.12) c.scale = 0.74; if (i === 1) c.stall = W.stalls.indexOf(s); }); }
    for (const t of W.trees) for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, x = t[0] + Math.sin(a) * 3.3, z = t[1] + Math.cos(a) * 3.3; if (grid.canStand(x, z, 0.2)) { const c = add({ prop: i % 3 === 0 ? 'phone' : i % 3 === 1 ? 'bag' : null }, x, z, a + Math.PI, 'idle'); if (i === 2 || i === 5) c.scale = 0.72; } }
    if (W.chips) { const { P, yaw } = W.chips; for (let i = 0; i < 8; i++) { const p = P(2.2 - i * 0.85, 0, 1.0 + (i % 2) * 0.25); if (!grid.canStand(p[0], p[2], 0.2)) continue; const c = add({ prop: i === 5 ? 'phone' : null }, p[0], p[2], yaw + Math.PI / 2 + (i === 0 ? 1.3 : R() * 0.5 - 0.2), i % 3 === 1 ? 'talk' : 'idle'); if (i < 6) { c.say = SAY.queue; this.people.push(c); } } }

    // routes: O'Connell Street - bridge - Westmoreland Street - College Green - Dame Street and back; the others stay in one street
    const S = id => STREETS.find(s => s.id === id).pts, north = [[-60, -222], PLACE.spire, [0, -18]], west = [[2, 22], [-6, 154], [-30, 187], [-64, 193.4], [-92, 199.6], [-200, 220], [-312, 247.6]], back = a => a.slice().reverse();
    const city = route([...offset(north, 6.4), ...offset(west, 2.6), ...offset(back(west), 2.6), ...offset(back(north), 6.4)], 9);
    this.routes = { city, dame: loop([[-84, 200.1], [-200, 220], [-306, 246]], 5.1, 5), merrion: loop([[194.5, 236], [196, 262], [196, 420]], 2.5, 2.5), thomas: loop([[-672, 284], [-866, 283], [-985, 285]], 4, 4), green: route([[-55, 354.2], [135.8, 354.2], [135.8, 525.8], [-55.8, 525.8]].map(([x, z]) => [x > 0 ? x + 4.4 : x - 4.4, z > 400 ? z + 4.4 : z - 4.4]), 7) }; // round the Green, clockwise
    { const lane = (o, a, z) => { const l = offset(W.river, o).filter(p => p[0] > a && p[0] < z); return l.filter((_, i) => i % 6 === 0 || i === l.length - 1); }, n = lane(23.2, -845, -338), s = lane(-23.2, -845, -338).reverse(), e = -329.4, w = z => -851.3 - (z - 42) * 0.23, zs = s[s.length - 1][1] - 1, zn = n[0][1] + 1; // the quays are one-way streets: towards the city in the north, away from it in the south
      this.routes.quays = route([...n, [e, n[n.length - 1][1] - 0.5], [e, s[0][1] + 0.5], ...s, [w(zs), zs], [w(zn), zn]], 6.5); }
    this.cars = []; const car = (kind, way, s, v, rider) => this.cars.push({ kind, way, s, v: 0, max: v, rider, half: kind === 'bus' ? [1.3, 4.7] : kind === 'taxi' ? [0.95, 2.25] : CARS[kind] ? halfOf(kind) : [0.3, 0.9], pos: [0, 0, 0], yaw: 0, wait: 0, lamp: null });
    const fleet = (way, kinds) => kinds.forEach((k, i) => car(k, way, way.len * (i + 0.15) / kinds.length, k === 'bus' ? 5.4 : 5.7 + (i * 7 % 5) * 0.12));
    fleet(city, ['taxi', 'hatchred', 'mini', 'bus', 'saloon', 'bread', 'taxi', 'jeep', 'bus', 'miniyellow', 'garda', 'estate']); fleet(this.routes.quays, ['hatchblue', 'taxi', 'fish', 'jeepgreen', 'miniyellow', 'saloon', 'bus', 'hatchred', 'garda', 'estate', 'mini', 'bread']); fleet(this.routes.thomas, ['estate', 'taxi', 'hatchblue', 'fish']); fleet(this.routes.green, ['mini', 'taxi', 'jeep', 'hatchred']);
    for (const [way, s, look, v] of [['merrion', 20, POSTMAN, 3.4], ['merrion', 210, {}, 4.2], ['dame', 60, {}, 4], ['dame', 300, {}, 4.4], ['thomas', 200, {}, 4.1], ['green', 250, {}, 4.2]]) { const post = look === POSTMAN, c = add({ prop: null, ...look }, 0, 0, 0, 'sit', post ? 'm' : undefined); c.ride = { a: 0 }; if (!post) { c.look.hat = pick(['none', 'beanie', 'cap']); c.applyLook(); } car(post ? 'post' : 'bike', this.routes[way], s, v, c); }
    // the taxi rank by the chip shop
    this.rank = []; { const l = offset(S('dame'), 6.9), d0 = W.chips ? W.chips.d - 9 : 60; for (let i = 0; i < 4; i++) { const A = along(l, d0 + i * 5.6), x = A.p[0], z = A.p[1], yaw = Math.atan2(A.d[0], A.d[1]), c = Math.cos(yaw), s = Math.sin(yaw), q = [[-1, -2.3], [1, -2.3], [1, 2.3], [-1, 2.3]].map(([a, f]) => [x + a * c + f * s, z - a * s + f * c]); grid.fillPoly(q, k => { grid.walk[k] = 0; }); this.rank.push({ pos: [x, grid.ground(x, z), z], yaw }); } }
    for (const c of this.cars) { if (c.rider) continue; c.lamp = [0, -9, 0, 0.55]; W.lights.push(c.lamp); } for (const c of this.cars) this.place(c); this.model = m4.create(); crowd.solid = (x, z) => this.solid(x, z);
  }
  place(c) {
    const L2 = c.half[1] * 0.62, p = c.way.at(c.s + L2), q = c.way.at(c.s - L2), g = this.grid; c.pos[0] = (p[0] + q[0]) / 2; c.pos[2] = (p[1] + q[1]) / 2; c.pos[1] = Math.max(0, g.ground(c.pos[0], c.pos[2])); c.yaw = Math.atan2(p[0] - q[0], p[1] - q[1]); c.pitch = Math.atan2(Math.max(0, g.ground(p[0], p[1])) - Math.max(0, g.ground(q[0], q[1])), 2 * L2);
    if (c.lamp) { const f = c.half[1] + 2.4; c.lamp[0] = c.pos[0] + Math.sin(c.yaw) * f; c.lamp[1] = 0.9; c.lamp[2] = c.pos[2] + Math.cos(c.yaw) * f; }
    if (c.rider) { c.rider.pos[0] = c.pos[0]; c.rider.pos[1] = c.pos[1]; c.rider.pos[2] = c.pos[2]; c.rider.yaw = c.yaw; c.rider.ride.a = c.s / 0.34 * 0.42; }
  }
  /** Somebody else drives this one now; park() leaves it where it stands, and expire() gives it back to the traffic once the player is far away. */
  claim(c) { c.home ||= { way: c.way, s: c.s }; c.way = null; c.own = true; c.parked = false; }
  park(c) { c.own = false; c.parked = true; c.v = 0; }
  expire(p, far) { for (const c of this.cars) if (c.parked && Math.hypot(c.pos[0] - p[0], c.pos[2] - p[2]) > far) { c.way = c.home.way; c.s = c.home.s; c.home = null; c.parked = false; this.place(c); } }
  shine(c) { if (c.lamp) { const f = c.half[1] + 2.4; c.lamp[0] = c.pos[0] + Math.sin(c.yaw) * f; c.lamp[1] = 0.9; c.lamp[2] = c.pos[2] + Math.cos(c.yaw) * f; } }
  /** Is a vehicle at this place, or about to be? */
  solid(x, z) {
    for (const c of this.cars) { const dx = x - c.pos[0], dz = z - c.pos[2]; if (Math.abs(dx) > 9 || Math.abs(dz) > 9) continue; const s = Math.sin(c.yaw), k = Math.cos(c.yaw), f = dx * s + dz * k; if (Math.abs(dx * k - dz * s) < c.half[0] + 0.45 && f > -c.half[1] - 0.3 && f < c.half[1] + 0.3 + c.v * 0.6) return true; }
    return false;
  }
  /** Free way in front of c, in metres; people count only near the player. */
  gap(c, who, look) {
    const s = Math.sin(c.yaw), k = Math.cos(c.yaw); let d = look; for (const p of who) { if (p === c.rider || p.ride) continue; const x = p.pos[0] - c.pos[0], z = p.pos[2] - c.pos[2], f = x * s + z * k - c.half[1], a = Math.abs(x * k - z * s); if (f > -0.6 - (p.r || 0) && f < d && a < c.half[0] + 0.35 + (p.r || 0)) d = Math.max(0, f - 0.5 - (p.r || 0)); } return d;
  }
  update(dt, player) {
    dt = Math.min(dt, 0.05); const speed = this.tune.traffic_speed, near = this.crowd.near, left = this.cars.filter(c => c.parked || c.own).map(c => ({ pos: c.pos, r: 1.6 }));
    for (const c of this.cars) {
      if (c.own) continue; const far = Math.hypot(c.pos[0] - player.pos[0], c.pos[2] - player.pos[2]), look = c.rider ? 3.5 : 9; let free = look; if (!c.parked) { if (left.length) free = this.gap(c, left, look);
      if (far < 75) { const walk = this.gap(c, near, look); c.wait = walk < 1 && c.v < 0.3 ? c.wait + dt : Math.max(0, c.wait - dt * 0.4); free = Math.min(free, this.gap(c, [player], look), c.wait > 5 ? Math.max(walk, 1.4) : walk); }
      if (this.trams) free = Math.min(free, this.gap(c, this.trams.block(c), look));
      for (const o of this.cars) if (o !== c && o.way === c.way) { let g = (o.s - c.s) % c.way.len; if (g < 0) g += c.way.len; g -= c.half[1] + o.half[1] + 1.5; if (g < free) free = Math.max(0, g); }
      const want = c.max * speed * Math.min(1, free / look * 1.25); const go = free < 0.7 ? 0 : want; c.v += Math.max(-9 * dt, Math.min(2.2 * dt, go - c.v)); if (c.v < 0.02) c.v = 0; c.s = (c.s + c.v * dt) % c.way.len; this.place(c);
      if (c.rider && far < 7 && free < 2 && !(c.said > 0)) { c.said = 9; this.crowd.say(c.rider, c.kind === 'post' ? SAY.post : SAY.bike); } c.said = (c.said || 0) - dt; }
      if (far < c.half[1] + 1) { const s = Math.sin(c.yaw), k = Math.cos(c.yaw), x = player.pos[0] - c.pos[0], z = player.pos[2] - c.pos[2], a = x * k - z * s, f = x * s + z * k, w = c.half[0] + 0.32; if (Math.abs(a) < w && Math.abs(f) < c.half[1] + 0.3) { const o = (a < 0 ? -w : w) - a, nx = player.pos[0] + o * k, nz = player.pos[2] - o * s; if (this.grid.canStand(nx, nz, 0.2)) { player.pos[0] = nx; player.pos[2] = nz; } } }
    }
    // the words on the road: a friendly hint, at most twice for each side
    this.lookT -= dt; if (this.lookT <= 0) { this.lookT = 0.4; const m = this.look.find(q => Math.hypot(q[0] - player.pos[0], q[1] - player.pos[2]) < 1.6); if (m && this.looked[m[2]] < 2 && this.onLook) { this.looked[m[2]]++; this.lookT = 25; this.onLook(m[2], m[3]); } }
    this.sayT -= dt; if (this.sayT <= 0) { this.sayT = 5 + this.R() * 4; const f = this.people.filter(q => q.far < 9); if (f.length) { const q = f[Math.floor(this.R() * f.length)]; this.crowd.say(q, q.say); } }
  }
  /** Draw everything near the camera; the same call serves the picture, the shadow and the mirror. */
  draw(r, cam, reach = 150) {
    const M = this.model, put = (mesh, c, dy = 0, dz = 0, spin = null) => {
      const s = Math.sin(c.yaw), k = Math.cos(c.yaw), p = c.pitch || 0, cp = Math.cos(p), sp = Math.sin(p), F = [s * cp, sp, k * cp], U = [-s * sp, cp, -k * sp]; let A = U, B = F; if (spin !== null) { const e = Math.cos(spin), f = Math.sin(spin); A = U.map((v, i) => v * e + F[i] * f); B = F.map((v, i) => v * e - U[i] * f); }
      M.set([k, 0, -s, 0, ...A, 0, ...B, 0, c.pos[0] + U[0] * dy + F[0] * dz, c.pos[1] + U[1] * dy + F[1] * dz, c.pos[2] + U[2] * dy + F[2] * dz, 1]); r.drawMesh(mesh, M); };
    const close = (c, d) => Math.hypot(c.pos[0] - cam[0], c.pos[2] - cam[2]) < d;
    for (const c of this.rank) if (close(c, reach)) put(this.mesh.taxi, c);
    for (const c of this.cars) { if (!c.rider) { if (close(c, reach)) put(this.mesh[c.kind], c); continue; } if (!close(c, Math.min(reach, 60)) || !this.crowd.drawList.includes(c.rider)) continue; put(this.mesh[c.kind], c); const t = c.s / 0.34; put(this.mesh.wheel, c, 0.34, -0.52, t); put(this.mesh.wheel, c, 0.34, 0.56, t); put(this.mesh.crank, c, 0.3, -0.02, c.rider.ride.a); }
  }
}
