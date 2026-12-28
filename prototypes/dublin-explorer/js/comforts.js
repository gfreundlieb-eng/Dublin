// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Four comforts of the trip to Glendalough: a stamp book from the ranger, wet socks by the fire of Casey's and a dog who
// likes them, hot chocolate on a bench until the stars come out, and gloves that are knitted on the bus home.
// S.trips = { ..., book: { spot: 1 stamped }, sock: 1, stars: 1, wool: colour, gloves: 1 }. The rest of the trip: journey.js.
import { Builder, C } from './builder.js';
import { L } from './textures.js';
import { rng } from './math.js';
import { mul, at, rx, ry, rz, pelts, hound, poseHound } from './animals.js';

/** What is spoken; the recordings have the same words. */
export const COMFORT = {
  book: 'Here is your stamp book. One little animal for everything you find!', stamp: 'Well done! Look, this one is just for you.', full: 'Your book is full! You are a true friend of the valley now.',
  wet: 'Look at you, your socks are soaking! Hang them by the fire, go on.', dog: 'Ah no, Bramble! She has your sock. After her!',
  hush: 'Shh, they are all asleep. Would you hold the wool for me?', done: 'There. A pair of warm gloves, for the best company on this bus.',
  dark: 'The sun has gone, and the first stars are coming out over the lake.', swan: 'Look above the mountains: five bright stars, like a cross. That is the Swan. At Christmas it stands upright in the west.' };
/** One animal of the Irish countryside for each thing in the valley. */
const STAMPS = { name: ['🦌', 'deer'], gate: ['🦡', 'badger'], tower: ['🦉', 'owl'], kitchen: ['🐁', 'mouse'], wish: ['🐇', 'hare'], still: ['🐦', 'blackbird'], ranger: ['🐿️', 'squirrel'], lower: ['🦆', 'duck'], walker: ['🦊', 'fox'], falls: ['🦦', 'otter'], skim: ['🐟', 'trout'], bed: ['🦇', 'bat'], cocoa: ['🦢', 'swan'], mines: ['🦔', 'hedgehog'], goats: ['🐐', 'goat'] };
/** What one tells the ranger; the first is right. */
const NEWS = { tower: [["I've seen the round tower!", "I've saw the round tower!", 'I have the round tower seen!'], 'have + third form: see, saw, SEEN.'], falls: [["I've been to the waterfall!", "I've been by the waterfall!", 'I am been at the waterfall!'], 'Where have you been? I\'ve been TO the waterfall.'], skim: [["I've thrown a stone across the lake!", "I've threw a stone across the lake!", "I've throwed a stone across the lake!"], 'throw, threw, THROWN.'], goats: [["I've met the wild goats!", "I've meet the wild goats!", "I've meeted the wild goats!"], 'meet, met, MET.'], still: [["I've stood still for a blackbird!", "I've stand still for a blackbird!", "I've standed still for a blackbird!"], 'stand, stood, STOOD.'], any: [["I've found something new!", "I've founded something new!", "I've find something new!"], 'find, found, FOUND. “Founded” means “gegründet”.'] };
const WOOL = [['#b3262e', 'the red wool', 'rot'], ['#2f7d46', 'the green wool', 'grün'], ['#e0a52a', 'the yellow wool', 'gelb']];
const NIGHT = { sunCol: [0.15, 0.19, 0.33], sky: [0.27, 0.3, 0.47], ground: [0.17, 0.18, 0.22], fogCol: [0.045, 0.055, 0.12], skyTop: [0.012, 0.018, 0.06], skyHor: [0.1, 0.12, 0.25] };
const BENCH = [-125, 3, -Math.PI / 2 - 0.3], turn = a => Math.atan2(Math.sin(a), Math.cos(a));

