// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Festivals: Christmas (the city as it is), St Patrick's Day with a parade in Grafton Street, and Halloween with pumpkins and
// ghosts. By the calendar or by choice (S.fest). At each one seven letters are hidden in the city: they make one Irish word.
// S.word = { christmas: [letters found], ... }. Own seeded random numbers.
import { Character } from './character.js';
import { dress } from './outfits.js';
import { Builder, C } from './builder.js';
import { L } from './textures.js';
import { egg } from './green.js';
import { rng } from './math.js';

const LIT = C('#ffe9a8');
export const FESTS = {
  christmas: { icon: '🎄', name: 'Christmas', word: 'NOLLAIG', say: 'NULL-ig', means: 'It is Irish and means “Christmas”. On the 25th of December many people in Dublin go swimming in the cold sea!', thing: 'a present', mark: '🎁',
    at: [[-20, -30], [-44, -170], [-24.5, 252], [-37, 336], [60, 196], [-156, 128], [446, 322]],
    facts: ['In Ireland many people put a candle in the window at Christmas. It means: “You are welcome here.”', 'On the 26th of December the Irish celebrate St Stephen\'s Day. In England it is called Boxing Day.', 'Children leave out a mince pie for Santa, and a carrot for his reindeer.', 'Grafton Street is famous for its Christmas lights. Musicians play there every evening.', 'The 6th of January is called “Women\'s Christmas”: on that day the men should do the housework!', 'Many families decorate the house on the 8th of December.', 'At the Forty Foot people jump into the sea on Christmas morning. Some of them wear Santa hats.'] },
  patrick: { icon: '☘️', name: "St Patrick's Day", word: 'PÁDRAIG', say: 'PAW-drig', means: 'It is the Irish name for Patrick. He is the patron saint of Ireland, and his day is the 17th of March.', thing: 'a green balloon', mark: '🎈', sky: 'day',
    at: [[-476, 480], [-20, -30], [-322, 262], [-44, -150], [-39, 330], [60, 196], [-190, 120]],
    facts: ['St Patrick was not Irish! He was born in Britain, probably around the year 385.', 'When he was sixteen, pirates took him to Ireland. He had to work there as a shepherd.', 'People say that he drove all the snakes out of Ireland. In fact there were never any snakes!', 'On the 17th of March everybody wears something green, or a small shamrock.', 'The first big parade was not in Ireland but in America.', 'St Patrick used a shamrock to talk about God, an old story says.', '“Lá Fhéile Pádraig sona duit!” That is Irish for “Happy St Patrick\'s Day!”'] },
  halloween: { icon: '🎃', name: 'Halloween', word: 'SAMHAIN', say: 'SOW-in', means: 'It is the old Irish festival at the end of summer, on the night before the 1st of November. This is where Halloween comes from!', thing: 'a pumpkin', mark: '🎃', sky: 'night',
    at: [[-322, 300], [-44, -140], [-24.5, 252], [60, 200], [-156, 128], [-20, 372], [-480, 486]],
    facts: ['Halloween began in Ireland more than 2,000 years ago.', 'People believed that on this night the dead could come back to visit them.', 'They wore masks so that the ghosts would not recognise them.', 'The first lanterns were not pumpkins but turnips! Pumpkins came later, from America.', 'Irish people who moved to America took Halloween with them.', 'In Ireland families eat “barmbrack”, a sweet bread. If you find a ring in your piece, you will soon get married!', 'Bram Stoker, who wrote “Dracula”, was born in Dublin.'] },
};
const byDate = d => { const n = (d.getMonth() + 1) * 100 + d.getDate(); return n >= 310 && n <= 320 ? 'patrick' : n >= 1024 && n <= 1102 ? 'halloween' : 'christmas'; };

