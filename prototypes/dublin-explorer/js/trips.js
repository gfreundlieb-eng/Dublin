// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// The day trips: a poster in the lounge of the hostel, open when all the sights of Dublin have been visited. Sophie packs a
// lunch, the DART goes to Howth (howth.js), a seal looks into the camera, a stone from the beach comes home to the window sill.
// The bus goes to Glendalough (journey.js, bus.js, glendalough.js).
// S.trips = { lunch: 1, seal: small JPEG, stone: colour, went: how often }.
import { Builder, C, WHITE } from './builder.js';
import { L } from './textures.js';
import { kit } from './pubs.js';
import { rng } from './math.js';
import { pelts } from './animals.js';
import { signUV } from './tripart.js';
import { ROOMS, finds } from './roomlore.js';
import './triplore.js';
import './glenlore.js';
import './moherlore.js';
import './phoenixlore.js';
import { ParkDay } from './parkday.js';
import { Harbour } from './harbour.js';
import { Journey } from './journey.js';
import { rideUV } from './rideart.js';
import { Comforts } from './comforts.js';
import { Seatside } from './seatside.js';
import { Visits } from './visits.js';
import { Westward } from './moherday.js';

const PACKED = "I've made some sandwiches for your trip!";
/** Stones to choose from: a superlative each. */
const STONES = { round: ['#8f959b', "I'll take the roundest one.", 'grey and perfectly round, with a white ring'], green: ['#5f8a72', "I'll take the greenest one.", 'green like the hills'], smooth: ['#b0705c', "I'll take the smoothest one.", 'red and as smooth as an egg'] };
const CARD = [-0.87, 1.38], ROPE = [-0.87, 2.3]; // postcard and rope: to the side of the poster, height
const WALL = [-2.1, 6.5], SILL = [-4.16, 6.5]; // the poster and the shelf under the window, in the room of the hostel (rooms.js)

const ORDER = ['howth', 'glendalough', 'moher'], NAMES = { howth: 'Howth', glendalough: 'Glendalough', moher: 'the Cliffs of Moher' };
export class Trips {
  /** ui: the helpers of inside.js; also sights() = [visited, all]. */
  constructor(ui, inside) { this.ui = ui; this.inside = inside; this.key = ''; this.meshes = []; this.harbour = new Harbour(this); this.journey = new Journey(this); this.comfort = new Comforts(this); this.side = new Seatside(this); this.visits = new Visits(this); this.west = new Westward(this); this.park = new ParkDay(this); }
  get st() { const S = this.ui.S(); return S.trips = S.trips || {}; }
  /** So many sights one has to know before this trip; the first is Howth. */
  needs(id) { const { trips_need: a, trips_step: b } = this.ui.tune; return a ? Math.min(this.ui.sights()[1], a + b * ORDER.indexOf(id)) : 0; }
  may(id) { return this.ui.sights()[0] >= this.needs(id); }
  get open() { return this.may('howth'); }
  /** The name of the trip that opens with exactly n sights. */
  news(n) { const id = ORDER.find(id => this.needs(id) === n); return id ? NAMES[id] : ''; }
  went(id) { return this.st[id === 'howth' ? 'went' : 'went_' + id] || 0; }
  /** How many of the three places one has been to, and where one has found everything. */
  been() { return ORDER.filter(id => this.went(id)).length; }
  full() { return Object.fromEntries(ORDER.map(id => [id, this.inside.count(id) === finds(id).length])); }
  list() { const n = this.ui.sights()[0]; return ORDER.map(id => ({ id, name: NAMES[id], open: this.may(id), left: Math.max(0, this.needs(id) - n), went: this.went(id) })); }
  gain(n = this.ui.tune.points_find) { this.ui.addPoints(n); this.ui.save(); return ` +${n} points`; }
  say(t, body, who) { if (this.ui.canSpeak()) this.ui.voice.say(t, { body, who }); }

