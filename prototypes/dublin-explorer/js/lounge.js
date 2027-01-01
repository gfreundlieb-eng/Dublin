// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Evenings at the hostel: Finn's old kite under the ceiling, Sophie's scones (jam first or cream first?), a pair of yellow
// wellies one may borrow to jump in the puddles, and a page in the guest book after each day trip.
// S.trips.gift = 1 the kite is rolled up in the bag, 2 it hangs in the lounge; S.trips.wrote = { trip: [day, sentence, answered] };
// S.scone = { side: 'jam' | 'cream', day }; S.boots = { day: borrowed on that day, n: puddles }.
import { Farewell } from './farewell.js';
import { Builder, C } from './builder.js';
import { L } from './textures.js';
import { rng } from './math.js';
import { kit } from './pubs.js';
import { mul, at, ry, rx, rz, pelts } from './animals.js';
import { MISSION } from './story.js';

/** What is spoken; recordings have the same words. */
const SAY = {
  baked: "I've baked scones! Now we only have one problem.", jam: 'Jam first, and then the cream. Everybody knows that!', wellies: "It's pouring down! Take my wellies, if you like.",
  cream: "Ah here, no! The cream goes first. It's like butter!", wise: "There's a wise head on you. Have another one!",
};
const TABLE = [-1.6, 1.3], KITE = [-3.1, 2.72, 1.15], BOOTS = [3.55, 6.12], YELLOW = '#eab61e', EVEN = [[0, 0], [1, 0], [1, 1], [0, 1]], DROP = 2, PUFF = 0;
/** The page after a day trip: icon, title, how the sentence can begin (with the German), what somebody writes under it. */
const TRIPS = {
  howth: ['🌊', 'Howth', 'From the cliffs I could see', 'Von den Klippen aus konnte ich … sehen', 'I slept all the way home, but I dreamt about the seals!', 'Sophie', 'I could SEE, I could HEAR: nach “could” steht die Grundform.'],
  glendalough: ['⛰️', 'Glendalough', 'It was so quiet that', 'Es war so still, dass …', 'I read this with my tea. See you on the bus!', 'Mossy, the driver', 'so … that = so …, dass (no comma in English)'],
  moher: ['🌅', 'the Cliffs of Moher', 'When the sun went down,', 'Als die Sonne unterging, …', "You're a star, love. Come west again soon!", 'Carmel, the driver', 'als = WHEN (not “as” and not “if”)'],
};
/** What one learns about being wet, puddle after puddle. */
const WET = [[1, '💦 Splash! One puddle. And your feet are still dry!'], [3, "💦 Three puddles! “I'm soaked” means: Ich bin klatschnass. You are only a little wet."], [6, "💦 Six! People in Dublin say: “It's lashing!” – Es gießt."]];
const CROSS = ['Oi! My good trousers!', "Hey! I'm soaked!", 'Ah, would you look at my shoes!', 'Ha! I want wellies, too!'];

// ---------------------------------------------------------------- where the puddles are: the same sums as in noise.js
let dot = null;
const pn = (x, y) => { if (!dot) { const R = rng(4711); dot = Uint8Array.from({ length: 65536 }, () => R() * 256); } const i = Math.floor(x), j = Math.floor(y), s = v => v * v * (3 - 2 * v), f = s(x - i), g = s(y - j), q = (a, b) => dot[(b & 255) * 256 + (a & 255)] / 255; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g; };
const fbm = (x, y) => { let s = 0, a = 0.5; for (let i = 0; i < 4; i++) { s += a * pn(x, y); [x, y] = [1.6 * x - 1.2 * y + 3.7, 1.2 * x + 1.6 * y + 3.7]; a *= 0.5; } return s * 1.067; };
/** 0 = only damp, 1 = in the middle of a puddle. */
export const puddle = (x, z) => { const a = x * 0.33, b = z * 0.33, n = fbm(a + 1.7 * pn(a, b), b + 1.7 * pn(a + 5.2, b + 1.3)) * 0.72 + pn(x * 1.9, z * 1.9) * 0.16 + pn(x * 5.3, z * 5.3) * 0.12, t = Math.max(0, Math.min(1, (n - 0.5) / 0.06)); return t * t * (3 - 2 * t); };