// the parade walks round and round in Grafton Street, down on one side and up on the other
const A = [-23.2, 233], B = [-31.8, 305], DX = B[0] - A[0], DZ = B[1] - A[1], LEN = Math.hypot(DX, DZ), UX = DX / LEN, UZ = DZ / LEN, WIDE = 1.5, HALF = Math.PI * WIDE, LOOP = LEN * 2 + HALF * 2;
/** A place on the way of the parade: s metres from the start, o = to the outside. */
export function onWay(s, o = 0) {
  s = ((s % LOOP) + LOOP) % LOOP; const r = WIDE + o, P = (l, q) => [A[0] + UX * l - UZ * q, A[1] + UZ * l + UX * q], yaw = Math.atan2(UX, UZ);
  if (s < LEN) return [...P(s, r), yaw]; s -= LEN; if (s < HALF) { const a = s / WIDE; return [...P(LEN + Math.sin(a) * r, Math.cos(a) * r), yaw + a]; } s -= HALF; if (s < LEN) return [...P(LEN - s, -r), yaw + Math.PI]; s -= LEN; const a = s / WIDE; return [...P(-Math.sin(a) * r, -Math.cos(a) * r), yaw + Math.PI + a];
}
export class Festivals {
  constructor({ r, crowd, models, grid }) {
    Object.assign(this, { r, crowd, models, grid }); this.now = 'christmas'; this.R = rng(1703); this.people = []; this.model = new Float32Array(16); this.model[15] = 1; this.t = 0; this.sayT = 3;
    const mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; }, orange = C('#e0701a'), stem = C('#4a6b2a');
    const pumpkin = b => { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; egg(b, [Math.sin(a) * 0.11, 0.17, Math.cos(a) * 0.11], [0.1, 0.165, 0.1], orange, L.white, 9, 8); } b.cyl(0, 0, 0.3, 0.41, 0.03, 0.02, 7, L.white, stem); const f = (x, y) => { const w = Math.sqrt(Math.max(0, 0.0445 - x * x)) * (1 - ((y - 0.17) / 0.2) ** 2 * 0.42); return [x, y, w + 0.012]; }, t = (...p) => b.tri(...p.map(q => f(...q)), [[0, 0], [1, 0], [0, 1]], L.white, LIT), q = (...p) => { t(p[0], p[1], p[2]); t(p[0], p[2], p[3]); };
      t([-0.1, 0.2], [-0.035, 0.2], [-0.065, 0.262]); t([0.035, 0.2], [0.1, 0.2], [0.065, 0.262]); t([-0.02, 0.165], [0.02, 0.165], [0, 0.195]); const M = [[-0.125, 0.135], [-0.075, 0.098], [-0.025, 0.085], [0.025, 0.085], [0.075, 0.098], [0.125, 0.135]]; for (let i = 0; i < 5; i++) { const [a, c] = [M[i], M[i + 1]], up = i % 2 ? 0.012 : 0.042; q(a, c, [c[0], c[1] + up * (i === 4 ? 0.1 : 1)], [a[0], a[1] + up * (i === 0 ? 0.1 : 1)]); } };
    this.mesh = { halloween: mesh(pumpkin), christmas: mesh(b => { b.block(0, 0, 0.42, 0.42, 0, 0.34, 0, L.white, C('#b3262e', 0.2)); for (const y of [0, Math.PI / 2]) b.block(0, 0, 0.435, 0.07, 0, 0.352, y, L.white, C('#e8c04a', 0.3)); for (const s of [-1, 1]) egg(b, [s * 0.07, 0.4, 0], [0.08, 0.045, 0.035], C('#e8c04a', 0.3), L.white, 10, 7); }), patrick: mesh(b => { egg(b, [0, 1.75, 0], [0.24, 0.3, 0.24], C('#1f9a50', 0.35), L.white, 16, 12); b.cyl(0, 0, 1.4, 1.46, 0.035, 0.012, 7, L.white, C('#1f9a50')); b.cyl(0, 0, 0.1, 1.42, 0.005, 0.005, 5, L.white, C('#e9e6df')); b.cyl(0, 0, 0, 0.1, 0.07, 0.05, 9, L.white, C('#e3b23c')); }) };
    // a ghost: a sheet with two dark eyes, wider and wavy at the bottom
    this.ghost = mesh(b => { const n = 24, m = 12, p = (i, j) => { const a = i / n * 6.2832, t = j / m, w = t < 0.35 ? Math.sin(t / 0.35 * Math.PI / 2) * 0.24 : 0.24 + (t - 0.35) * 0.26 + Math.sin(a * 6) * 0.05 * Math.max(0, t - 0.4); return [Math.sin(a) * w, 1.75 - (t < 0.35 ? (1 - Math.cos(t / 0.35 * Math.PI / 2)) * 0.25 : 0.25 + (t - 0.35) * 1.75) + (j === m ? Math.sin(a * 6) * 0.06 : 0), Math.cos(a) * w]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) b.quad(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j), [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, C('#eef0f6')); for (const s of [-1, 1]) egg(b, [s * 0.08, 1.56, 0.205], [0.035, 0.055, 0.03], C('#14161c'), L.white, 9, 7); egg(b, [0, 1.42, 0.225], [0.03, 0.045, 0.025], C('#14161c'), L.white, 9, 7); });
    // the float: a green cart with a shamrock taller than a man
    this.cart = mesh(b => { b.block(0, 0, 1.7, 2.9, 0.42, 0.62, 0, L.white, C('#0f7a43')); b.block(0, 0, 1.76, 2.96, 0.2, 0.42, 0, L.white, C('#f4f2ea')); for (const x of [-0.8, 0.8]) for (const z of [-0.95, 0.95]) for (let i = 0; i < 1; i++) egg(b, [x, 0.24, z], [0.09, 0.24, 0.24], C('#1b1c20'), L.white, 14, 10); const g = C('#1f9a50', 0.15); for (let k = 0; k < 3; k++) { const a = k * 2.0944; for (const s of [-1, 1]) egg(b, [Math.sin(a + s * 0.36) * 0.56, 1.95 + Math.cos(a + s * 0.36) * 0.56, 0], [0.33, 0.33, 0.13], g, L.white, 18, 12); egg(b, [Math.sin(a) * 0.3, 1.95 + Math.cos(a) * 0.3, 0], [0.24, 0.24, 0.12], g, L.white, 14, 10); } b.cyl(0, 0, 0.6, 1.75, 0.075, 0.05, 12, L.white, g); for (let i = 0; i < 14; i++) egg(b, [-0.75 + (i % 7) * 0.25, 0.68, i < 7 ? 1.35 : -1.35], [0.09, 0.09, 0.09], C(['#f4f2ea', '#f08a24', '#1f9a50'][i % 3]), L.white, 10, 7); });
    this.lamps = []; { const R = this.R; for (const [x, z, n, w] of [[-29, 280, 14, 90], [-30, -110, 8, 60], [-160, 126, 5, 22], [52, 196, 6, 30], [-324, 290, 4, 22]]) for (let i = 0; i < n; i++) { const q = grid.nearestWalkable(x + (R() - 0.5) * 16, z + (R() - 0.5) * w, 4); if (q) this.lamps.push([q[0], grid.ground(...q), q[1], R() * 6.28, 0.8 + R() * 0.7]); } }
    this.ghosts = [[-28, 270], [-38, 340], [52, 205], [-150, 131], [-330, 300], [-480, 486]].map(([x, z], i) => ({ x, z, i }));
    this.spots = {}; for (const [k, f] of Object.entries(FESTS)) this.spots[k] = f.at.map(([x, z]) => { const q = grid.nearestWalkable(x, z, 8); return [q[0], grid.ground(...q), q[1]]; });
  }
  pick() { const f = this.ui.S().fest || 'auto'; return f === 'auto' ? byDate(new Date()) : f; }
  get label() { const f = FESTS[this.pick()]; return (this.ui.S().fest || 'auto') === 'auto' ? `by the calendar – now ${f.icon} ${f.name}` : `${f.icon} ${f.name}`; }
  step() { const all = ['auto', ...Object.keys(FESTS)], s = this.ui.S(); s.fest = all[(all.indexOf(s.fest || 'auto') + 1) % all.length]; this.ui.save(); this.start(); }
  got(k = this.now) { return this.ui.S().word?.[k] || []; }
  words() { return Object.keys(FESTS).filter(k => this.got(k).length >= 7).length; }
  /** Dress the city for the festival of today. */
  start() {
    const k = this.pick(); this.ui.weather(FESTS[k].sky || null); if (k === this.now && this.ready) return; this.ready = true; this.now = k; const C0 = this.crowd.all; for (const ch of this.people) { const i = C0.indexOf(ch); if (i >= 0) C0.splice(i, 1); } this.people = [];
    C0.forEach((ch, i) => { if (ch.plain) { ch.look = ch.plain; ch.plain = null; ch.applyLook(); } if (k === 'christmas' || ch.look.hat === 'helmet' || ch.look.hat === 'garda' || ch.look.top === 'hivis') return; const q = (i * 7) % 10; if (q > 5) return; ch.plain = ch.look; ch.look = { ...ch.look, ...(k === 'patrick' ? { hat: q < 3 ? 'tophat' : 'beanie', hatCol: '#1f7a45', topCol: q % 2 ? '#0f7a43' : '#2f8f55', prop: ch.look.prop || (q === 1 ? 'tricolor' : null) } : { hat: q < 4 ? 'witch' : ch.look.hat === 'santa' ? 'none' : ch.look.hat, topCol: q % 2 ? '#26202e' : '#5a2a6b' }) }; ch.applyLook(); });
    let uid = 12000; const R = this.R, add = (body, look, extra) => { const ch = new Character(this.models[body], { body, skin: ['#f3d1b8', '#e8b896', '#8d5a3a', '#d9a27c'][uid % 4], beard: false, patCol: '#ffffff', ...dress(R, body, 'stand'), ...look }); Object.assign(ch, { uid: uid++, greetT: 0, far: 1e9, animAcc: 0, kind: 'static', yaw: 0, pos: [0, 0, 0] }, extra); ch.play('idle', 0.01); this.people.push(ch); C0.push(ch); return ch; };
    if (k === 'patrick') { const G = '#0f7a43', row = [[0, 'tricolor', 'tophat'], [2.2, 'bodhran', 'tophat'], [4.2, 'fiddle', 'none'], [6.2, 'bodhran', 'tophat'], [8.2, 'tricolor', 'beanie'], [15.4, null, 'tophat'], [17.4, null, 'none'], [19.4, 'tricolor', 'tophat']]; for (const [back, prop, hat] of row) for (const o of [-0.55, 0.55]) add(o < 0 ? 'm' : 'f', { top: 'jacket', topCol: back % 4 < 2 ? G : '#f4f2ea', shirtCol: '#e3b23c', hat, hatCol: '#1f7a45', bottom: 'trousers', bottomCol: '#22252c', prop, propCol: '#0f8a4d' }, { back, o, step: 1, dancer: back === 15.4 || back === 17.4 }); add('m', { top: 'coat', topCol: '#1f9a50', shirtCol: '#f4f2ea', hair: 'long', hairCol: '#e9e6df', beard: true, hat: 'tophat', prop: null }, { back: 10.6, o: 0, step: 1, wave: 1 }); }
    if (k === 'halloween') for (const [x, z, n] of [[-26, 250, 3], [-33, 312, 3], [-150, 131, 2], [-34, -120, 3]]) for (let i = 0; i < n; i++) { const q = this.grid.nearestWalkable(x + i * 1.1, z + (i % 2) * 0.9, 4); if (!q) continue; const ch = add(i % 2 ? 'f' : 'm', { top: 'coat', topCol: ['#26202e', '#5a2a6b', '#b3501a'][i % 3], hat: 'witch', prop: 'bag', propCol: '#e0701a' }, { kid: 1 }); ch.scale = 0.72; ch.pos = [q[0], this.grid.ground(...q), q[1]]; ch.yaw = i * 2.1; }
  }
  update(dt, player) {
    this.t += dt; const p = player.pos, k = this.now; if (k === 'patrick') { const L0 = this.t * 1.05; for (const ch of this.people) { const [x, z, yaw] = onWay(L0 - ch.back, ch.o), d = Math.hypot(x - p[0], z - p[2]); ch.pos[0] = x; ch.pos[2] = z; if (d < 70) ch.pos[1] = this.grid.ground(x, z); ch.yaw = yaw; ch.play(ch.dancer ? 'dance' : 'walk', 0.2); ch.speedMul = ch.dancer ? 1 : 0.72; } this.head = onWay(L0 - 5); this.cartAt = onWay(L0 - 12.9); this.near = Math.hypot(this.head[0] - p[0], this.head[1] - p[2]) < 60; } else this.near = false;
    if (k === 'halloween') for (const ch of this.people) { if (ch.far > 40) continue; ch.play(ch.far < 5 ? 'wave' : 'idle', 0.3); if (ch.far < 6) ch.yaw = Math.atan2(p[0] - ch.pos[0], p[2] - ch.pos[2]); }
    if (k && this.t > (this.look || 0)) { this.look = this.t + 1; if (this.left(p)[0]?.d < this.ui.tune.voice_near) this.ui.warm('facts'); }
    this.sayT -= dt; if (this.sayT <= 0) { this.sayT = 5 + this.R() * 4; const near = this.people.filter(q => q.far < 13); if (near.length) this.crowd.say(near[Math.floor(this.R() * near.length)], k === 'patrick' ? ["Happy St Patrick's Day!", 'Are you wearing something green?', 'Lá Fhéile Pádraig sona duit!', 'Come and dance with us!'] : ['Trick or treat!', 'Are you afraid of ghosts?', 'Boo!', 'I am a witch. Can you tell?']); }
  }
  /** The nearest letter that is still to be found. */
  close(p) { const g = this.got(); for (let i = 0; i < 7; i++) if (!g.includes(i)) { const q = this.spots[this.now][i]; if (Math.hypot(q[0] - p[0], q[2] - p[2]) < 2.8) return i; } return -1; }
  left(p) { const g = this.got(); return this.spots[this.now].map((q, i) => ({ i, q, d: Math.hypot(q[0] - p[0], q[2] - p[2]) })).filter(o => !g.includes(o.i)).sort((a, b) => a.d - b.d); }
  show() { const f = FESTS[this.now], g = this.got(); return [...f.word].map((c, i) => g.includes(i) ? c : '_').join(' '); }
  take(i) {
    const { S, save, addPoints, tune, sound, openModal, head, esc, cheer, canSpeak, say, did } = this.ui, s = S(), f = FESTS[this.now], k = this.now; s.word = s.word || {}; const g = s.word[k] = [...this.got(), i], all = g.length >= 7; addPoints(tune.points_fest * (all ? 4 : 1)); did('fest'); if (s.target === 'fest:0') s.target = null; save(); sound.play('found', 0.7); if (all) cheer(f.icon, `${f.word}!`, f.name);
    openModal(`${head(f.icon, `You've found ${f.thing}!`, f.name)}<div class="body"><div class="word7">${[...f.word].map((c, n) => `<b class="${g.includes(n) ? 'on' : ''}">${g.includes(n) ? c : '?'}</b>`).join('')}</div><p class="fact7">${esc(f.facts[i])}</p>${all ? `<div class="facts"><b>${f.word} – say “${esc(f.say)}”</b><p>${esc(f.means)} ${this.ui.hearIt?.(f.means) || ''}</p></div>` : `<p class="small">${7 - g.length} more to find. Together they make an Irish word.</p>`}<div class="stamp">+${tune.points_fest * (all ? 4 : 1)} points</div><div class="btnrow"><button class="btn" data-close>Go on</button></div></div>`, c => { if (canSpeak()) say(f.facts[i], {}); });
  }
  draw(r, cam) {
    const m = this.model, put = (mesh, x, y, z, yaw, k = 1) => { const c = Math.cos(yaw) * k, s = Math.sin(yaw) * k; m[0] = c; m[2] = -s; m[5] = k; m[8] = s; m[10] = c; m[12] = x; m[13] = y; m[14] = z; r.drawMesh(mesh, m); }, k = this.now, g = this.got(), far = (x, z) => Math.hypot(x - cam[0], z - cam[2]);
    this.spots[k].forEach((q, i) => { if (g.includes(i) || far(q[0], q[2]) > 60) return; const sway = k === 'patrick' ? Math.sin(this.t * 1.3 + i) * 0.04 : 0; put(this.mesh[k], q[0] + sway, q[1], q[2], i + (k === 'halloween' ? Math.atan2(cam[0] - q[0], cam[2] - q[2]) - i : 0), k === 'halloween' ? 1.7 : 1.25); });
    if (k === 'halloween') { for (const [x, y, z, a, s] of this.lamps) if (far(x, z) < 55) put(this.mesh.halloween, x, y, z, a, s); for (const q of this.ghosts) { const a = this.t * 0.25 + q.i * 2, x = q.x + Math.sin(a) * 3.2, z = q.z + Math.sin(a * 2) * 2; if (far(x, z) < 60) put(this.ghost, x, this.grid.ground(q.x, q.z) + 0.75 + Math.sin(this.t * 1.4 + q.i) * 0.18, z, Math.atan2(cam[0] - x, cam[2] - z) + Math.sin(this.t + q.i) * 0.4); } }
    if (k === 'patrick' && this.cartAt && far(this.cartAt[0], this.cartAt[1]) < 70) put(this.cart, this.cartAt[0], this.grid.ground(this.cartAt[0], this.cartAt[1]), this.cartAt[1], this.cartAt[2], 0.82);
  }
}