/** The shortest way through a room over the cells of its grid; from there to every place that can be reached. */
export function ways(grid, x, z) {
  const S = 0.5, [a, c] = grid.nearestWalkable(x, z, 3), key = (i, j) => i + ',' + j, all = new Map([[key(0, 0), { p: [a, c], from: null, d: 0 }]]), list = [[0, 0]];
  for (let n = 0; n < list.length && n < 3000; n++) { const [i, j] = list[n], me = all.get(key(i, j)); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(i + u, j + v), q = [a + (i + u) * S, c + (j + v) * S]; if (all.has(k) || !grid.canStand(...q, 0.2)) continue; all.set(k, { p: q, from: me, d: me.d + S }); list.push([i + u, j + v]); } }
  return [...all.values()];
}

export class Comforts {
  constructor(trips) { this.T = trips; this.ui = trips.ui; this.R = rng(1498); this.night = 0; this.seat = null; this.t = 0; this.knitT = 0; }
  get st() { return this.T.st; }
  say(t, who, body) { this.T.say(t, body, who); }
  done(id, k) { return this.T.harbour.done(id, k); }

  enter(m) {
    this.seat = null; if (['bus', 'glendalough', 'caseys'].includes(m.id)) this.ui.warm('comfort'); if (m.id === 'bus') { this.night = 0; this.knitT = 0; this.told = false; this.doze(m, this.T.journey.home); }
    if (m.id === 'glendalough') { m.eve ||= Object.fromEntries(Object.keys(NIGHT).map(k => [k, [...m.env[k]]])); this.shade(m); }
    if (m.id === 'caseys') { this.make(); const s = this.spot = m.spots.find(q => q.id === 'socks'); this.at = s.home ||= { pos: [...s.pos], at: [...s.at] }; s.pos = [...this.at.pos]; s.at = [...this.at.at]; const [x, z] = m.grid.nearestWalkable(m.honour.u - 0.5, -m.d / 2 + 1.5, 3); this.d = { pos: [x, 0, z], yaw: 0.5, v: 0, step: 0, sit: 1, act: null, t: 0, has: false }; this.mode = 'home'; this.hung = !!this.st.sock; this.hearth = [x, z]; this.route = []; this.laps = 0; }
  }
  update(dt, m) {
    if (this.up && this.seat) this.rise(this.ui.me());
    this.t += dt; if (m.id === 'caseys') this.run(dt, m); if (m.id === 'glendalough') this.dusk(dt, m); if (m.id === 'bus') this.knits(dt, m);
  }