export class Lounge {
  /** ui: the helpers of inside.js, and feet() = put on or take off the wellies, storm() = heavy rain, crowd(), bits(). */
  constructor(ui, inside) { this.ui = ui; this.in = inside; this.key = ''; this.meshes = []; this.t = 0; this.burst = 0; this.last = []; this.R = rng(8484); this.bye = new Farewell(this); }
  get S() { return this.ui.S(); }
  get st() { return this.in.trips.st; }
  get day() { return this.ui.purse().day.n; }
  say(t, who = 'zoey', body = 'f') { if (this.ui.canSpeak()) this.ui.voice.say(t, { body, who, only: true }); }
  /** The last evening: the talk at the table is a different one. */
  get last1() { return !!this.ui.thread?.().bye; }
  wave() { const m = this.in.room; for (const c of m?.bakers || []) { c.play('wave', 0.2); c.cheer = 2.6; } }
  gain(n = this.ui.tune.points_find) { this.ui.addPoints(n); this.ui.save(); return ` +${n} points`; }
  quiz(q, next) { this.ui.purse().quiz({ mute: 1, ...q }, next); if (q.voice) this.say(q.say, q.who, q.body); }

  // ---------------------------------------------------------------- Finn's old kite
  /** Finn has got his kite back. True if he has a present. */
  present() {
    if (this.st.gift) return false; const { closeModal, toast, sound } = this.ui;
    this.quiz({ icon: '🎁', title: 'Finn has got an idea', sub: 'He takes something out of his rucksack', face: '👦', body: 'm', say: "This is my old kite. It's a bit broken, but it's the best one. You can have it!", ask: 'His favourite kite! What do you say?', a: ["Are you sure? That's so kind of you!", "Are you safe? That's so kind of you!", "Are you secure? That's so kind of you!"], no: 'Bist du sicher (ganz überzeugt)? = Are you SURE? “Safe” means: in no danger.', key: 'kitegift' }, () => { closeModal(); this.st.gift = 1; sound.play('found', 0.6); this.in.tell(this.in.room.friends.finn, 'Hang it up somewhere nice!'); toast(`🪁 You roll up the old kite and put it in your bag. It would look lovely in the lounge of the hostel.${this.gain()}`, 6500); });
    return true;
  }
  kite() {
    const { closeModal, toast, sound } = this.ui; if (this.st.gift === 2) { this.sway = 3; sound.play('wing', 0.3); return toast('🪁 You blow. Far away, over the Atlantic, Finn is flying the other one.', 4200); }
    this.quiz({ icon: '🪁', title: "Finn's old kite", sub: 'Con, the night porter, has already fetched the ladder', face: '👨‍🦳', body: 'm', say: 'Where would you like to have it?', ask: 'You point up. What do you say?', a: ['Could we hang it from the ceiling?', 'Could we hang it at the ceiling?', 'Could we hang it from the blanket?'], no: 'von der Decke hängen = hang FROM the CEILING. A blanket keeps you warm in bed.', key: 'kitehang' }, () => { closeModal(); this.st.gift = 2; this.sway = 4; sound.play('found', 0.6); toast(`🪁 Con ties the last knot. Now there is always a little wind in the lounge.${this.gain()}`, 6000); });
  }