  // ---------------------------------------------------------------- the poster
  poster() {
    const { openModal, head, sights } = this.ui, [n] = sights(), open = this.open, trip = (id, name, icon) => { if (!this.may(id)) return `<p class="small" style="margin:8px 0 0"><b>🔒 Find ${this.needs(id) - n} more sight${this.needs(id) - n > 1 ? 's' : ''} in Dublin first.</b></p>`; const k = this.inside.count(id), all = finds(id).length; return `${k ? `<p class="small">${k === all ? '✓ You have found everything there.' : `${k} of ${all} things found`}</p>` : ''}<div class="btnrow"><button class="btn" data-trip="${id}"${id === 'howth' ? ' id="tGo"' : ''}>${icon} ${k ? `Go to ${name} again` : `Go to ${name}`}</button></div>`; }, card = (icon, name, text, more) => `<div style="border:2px solid #0002;border-radius:14px;padding:12px 14px;margin:0 0 10px"><h3 style="margin:0 0 4px">${icon} ${name}</h3><p style="margin:0">${text}</p>${more}</div>`; if (open) { this.ui.warm('howth'); this.ui.warm('glendalough'); this.ui.warm('moher'); }
    openModal(`${head('🎒', 'Day trips from Dublin', open ? 'Where would you like to go?' : 'For people who know the city')}<div class="body">${open ? '' : `<p>First get to know Dublin, then the countryside is waiting for you. With every few sights you can go a little further.</p><p><b>${n} of ${this.needs('howth')} sights visited</b></p><div class="pbar" style="height:10px;border-radius:6px;background:#0002;overflow:hidden;margin-bottom:14px"><i style="display:block;height:100%;width:${Math.round(n / this.needs('howth') * 100)}%;background:#1f8a4c"></i></div>`}${card('🌊', 'Howth', 'A fishing harbour with seals, a path along the cliffs, and a lighthouse at the end of it. By DART, about half an hour.', trip('howth', 'Howth', '🚆'))}${card('⛰️', 'Glendalough', 'Two lakes and a round tower in the mountains. By Saint Kevin\'s Bus, about an hour and a half.', trip('glendalough', 'Glendalough', '🚌'))}${card('🌅', 'The Cliffs of Moher', 'On the other side of Ireland, where the sun goes down. By bus, about three hours: pack a warm hat!', trip('moher', 'the Cliffs of Moher', '🚌'))}<div class="btnrow"><button class="btn sec" data-close>Not today</button></div></div>`, c => c.querySelectorAll('[data-trip]').forEach(b => { b.onclick = () => this.leave(b.dataset.trip); }));
  }
  /** Out of the door: the first time Sophie comes after the player with a paper bag. */
  leave(id = 'howth') {
    const { closeModal } = this.ui, P = this.ui.purse(), go = () => { closeModal(); this.ride(id); }; if (this.st.lunch) return go();
    P.quiz({ icon: '🥪', title: 'Wait a moment!', sub: 'Sophie comes out of the kitchen', face: '👩', body: 'f', who: 'zoey', say: PACKED, ask: 'What do you say?', a: ["That's so kind of you, thank you!", "That's so kindly from you, thank you!", "That's so nicely of you, thank you!"], no: 'How IS it? Kind. And it is “kind OF you”.', key: 'packed', other: 'Not today' }, () => { this.st.lunch = 1; this.ui.save(); go(); });
  }
  ride(id) { const k = id === 'howth' ? 'went' : 'went_' + id; this.st[k] = (this.st[k] || 0) + 1; this.journey.home = false; this.ui.purse().spend({ howth: 0.5, moher: 3, phoenix: 0.3 }[id] || 1.5, this.ui.tune.trip_latest); if (id === 'howth') this.ui.sound.play('train', 0.8); this.ui.go({ howth: 'howth', moher: 'coach' }[id] || 'bus'); }
  /** Just arrived. */
  arrived(id) { const jack = this.ui.photo().hint(id); this.hello(id); if (jack) setTimeout(() => { if (this.inside.id === id) this.ui.toast(`📸 ${jack}`, 6500); }, 5600); }
  hello(id) { if (id === 'phoenix') return this.park.arrived(); if (id === 'moher') return this.ui.toast(this.st.went_moher > 1 ? '🌅 The Cliffs of Moher again! Hold on to your hat.' : '🌅 Doolin, on the Atlantic. The path along the cliffs begins at the end of the street. Follow the lanterns, and be at the last bench when the sun goes down!', 6200); if (id !== 'howth') return this.ui.toast(this.st.went_glendalough > 1 ? '⛰️ Glendalough again! The valley has been waiting for you.' : '⛰️ Glendalough. Four o\'clock in December: the sun goes down behind the Upper Lake. Follow the lanterns!', 5200); const n = this.st.went; this.ui.toast(n > 1 ? '🚆 Howth again! The sea looks different every time.' : '🚆 Half an hour later: Howth, the end of the line. In December the sun goes down at four. Look at that sky!', 5200); }

