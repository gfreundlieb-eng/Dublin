// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// What comes back to one later. Tuesday: Breda sits with Mrs Kinsella at the small table under the window, and both knit. Visits:
// the place behind the chimney of Casey's Bar where Bramble keeps her socks, and a cup of tea for Mossy, who then turns down the
// light in the bus for all those who are asleep. The second picture on the misty window is in seatside.js.
// S.trips = { ..., breda: 3 she is coming, tues: 1 one has sat with them, stash: 1, mossy: 1 }.
import { Builder, C } from './builder.js';
import { L } from './textures.js';
import { at, mul, ry, rx, rz } from './animals.js';
import { sock } from './nook.js';

const SOCKS = [{ col: '#8d8478', two: '#6d655a', mark: 'hole', k: 1 }, { col: '#2f5f8f', two: '#e8c040', mark: 'stripes', k: 1 }, { col: '#e79ab0', two: '#fff4ec', mark: 'dots', k: 0.62 }, { col: '#2f5f8f', two: '#f3efe4', mark: 'dots', k: 1 }, { col: '#a5333a', two: '#f3efe4', mark: 'stripes', k: 1 }, { col: '#3f7a4c', two: '#f3efe4', mark: 'heart', k: 1 }];
/** Which one Brian wants, how he says it, what helps. */
const WANTED = [[0, 'The grey one with a hole in the toe. That one is mine!', 'grey = grau, a hole = ein Loch, the toe = die Zehe'], [1, "The blue one with yellow stripes. That's the fiddler's!", 'stripes = Streifen, the fiddler = der Geiger'], [2, "And the tiny one with the dots. That's my granddaughter's!", 'tiny = winzig, dots = Punkte']];
const art = s => `<svg viewBox="0 0 100 100" aria-hidden="true" style="width:${Math.round(100 * s.k)}%;display:block;margin:auto"><defs><clipPath id="v${s.col.slice(1)}${s.mark}"><path d="M30 8h30v44q0 6 6 9l16 9q12 8 6 17-4 6-14 5L46 86Q30 82 30 66Z"/></clipPath></defs><g clip-path="url(#v${s.col.slice(1)}${s.mark})"><path d="M0 0h100v100H0z" fill="${s.col}"/>${s.mark === 'stripes' ? [18, 34, 50, 66, 82].map(y => `<path d="M0 ${y}h100v7H0z" fill="${s.two}"/>`).join('') : s.mark === 'dots' ? [[40, 26], [53, 38], [39, 50], [50, 64], [66, 76], [40, 74], [80, 84]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${s.two}"/>`).join('') : s.mark === 'heart' ? `<path d="M45 56l-10-11q-3-7 4-8 4 0 6 4 2-4 6-4 7 1 4 8z" fill="${s.two}"/>` : '<ellipse cx="82" cy="80" rx="7" ry="6" fill="#241b16"/>'}<path d="M0 0h100v16H0z" fill="${s.two}"/></g></svg>`;
export const BREDA = { body: 'f', top: 'long', topCol: '#a8443a', hair: 'silver', hairCol: '#e4e2dc', hat: 'none', glasses: true, bottom: 'trousers', bottomCol: '#4a4450', prop: null };
const CHAT = [['Breda', 'I drop a stitch every time a tram goes by.'], ['Mrs Kinsella', 'Another scone, Breda? You have only had three.'], ['Breda', 'Do you remember the winter of the big snow, Nora?'], ['Mrs Kinsella', 'We are knitting a scarf for the bus. The whole bus!']];
const GRIP = { r: [-0.085, 0.83, 0.1], l: [0.085, 0.83, 0.1] };

/** Two needles and what hangs on them, in front of somebody who sits and looks to +z. */
function knitting(b, a, c) {
  const q = C('#ddd6c6', 0.7); for (const s of [-1, 1]) { const n = [[s * 0.125, 0.79, 0.12], [-s * 0.05, 0.9, 0.15]]; for (let i = 0; i < 9; i++) { const t = i / 8; b.ball(...n[0].map((v, j) => v + (n[1][j] - v) * t), 0.0065, L.white, q, 1, 6, 4); } b.ball(...n[0], 0.011, L.white, C('#7a4a2a'), 1, 7, 5); }
  for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) b.ball(-0.063 + j * 0.018, 0.835 - i * 0.017, 0.15 + Math.sin(i * 0.4) * 0.012, 0.0115, L.white, i % 4 < 2 ? a : c, 0.85, 6, 4);
}

/** At the window boxes. nook.js owns the table, game.js gives the person. */
export class Tuesday {
  constructor(nook) { this.N = nook; this.breda = null; this.on = false; this.first = true; this.n = 0; this.sayT = 3; this.told = false; }
  get T() { return this.N.ui.S().trips || {}; }
  meet(c) { this.breda = c; c.pos = [9e3, 0, 9e3]; }
  /** Should she be here? The first time as soon as one has carried the message; from then on every Tuesday. */
  get due() { return this.T.breda === 3 && !!this.N.st.lady && (!this.T.tues || new Date().getDay() === 2); }
  update(dt, p, still) {
    const N = this.N, b = this.breda, a = N.Q.people.lady, t = N.table; if (!b || !a) return; const far = Math.hypot(t.x - p[0], t.z - p[2]);
    if ((far > 45 || this.first) && this.due !== this.on) { this.on = this.due; this.told = false; if (this.on) this.place(a, b, t); else this.leave(a, b); } this.first = false; if (!this.on) return;
    a.seated = true; a.grip = b.grip = GRIP; b.play('sit'); a.tilt = [0.05 + 0.02 * Math.sin(N.t * 1.1), 0]; b.tilt = [0.05 + 0.02 * Math.sin(N.t * 0.9 + 2), 0];
    if (far < 26 && !this.told && !still) { this.told = true; N.ui.toast("🫖 Two people are sitting under Mrs Kinsella's window today. Click, click, click …", 5200); }
    if (far < 12 && !still && (this.sayT -= dt) <= 0) { this.sayT = 7; const [w, line] = CHAT[this.n++ % CHAT.length]; N.Q.crowd.sayText(w === 'Breda' ? b : a, line, 4); }
  }
  place(a, b, t) { this.back = [[...a.pos], a.yaw]; for (const [c, s] of [[a, -1], [b, 1]]) { const q = this.N.Q.at(t, s * 0.44, 0); c.pos = [q[0], t.y + 0.03, q[1]]; c.yaw = t.yaw - s * Math.PI / 2; c.play('sit', 0.01); } }
  leave(a, b) { a.pos = this.back[0]; a.yaw = this.back[1]; a.seated = false; a.tilt = null; a.play('idle', 0.01); b.pos = [9e3, 0, 9e3]; }
  /** Somebody comes to the table: a question the first time, tea and a good word later. */
  open(flowers) {
    const { quiz, openModal, closeModal, head, esc, save, addPoints, tune, toast, sound } = this.N.ui, T = this.T;
    if (!T.tues) return quiz({ icon: '🧶', face: '👵', body: 'f', mute: 1, title: 'Breda and Mrs Kinsella', sub: 'Two cups of tea, two pairs of needles, one ball of wool', say: "Look, Nora, it's our little postman! Without you I would still be on that bus.", ask: 'You would like to know more about the two. What do you ask?', hint: this.N.ui.easy() ? 'each other = einander' : '', a: ['How long have you known each other?', 'How long do you know each other?', 'Since when do you know each other?'], no: 'It began long ago and is still true: How long HAVE you KNOWN …?', key: 'known' }, () => { closeModal(); T.tues = 1; addPoints(tune.points_book); save(); sound.play('found', 0.5); toast(`🫖 “For fifty years in May!” Both of them laugh, and nobody drops a stitch. From now on they meet here every Tuesday. +${tune.points_book} points`, 7000); });
    const [w, line] = CHAT[this.n++ % CHAT.length]; openModal(`${head('🫖', 'Tuesday at the window', 'Breda and Mrs Kinsella')}<div class="body"><div class="tour"><div class="av">👵</div><div class="bubble"><span><b>${w}:</b> “${esc(line)}”</span></div></div><p>You stand next to the table for a while. The needles click, the tea steams, and the river goes by.</p><div class="btnrow"><button class="btn" id="vBye">Enjoy your tea!</button><button class="btn sec" id="vBox">🌺 Look at the flowers</button></div></div>`, c => { c.querySelector('#vBye').onclick = () => closeModal(); c.querySelector('#vBox').onclick = flowers; });
  }
  draw() { if (!this.on) return; const Q = this.N.Q; this.M ||= [['#b3262e', '#f3e4c4'], ['#2f7d46', '#e0a52a']].map(c => { const b = new Builder(); b.at(0, 0); knitting(b, C(c[0]), C(c[1])); return b.finish(Q.r); }); for (const [i, c] of [Q.people.lady, this.breda].entries()) for (const m of this.M[i]) Q.put(m, ...c.pos, c.yaw, c.scale || 1); }
}

/** In the rooms of the day trips. */
export class Visits {
  constructor(trips) { this.T = trips; this.ui = trips.ui; this.dim = 0; this.tea = false; }
  get st() { return this.T.st; }
  enter(m) { this.tea = false; this.dim = 0; if (m.id === 'bus') { m.busLamps ||= { glow: m.glow, l: m.lights.map(q => q[3]) }; this.shine(m, 0); } }
  /** The lights of the bus: 0 = as always, 1 = as for sleeping. */
  shine(m, k) { const e = m.moods[this.T.journey.home ? 1 : 0], low = this.ui.tune.bus_night, f = 1 - k * (1 - low); m.env.sky = e.sky.map(v => v * f); m.env.sunCol = e.sunCol.map(v => v * f); if (e.ground) m.env.ground = e.ground.map(v => v * f); m.glow = m.busLamps.glow; m.lights.forEach((q, i) => { q[3] = m.busLamps.l[i] * (1 + k * 0.25); // the fairy lights stay on, now one can see them 
  }); }
  update(dt, m) { if (m.id !== 'bus' || !this.tea || this.dim >= 1) return; this.dim = Math.min(1, this.dim + dt / 3); this.shine(m, this.dim * this.dim * (3 - 2 * this.dim)); }

  // ---------------------------------------------------------------- where the socks are
  get nest() { const m = this.T.inside.room; return [m.honour.u - 1.28, -m.d / 2 + 0.42]; }
  places(m) { if (m.id !== 'caseys' || !this.st.sock) return []; const [x, z] = this.nest; return [{ id: 'tStash', pos: [x, z + 0.75], at: [x, 0.85, z], icon: this.st.stash ? '✓' : '🐾', done: !!this.st.stash }]; }
  what(id, room) { return id === 'tStash' ? this.st.stash ? "🧦 Look into Bramble's corner" : '🐾 Look behind the chimney' : id === 'hum' && room === 'bus' && this.T.journey.home && !this.tea ? '☕ Take Mossy a cup of tea' : ''; }
  act(id) { if (!this.what(id, this.T.inside.id)) return false; if (id === 'tStash') this.stash(); else this.cup(); return true; }
  stash() {
    const { openModal, closeModal, head, esc, toast, sound, easy, save } = this.ui; if (this.st.stash) { sound.play('bark', 0.3, { rate: 1.1 }); return toast('🧦 One green sock with a heart. Bramble has put her nose on it, just to be sure.', 4200); }
    let k = 0; const left = [0, 1, 2, 3, 4, 5], show = () => { const [want, say, de] = WANTED[k]; openModal(`${head('🐾', "Bramble's treasure", 'Behind the chimney, where it is warm')}<div class="body"><div class="tour"><div class="av">👨</div><div class="bubble"><span>“${k ? '' : 'So THAT is where they go! '}${esc(say)}”</span></div></div>${easy() ? `<p class="small">${de}</p>` : ''}<div id="vHeap" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:min(420px,70vh);margin:0 auto">${left.map(i => `<button class="btn sec" data-s="${i}" aria-label="Sock ${left.indexOf(i) + 1}" style="padding:8px;min-width:0">${art(SOCKS[i])}</button>`).join('')}</div><div class="fb" aria-live="polite"></div></div>`, c => {
      c.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { if (+b.dataset.s !== want) { sound.play('wrong', 0.6); b.classList.add('no'); c.querySelector('.fb').textContent = '✗ Read again: ' + say.split('. ')[0] + '.'; return; } sound.play('right', 0.6); left.splice(left.indexOf(want), 1); if (++k < WANTED.length) show(); else last(); }); }); };
    const last = () => this.ui.purse().quiz({ icon: '🐾', title: 'One is left', sub: 'Green, with a heart. Bramble looks at the ceiling', face: '👨', mute: 1, say: 'Two for the washing, and this one … I have never seen it before.', ask: 'You hold it up. What do you ask?', extra: `<div style="width:90px;margin:0 auto 8px">${art(SOCKS[5])}</div>`, a: ['Whose sock is this?', "Who's sock is this?", 'From who is this sock?'], no: 'Wessen = WHOSE. “Who\'s” is short for “who is”.', key: 'whose' }, () => { closeModal(); this.st.stash = 1; const p = this.T.gain(); save(); sound.play('bark', 0.5, { rate: 1.15 }); toast(`🐾 “Wuff!” – “Hers, then,” says Brian. She may keep it. The others are drying over the fire.${p}`, 6500); });
    show();
  }

  // ---------------------------------------------------------------- tea for the driver
  cup() {
    const { closeModal, toast, sound, save } = this.ui, m = this.T.inside.room, done = more => { this.tea = true; sound.play('step0', 0.25); this.T.inside.tell(m.driver, 'Ah, you are very good.'); toast(`☕ Mossy turns a small wheel. The lamps go down, and somebody behind you sighs in their sleep.${more}`, 6000); };
    if (this.st.mossy) return done('');
    this.ui.purse().quiz({ icon: '☕', title: "Tea from Breda's flask", sub: 'Mossy takes the cup without looking away from the road', face: '👨‍✈️', mute: 1, say: 'You are a lifesaver! Can I do anything for you?', ask: 'Everybody behind you is asleep, but the lamps are very bright. What do you ask?', a: ['Could you turn down the lights, please?', 'Could you make the lights smaller, please?', 'Could you turn under the lights, please?'], no: 'Licht oder Musik leiser, dunkler machen = TURN DOWN.', key: 'dim' }, () => { closeModal(); this.st.mossy = 1; const p = this.T.gain(); save(); done(p); });
  }
  draw(r, m) {
    const make = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(this.ui.ctx().r); };
    if (m.id === 'bus' && this.tea) { this.mug ||= make(b => { b.cyl(0, 0, 0, 0.085, 0.036, 0.04, 16, L.white, C('#f4efe2', 0.4)); b.cyl(0, 0, 0.074, 0.078, 0.036, 0.036, 14, L.white, C('#8a5230')); b.cyl(0, 0, 0.03, 0.045, 0.0405, 0.0405, 16, L.white, C('#2f6a4a')); for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; b.ball(0.038 + Math.sin(a) * 0.024, 0.043 + Math.cos(a) * 0.022, 0, 0.0065, L.white, C('#f4efe2', 0.4), 1, 6, 4); } }); for (const x of this.mug) r.drawMesh(x, at(0.5, 1.17, -3.72)); }
    if (m.id !== 'caseys' || !this.st.sock) return; this.socks ||= SOCKS.map(s => make(b => { sock(b, s); if (s.mark === 'hole') for (const z of [-1, 1]) b.ball(0.13, -0.3, z * 0.026, 0.014, L.white, C('#241b16'), 0.9, 7, 5); })); this.bed ||= make(b => { b.cyl(0, 0, 0, 0.05, 0.33, 0.36, 22, L.white, C('#6b4a35')); b.cyl(0, 0, 0.05, 0.056, 0.3, 0.3, 22, L.white, C('#a5835e')); });
    const [x, z] = this.nest; for (const q of this.bed) r.drawMesh(q, at(x, 0, z)); SOCKS.forEach((s, i) => { const dry = this.st.stash && i !== 5, a = i * 2.4; const M = dry ? mul(at(m.honour.u - 0.24 + i * 0.12, 1.36, -m.d / 2 + 0.43), mul(ry(0.5), mul(rz(Math.sin(this.T.comfort.t * 1.3 + i) * 0.05), scale(s.k * 0.78)))) : mul(at(x + Math.cos(a) * 0.1, 0.085 + i * 0.014, z + Math.sin(a) * 0.1), mul(ry(a), mul(rx(Math.PI / 2), scale(s.k * 0.85)))); for (const q of this.socks[i]) r.drawMesh(q, M); });
  }
  small() { const t = this.st; return [t.stash && "🐾 I know where Bramble's socks are.", t.mossy && '☕ Mossy turns down the lights for a cup of tea.', t.tues && '🧶 Breda and Mrs Kinsella have known each other for fifty years.'].filter(Boolean); }
}
const scale = k => new Float32Array([k, 0, 0, 0, 0, k, 0, 0, 0, 0, k, 0, 0, 0, 0, 1]);