  // ---------------------------------------------------------------- Sophie's scones
  /** Sophie bakes as soon as she has her backpack back and one knows the city a little. */
  get baking() { const S = this.S, n = Object.values(S.visited || {}).filter(Boolean).length, need = this.ui.tune.scones_sights; return n >= need && (S.mission || 0) >= 4 || n >= need + 5; }
  get full() { return this.S.scone?.day === this.day; }
  scones() {
    if (this.last1) return this.bye.start();
    const { closeModal, toast } = this.ui, m = this.in.room, sc = this.S.scone; if (this.full) { this.in.tell(m.bakers[sc.side === 'jam' ? 0 : 1], sc.side === 'jam' ? 'Jam people are nicer. It is a fact.' : 'You are one of us now!'); return toast('🧁 You have had your scone for today. The crumbs belong to Pangur.', 3600); }
    if (sc) return this.choose();
    this.quiz({ icon: '🧁', title: 'Sophie, with flour on her nose', sub: 'It smells of butter in the whole lounge', face: '👩', voice: 1, say: SAY.baked, ask: 'You would like to know what is wrong. What do you ask?', a: ["Oh no! What's the matter?", "Oh no! What's loose?", "Oh no! What goes on?"], no: 'Was ist los? = WHAT’S THE MATTER? A tooth or a button can be “loose”.', key: 'scone1' }, () => this.choose());
  }
  /** Two camps, one scone. */
  choose() {
    const { openModal, head, esc } = this.ui, m = this.in.room, half = (first, then, y) => `<path d="M14 62Q12 40 46 38T78 62Q76 74 46 74T14 62Z" fill="#c98c45"/><path d="M14 60Q46 72 78 60" fill="none" stroke="#a86c2c" stroke-width="2"/><ellipse cx="46" cy="46" rx="29" ry="11" fill="#f1d9a6"/>${first === 'jam' ? '<ellipse cx="46" cy="44" rx="25" ry="9" fill="#a3182b"/><path d="M27 38Q28 20 46 20T65 38Q60 45 46 45T27 38Z" fill="#fffaf0"/>' : '<path d="M20 44Q22 26 46 26T72 44Q64 54 46 54T20 44Z" fill="#fffaf0"/><path d="M29 32Q31 20 46 20T63 32Q58 39 46 39T29 32Z" fill="#a3182b"/>'}`;
    const card = (k, who, t, face) => `<button class="btn sec" data-s="${k}" style="display:flex;align-items:center;gap:12px;text-align:left"><svg viewBox="0 10 92 70" width="86" aria-hidden="true" style="flex:none">${half(k)}</svg><span><b>${k === 'jam' ? 'Jam first, then the cream' : 'Cream first, then the jam'}</b><br><small>${face} ${who}: “${esc(t)}”</small></span></button>`;
    this.say(SAY.jam); setTimeout(() => { if (document.querySelector('[data-s=cream]')) this.say(SAY.cream, 'paddy', 'm'); }, 5200); this.in.tell(m.bakers[0], 'Jam first!'); this.in.tell(m.bakers[1], 'Cream first!');
    openModal(`${head('🧁', 'Jam first or cream first?', 'The whole lounge is waiting for your answer')}<div class="body"><div class="btnrow" style="flex-direction:column;align-items:stretch">${card('jam', 'Sophie', SAY.jam, '👩')}${card('cream', 'Con, the night porter', SAY.cream, '👨‍🦳')}</div><p class="small">People in England argue about this, too: in Cornwall the jam usually goes first, in Devon the cream.</p></div>`, c => c.querySelectorAll('[data-s]').forEach(b => b.onclick = () => this.taste(b.dataset.s)));
  }
  taste(side) {
    const { closeModal, toast, sound } = this.ui, m = this.in.room, first = !this.S.scone, jam = side === 'jam', eat = () => {
      closeModal(); this.S.scone = { side, day: this.day }; const p = first ? this.gain() : (this.ui.save(), ''); sound.play('found', 0.5); const [soph, con] = m.bakers; for (const c of [jam ? soph : con]) { c.play('wave', 0.2); c.cheer = 2.4; }
      if (jam) this.in.tell(soph, 'Ha! I knew it!'); else { this.in.tell(con, SAY.wise); this.say(SAY.wise, 'paddy', 'm'); } this.in.tell(m.bakers[jam ? 1 : 0], jam ? 'I have lost a friend today.' : 'And I thought we were friends!'); toast(`🧁 ${jam ? 'Sophie cheers' : 'Con shakes your hand'}. And the scone? It is still warm. Mmh!${p}`, 6000); };
    if (!first) return eat(); this.quiz({ icon: '🧁', title: 'You have to be polite now', sub: jam ? 'Con looks sad already' : 'Sophie looks sad already', face: jam ? '👨‍🦳' : '👩', say: 'So? Tell us!', ask: `You like it better with the ${side} first. What do you say?`, a: [`I'd rather have the ${side} first, please.`, `I'd rather to have the ${side} first, please.`, `I'd like rather the ${side} first, please.`], no: 'Ich hätte lieber … = I’D RATHER HAVE … (without “to”)', key: 'scone2' + side }, eat);
  }
  /** Sophie, the night porter and somebody who cannot decide, around a small table. They come into the room when there are scones. */
  bakers(m) {
    if (m.bakers) return; const [x, z] = TABLE, look = MISSION.steps[0].look, S = m.stand(x, z - 0.95, 0, 'idle', { body: 'f', ...look, hat: 'none', prop: null, top: 'hoodie', topCol: '#f9a825', wear: {} }), K = this.porter(m), G = m.stand(x + 0.98, z - 0.1, -Math.PI / 2, 'idle', { body: 'f', prop: 'cup', hat: 'none' }); m.shut(x, z, 0.55);
    m.bakers = [S, K, G]; m.groups.push({ members: [S, K, G], lines: null, t: 2, who: 0 }); this.row = 2;
  }
  /** Con, the night porter. Late in the evening he is there without scones, too (night.js). */
  porter(m) { const [x, z] = TABLE; return m.porter ||= m.stand(x - 0.95, z + 0.1, Math.PI / 2, 'idle', { body: 'm', skin: '#efc3a4', top: 'jacket', topCol: '#2f4a3c', shirtCol: '#e9e2d0', hair: 'buzz', hairCol: '#b9b5ac', beard: true, hat: 'none', prop: null, bottom: 'trousers', bottomCol: '#2a2c33', wear: {} }); }
  /** The argument goes on, whether one listens or not. */
  argue(dt, m, p) {
    this.row -= dt; if (this.last1 || this.in.night.mode || this.in.night.dark || this.row > 0 || Math.hypot(TABLE[0] - p[0], TABLE[1] - p[2]) > 6) return; this.row = 4.6; const L = [[0, 'Jam. Then cream. Easy!'], [1, 'Would you put butter on top of jam?'], [2, 'Can I just eat it?'], [0, 'Cream is not butter!'], [1, 'My mother always said: cream first.'], [0, 'My granny always said: jam first!'], [2, "They're getting cold …"]], [i, t] = L[this.turn = ((this.turn ?? -1) + 1) % L.length]; this.in.tell(m.bakers[i], t);
  }