  // ---------------------------------------------------------------- the stamp book
  has(k) { return this.T.inside.has('glendalough', k); }
  stamps() { const b = this.st.book || {}; return `<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;background:#f6eeda;border-radius:12px;padding:12px;margin:8px 0;color:#3d4a35">${Object.entries(STAMPS).map(([k, [i, n]], j) => `<div style="text-align:center;font:700 12px var(--ui,inherit)"><div${this.fresh?.includes(k) ? ' class="cStamp"' : ''} style="aspect-ratio:1;max-width:74px;margin:0 auto 2px;display:grid;place-items:center;border-radius:50%;border:2.5px ${b[k] ? 'solid #2f6a4a' : 'dashed #b9ae92'};font-size:clamp(24px,8vw,42px);transform:rotate(${(j * 37 % 23) - 11}deg);${b[k] ? 'filter:sepia(.25) saturate(.9)' : ''}">${b[k] ? i : ''}</div>${b[k] ? n : '&nbsp;'}</div>`).join('')}</div>`; }
  /** Aisling: gives the book, stamps what is new. */
  book() {
    const { openModal, head, esc, sound } = this.ui, first = !this.st.book; if (first) { this.st.book = {}; this.ui.save(); } const b = this.st.book, fresh = Object.keys(STAMPS).filter(k => this.has(k) && !b[k]), count = () => Object.keys(b).length, all = Object.keys(STAMPS).length;
    const show = (line, more) => openModal(`${head('📗', 'Your stamp book', `${count()} of ${all} animals`)}<style>.cStamp{animation:cStamp .45s cubic-bezier(.3,1.6,.6,1) both}@keyframes cStamp{from{scale:2.6;opacity:0}}@media(prefers-reduced-motion:reduce){.cStamp{animation:none}}</style><div class="body"><div class="tour"><div class="av">👩‍🌾</div><div class="bubble"><span>“${esc(line)}”</span></div></div>${this.stamps()}${more}<div class="btnrow"><button class="btn" id="cOk">Thank you, Aisling!</button><button class="btn sec" id="cSay">🗣️ “Mind yourself!”</button></div></div>`, c => { c.querySelector('#cOk').onclick = () => this.ui.closeModal(); c.querySelector('#cSay').onclick = () => this.T.inside.act('ranger', true); });
    const stamp = () => { for (const k of fresh) b[k] = 1; this.fresh = fresh; const full = count() === all, line = full ? COMFORT.full : first ? COMFORT.book : COMFORT.stamp, p = this.T.gain(); show(line, `<p>${full ? 'Every animal of the valley is in your book. ' : ''}<b>${p.trim()}</b></p>`); this.fresh = null; sound.play(full ? 'found' : 'step0', 0.7); this.say(line, 'aoife', 'f'); };
    if (first) return stamp(); if (!fresh.length) { this.fresh = null; return show(count() === all ? COMFORT.full : 'Come back when you have found something new!', ''); }
    const k = fresh.find(q => NEWS[q]) || 'any'; this.ui.purse().quiz({ icon: '📗', title: 'Aisling, the ranger', sub: 'She takes the stamps out of her pocket', face: '👩‍🌾', say: 'So, what have you found?', mute: 1, ask: 'What do you tell her?', a: NEWS[k][0], no: NEWS[k][1], key: 'news' + k }, stamp);
  }