  // ---------------------------------------------------------------- things in Howth
  /** A picture was taken; seen(x, y, z) = is this place in it? small = a canvas with the picture. */
  snap(room, pos, seen, small) {
    if (this.st.seal || !room?.seals) return; const [a, b] = room.raft, list = [...room.seals.filter(s => s.h > 0.6).map(s => [s.x, s.z]), [a, b]]; if (!list.some(([x, z]) => Math.hypot(x - pos[0], z - pos[2]) < this.ui.tune.seal_reach && seen(x, -2.1, z))) return;
    const c = document.createElement('canvas'); c.width = 240; c.height = Math.round(240 * small.height / small.width); c.getContext('2d').drawImage(small, 0, 0, c.width, c.height); this.st.seal = c.toDataURL('image/jpeg', 0.7); const p = this.gain(this.ui.tune.points_photo); this.ui.sound.play('found', 0.6); this.ui.cheer('🦭', 'Say cheese!', `A seal is in your picture. It is in your notebook now.${p}`);
  }
  stones() {
    const { openModal, closeModal, head, esc, sound } = this.ui, mine = this.st.stone;
    if (mine) return openModal(`${head('🪨', 'The little beach', 'Between the harbour and the cliffs')}<div class="body"><p>Your stone is already in your pocket. One is enough: if everybody took ten, there would be no beach!</p><div class="btnrow"><button class="btn" data-close>That's true</button></div></div>`);
    openModal(`${head('🪨', 'Choose a stone', 'The little beach')}<div class="body"><p>The sea has polished these stones for thousands of years. One of them can come home with you. Which one?</p><div class="btnrow" style="flex-direction:column;align-items:stretch">${Object.entries(STONES).map(([n, [col, t, d]]) => `<button class="btn sec" data-n="${n}" style="display:flex;align-items:center;gap:12px;text-align:left"><i style="flex:none;width:42px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff9,${col} 55%)${n === 'round' ? ';border:3px solid #f4f1e8;outline:3px solid ' + col : ''}"></i><span><b>${esc(t)}</b><br><small>${esc(d)}</small></span></button>`).join('')}</div><p class="small">One stone out of three: the round<b>est</b>, the green<b>est</b>, the smooth<b>est</b>.</p></div>`, c => c.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { this.st.stone = b.dataset.n; const S = this.ui.S(); (S.rooms.howth = S.rooms.howth || {}).stone = 1; const p = this.gain(); sound.play('found', 0.5); closeModal(); this.ui.toast(`🪨 It feels cold and heavy in your pocket. It will look good on the window sill in the hostel.${p}`, 5200); }));
  }
  /** Something was found: the packed lunch is a meal. */
  found(id, k) { if (id === 'phoenix') this.park.found(k); const P = this.ui.purse(); if (id === 'glendalough' && k === 'ranger') setTimeout(() => this.ui.toast('📗 Aisling is looking for something in her pocket. Talk to her again!', 4600), 2500); if (id === 'howth' && k === 'lunch') P.pay({ id: 'packed', cents: 0, kind: 'meal', say: 'a packed lunch from Sophie' }); }

  // ---------------------------------------------------------------- in the lounge
  build() {
    const b = new Builder(), { e } = pelts(rng(31)), k = kit(b, 0, WALL[1], Math.PI), wood = C('#7a5230', 0.15), u = -WALL[0]; b.at(0, 0);
    k.box(u - 0.6, u + 0.6, 1.02, 2.22, 0, 0.035, L.wood, wood); k.quad(u - 0.54, u + 0.54, 1.08, 2.16, 0.04, L.trips, WHITE, signUV('poster'));
    const w = -SILL[0]; k.box(w - 1.05, w + 1.05, 0.86, 0.92, 0, 0.27, L.wood, wood); for (const x of [-0.85, 0.85]) k.box(w + x - 0.03, w + x + 0.03, 0.72, 0.86, 0, 0.2, L.wood, wood);
    const n = STONES[this.st.stone]; if (n) { const p = k.P(w - 0.25, 0.965, 0.15), s = this.st.stone === 'smooth' ? [0.1, 0.048, 0.07] : [0.078, 0.055, 0.074]; e(b, p, s, C(n[0], 0.35), 20, 14); if (this.st.stone === 'round') for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; e(b, [p[0] + Math.cos(a) * s[0], p[1] + Math.sin(a) * s[1], p[2]], [0.0065, 0.0065, 0.006], C('#f6f3ea', 0.3), 6, 4); } const q = k.P(w + 0.08, 0.98, 0.14); b.cyl(q[0], q[2], 0.92, 0.925, 0.05, 0.05, 16, L.white, C('#e8e2d2')); e(b, [q[0], 0.945, q[2]], [0.04, 0.022, 0.034], C('#efd9c0', 0.3), 12, 8); }
    if (this.st.seal) { const q = kit(b, 0, WALL[1], Math.PI); q.box(w + 0.32, w + 0.74, 0.92, 1.25, 0.1, 0.12, L.wood, wood); q.quad(w + 0.35, w + 0.71, 0.95, 1.22, 0.125, L.trips, WHITE, [[0.63, 0.99], [0.77, 0.99], [0.77, 0.99], [0.63, 0.99]]); q.quad(w + 0.35, w + 0.71, 0.95, 1.05, 0.127, L.white, C('#2f7a92', 0.4)); q.quad(w + 0.35, w + 0.71, 1.05, 1.22, 0.127, L.white, C('#bcd9e6')); const c = q.P(w + 0.53, 1.07, 0.13); e(b, c, [0.05, 0.055, 0.006], C('#5d6068', 0.3), 14, 10); for (const s of [-1, 1]) e(b, [c[0] + s * 0.02, c[1] + 0.012, c[2] - 0.006], [0.008, 0.009, 0.003], C('#0c0d10', 0.8), 8, 6); e(b, [c[0], c[1] - 0.012, c[2] - 0.006], [0.009, 0.006, 0.003], C('#0c0d10', 0.8), 8, 6); }
    if (this.st.card) { const x = u + CARD[0], y = CARD[1]; k.box(x - 0.215, x + 0.215, y - 0.155, y + 0.155, 0, 0.012, L.white, C('#fbf8ee')); k.quad(x - 0.2, x + 0.2, y - 0.133, y + 0.133, 0.016, L.ride, WHITE, rideUV('card' + this.st.card[0])); e(b, k.P(x, y + 0.14, 0.022), [0.014, 0.014, 0.012], C('#c2333a', 0.5), 9, 7); }
    this.west.kept.build(b, k, w, e);
    if (this.st.knot) { const x = u + ROPE[0], y = ROPE[1], c = [C('#d9b777'), C('#b8904e')], put = (a, i) => e(b, k.P(x + a[0], y + a[1], 0.045 + (a[2] || 0)), [0.02, 0.02, 0.02], c[i % 2], 7, 5); e(b, k.P(x, y + 0.02, 0.03), [0.016, 0.016, 0.04], C('#8a6a2c', 0.6), 9, 7); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; put([Math.sin(a) * 0.115, -0.13 + Math.cos(a) * 0.15], i); } for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) put([-0.045 + i * 0.018, -0.27 - j * 0.032 + i * 0.004, 0.018], i + j); for (let i = 0; i < 14; i++) put([0.012 * Math.sin(i * 0.6), -0.36 - i * 0.022], i); for (let i = 0; i < 4; i++) put([-0.04 - i * 0.006, -0.36 - i * 0.02], i); }
    return b.finish(this.ui.ctx().r);
  }
  draw(r, room) { this.comfort.draw(r, room); this.side.draw(r, room); this.visits.draw(r, room); if (room.id === 'coach') return this.west.draw(r, room); if (room.id === 'bus') return this.journey.draw(r, room); if (room.id === 'dart') return this.harbour.draw(r, room); if (room.id !== 'hostel') return; const key = `${this.st.stone} ${this.st.seal ? 1 : 0} ${this.st.card?.[0]} ${this.st.knot} ${this.west.kept.key}`; if (key !== this.key) { if (this.meshes.length) this.ui.drop(this.meshes); this.key = key; this.meshes = this.build(); } for (const m of this.meshes) r.drawMesh(m); }
  places(room) { return room.id !== 'hostel' ? this.visits.places(room) : [{ id: 'tPoster', pos: [WALL[0], WALL[1] - 1], at: [WALL[0], 2.45, WALL[1] - 0.1], icon: this.open ? '🎒' : '🔒', done: false }, ...(this.st.card ? [{ id: 'tCard', pos: [WALL[0] - CARD[0], WALL[1] - 1], at: [WALL[0] - CARD[0], 1.95, WALL[1] - 0.1], icon: '🏞️' }] : []), ...this.west.kept.place(...SILL)]; }
  spot(room, p, reach) {
    if (room.seats) { const on = this.comfort.seat, near = room.spots.some(s => { const d = Math.hypot(s.pos[0] - p[0], s.pos[1] - p[2]); return on ? d < 0.3 || d < 1.7 && !this.inside.has(room.id, s.id) : d < 0.9; }); return (!near || this.side.hot) && (on || this.comfort.free(room, p)) ? { id: 'tSeat' } : null; }
    const d = s => Math.hypot(s.pos[0] - p[0], s.pos[1] - p[2]), s = this.places(room).sort((a, b) => d(a) - d(b))[0]; return s && d(s) < Math.min(1.6, reach) ? { id: s.id } : null; }
  what(id) { return this.inside.id === 'phoenix' && this.park.what(id) || this.visits.what(id, this.inside.id) || this.known(id); }
  known(id) { return id === 'tSeat' ? this.comfort.seat ? this.side.label() : '🪑 Sit down' : id === 'tPoster' ? '🎒 Look at the poster: Day trips' : id === 'tCard' ? '🏞️ Read your postcard' : this.comfort.what(id, this.inside.id) || this.west.what(id, this.inside.id); }
  marks(room, p) { return this.places(room).map(s => ({ key: s.id, x: s.at[0], y: s.at[1], z: s.at[2], cls: 'mk', icon: s.icon, label: '', d: Math.hypot(s.pos[0] - p[0], s.pos[1] - p[2]) })); }
  note() { return this.harbourPage() + this.valleyPage() + this.west.page(this.ui.esc, `${this.inside.count('moher')}/${finds('moher').length}`) + this.park.page(); }
  valleyPage() { const { esc } = this.ui, t = this.st; if (!t.went_glendalough) return ''; const small = [t.hum && '🎵 I know what the driver hums.', t.bread && '🥪 Breda makes the best sandwiches.', t.flock && '🐑 Sheep like polite people.', t.bird && '🐦 A blackbird sat on my head.', t.skim && `🪨 My best stone: ${t.skim} jumps.`, ...this.comfort.small(), ...this.side.small(), ...this.visits.small()].filter(Boolean); return `<div class="note"><h3>⛰️ Glendalough (${this.inside.count('glendalough')}/${finds('glendalough').length})</h3>${small.length ? `<p>${small.join('<br>')}</p>` : ''}<p class="mine"><b>Dublin English</b><br>${['ranger', 'walker'].filter(k => this.inside.has('glendalough', k)).map(k => ROOMS.glendalough.spots[k]).map(s => `${esc(s.phrase)} = ${esc(s.means)}`).join('<br>') || 'Talk to the people in the valley.'}</p>${this.comfort.page()}</div>`; }
  harbourPage() { const { esc } = this.ui, t = this.st, n = this.inside.count('howth'); if (!t.went) return ''; const all = finds('howth').length, small = [t.cat && '🐈 Skipper the cat has had her fish.', t.knot && '🪢 I can tie a bowline.', t.card && '🏞️ My postcard hangs in the hostel.', t.rug && '💤 Sophie slept all the way home.'].filter(Boolean); return `<div class="note"><h3>🌊 Howth (${n}/${all})</h3>${t.seal ? `<img src="${t.seal}" alt="Your photo of a seal in the harbour" style="width:100%;max-width:300px;border:6px solid #fff;box-shadow:0 2px 8px #0004;transform:rotate(-1.2deg)">` : ''}${t.stone ? `<p>My stone from the beach is ${esc(STONES[t.stone][2])}.</p>` : ''}${small.length ? `<p>${small.join('<br>')}</p>` : ''}<p class="mine"><b>Dublin English</b><br>${['fisher', 'pup', 'walker'].filter(k => this.inside.has('howth', k)).map(k => ROOMS.howth.spots[k]).map(s => `${esc(s.phrase)} = ${esc(s.means)}`).join('<br>') || 'Talk to the people in Howth.'}</p></div>`; }
}