  // ---------------------------------------------------------------- the wellies
  get worn() { return this.S.boots?.day === this.day; }
  get rain() { const T = this.ui.tune; return T.evening > 0 && T.rain > 0; }
  /** What the player wears instead of the own shoes. */
  feet(look) { return this.worn && !this.ui.late?.().on ? { shoeCol: YELLOW, welly: 1, cuffs: false, bottom: look.bottom === 'shorts' ? 'shorts' : 'trousers' } : null; }
  boots() {
    const { closeModal, toast, sound, save } = this.ui, b = this.S.boots, take = () => { this.S.boots = { n: b?.n || 0, day: this.day }; this.last = []; this.in.night.fresh = true; save(); closeModal(); this.ui.feet(); sound.play('step0', 0.5); this.ui.storm(); toast(this.ui.easy() ? '🥾 Yellow wellies! (Gummistiefel) Look for puddles outside and JUMP into them.' : '🥾 Yellow wellies! Outside it is raining harder than ever. Look for puddles, and jump!', 6500); };
    if (this.worn) return this.in.night.shoo(() => { this.S.boots = { n: b.n }; save(); this.ui.feet(); sound.play('step0', 0.4); return toast(`🥾 You put the wellies back on the mat. ${b.n ? `Your puddles so far: ${b.n}.` : 'Still dry!'}`, 3800); });
    if (b) return take();
    this.quiz({ icon: '🥾', title: 'Yellow wellies', sub: 'Two boots on a mat, and Sophie calls from the kitchen', face: '👩', voice: 1, say: SAY.wellies, ask: '“Are they the right size?” Yes, they are! What do you say?', a: ['Thanks! They fit perfectly.', 'Thanks! They pass perfectly.', 'Thanks! They sit perfectly.'], no: 'passen (Größe) = FIT. “Pass” means: vorbeigehen, bestehen.', key: 'wellies' }, take);
  }
  /** The feet come down on the ground outside. */
  land(p, wet = true) {
    if (!this.rain || !wet) return; const deep = this.ui.tune.noise_detail > 0 && this.ui.rich() ? Math.max(...[[0, 0], [0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]].map(([a, b]) => puddle(p[0] + a, p[2] + b))) : 1; if (deep < 0.5) return;
    const on = this.worn, { sound, toast, tune, save } = this.ui; this.splash(p, on ? 1 : 0.6); if (!sound.play('splash', on ? 0.5 : 0.35, { rate: 1.45 + this.R() * 0.25 })) sound.play('wet0', 0.8);
    if (!on) { if (!this.told) { this.told = true; toast('💦 Now your socks are wet! Perhaps somebody at the hostel can lend you some wellies.', 4600); } return; }
    if (this.last.some(q => Math.hypot(q[0] - p[0], q[1] - p[2]) < tune.puddle_apart)) return; this.last = [...this.last, [p[0], p[2]]].slice(-5); const b = this.S.boots, n = b.n = (b.n || 0) + 1, goal = tune.puddle_goal; save();
    const c = this.ui.crowd().all.filter(q => !q.bronze && !q.static && Math.hypot(q.pos[0] - p[0], q.pos[2] - p[2]) < tune.puddle_reach)[0]; if (c) this.ui.crowd().sayText(c, CROSS[n % CROSS.length], 3);
    if (n === goal) { sound.play('found', 0.7); return toast(`🏅 ${n} puddles! Sophie's wellies have never had so much fun.${this.gain()}`, 6000); }
    toast(WET.find(([k]) => k === n)?.[1] || (n < goal ? `💦 ${n} of ${goal} puddles` : `💦 ${n} puddles`), WET.some(([k]) => k === n) ? 5200 : 1500);
  }
  /** A crown of drops and a little spray. */
  splash(p, k) {
    const B = this.ui.bits(), R = () => this.R(), W = [0.95, 0.93, 1], big = this.ui.tune.puddle_splash * (0.55 + 0.45 * k), room = 390; this.burst = 1.4; if (B.live.length > room) B.live.splice(0, B.live.length - room); // in heavy rain the list is full: the oldest raindrops make room
    for (let i = 0; i < 84 * k; i++) { const a = R() * 6.283, f = R(), v = (0.7 + f * 1.9) * big, r = 0.14 + R() * 0.2; B.add(DROP, [p[0] + Math.sin(a) * r, p[1] + 0.05, p[2] + Math.cos(a) * r], [Math.sin(a) * v, (4.3 - f * 2.2 + R() * 0.7) * Math.sqrt(big), Math.cos(a) * v], 0.62 + R() * 0.32, (0.036 + R() * 0.034) * big, 0.02, W, 0.95, { fall: 9.8 }); }
    for (let i = 0; i < 26 * k; i++) { const a = i / 26 / k * 6.283; B.add(PUFF, [p[0] + Math.sin(a) * 0.25, p[1] + 0.08, p[2] + Math.cos(a) * 0.25], [Math.sin(a) * 2.6 * big, 0.9, Math.cos(a) * 2.6 * big], 0.6, 0.1, 0.36 * big, [0.8, 0.8, 0.9], 0.42, { drag: 3.4 }); }
  }
  /** Outdoors, every frame: a new day means that the wellies are back on their mat. */
  tick(dt) { if (this.burst > 0) this.burst -= dt; const now = this.worn; if (now !== this.had) { this.had = now; this.ui.feet(); if (!now && this.S.boots?.day) { delete this.S.boots.day; this.ui.save(); this.ui.toast('🥾 The yellow wellies are back on their mat in the hostel.', 3600); } } }