  // ---------------------------------------------------------------- wet socks, and Bramble
  make() {
    if (this.M) return; const { r } = this.ui.ctx(), mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; }, P = pelts(rng(1770)), { e } = P, col = [C('#c2333a'), C('#f2ead6')];
    const sock = mesh(b => { for (let i = 0; i < 12; i++) e(b, [0, -0.02 - i * 0.02, 0], [0.043 - (i > 8 ? 0 : 0.004), 0.014, 0.03], col[i < 2 ? 1 : i % 4 < 2 ? 0 : 1], 12, 6); for (let i = 0; i < 6; i++) e(b, [0, -0.255, 0.01 + i * 0.022], [0.041, 0.034 - i * 0.001, 0.024], col[i > 3 ? 1 : 0], 12, 7); });
    this.M = { sock, dog: { ...hound(mesh, P, [C('#24211f'), C('#191716'), C('#332e2a'), C('#efe8da'), C('#0c0a09', 0.3)], '#b3262e'), stick: sock } };
  }
  socks() {
    const P = this.ui.purse(), { closeModal, toast, sound } = this.ui, m = this.T.inside.room;
    if (this.mode === 'run' || this.mode === 'rest') return toast('🐕 Go after her! She will get tired.', 2600);
    if (this.mode === 'give') return P.quiz({ icon: '🧦', title: 'Bramble', sub: 'She is lying on your sock and wagging her tail', face: '🐕', say: 'Wuff?', mute: 1, ask: 'How do you tell her whose sock it is?', a: ['That sock is mine!', 'That sock is my!', 'That sock is to me!'], no: 'MY sock, but: the sock is MINE.', key: 'mine' }, () => { closeModal(); this.d.has = false; this.d.act = 'good'; this.d.t = 0; this.mode = 'back'; this.route = this.path(m, ...this.hearth); this.hung = true; this.st.sock = 1; sound.play('bark', 0.5, { rate: 1.15 }); toast(`🧦 She puts it on your foot. It is a little wet, but this time from a dog. Now both socks are drying by the fire.${this.done('caseys', 'socks')}`, 6500); });
    if (this.st.sock) { sound.play('bark', 0.35, { rate: 1.1 }); this.d.act = 'good'; this.d.t = 0; return toast('🧦 Warm, dry and only a little chewed. Bramble looks the other way.', 4200); }
    this.say(COMFORT.wet, 'brian', 'm'); P.quiz({ icon: '🧦', title: 'Your feet are wet', sub: 'Two lakes and a waterfall: no wonder', face: '👨', body: 'm', who: 'brian', say: COMFORT.wet, mute: 1, ask: 'What do you ask him?', a: ['Do you mind if I take off my shoes?', 'Do you mind if I take out my shoes?', 'Do you mind if I put off my shoes?'], no: 'Shoes, socks, hats: you TAKE them OFF. “Put off” means “verschieben”.', key: 'socks' }, () => { closeModal(); this.hung = true; sound.play('step0', 0.3); toast('🧦 You hang your striped socks by the fire. Ah, that is better. Something black and white opens one eye …', 5200); this.wait = 3.2; this.mode = 'soon'; });
  }
  /** A way for the dog: to x, z, or to a place far from the player. */
  path(m, x, z) { const d = this.d.pos, all = ways(m.grid, d[0], d[2]), p = this.ui.at(); let best = null, b = -1e9; for (const q of all) { const v = x === undefined ? Math.min(7, Math.hypot(q.p[0] - p[0], q.p[1] - p[2])) + Math.min(9, q.d) * 0.6 + this.R() * 3 : -Math.hypot(q.p[0] - x, q.p[1] - z); if (v > b) { b = v; best = q; } } const l = []; for (let q = best; q; q = q.from) l.unshift(q.p); return l; }
  run(dt, m) {
    const d = this.d, p = this.ui.at(), { sound, toast, tune } = this.ui, far = Math.hypot(d.pos[0] - p[0], d.pos[2] - p[2]), D = d.act ? d.t : 0; d.t += dt; if (d.act && D > 2.5) d.act = null;
    if (this.mode === 'soon' && (this.wait -= dt) <= 0) { this.mode = 'run'; this.hung = false; d.has = true; this.laps = 0; this.route = this.path(m); sound.play('bark', 0.7); this.say(COMFORT.dog, 'brian', 'm'); toast('🐕 “Ah no, Bramble! She has your sock. After her!”', 4600); this.T.inside.applause?.(); }
    if (this.mode === 'rest' && far < 2) { this.laps++; if (this.laps >= tune.dog_laps) { this.mode = 'give'; sound.play('bark', 0.5, { rate: 0.9 }); toast('🐕 Bramble lies down. She has had enough. Now you can talk to her.', 4600); } else { this.mode = 'run'; this.route = this.path(m); sound.play('bark', 0.6, { rate: 1.05 }); toast(this.laps === 1 ? '🐕 And off she goes again, under the tables!' : '🐕 She thinks this is a game. Well, it is!', 3000); } }
    const R = this.route, go = R.length && d.sit < 0.45, want = go ? this.mode === 'back' ? 1.4 : tune.dog_pace : 0; d.v += (want - d.v) * Math.min(1, dt * 6); if (go) { let s = d.v * dt; while (s > 0 && R.length) { const x = R[0][0] - d.pos[0], z = R[0][1] - d.pos[2], l = Math.hypot(x, z); if (l < 0.02) { R.shift(); continue; } const q = Math.min(l, s); d.pos[0] += x / l * q; d.pos[2] += z / l * q; s -= q; d.yaw += turn(Math.atan2(x, z) - d.yaw) * Math.min(1, dt * 9); if (q === l) R.shift(); } }
    if (!R.length) { if (this.mode === 'run') this.mode = 'rest'; if (this.mode === 'back') this.mode = 'home'; if (far < 5) d.yaw += turn(Math.atan2(p[0] - d.pos[0], p[2] - d.pos[2]) - d.yaw) * Math.min(1, dt * 4); } d.sit += ((R.length ? 0 : 1) - d.sit) * Math.min(1, dt * 7); d.step += dt * (d.v > 0.1 ? 4 + d.v * 3 : 0);
    const s = this.spot, on = ['run', 'rest', 'give'].includes(this.mode); s.pos = on ? [d.pos[0], d.pos[2]] : [...this.at.pos]; s.at = on ? [d.pos[0], 0.95, d.pos[2]] : [...this.at.at];
  }

  // ---------------------------------------------------------------- hot chocolate until the stars come out
  shade(m) { const g = m.groups[m.groups.length - 1]; if (g) { g.day ||= g.lines; g.lines = this.night > 0.6 ? ['Listen. Not one car.', 'I have never seen so many stars.'] : g.day; } const n = this.night, k = n * n * (3 - 2 * n); m.night = k; for (const q in NIGHT) for (let i = 0; i < 3; i++) m.env[q][i] = m.eve[q][i] * (1 - k) + NIGHT[q][i] * k; }
  cocoa() {
    const { toast, hold, look } = this.ui, m = this.T.inside.room, [x, z, yaw] = BENCH; if (this.seat) return this.night > 0.85 ? this.stars() : toast('☕ Not yet. Drink your chocolate and look at the lake.', 2800);
    const u = 0.42; this.seat = { pos: [x + Math.sin(yaw) * 0.28 + Math.cos(yaw) * u, m.ground(x, z) + 0.03, z + Math.cos(yaw) * 0.28 - Math.sin(yaw) * u], yaw, from: [...this.ui.at()] }; hold('cup'); look(yaw + Math.PI, 0.02); this.lift = 0; this.told = this.night > 0.5;
    toast(this.night > 0.85 ? '☕ You sit down again. The lake is black, the sky is full of stars.' : '☕ Sophie has put a flask in your bag: hot chocolate! Sit for a while. Nobody is in a hurry.', 5600);
  }
  /** The nearest free seat in the bus or the train, the window first; null = none. */
  free(m, p) {
    let best = null, d0 = 1.5; for (const [x, z, yaw] of m.seats || []) { const X = x + Math.sin(yaw) * 0.28, Z = z + Math.cos(yaw) * 0.28; if (m.people.some(c => Math.hypot(c.pos[0] - X, c.pos[2] - Z) < 0.4)) continue; const d = Math.abs(Z - p[2]) + Math.abs(x - p[0]) * 0.3 - Math.abs(x) * 0.5 + 0.4; if (d < d0) { d0 = d; best = { x, z, yaw, X, Z }; } } return best; }
  /** Sits down like all the others; the view goes out of the window. */
  sitDown() {
    if (this.seat) return void (this.up = true); const m = this.T.inside.room, p = this.ui.at(), s = this.free(m, p); if (!s) return;
    this.seat = { ride: 1, pos: [s.X, 0.03, s.Z], yaw: s.yaw, from: [...p] }; this.up = false; const out = s.x > 0 ? 1 : -1, f = Math.cos(s.yaw); this.ui.look(Math.atan2(-out, -f * 0.55), 0.16);
    this.ui.toast(this.T.journey.home || m.id === 'dart' ? '🪑 You sit down by the window. Your legs are tired, but it was a lovely day.' : '🪑 You sit down by the window. The glass is misty.', 3600);
  }
  /** Gets up again: back to where one stood. */
  rise(p) { const s = this.seat; if (!s) return; this.seat = null; this.up = false; this.ui.hold(null); p.pos.splice(0, 3, ...s.from); p.play('idle', 0.25); }
  dusk(dt, m) {
    if (this.seat) { const was = this.night; this.night = Math.min(1, this.night + dt / this.ui.tune.star_wait); this.lift += dt; if (this.lift < 9) this.ui.look(null, -0.24, dt * 0.35); if (was < 0.55 && this.night >= 0.55) { this.say(COMFORT.dark, 'connor', 'm'); this.ui.toast('✨ The first stars are coming out over the lake.', 4200); } if (was < 1 && this.night >= 1) this.ui.toast('✨ So many! Can you find the Swan?', 5200); }
    this.shade(m);
  }
  stars() {
    const { openModal, closeModal, head, esc, toast } = this.ui, P = this.ui.purse(), S = [[100, 26, 5], [100, 66, 4], [48, 78, 4], [152, 56, 4], [101, 172, 3.6]], tell = () => this.say(COMFORT.swan, 'connor', 'm');
    const art = `<svg viewBox="0 0 200 200" role="img" aria-label="The Swan: five stars like a cross" style="display:block;width:100%;max-width:260px;margin:6px auto;border-radius:16px;background:linear-gradient(#0a1028,#28325c)">${Array.from({ length: 40 }, (_, i) => `<circle cx="${i * 73 % 197}" cy="${i * 41 % 180}" r="${0.6 + i % 3 * 0.3}" fill="#fff" opacity="${0.3 + i % 4 * 0.12}"/>`).join('')}<path d="M100 26L101 172M48 78L100 66L152 56" stroke="#9fb4e6" stroke-width="1.4" stroke-dasharray="4 4" fill="none"/>${S.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fffbe6"/>`).join('')}<text x="112" y="24" font-size="11" fill="#dfe6ff">tail</text><text x="111" y="178" font-size="11" fill="#dfe6ff">head</text></svg>`;
    openModal(`${head('✨', 'The Swan', 'In the west, above the Upper Lake')}<div class="body">${art}<p>${esc(COMFORT.swan)}</p><div class="btnrow"><button class="btn" id="cGo">${this.st.stars ? 'Beautiful.' : 'Say something about it'}</button><button class="btn sec" id="cHear">🔊 Listen</button></div></div>`, c => { tell(); c.querySelector('#cHear').onclick = tell; c.querySelector('#cGo').onclick = () => { if (this.st.stars) return closeModal(); P.quiz({ icon: '✨', title: 'On the bench', sub: 'The couple next to you is whispering', face: '👵', say: 'Isn\'t it lovely?', mute: 1, ask: 'What do you whisper back?', a: ['The stars are brighter here than in Dublin.', 'The stars are brighter here as in Dublin.', 'The stars are more bright here than in Dublin.'], no: 'brightER THAN: heller ALS. “As” only goes with “as … as”.', key: 'stars' }, () => { closeModal(); this.st.stars = 1; toast(`✨ “They are, aren't they?” For a while nobody says anything at all.${this.done('glendalough', 'cocoa')}`, 6500); }); }; });
  }

  // ---------------------------------------------------------------- the bus home: everybody sleeps, Breda knits
  /** On the way home the passengers are asleep; on the way out they are not. */
  doze(m, on) {
    m.awake ||= { groups: m.groups, murmur: m.murmur }; m.groups = on ? [] : m.awake.groups; m.murmur = on ? 0.008 : m.awake.murmur; let i = 0;
    for (const c of m.people) { if (c === m.driver || c === m.lady) continue; c.awake ||= { lines: c.lines, lid: c.own?.lid || 0, update: c.update.bind(c) }; const side = c.pos[0] < 0 ? 1 : -1, k = 0.055 + (i++ % 3) * 0.03; c.asleep = on; c.own = { ...c.own, lid: on ? 1 : c.awake.lid }; c.lines = on ? i % 2 ? ['Zzz …'] : null : c.awake.lines; c.look2at = null; if (on) c.play('sit', 0.01); c.update = dt => { if (c.asleep) { c.gaze = null; c.tilt = [0.035 + 0.012 * Math.sin(this.t * 1.3 + k * 90), side * k]; } else c.tilt = null; c.awake.update(dt); }; }
    const l = m.lady; m.breda ||= l.lines; l.lines = on ? ['Knit one, purl one …', 'Shh, they are all asleep.'] : m.breda; l.grip = on && !this.st.gloves ? { r: [-0.085, 0.83, 0.1], l: [0.085, 0.83, 0.1] } : null;
    m.spots = m.spots.filter(s => s.id !== 'knit' && s.id !== 'food'); m.spots.push(on ? m.knit : m.food);
  }
  knits(dt, m) {
    if (!this.T.journey.home || !this.st.wool || this.st.gloves) return; this.knitT += dt; if (!this.told && this.ready) { this.told = true; this.ui.toast('🧤 Breda holds something up to the light and nods. They are finished!', 5200); this.T.inside.tell(m.lady, 'There!'); }
  }
  get ready() { return !!this.st.wool && (this.knitT > this.ui.tune.knit_time || !!this.T.journey.road?.last); }
  knit() {
    const { openModal, closeModal, head, esc, toast, sound } = this.ui, P = this.ui.purse(), m = this.T.inside.room, by = { icon: '🧶', title: 'Breda is knitting', face: '👵', body: 'f', who: 'lorraine' };
    if (this.st.gloves) { this.say(COMFORT.done, 'lorraine', 'f'); if (this.st.breda === 1) { this.st.breda = 2; this.ui.save(); this.ui.toast('🧶 “Nora Kinsella? Is she still at her window? Tell her I am coming on Tuesday!”', 6500); return this.T.inside.tell(m.lady, 'Tuesday! Tell her Tuesday!'); } return this.T.inside.tell(m.lady, 'Keep your hands warm, pet!'); }
    if (this.ready) { return P.quiz({ ...by, title: 'Something for you', sub: 'She lays it on your knees', say: COMFORT.done, ask: 'You are speechless. Almost.', a: ['What a lovely pair of gloves!', 'What a lovely pair gloves!', 'What for a lovely pair of gloves!'], no: 'ein Paar Handschuhe = a pair OF gloves; “Was für ein …!” = “What a …!”', key: 'gloves' }, () => { closeModal(); const S = this.ui.S(); this.st.gloves = 1; (S.own = S.own || {}).gloves = 1; S.look.wear = { ...S.look.wear, glove: this.st.wool }; this.ui.dress(); m.lady.grip = null; sound.play('found', 0.5); toast(`🧤 They fit. Of course they do: she has been looking at your hands for an hour.${this.done('bus', 'knit')}`, 6500); }); }
    if (this.st.wool) { this.T.inside.tell(m.lady, 'Nearly there, pet.'); return toast('🧶 Click, click, click. She is not finished yet. Look out of the window for a while.', 3600); }
    P.quiz({ ...by, sub: 'She whispers', say: COMFORT.hush, ask: 'You whisper back:', a: ["Of course. I'd love to!", "Of course. I'd love it!", 'Of course. I become it!'], no: 'I\'d love TO (hold it): Das mache ich gern!', key: 'wool' }, () => openModal(`${head('🧶', 'Three balls of wool', 'In her basket')}<div class="body"><p>“And which colour do you like best?”</p><div class="btnrow" style="flex-direction:column;align-items:stretch">${WOOL.map(([c, n], i) => `<button class="btn sec" data-w="${i}" style="display:flex;align-items:center;gap:12px"><i style="flex:none;width:34px;height:34px;border-radius:50%;background:repeating-linear-gradient(40deg,${c} 0 4px,#0002 4px 5px),${c}"></i>I like ${esc(n)} best.</button>`).join('')}</div></div>`, c => c.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { this.st.wool = WOOL[+b.dataset.w][0]; this.ui.save(); this.knitT = 0; closeModal(); toast('🧶 You hold the wool, she knits. Outside the lights of the farms go by. What is it going to be?', 5600); })));
  }

  // ---------------------------------------------------------------- what is drawn, what is said about it
  draw(r, m) {
    if (m.id === 'caseys' && this.d) { poseHound(r, this.M.dog, this.d, this.t); if (this.hung || this.mode === 'run' || this.mode === 'rest' || this.mode === 'give') for (const s of this.hung ? [-1, 1] : [-1]) r.drawMesh(this.M.sock, mul(at(m.honour.u + s * 0.42, 1.36, -m.d / 2 + 0.44), mul(ry(0.5 + s * 0.2), rz(Math.sin(this.t * 1.4 + s) * 0.05)))); }
    if (m.id === 'bus' && this.T.journey.home && !this.st.gloves) {
      const col = this.st.wool || WOOL[0][0]; if (this.kc !== col) { if (this.K) this.ui.drop(Object.values(this.K)); this.kc = col; const { r: R } = this.ui.ctx(), mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(R)[0]; }, { e } = pelts(rng(3)), w = C(col), q = C('#ddd6c6', 0.7); this.K = { needle: mesh(b => { b.cyl(0, 0, 0, 0.24, 0.0042, 0.0042, 7, L.white, q); b.ball(0, 0, 0, 0.01, L.white, C('#7a4a2a'), 1, 7, 5); }), glove: mesh(b => { e(b, [0, -0.02, 0], [0.045, 0.05, 0.014], w, 12, 8); for (let i = 0; i < 5; i++) e(b, [0, 0.035 + i * 0.011, 0], [0.037, 0.0075, 0.016], w, 10, 6); for (let i = 0; i < 4; i++) e(b, [-0.032 + i * 0.021, -0.085 + Math.abs(i - 1.4) * 0.008, 0], [0.0105, 0.034, 0.011], w, 8, 7); e(b, [0.05, -0.03, 0], [0.013, 0.032, 0.011], w, 8, 7); }), ball: mesh(b => { e(b, [0, 0, 0], [0.055, 0.052, 0.055], w, 14, 10); for (let i = 0; i < 3; i++) for (let j = 0; j < 20; j++) { const a = j / 20 * 6.283, v = [Math.cos(a) * 0.056, Math.sin(a) * 0.053, 0], c = Math.cos(i), s = Math.sin(i); e(b, [v[0] * c, v[1], v[0] * s], [0.005, 0.005, 0.005], w, 5, 4); } }) }; }
      const l = m.lady, M = mul(at(...l.pos), ry(l.yaw)), a = Math.sin(this.t * 7), on = !!this.st.wool && !this.ready; for (const s of [-1, 1]) r.drawMesh(this.K.needle, mul(M, mul(at(s * 0.085, 0.805 + (on ? s * a * 0.008 : 0), 0.12), mul(rz(s * (0.95 + (on ? a * 0.1 : 0))), rx(0.25))))); r.drawMesh(this.K.glove, mul(M, mul(at(0, 0.76, 0.16), rx(-0.5)))); r.drawMesh(this.K.ball, mul(M, at(0.03, 0.66, 0.06)));
    }
  }
  what(id, room) {
    if (id === 'ranger' && room === 'glendalough' && this.has('ranger')) return this.st.book ? '📗 Show Aisling your stamp book' : '📗 Aisling has something for you';
    if (id === 'cocoa') return !this.seat ? '☕ Sit down with a hot chocolate' : this.night > 0.85 ? '✨ Look at the stars' : '☕ Drink your chocolate'; if (id === 'socks') return this.mode === 'give' ? '🧦 Ask Bramble for your sock' : this.mode === 'run' || this.mode === 'rest' ? '🐕 Catch Bramble!' : this.st.sock ? '🧦 Look at your socks' : '🧦 Hang up your wet socks'; if (id === 'knit') return this.st.gloves ? '👵 Say hello to Breda' : this.ready ? '🧤 See what Breda has made' : '🧶 Sit with Breda'; return '';
  }
  small() { const t = this.st; return [t.sock && '🧦 Bramble likes my socks.', t.stars && '✨ I have seen the Swan above the lake.', t.gloves && '🧤 Breda knitted gloves for me.']; }
  page() { return this.st.book ? `<p style="margin:8px 0 0"><b>📗 My stamp book</b></p>${this.stamps()}` : ''; }
}