  // ---------------------------------------------------------------- a page for each trip
  went(id) { return this.st[id === 'howth' ? 'went' : 'went_' + id]; }
  /** The trip one has not written about yet. */
  get blank() { return Object.keys(TRIPS).find(id => this.went(id) && !this.st.wrote?.[id]); }
  /** For homely.js: [icon, title, beginning, German, answer, who, tip]. */
  trip(id) { return TRIPS[id]; }
  wrote(id, t) { this.st.wrote = { ...this.st.wrote, [id]: [this.day, t, 0] }; this.gain(); }
  /** What has been written about the trips: [icon, place, sentence, answer or '', who]. */
  get pages() { return Object.entries(this.st.wrote || {}).filter(([id]) => TRIPS[id]).map(([id, [, t, a]]) => [TRIPS[id][0], TRIPS[id][1], t, a ? TRIPS[id][4] : '', TRIPS[id][5]]); }

  // ---------------------------------------------------------------- in the lounge
  enter(m) {
    if (m.id !== 'hostel') return; this.ui.photo().enter(m); this.turn = -1; if (this.baking || this.last1) this.bakers(m); const W = this.st.wrote || {}, id = Object.keys(W).find(k => !W[k][2]);
    if (id) { if (this.seen) { W[id][2] = 1; this.ui.save(); setTimeout(() => { if (this.in.id === 'hostel') this.ui.toast('📖 Somebody has written an answer in the guest book!', 4600); }, 3200); } this.seen = true; }
    if (this.st.gift === 1) setTimeout(() => { if (this.in.id === 'hostel' && this.st.gift === 1) this.ui.toast("🪁 Finn's kite is still in your bag. Look for a free place under the ceiling!", 5000); }, 2800);
  }
  update(dt, m, p) { this.t += dt; if (this.sway > 0) this.sway -= dt; if (this.worn !== this.had) this.tick(0); if (m.id === 'hostel' && m.bakers) this.argue(dt, m, p); }
  places(m) {
    if (m.id !== 'hostel') return []; const o = [{ id: 'lBoots', pos: [BOOTS[0], BOOTS[1] - 0.75], at: [BOOTS[0], 0.95, BOOTS[1]], icon: '🥾', done: this.worn }, ...this.ui.photo().spots()];
    if (m.bakers) o.push({ id: 'lScone', pos: [TABLE[0] + 0.1, TABLE[1] + 1], at: [TABLE[0], 1.75, TABLE[1]], icon: this.last1 ? '🌙' : '🧁', done: this.full && !this.last1 }); if (this.st.gift) o.push({ id: 'lKite', pos: [KITE[0] - 0.35, KITE[2] + 0.95], at: [KITE[0], this.st.gift === 2 ? 2.1 : 2.5, KITE[2]], icon: '🪁', done: this.st.gift === 2 }); return o;
  }
  spot(m, p, reach) { let best = null, b = Math.min(1.5, reach); for (const s of this.places(m)) { const d = Math.hypot(s.pos[0] - p[0], s.pos[1] - p[2]); if (d < b) { b = d; best = { id: s.id }; } } return best; }
  what(id) { return { lBoots: this.worn ? '🥾 Put the wellies back' : '🥾 Borrow the wellies', lScone: this.last1 ? '🌙 Sit down with Sophie' : this.full ? '🧁 Look at the scones' : '🧁 Try a scone', lKite: this.st.gift === 2 ? '🪁 Blow at the kite' : "🪁 Hang up Finn's kite" }[id] || this.ui.photo().what(id); }
  marks(m, p) { return this.places(m).map(s => ({ key: s.id, x: s.at[0], y: s.at[1], z: s.at[2], cls: s.done ? 'mk done' : 'mk', icon: s.icon, label: '', d: Math.hypot(s.pos[0] - p[0], s.pos[1] - p[2]) })); }
  act(id) { if (/^l(Rose|Board)$/.test(id)) return this.ui.photo().act(id); return { lBoots: () => this.boots(), lScone: () => this.scones(), lKite: () => this.kite() }[id](); }
  note() {
    const S = this.S, l = [this.st.gift && "🪁 Finn's old kite has come home with me.", S.scone && `🧁 I'm on the ${S.scone.side}-first side.`, S.boots?.n && `🥾 Puddles: ${S.boots.n}.`].filter(Boolean), { esc } = this.ui, P = this.pages;
    return (P.length ? `<div class="note"><h3>📖 My trips in the guest book</h3>${P.map(([i, n, t]) => `<p class="mine"><b>${i} ${esc(n[0].toUpperCase() + n.slice(1))}</b><br>${esc(t)}</p>`).join('')}</div>` : '') + (l.length ? `<div class="note"><h3>🏠 Evenings at the hostel</h3><p>${l.join('<br>')}</p></div>` : '');
  }

  // ---------------------------------------------------------------- the things themselves
  build(m) {
    const b = new Builder(), k = kit(b, 0, 0, 0), { e } = pelts(rng(12)), WH = C('#dcd6ca', 0.3); b.at(0, 0);
    { const [x, z] = BOOTS; k.box(x - 0.36, x + 0.36, 0, 0.018, z - 0.24, z + 0.26, L.white, C('#5a4632')); k.box(x - 0.33, x + 0.33, 0.018, 0.022, z - 0.21, z + 0.23, L.white, C('#7a6248'));
      if (!this.worn) for (const s of [-1, 1]) { const X = x + s * 0.12, Z = z + (s > 0 ? 0.03 : 0), Y = C(YELLOW, 0.75), D = C('#3a2f1c', 0.2), lean = s * 0.006; const loft = (R, col) => { const n = 26, w = n + 1, o = []; R.forEach(([y, a, c, zc, xc = 0], j) => { const [p, q] = [R[Math.max(0, j - 1)], R[Math.min(R.length - 1, j + 1)]], sl = (q[1] - p[1]) / ((q[0] - p[0]) || 1e-3); for (let i = 0; i <= n; i++) { const t = i / n * 6.2832, l = Math.hypot(1, sl); o.push(b.v([X + xc + Math.sin(t) * a, y, Z + zc + Math.cos(t) * c], [Math.sin(t) / l, -sl / l, Math.cos(t) / l], [0.5, 0.5], L.white, col)); } }); for (let j = 0; j + 1 < R.length; j++) for (let i = 0; i < n; i++) { const A = o[j * w + i], B = A + 1, D = A + w, E = D + 1; b.cur.idx.push(A, B, E, A, E, D); b.tris += 2; } };
        loft([[0.02, 0.05, 0.128, -0.062], [0.044, 0.053, 0.132, -0.062]], D); loft([[0.044, 0.05, 0.128, -0.062], [0.062, 0.052, 0.13, -0.062], [0.085, 0.05, 0.123, -0.057], [0.105, 0.047, 0.108, -0.045], [0.122, 0.045, 0.088, -0.026], [0.14, 0.045, 0.07, -0.008], [0.165, 0.046, 0.06, 0.004], [0.2, 0.048, 0.057, 0.008, lean], [0.27, 0.055, 0.063, 0.01, lean], [0.345, 0.061, 0.069, 0.012, lean * 1.6]], Y); loft([[0.338, 0.065, 0.073, 0.012, lean * 1.6], [0.366, 0.066, 0.074, 0.012, lean * 1.6]], C('#c8961a', 0.6)); loft([[0.366, 0.066, 0.074, 0.012, lean * 1.6], [0.367, 0.056, 0.064, 0.012, lean * 1.6]], C('#c8961a', 0.6)); loft([[0.367, 0.057, 0.065, 0.012, lean * 1.6], [0.3, 0.001, 0.001, 0.012, lean * 1.6]], C('#3a2d16')); } }
    this.ui.photo().pins(b, m);
    if (m.bakers) {
      const [x, z] = TABLE, y = 0.76, cloth = C('#cfc8b8'), rim = C('#b3372c'), W = C('#6a4428', 0.2); b.cyl(x, z, 0, 0.05, 0.27, 0.22, 18, L.white, W); b.cyl(x, z, 0.05, y - 0.04, 0.045, 0.045, 12, L.white, W, 1, 1, false); b.cyl(x, z, y - 0.32, y, 0.55, 0.5, 40, L.white, cloth); b.cyl(x, z, y - 0.32, y - 0.285, 0.555, 0.549, 40, L.white, rim, 1, 1, false); b.cyl(x, z, y, y + 0.003, 0.5, 0.498, 40, L.white, cloth);
      const scone = (X, Y, Z, i) => { const g = C(['#cf9550', '#c68a43', '#d8a260'][i % 3], 0.1); b.cyl(X, Z, Y, Y + 0.034, 0.039, 0.042, 14, L.white, C('#e6c388')); e(b, [X, Y + 0.036, Z], [0.043, 0.017, 0.043], g, 14, 9); if (i % 2) for (let q = 0; q < 4; q++) e(b, [X + Math.sin(q * 2.1 + i) * 0.022, Y + 0.049, Z + Math.cos(q * 2.1 + i) * 0.022], [0.005, 0.004, 0.005], C('#3a2016'), 6, 4); }, S = [x - 0.06, z - 0.08];
      for (const [h, r, n] of [[0.02, 0.19, 8], [0.17, 0.135, 5]]) { b.cyl(...S, y + h, y + h + 0.012, r, r + 0.012, 28, L.white, WH); for (let i = 0; i < n - (this.full && h < 0.1 ? 1 : 0); i++) { const a = i / n * 6.283 + h; scone(S[0] + Math.sin(a) * (r - 0.055), y + h + 0.012, S[1] + Math.cos(a) * (r - 0.055), i); } } b.cyl(...S, y, y + 0.02, 0.08, 0.05, 18, L.white, WH); b.cyl(...S, y + 0.03, y + 0.3, 0.007, 0.007, 10, L.white, C('#d2a03a', 0.7)); e(b, [S[0], y + 0.31, S[1]], [0.016, 0.016, 0.016], C('#d2a03a', 0.7), 10, 7);
      // the two things the argument is about
      { const J = [x + 0.24, z + 0.1]; b.cyl(...J, y, y + 0.085, 0.042, 0.044, 18, L.white, C('#9c1a2c', 0.7)); b.cyl(...J, y + 0.085, y + 0.088, 0.044, 0.03, 18, L.white, C('#5d0c18', 0.8)); b.cyl(...J, y + 0.018, y + 0.062, 0.0445, 0.0452, 18, L.white, C('#fbf6e6'), 1, 1, false); k.box(J[0] + 0.01, J[0] + 0.018, y + 0.05, y + 0.15, J[1] - 0.004, J[1] + 0.004, L.white, C('#c9ccd2', 0.9)); }
      { const Q = [x + 0.06, z + 0.27]; b.cyl(...Q, y, y + 0.05, 0.032, 0.066, 20, L.white, C('#4a78a8', 0.5)); e(b, [Q[0], y + 0.05, Q[1]], [0.06, 0.028, 0.06], C('#fffaf0', 0.2), 18, 10); e(b, [Q[0] + 0.012, y + 0.078, Q[1]], [0.026, 0.02, 0.026], C('#fffaf0', 0.2), 12, 8); }
      { const T = [x - 0.33, z + 0.12], G = C('#1f5a3a', 0.6); e(b, [T[0], y + 0.07, T[1]], [0.085, 0.072, 0.085], G, 20, 14); b.cyl(...T, y + 0.13, y + 0.142, 0.04, 0.034, 16, L.white, G); e(b, [T[0], y + 0.152, T[1]], [0.012, 0.012, 0.012], C('#d2a03a', 0.7), 9, 6); for (let i = 0; i < 6; i++) { const t = i / 5; e(b, [T[0] + 0.07 + t * 0.055, y + 0.06 + t * 0.06, T[1] + 0.02], [0.017 - t * 0.006, 0.017 - t * 0.004, 0.014 - t * 0.004], G, 9, 7); e(b, [T[0] - 0.08 - Math.sin(t * 3.14) * 0.04, y + 0.035 + t * 0.08, T[1] - 0.02], [0.009, 0.013, 0.009], G, 8, 6); } }
      for (const [X, Z] of [[-0.16, 0.34], [0.33, -0.18], [-0.36, -0.2]]) { b.cyl(x + X, z + Z, y + 0.002, y + 0.012, 0.075, 0.08, 18, L.white, WH); if (X > 0) { b.cyl(x + X, z + Z, y + 0.012, y + 0.03, 0.04, 0.041, 14, L.white, C('#e6c388')); e(b, [x + X, y + 0.032, z + Z], [0.038, 0.008, 0.038], C('#9c1a2c', 0.6), 14, 7); e(b, [x + X, y + 0.044, z + Z], [0.026, 0.014, 0.026], C('#fffaf0', 0.2), 12, 8); } else if (X < -0.3) { b.cyl(x + X, z + Z, y + 0.012, y + 0.03, 0.04, 0.041, 14, L.white, C('#e6c388')); e(b, [x + X, y + 0.034, z + Z], [0.038, 0.014, 0.038], C('#fffaf0', 0.2), 14, 8); e(b, [x + X, y + 0.049, z + Z], [0.024, 0.008, 0.024], C('#9c1a2c', 0.6), 12, 7); } }
    }
    return b.finish(this.ui.ctx().r);
  }
  /** The kite, a little faded, with a patch, and its tail of paper bows. */
  wing(r) {
    if (this.sail) return this.sail; const one = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; }, both = (b, q, c) => { b.tri(q[0], q[1], q[2], EVEN.slice(0, 3), L.white, C(c)); b.tri(q[1], q[0], q[2], EVEN.slice(0, 3), L.white, C(c)); };
    return this.sail = { body: one(b => { const T = [0, 0.62, 0], U = [0, -0.82, 0], A = [-0.5, 0.12, 0.05], D = [0.5, 0.12, 0.05], O = [0, 0.12, -0.08], k = kit(b, 0, 0, 0); both(b, [A, O, T], '#cf5a48'); both(b, [O, D, T], '#e3bd4a'); both(b, [U, O, A], '#5b93bd'); both(b, [U, D, O], '#5c9d70'); k.box(-0.008, 0.008, -0.82, 0.62, -0.1, -0.088, L.wood, C('#a8804e')); k.box(-0.5, 0.5, 0.112, 0.128, 0.05, 0.062, L.wood, C('#a8804e')); const P = (x, y) => [x, y, 0.004 + Math.abs(x) * 0.1]; for (const s of [1, -1]) { const q = [P(0.09, -0.3), P(0.21, -0.28), P(0.2, -0.15), P(0.08, -0.17)].map(p => [p[0], p[1], p[2] - 0.055 + s * 0.012]); if (s < 0) q.reverse(); b.quad(...q, EVEN, L.white, C('#efe2c6')); } }), bow: one(b => { for (const s of [-1, 1]) for (const f of [1, -1]) { const q = [[0, 0, 0], [s * 0.075, 0.04, 0.012], [s * 0.075, -0.04, 0.012]]; if (f * s < 0) q.reverse(); b.tri(...q, EVEN.slice(0, 3), L.white, C('#f0e6d0')); } }), line: one(b => b.cyl(0, 0, 0, 1, 0.004, 0.004, 6, L.white, C('#e9e2d0'), 1, 1, false)) };
  }
  draw(r, m) {
    if (m.id !== 'hostel') return; const key = `${m.bakers ? 1 : 0} ${this.worn} ${this.full} ${this.ui.photo().n}`; if (key !== this.key || this.for !== m) { if (this.meshes.length) this.ui.drop(this.meshes); this.key = key; this.for = m; this.meshes = this.build(m); } for (const q of this.meshes) r.drawMesh(q);
    if (this.st.gift !== 2) return; const K = this.wing(r), t = this.t, w = 1 + Math.max(0, Math.min(1, this.sway || 0)) * 3.5, [x, y, z] = KITE, M = mul(at(x, y + Math.sin(t * 0.7) * 0.012 * w, z), mul(ry(0.5 + Math.sin(t * 0.33) * 0.07 * w), mul(rx(0.95 + Math.sin(t * 0.6) * 0.03 * w), rz(0.35 + Math.sin(t * 0.47) * 0.03 * w)))), P = (a, b, c) => [0, 1, 2].map(i => M[i] * a + M[4 + i] * b + M[8 + i] * c + M[12 + i]);
    r.drawMesh(K.body, M); const up = p => r.drawMesh(K.line, new Float32Array([1, 0, 0, 0, 0, m.h - p[1], 0, 0, 0, 0, 1, 0, ...p, 1])); up(P(0, 0.6, 0)); up(P(-0.46, 0.12, 0.05)); up(P(0.46, 0.12, 0.05));
    const U = P(0, -0.82, 0); for (let i = 0; i < 7; i++) { const s = (i + 1) * 0.15, p = [U[0] + Math.sin(i * 0.9 + t * 0.5) * 0.07, U[1] - s + 0.05, U[2] + s * 0.28 + Math.cos(i * 0.8 + t * 0.6) * 0.03 * w]; r.drawMesh(K.bow, mul(at(...p), ry(i * 0.8 + Math.sin(t * 0.8 + i) * 0.3))); }
  }
}
