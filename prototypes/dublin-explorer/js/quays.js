// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Life on the way from the hostel into the city: a coffee cart, an angler, barristers with wigs at the Four Courts, a boy whose
// chips are stolen by a gull, a visitor who asks the way. And a bay window at the hostel with a cat, where Sophie sits in the
// evening. In the rain a musician plays under Merchant's Arch. Pangur the cat walks a little way with the player, and what Mick's
// rod has caught stands on the window sill. Everything is optional.
// S.quay = { done: {angler, law, boy, way, cart, cat, arch}, fish: [what was caught], way: n, walked: day }.
import { Builder, C, WHITE } from './builder.js';
import { L } from './textures.js';
import { rng, m4 } from './math.js';
import { rod } from './traffic.js';
import { site, block, egg } from './place.js';
import { BUSKER } from './outfits.js';
import { Cosy } from './cosy.js';
import { Nook } from './nook.js';

const PART = m4.create(), BASE = m4.create(), quat = (x, y, z) => { const [a, b, c, d, e, f] = [Math.sin(x / 2), Math.cos(x / 2), Math.sin(y / 2), Math.cos(y / 2), Math.sin(z / 2), Math.cos(z / 2)]; return [a * d * f + b * c * e, b * c * f - a * d * e, b * d * e + a * c * f, b * d * f - a * c * e]; };
const LAW = { top: 'robe', topCol: '#17171c', shirtCol: '#ffffff', bottomCol: '#1c1c22', shoeCol: '#141416', hat: 'wig', prop: null }, UV = [[0, 0], [1, 0], [1, 1], [0, 1]];
const TALK = {
  angler: { who: 'alder', icon: '🎣', face: '👴', body: 'm', title: 'Mick, the angler', q: [
    { say: 'Shh! Not so loud. The fish can hear you!', ask: 'Say sorry and ask him about his hobby.', a: ['Oh, sorry! What are you fishing for?', 'Oh, sorry! What do you fishing for?', 'Oh, sorry! What fish you?'], no: 'He is doing it right now: “What are you fishing for?”' },
    { say: "Mullet, mostly. I've been standing here since nine o'clock!", ask: 'It is two o\'clock now. How long has he been there?', a: ['He has been there for five hours.', 'He has been there since five hours.', 'He is there since five hours.'], no: 'since nine o\'clock (when it started), but FOR five hours (how long).' }] },
  law: { who: 'lauragh', icon: '⚖️', face: '👩‍⚖️', body: 'f', title: 'Ms Hegarty, barrister', q: [
    { say: 'Hello there! You are looking at my wig, aren\'t you?', ask: 'Ask her politely.', a: ['Why do you wear a wig, if I may ask?', 'Why you wear a wig, if I may ask?', 'Why wear you a wig, if I may ask?'], no: 'A question needs “do”: “Why DO you wear …?”' },
    { say: "It's a very old tradition. We don't have to wear one any more, but I like mine!", ask: 'What does she mean?', a: ['She can choose: with or without a wig.', 'A wig is not allowed.', 'She has to wear a wig.'], no: '“don\'t have to” = „nicht müssen“. “must not” = „nicht dürfen“.' },
    { say: 'Do you know what a barrister does?', ask: 'Careful, there are two words that sound nearly the same!', a: ['A barrister speaks for people in court.', 'A barrister makes coffee.', 'A barrister works in a pub.'], no: 'A barista makes coffee. A barrister is a lawyer who speaks in court.' }] },
  boy: { who: 'rory', icon: '🍟', face: '👦', body: 'm', title: 'Oisín and the gull', q: [
    { say: 'Hey! That gull has stolen my chips!', ask: 'What do you say?', a: ['Oh no! Are you OK?', 'Oh no! Are you stolen?', 'Oh no! Become you new ones?'], no: 'First ask if he is all right: “Are you OK?”' },
    { say: 'I turned round and they were gone! Did you see it? Where did it go?', ask: 'Tell him what you saw.', a: ['It flew over the river.', 'It flied over the river.', 'It has flew over the river.'], no: 'fly – flew – flown. It is an irregular verb.' },
    { say: "I'd only eaten two! What should I do now?", ask: 'Give him some good advice.', a: ['You should buy a new bag and hold it tight.', 'You should to buy a new bag and hold it tight.', 'You should buying a new bag and hold it tight.'], no: 'After “should” comes the verb alone, without “to”: “You should buy …”' }] },
};
TALK.arch = { who: 'cillian', icon: '🎸', face: '🧔', body: 'm', title: 'Cormac, a street musician', q: [
  { say: "Howya! Come in out of the rain. It's nice and dry under the arch!", ask: 'Ask him politely for a song.', a: ['Could you play a song for us, please?', 'Could you playing a song for us, please?', 'Can you to play a song for us, please?'], no: 'After “could” and “can” comes the verb alone: “Could you play …?”' },
  { say: "No bother! I've been playing here for ten years. What would you like to hear?", ask: 'What do you say?', a: ["I'd like to hear something Irish.", 'I like hear something Irish.', "I'd like hearing to something Irish."], no: '“I\'d like to” + verb: “I\'d like to hear …”' }] };
const WAYS = [
  { to: 'Temple Bar', a: ['Cross the bridge and turn left.', 'Cross the bridge and turn right.', 'Don\'t cross the bridge. Turn right.'] },
  { to: 'the Four Courts', a: ["Don't cross the bridge. Turn right and walk along the river.", "Don't cross the bridge. Turn left and walk along the river.", 'Cross the bridge and turn right.'] },
  { to: "the Ha'penny Bridge", a: ["Don't cross this bridge. Turn left and walk along the river.", "Don't cross this bridge. Turn right and walk along the river.", 'Cross this bridge and turn right.'] },
];
/** [icon, what, what happens then, what Mick says] */
const CATCH = [['🐟', 'a grey mullet', 'Mick takes a photo and puts it back into the river.', 'Lovely! A grey mullet!'], ['👢', 'an old boot', 'It is full of water.', 'An old boot! Not my size.'], ['☂️', 'a broken umbrella', 'There was a lot of wind last week.', 'A broken umbrella! Of course. This is Dublin.'], ['🦀', 'a small crab', 'It runs away sideways.', "Look, a small crab! He's waving at you."], ['🍾', 'a bottle with a message', 'It says: “If you can read this, have a nice day!”', 'A bottle with a message! What does it say?'], ['🧦', 'a wet sock', 'It is green, of course.', "A wet sock! Where's the other one?"], ['🗝️', 'an old key', 'Maybe it opens a secret door in Dublin Castle …', 'An old key! What does it open, I wonder?']];

/** The way as one sees it when one looks at the river: what is ahead is at the top. */
const sketch = to => `<svg viewBox="0 0 320 150" role="img" aria-label="A small map. You look at the river, the bridge is in front of you." style="width:100%;max-width:430px;display:block;margin:6px auto;border-radius:14px;background:#f1e7d2"><rect y="42" width="320" height="40" fill="#7fb4c4"/><rect x="150" y="36" width="26" height="52" fill="#b9a98c"/><rect x="60" y="38" width="8" height="48" fill="#fff"/><g font-size="11" font-weight="700" fill="#14382f" text-anchor="middle"><text x="70" y="24">Temple Bar</text><text x="64" y="101">Ha'penny Bridge</text><text x="268" y="121">Four Courts</text></g><circle cx="163" cy="112" r="8" fill="#c62828"/><path d="M163 101v-9m-4 4 4-5 4 5" stroke="#c62828" stroke-width="2.5" fill="none"/><text x="163" y="138" font-size="11" font-weight="700" fill="#c62828" text-anchor="middle">You are here</text></svg>`;

export class QuayLife {
  constructor({ r, W, grid, crowd, gulls, ways = [], hostel }) {
    this.r = r; this.grid = grid; this.crowd = crowd; this.gulls = gulls; this.R = rng(1759); this.t = 0; this.cupT = 0; this.thief = { t: -1, has: true }; this.model = m4.create(); this.people = {};
    const mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; }; this.mesh = { cart: mesh(cart), rod: mesh(tackle), float: mesh(b => { egg(b, [0, 0.03, 0], [0.045, 0.06, 0.045], C('#d8322a', 0.4)); rod(b, [0, 0.05, 0], [0, 0.19, 0], 0.007, WHITE); }), chips: mesh(chips), bay: mesh(bay), mug: mesh(b => { rod(b, [0, 0, 0], [0, 0.1, 0], 0.042, C('#b3262e', 0.4)); rod(b, [0.04, 0.07, 0], [0.075, 0.05, 0], 0.008, C('#b3262e', 0.4)); }), cat: mesh(cat), head: mesh(catHead), body: mesh(catBody), leg: mesh(catLeg), tail: mesh(catTail), sill: CATCH.map((_, i) => mesh(b => { trophy(b, i); })) }; this.cat = { out: 0, pos: [0, 0, 0], yaw: 0, v: 0, step: 0, sit: 0, trail: [], t: 0 };
    // where they stand: the last walkable place before the wall of the river, on the north side
    const edge = x => { let z = 60; for (let q = 60; q < 112; q += 0.25) if (grid.canStand(x, q)) z = q; else if (z > 60 && q - z > 6) break; return z; }, near = (x, z) => grid.nearestWalkable(x, z, 6);
    this.cart = site(grid, [-764, 2], [...W.luas.map(s => s.pos)], ways, 1.35); const [ax, az] = [-618, edge(-618)], [wx, wz] = [-358, edge(-358) - 0.4], law = near(-571, 91.5), boy = near(-465, 86.6), arch = near(-150.9, 107.4); this.angler = { x: ax, z: az, y: grid.ground(ax, az) };
    // the bay window: x, z = middle of its foot at the wall, it looks along yaw; the hostel looks to the west
    this.bay = { x: hostel.door[0], z: hostel.door[1] - 9.4, yaw: -Math.PI / 2, y: 0.02 }; this.bay.y = grid.ground(this.bay.x - 1.6, this.bay.z); block(grid, this.bay.x - 0.5, this.bay.z, this.bay.yaw, 1.45, 0.75);
    const g = this.cart, at = (o, u, v) => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw); return [o.x + u * c + v * s, o.z - u * s + v * c]; }; this.at = at; if (g) { const p = at(g, 0, 0.2); W.lights.push([p[0], 2.2, p[1], 0.9]); const q = at(g, -0.45, 0); W.steam.push([q[0], 1.45, q[1]]); } { const p = at(this.bay, 0, 0.9); W.lights.push(this.lamp = [p[0], 1.7, p[1], 0.5]); }
    const one = (id, exact, look, more = {}) => ({ id: 'quay-' + id, quay: id, who: TALK[id]?.title.split(',')[0].split(' and')[0], icon: TALK[id]?.icon, body: TALK[id]?.body || 'f', exact, look, open: () => this.open(id), isDone: () => !!this.st.done[id], info: 'On the quays', ...more });
    this.list = [g && one('cart', [...at(g, 0.1, -0.72), g.yaw], { top: 'jacket', topCol: '#7a3b2a', hair: 'long', hairCol: '#b0642a', skin: '#f0cdb2', hat: 'beanie', hatCol: '#e0b04a' }, { who: 'Fiona', icon: '☕', info: 'Coffee cart', goal: at(g, 0, 1.6), still: true }),
      one('angler', [ax, az, 0], { top: 'coat', topCol: '#4d5a3a', hair: 'buzz', hairCol: '#c9c6be', skin: '#e2ab88', hat: 'cap', hatCol: '#5b5346', beard: true }, { still: true }),
      one('law', [...law, 1.2], { ...LAW, hair: 'long', hairCol: '#6b4528', skin: '#f0cdb2' }), one('mate', [law[0] + 1.25, law[1] + 0.35, -1.9], { ...LAW, hair: 'buzz', hairCol: '#2a201a', skin: '#8a5a3c' }, { who: 'Mr Doyle', icon: '⚖️', body: 'm', mate: true, isDone: () => true, open: () => this.open('law') }),
      one('boy', [...boy, 0.4], { top: 'hoodie', topCol: '#2e6fa8', hair: 'curls', hairCol: '#8c4a22', skin: '#f3d1b8', hat: 'none' }, { scale: 0.86 }), one('way', [wx, wz, 0], { top: 'parka', topCol: '#d9822b', hair: 'long', hairCol: '#1d1410', skin: '#d9a57c', hat: 'none', prop: null }, { who: 'Lucía', icon: '🧭', body: 'f' }), one('arch', [...arch, -0.35], { ...BUSKER, top: 'coat', topCol: '#5a3f2c', hair: 'waves', hairCol: '#7a3f1c', beard: true, hat: 'cap', hatCol: '#3b4a3a', skin: '#efc6a8' }, { info: "Merchant's Arch", shown: () => this.wet })].filter(Boolean);
    this.cosy = new Cosy(this, { W, edge }); this.nook = new Nook(this, this.cosy, W); this.list.push(...this.cosy.list, ...this.nook.list);
  }
  get st() { const S = this.ui.S(); const q = S.quay = S.quay || {}; q.done = q.done || {}; q.fish = q.fish || []; return q; }
  cast() { return this.list; }
  /** The people of the game, as soon as they exist: ch.chat.quay tells who it is. sophie = her figure for the window. */
  meet(chars, sophie) { for (const c of chars) if (c.chat?.quay) this.people[c.chat.quay] = c; const a = this.people.angler, b = this.people.boy; if (a) a.grip = { r: [-0.06, 1.02, 0.3], l: [-0.02, 1.2, 0.58] }; if (b) b.scale = 0.86; this.cosy.meet();
    this.sophie = sophie; const [x, z] = this.at(this.bay, -0.38, 0.46); sophie.pos = [x, this.bay.y + 0.13, z]; sophie.yaw = this.bay.yaw + Math.PI / 2; sophie.play('sit', 0.01); }
  /** Sophie sits in the window in the evening, or when lunch and dinner have been eaten. */
  get evening() { return this.ui.evening(); }
  figures() { return this.evening && this.sophie ? [this.sophie] : []; }
  near(p) { const d = Math.hypot(this.bay.x - 1.6 - p[0], this.bay.z - p[2]); return d < 2.9 ? d : 0; }
  /** Speaks with a recorded voice, or with that of the device. */
  talk(t, body, who) { if (this.ui.canSpeak()) this.ui.say(t, { body, who }); }
  stroke() { const { S, save, toast, addPoints, tune, sound, did } = this.ui, day = S().days || 0; if (this.st.walked !== day && !this.cat.out) { this.st.walked = day; this.cat.due = 4.5; } sound.play('purr', 0.9); this.petT = 5; if (!this.st.done.cat) { this.st.done.cat = 1; addPoints(tune.points_quay); save(); did('quay', 'cat'); toast(`🐈 This is Pangur, the hostel cat. More than 1,000 years ago an Irish monk wrote a poem about his white cat Pangur. Purrrr … +${tune.points_quay} points`, 7000); } else toast(['🐈 Purrrr …', '🐈 Pangur stretches and falls asleep again.', '🐈 Pangur likes you!'][Math.floor(this.R() * 3)]); }
  finish(id) { const { save, addPoints, tune, sound, did, cheer } = this.ui, q = this.st; if (!q.done[id]) { q.done[id] = 1; addPoints(tune.points_quay); sound.play('found', 0.6); did('quay', id); } save(); }
  /** A street musician gets a coin, or only somebody who listens. */
  coin() {
    const { openModal, head, closeModal, toast, left, pay, tune } = this.ui, first = !this.st.done.arch, thanks = t => { this.finish('arch'); closeModal(); this.songT = 40; this.talk(t, 'm', 'cillian'); toast(`🎸 “${t}”${first ? ` +${tune.points_quay} points` : ''}`, 4200); };
    openModal(`${head('🎸', 'His guitar case is open', 'There are some coins in it.')}<div class="body"><p>In Dublin many people give street musicians a coin or two. You don't have to!</p><div class="btnrow"><button class="btn" id="qGive" ${left() < 100 ? 'disabled' : ''}>🪙 Give him €1.00</button><button class="btn sec" id="qHear">🎵 Just listen</button></div></div>`, c => { c.querySelector('#qGive').onclick = () => { pay({ id: 'coin', cents: 100, kind: 'coin', say: 'a street musician' }); thanks("Ah, thank you! That's very kind of you."); }; c.querySelector('#qHear').onclick = () => thanks('Good choice! This one is for you.'); });
  }
  open(id) {
    const { quiz, closeModal, toast, tune, menu } = this.ui; if (id === 'cart') return menu('cart', 'The Cosy Cup'); if (id === 'way') return this.way(); const t = TALK[id], first = !this.st.done[id];
    const end = { arch: () => this.coin(), angler: () => { this.finish('angler'); this.fish(); }, law: () => { this.finish('law'); closeModal(); this.talk('Well spoken! You would make a good barrister!', 'f', 'lauragh'); toast(`⚖️ “Well spoken! You would make a good barrister!”${first ? ` +${tune.points_quay} points` : ''}`, 4200); }, boy: () => { this.finish('boy'); closeModal(); this.talk("Thanks a million! Next time I'll be faster than the gull!", 'm', 'rory'); toast(`🍟 “Thanks a million! Next time I'll be faster than the gull!”${first ? ` +${tune.points_quay} points` : ''}`, 4200); } }[id];
    if (id === 'angler' && !first) return this.fish(); const step = k => k === t.q.length ? end() : quiz({ ...t.q[k], icon: t.icon, face: t.face, body: t.body, who: t.who, title: t.title, sub: `On the quays · ${k + 1} of ${t.q.length}`, key: id + k }, () => step(k + 1)); step(0);
  }
  way() {
    const { quiz, closeModal, toast, tune, easy } = this.ui, q = this.st, n = q.way || 0, w = WAYS[n % WAYS.length], first = !q.done.way;
    quiz({ icon: '🧭', face: '🙋‍♀️', body: 'f', who: 'anamaria', title: 'Lucía from Spain', sub: 'A visitor on the quays', say: `Excuse me, please! How do I get to ${w.to}?`, ask: 'You both look at the river. Tell her the way.', hint: easy() ? 'left = links, right = rechts, cross = überqueren' : '', extra: sketch(w.to), a: w.a, no: 'Look at the map: the red point is you, and you look at the river.', key: 'way' + n }, () => { q.way = n + 1; this.finish('way'); closeModal(); this.talk('Thank you so much! You must be from Dublin!', 'f', 'anamaria'); toast(`🧭 “Thank you so much! You must be from Dublin!”${first ? ` +${tune.points_quay} points` : ''}`, 4200); });
  }
  /** Hold the rod: wait until the float goes under, then pull. */
  fish() {
    const { openModal, head, esc, sound, easy, save } = this.ui, q = this.st, R = this.R;
    openModal(`${head('🎣', 'Hold the rod', `You have caught ${q.fish.length} of ${CATCH.length} different things`)}<div class="body"><p><b>Wait until the red float goes under. Then pull!</b></p><svg viewBox="0 0 320 130" aria-hidden="true" style="width:100%;max-width:460px;display:block;margin:0 auto;border-radius:16px;background:linear-gradient(#e9b98a,#c98f86 48%,#3d6b78 48%,#234a57)"><path d="M160 0V54" stroke="#fff" stroke-width="1"/><g id="fFl" style="transition:transform .16s"><path d="M160 40v14" stroke="#fff" stroke-width="3"/><circle cx="160" cy="63" r="10" fill="#d8322a"/><path d="M150 63a10 10 0 0 0 20 0z" fill="#fff"/></g><path d="M0 72q20-7 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0V130H0z" fill="#2b5866"/></svg><p id="fTxt" aria-live="polite" style="min-height:2.6em;text-align:center;font-weight:800">Shh … wait …</p><div class="btnrow"><button class="btn" id="fPull">🎣 Pull!</button><button class="btn sec" data-close>Give the rod back</button></div>${q.fish.length ? `<p class="small">Caught so far: ${q.fish.map(i => CATCH[i]).filter(Boolean).map(c => `${c[0]} ${esc(c[1])}`).join(', ')}</p>` : ''}</div>`, c => {
      const fl = c.querySelector('#fFl'), txt = c.querySelector('#fTxt'), b = c.querySelector('#fPull'); let state = '', T = 0; const later = (f, ms) => { clearTimeout(T); T = setTimeout(() => { if (b.isConnected) f(); }, ms); }, dip = y => { fl.style.transform = `translateY(${y}px)`; };
      const wait = () => { state = 'wait'; dip(0); txt.textContent = 'Shh … wait …'; b.textContent = '🎣 Pull!'; later(() => { dip(5); later(() => { dip(0); later(bite, 500 + R() * 1200); }, 220); }, 1300 + R() * 2600); }, bite = () => { state = 'bite'; dip(34); sound.play('splash', 0.25); txt.textContent = '❗ Now!'; later(() => { state = 'over'; dip(0); txt.textContent = 'Too late! It got away.'; this.talk('Too late! It got away.', 'm', 'alder'); later(wait, 1600); }, easy() ? 2000 : 1300); };
      b.onclick = () => { if (state === 'done') return this.fish(); if (state === 'over') return; if (state === 'wait') { state = 'over'; dip(-14); txt.textContent = 'Too early! Wait for the float.'; this.talk('Too early! Wait for the float.', 'm', 'alder'); return later(wait, 1700); } clearTimeout(T); state = 'done'; const left = CATCH.map((_, i) => i).filter(i => !q.fish.includes(i)), l = left.length ? left : CATCH.map((_, i) => i), i = q.fish.length ? l[Math.floor(R() * l.length)] : 1, [icon, what, then, says] = CATCH[i], fresh = !q.fish.includes(i); if (!q.fish.includes(i)) q.fish.push(i); save(); dip(-40); sound.play('found', 0.5); this.ui.did('fish'); txt.innerHTML = `<span style="font-size:34px">${icon}</span><br>You caught ${esc(what)}! ${esc(then)}<br><span class="small">${fresh ? '🪟 A keepsake now stands on the window sill at the hostel.' : ''}</span>`; this.talk(says, 'm', 'alder'); b.textContent = '🎣 Try again'; };
      wait(); });
  }
  /** A warm cup in the hand for a while. */
  cup() { this.cupT = 60; this.ui.put('cup'); }
  /** Does it rain in the city? The musician only comes then. */
  get wet() { return !!this.ui && this.ui.rain() > 0; }
  /** Pangur comes along for a while, sits down, says goodbye and goes home. out: 0 asleep, 1 with the player, 2 goodbye, 3 on the way home. */
  walk(dt, player, busy) {
    const c = this.cat, p = player.pos, B = this.bay, home = this.at(B, 0.62, 1.7), { sound, toast, tune } = this.ui, T = c.trail; if (c.due > 0 && !busy && (c.due -= dt) <= 0) { Object.assign(c, { out: 1, pos: [home[0], this.grid.ground(...home), home[1]], yaw: B.yaw, v: 0, t: 0, sit: 0, trail: [] }); this.way0 = [[...home]]; sound.play('meow', 0.6); toast('🐈 Pangur wants to go for a little walk with you!', 4200); return; }
    if (!c.out) return; c.t += dt; const far = Math.hypot(p[0] - c.pos[0], p[2] - c.pos[2]), out = Math.hypot(c.pos[0] - home[0], c.pos[2] - home[1]); let goal = null, want = 0, sit = 0;
    if (c.out === 1) {
      const l = T[T.length - 1]; if (!l || Math.hypot(l[0] - p[0], l[1] - p[2]) > 0.4) T.push([p[0], p[2]]); while (T.length > 1 && Math.hypot(T[0][0] - c.pos[0], T[0][1] - c.pos[2]) < 0.4) { this.way0.push(T.shift()); }
      if (far > 1.9) { goal = T[0]; want = Math.min(7, 1 + (far - 1.4) * 2.2); c.idle = 0; } else { c.idle = (c.idle || 0) + dt; sit = c.idle > 2 ? 1 : 0; }
      if (busy || out > tune.cat_walk || far > 16 || c.t > 90) { c.out = 2; c.t = 0; if (far < 12 && !busy) { sound.play('meow', 0.7); toast('🐈 Meow! Pangur says goodbye. She knows the way home.', 4200); } }
    } else if (c.out === 2) { sit = 1; if (c.t > 4) { c.out = 3; c.t = 0; } }
    else { const W = this.way0; while (W.length > 1 && Math.hypot(W[W.length - 1][0] - c.pos[0], W[W.length - 1][1] - c.pos[2]) < 0.4) W.pop(); goal = W[W.length - 1]; want = 2.6; if (out < 0.5 || c.t > 20 && far > 25) { c.out = 0; return; } }
    if (goal && c.sit > 0.4) want = 0; c.v += (want - c.v) * Math.min(1, dt * 6); c.sit += (sit - c.sit) * Math.min(1, dt * 5); let face = c.out !== 3 && c.sit > 0.3 ? Math.atan2(p[0] - c.pos[0], p[2] - c.pos[2]) : null;
    if (goal && c.v > 0.05) { const x = goal[0] - c.pos[0], z = goal[1] - c.pos[2], q = Math.hypot(x, z) || 1, s = Math.min(q, c.v * dt); c.pos[0] += x / q * s; c.pos[2] += z / q * s; face = Math.atan2(x, z); }
    if (face !== null) { const a = face - c.yaw; c.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 8); } c.pos[1] += (this.grid.ground(c.pos[0], c.pos[2]) - c.pos[1]) * Math.min(1, dt * 14); c.step += dt * (3 + c.v * 3.4);
  }
  drawCat() { poseCat(this.r, this.mesh, this.cat, this.t); }
  update(dt, player, room, still) {
    dt = Math.min(dt, 0.06); this.t += dt; this.songT = Math.max(0, (this.songT || 0) - dt); if (this.wasWet !== this.wet) { this.wasWet = this.wet; this.ui.stage(); } if (!room) this.walk(dt, player, still && this.cat.out !== 1 ? true : this.ui.riding() || this.evening);
    { const a = this.people.arch; if (a) this.ui.music(!room && !a.away ? a : null, this.songT > 0); } if (this.cupT > 0 && (this.cupT -= dt) <= 0) this.ui.put(null); if (room) return; const p = player.pos; this.petT = Math.max(0, (this.petT || 0) - dt); this.lamp[3] = this.evening ? 1 : 0.8;
    if (this.sophie) { this.sophie.far = Math.hypot(this.sophie.pos[0] - p[0], this.sophie.pos[2] - p[2]); if (this.evening && this.sophie.far < 60) this.sophie.update(dt); }
    this.cosy.update(dt, player); this.nook.update(dt, player, still); const h = this.thief, b = this.people.boy; if (!b) return;
    if (h.t < 0) { if (h.has && b.far < 9 && !still) { h.t = 0; h.a = Math.atan2(p[0] - b.pos[0], p[2] - b.pos[2]) + 1.1; this.ui.sound.play('gull', 0.7); } else if (!h.has && b.far > 70) h.has = true; }
    else { h.t += dt; if (h.has && h.t >= 1.35) { h.has = false; this.ui.sound.play('gull', 0.8, { rate: 1.12 }); this.crowd.sayText(b, 'Hey! My chips!', 3.4); this.talk('Hey! My chips!', 'm', 'rory'); } if (h.t > 6) h.t = -1; } b.grip = h.has ? { r: [-0.07, 1.12, 0.27], l: [0.07, 1.1, 0.27] } : null;
  }
  put(mesh, x, y, z, yaw, k = 1, ky = k) { const s = Math.sin(yaw), c = Math.cos(yaw); this.model.set([c * k, 0, -s * k, 0, 0, ky, 0, 0, s * k, 0, c * k, 0, x, y, z, 1]); this.r.drawMesh(mesh, this.model); }
  draw(cam, reach = 80) {
    this.cosy.draw(cam, reach); this.nook.draw(cam, reach); const M = this.mesh, on = (o, r = reach) => o && Math.hypot(o.x - cam[0], o.z - cam[2]) < r, g = this.cart, a = this.angler, b = this.people.boy, w = this.bay;
    if (on(g)) this.put(M.cart, g.x, g.y, g.z, g.yaw);
    if (on(a, Math.min(reach, 60))) { this.put(M.rod, a.x, a.y, a.z, 0); this.put(M.float, a.x + 0.21, -2.42 + Math.sin(this.t * 1.7) * 0.03, a.z + 3.05, this.t * 0.3); }
    if (on(w)) { const y = w.y, at = (u, v) => this.at(w, u, v); this.put(M.bay, w.x, y, w.z, w.yaw); if (on(w, 40)) { for (const [j, i] of this.st.fish.entries()) if (M.sill[i] && j < 7) { const q = at([-0.42, 0.22, -0.2, 1.08, -1.04, -0.82, 0.02][i], [0.9, 0.93, 0.93, 0.86, 0.92, 0.96, 0.95][i]); this.put(M.sill[i], q[0], y + 0.655, q[1], w.yaw + [0.2, -0.5, 0, 0.3, 0.1, 0.4, -0.2][i]); } if (this.evening) { const m = at(-0.04, 0.84); this.put(M.mug, m[0], y + 0.66, m[1], w.yaw); } if (this.wet) this.cosy.rain(reach); if (this.cat.out) return this.rest(cam, reach); if (this.wet && !(this.petT > 0)) { this.cosy.watch(); return this.rest(cam, reach); } const c = at(0.62, 0.66), n = Math.sin(this.t * 1.5) * 0.02, up = this.petT > 0 ? 1 : 0; this.lift = (this.lift || 0) + (up - (this.lift || 0)) * 0.08; this.put(M.cat, c[0], y + 0.66, c[1], w.yaw + 0.25, 1, 1 + n); const s = Math.sin(w.yaw + 0.25), k = Math.cos(w.yaw + 0.25); this.put(M.head, c[0] + k * -0.17 + s * 0.07, y + 0.74 + this.lift * 0.09, c[1] - s * -0.17 + k * 0.07, w.yaw + 0.25 - this.lift * 0.3); } }
    this.rest(cam, reach);
  }
  /** The cat on her walk, the gull and the chips. */
  rest(cam, reach) {
    const M = this.mesh, b = this.people.boy; if (this.cat.out && Math.hypot(this.cat.pos[0] - cam[0], this.cat.pos[2] - cam[2]) < Math.min(reach, 45)) this.drawCat();
    if (b && b.far < 60) { const h = this.thief, s = Math.sin(b.yaw), c = Math.cos(b.yaw), k = b.scale || 1, H = [b.pos[0] + s * 0.3 * k, b.pos[1] + 1.1 * k, b.pos[2] + c * 0.3 * k]; if (h.has) this.put(M.chips, H[0], H[1], H[2], b.yaw);
      if (h.t >= 0) { const q = h.t < 1.35 ? 1 - h.t / 1.35 : (h.t - 1.35) / 4.65, e = h.t < 1.35 ? q * q : q, A = h.t < 1.35 ? h.a : 0.35, far = h.t < 1.35 ? 9 : 42, x = H[0] + Math.sin(A) * e * far, z = H[2] + Math.cos(A) * e * far, y = H[1] + 0.05 + e * (h.t < 1.35 ? 6 : 13), yaw = h.t < 1.35 ? A + Math.PI : A; this.gulls.bird(this.r, x, y, z, yaw, Math.sin(this.t * 15) * 0.65 + 0.1); if (!h.has) this.put(M.chips, x + Math.sin(yaw) * 0.24, y + 0.16, z + Math.cos(yaw) * 0.24, yaw, 0.85); } }
  }
}
/** The cart looks along +z: a green box on two wheels, a counter, a striped roof, warm bulbs, a steamed-up pane. */
function cart(b) {
  const green = C('#1f4d3c', 0.35), wood = C('#8a6038', 0.2), dark = C('#1c2124', 0.4), steel = C('#c2c7c9', 0.8), cream = C('#f1e6cf'); b.block(0, 0, 2.1, 0.95, 0.42, 1.02, 0, L.white, green); b.block(0, 0.06, 2.3, 1.15, 1.02, 1.08, 0, L.white, wood); for (const y of [0.52, 0.9]) b.block(0, 0.478, 2.0, 0.015, y, y + 0.025, 0, L.white, C('#d9b45a', 0.6));
  for (const x of [-0.72, 0.72]) for (const z of [0.52, -0.52]) { const n = 16; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, e = (i + 1) / n * 6.2832, p = q => [x + Math.cos(q) * 0.36, 0.38 + Math.sin(q) * 0.36, z]; rod(b, p(a), p(e), 0.022, dark); if (i % 2) rod(b, [x, 0.38, z], p(a), 0.009, wood); } egg(b, [x, 0.38, z], [0.05, 0.05, 0.04], C('#d9b45a', 0.6), 8, 6); }
  for (const x of [-1.05, 1.05]) for (const z of [-0.42, 0.5]) rod(b, [x, 1.08, z], [x, 2.32, z], 0.022, dark);
  // roof: stripes that hang down in front
  const n = 10; for (let i = 0; i < n; i++) { const x0 = -1.25 + i * 0.25, x1 = x0 + 0.25, col = i % 2 ? cream : C('#9c2f2a'), q = (z0, y0, z1, y1) => { b.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], UV, L.white, col); b.quad([x1, y0 - 0.01, z0], [x0, y0 - 0.01, z0], [x0, y1 - 0.01, z1], [x1, y1 - 0.01, z1], UV, L.white, col); }; q(0.82, 2.28, -0.05, 2.62); q(-0.05, 2.62, -0.7, 2.36); q(0.83, 2.1, 0.82, 2.28); }
  for (let i = 0; i < 9; i++) egg(b, [-1.12 + i * 0.28, 2.08 - Math.sin((i % 3) * 1.57) * 0.03, 0.8], [0.03, 0.04, 0.03], [255, 214, 140, 0], 8, 6);
  b.block(-0.55, -0.1, 0.55, 0.42, 1.08, 1.5, 0, L.white, steel); b.block(-0.55, 0.115, 0.4, 0.02, 1.2, 1.3, 0, L.white, dark); for (const x of [-0.68, -0.42]) rod(b, [x, 1.2, 0.13], [x, 1.2, 0.24], 0.018, dark); b.block(-0.55, -0.1, 0.5, 0.36, 1.5, 1.53, 0, L.white, wood); for (let i = 0; i < 4; i++) rod(b, [-0.72 + i * 0.12, 1.53, -0.1], [-0.72 + i * 0.12, 1.62, -0.1], 0.036, i % 2 ? cream : C('#b3262e', 0.3));
  // a pane before the cakes, steamed up; behind it buns and scones
  for (let i = 0; i < 6; i++) egg(b, [0.32 + (i % 3) * 0.2, 1.13 + (i > 2 ? 0.07 : 0), 0.2 + (i > 2 ? 0.02 : 0)], [0.075, 0.05, 0.07], C(i % 2 ? '#c98d4a' : '#a9682f', 0.1), 10, 7); b.block(0.52, 0.02, 0.8, 0.5, 1.08, 1.1, 0, L.white, cream); b.block(0.95, 0.12, 0.012, 0.4, 1.1, 1.4, 0, L.white, [222, 226, 220, 150]); b.block(0.52, 0.12, 0.86, 0.4, 1.4, 1.415, 0, L.white, [226, 230, 224, 140]);
  // the board with the menu, and a lantern
  b.block(-1.55, 0.35, 0.56, 0.05, 0.05, 0.95, 0.25, L.white, wood); { const c = Math.cos(0.25), s = Math.sin(0.25), P = (u, y) => [-1.55 + u * c + 0.029 * s, y, 0.35 - u * s + 0.029 * c]; b.quad(P(-0.24, 0.13), P(0.24, 0.13), P(0.24, 0.9), P(-0.24, 0.9), UV, L.white, C('#22292b')); const D = (u, y) => [-1.55 + u * c + 0.033 * s, y, 0.35 - u * s + 0.033 * c]; for (const [y, w] of [[0.78, 0.17], [0.62, 0.13], [0.5, 0.15], [0.38, 0.1], [0.26, 0.14]]) rod(b, D(-w, y), D(w * 0.8, y), y > 0.7 ? 0.014 : 0.007, y > 0.7 ? C('#e7b94f') : cream); }
}
/** Rod and line as the angler holds them; he looks along +z and the water is 2.5 m below. Beside him a bucket and a folding stool. */
function tackle(b) {
  const p = t => [-0.06 + 0.09 * t, 0.94 + 0.54 * t, 0.17 + 0.84 * t], k = C('#2a2320', 0.3); let l = p(0); for (let i = 1; i <= 7; i++) { const t = i / 7 * 3, q = p(t); q[1] -= Math.max(0, t - 1.4) ** 2 * 0.09; rod(b, l, q, 0.015 - i * 0.0016, i < 2 ? C('#b08a52') : k); l = q; } rod(b, l, [l[0], -2.5, l[2] + 0.36], 0.0028, C('#dfe6e8')); egg(b, [-0.03, 1.02, 0.42], [0.035, 0.05, 0.05], C('#9aa0a4', 0.7), 10, 7);
  const n = 12; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, e = (i + 1) / n * 6.2832, P = (q, r, y) => [0.75 + Math.cos(q) * r, y, -0.1 + Math.sin(q) * r]; b.quad(P(e, 0.12, 0), P(a, 0.12, 0), P(a, 0.155, 0.27), P(e, 0.155, 0.27), UV, L.white, C('#3f6f8f', 0.2)); b.quad(P(a, 0.15, 0.2), P(e, 0.15, 0.2), P(e, 0, 0.2), P(a, 0, 0.2), UV, L.white, C('#274a58', 0.6)); }
  b.block(-0.75, -0.2, 0.4, 0.34, 0.4, 0.44, 0.3, L.white, C('#4d5a3a')); for (const [x, q] of [[-0.9, -0.6], [-0.6, -0.9]]) for (const z of [-0.34, -0.06]) rod(b, [x, 0.41, z], [q, 0, z], 0.012, C('#7b8084', 0.5));
}
function chips(b) { const w = C('#efe9dc'), g = C('#e6b13c', 0.1); const n = 8; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, e = (i + 1) / n * 6.2832, P = (q, r, y) => [Math.cos(q) * r, y, Math.sin(q) * r]; b.quad(P(e, 0.025, -0.09), P(a, 0.025, -0.09), P(a, 0.075, 0.07), P(e, 0.075, 0.07), UV, L.white, i % 2 ? w : C('#b3262e')); } for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.012 + i * 0.005; rod(b, [Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * (r + 0.02), 0.1 + (i % 3) * 0.018, Math.sin(a) * (r + 0.02)], 0.009, g); } }
/** A window that stands out of the wall: x along the wall, z out of it. A bench on the left, a sill all round. */
function bay(b) {
  const frame = C('#24282c', 0.3), wood = C('#7c5434', 0.2), red = C('#8c2f39'), cream = C('#efe4cb'), Z = 1.05; b.block(0, Z - 0.03, 2.6, 0.08, 0, 0.6, 0, L.white, frame); for (const s of [-1, 1]) b.block(s * 1.27, Z / 2, 0.07, Z, 0, 0.6, 0, L.white, frame); b.block(0, Z - 0.16, 2.66, 0.36, 0.6, 0.655, 0, L.white, wood); for (const s of [-1, 1]) b.block(s * 1.24, Z / 2, 0.14, Z, 0.6, 0.655, 0, L.white, wood);
  b.block(0, Z / 2, 2.5, Z, 0.08, 0.12, 0, L.white, wood); b.block(0, Z / 2, 2.72, Z + 0.12, 2.5, 2.68, 0, L.white, frame); for (const [x, z] of [[-1.27, Z - 0.03], [1.27, Z - 0.03], [-1.27, 0.04], [1.27, 0.04]]) b.block(x, z, 0.07, 0.07, 0.655, 2.5, 0, L.white, frame); b.block(0, Z - 0.02, 2.5, 0.04, 2.02, 2.06, 0, L.white, frame); for (const s of [-1, 1]) { b.block(s * 0.43, Z - 0.02, 0.035, 0.035, 2.06, 2.5, 0, L.white, frame); b.block(s * 1.27, Z / 2, 0.035, Z, 2.02, 2.06, 0, L.white, frame); }
  b.block(-0.72, 0.44, 0.5, 0.72, 0.12, 0.46, 0, L.white, wood); b.block(-0.72, 0.44, 0.48, 0.7, 0.46, 0.52, 0, L.white, red); for (const [x, z, a, col] of [[-1.1, 0.3, 0.1, '#c99a3a'], [-1.04, 0.62, -0.25, '#2f6f6a']]) b.block(x, z, 0.12, 0.34, 0.53, 0.85, a, L.white, C(col)); // bench, cushions
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) rod(b, [s * (1.17 - i * 0.07), 0.66, 0.1 + (i % 2) * 0.05], [s * (1.17 - i * 0.07), 2.48, 0.1 + (i % 2) * 0.05], 0.045, i % 2 ? red : C('#7a2630')); // curtains
  for (let i = 0; i <= 12; i++) egg(b, [-1.2 + i * 0.2, 2.42 - Math.abs(Math.sin(i * 0.785)) * 0.09, Z - 0.1], [0.022, 0.03, 0.022], [[255, 190, 90, 0], [255, 120, 90, 0], [150, 230, 140, 0]][i % 3], 7, 5);
  egg(b, [0.62, 0.68, 0.66], [0.33, 0.045, 0.2], cream, 14, 7); // the pillow of the cat
  for (let i = 0; i < 4; i++) b.block(0.98 + i * 0.055, 0.32, 0.045, 0.17, 0.655, 0.87 + (i % 2) * 0.04, 0, L.white, C(['#2f5d4a', '#8c2f39', '#c99a3a', '#28456e'][i])); // books
}
/** Pangur, white with ginger spots, curled up; the head is its own piece. */
export function cat(b) { const k = C('#f3efe6'), w = C('#fbf8f2'), g = C('#d08a48'); egg(b, [-0.02, 0.165, -0.03], [0.09, 0.055, 0.09], g, 10, 7); egg(b, [0.02, 0.115, 0], [0.2, 0.1, 0.135], k, 16, 10); egg(b, [0.13, 0.12, -0.01], [0.115, 0.1, 0.12], k, 14, 9); egg(b, [-0.12, 0.05, 0.09], [0.075, 0.035, 0.035], w, 10, 7); egg(b, [-0.07, 0.045, 0.125], [0.07, 0.03, 0.03], w, 10, 7); let l = [0.21, 0.06, 0.03]; for (let i = 1; i <= 8; i++) { const a = i / 8 * 2.3, q = [0.02 + Math.cos(a) * 0.2, 0.045, 0.03 + Math.sin(a) * 0.14]; rod(b, l, q, 0.026, i > 5 ? g : k); l = q; } }
const MODEL = m4.create();
/** A cat on her feet, or sitting: M = its meshes, c = { pos, yaw, v, step, sit, ... }. */
export function poseCat(r, M, c, t) {
  const s = Math.sin(c.yaw), k = Math.cos(c.yaw), go = Math.min(1, c.v / 1.2), sit = c.sit, lift = Math.abs(Math.sin(c.step)) * 0.008 * go, back = -0.95 * sit, D = (mesh, x, y, z, rx, yaw = 0, rz = 0) => { m4.fromRT(PART, quat(rx, yaw, rz), [x, y, z]); m4.mul(MODEL, BASE, PART); r.drawMesh(mesh, MODEL); }; BASE.set([k, 0, -s, 0, 0, 1, 0, 0, s, 0, k, 0, c.pos[0], c.pos[1] + lift, c.pos[2], 1]);
  // the body turns round the hips, the hips sink when she sits
  const hip = [0, 0.17 - 0.09 * sit, -0.11], a = 0.75 * sit, on = (y, z) => [hip[1] + y * Math.cos(a) + z * Math.sin(a), hip[2] - y * Math.sin(a) + z * Math.cos(a)]; D(M.body, 0, hip[1], hip[2], -a); const [hy, hz] = on(0.075, 0.27); D(M.head, 0, hy, hz, c.nod || 0, (c.look ?? Math.sin(t * 0.8) * 0.25 * (1 - go * 0.7))); if (c.eyes) D(c.eyes, 0, hy, hz, c.nod, c.look);
  for (const [i, [x, z]] of [[0.045, 0.2], [-0.045, 0.2], [0.05, 0], [-0.05, 0]].entries()) { const f = i < 2, [y, w] = on(0, z), g = Math.sin(c.step + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.5 * go * (1 - sit); D(M.leg, x * (f ? 1 : 1 + 0.5 * sit), f ? y : hip[1] + 0.02 * sit, w, f ? g - (i ? 0 : 1.3 * (c.paw || 0)) : g + 1.35 * -sit); }
  D(M.tail, 0, hip[1] + 0.03 - 0.06 * sit, hip[2] - 0.08, -0.35 - 1.1 * sit + Math.sin(t * 2) * 0.1, 0, Math.sin(t * 1.6) * 0.25);
}
const PANGUR = { fur: '#f3efe6', patch: '#d08a48', ear: '#d08a48', soft: '#fbf8f2' };
export function catHead(b, o = PANGUR) { const k = C(o.fur), w = C(o.soft), p = C('#d98f8f'); egg(b, [0, 0.03, 0], [0.066, 0.058, 0.06], k, 14, 9); egg(b, [0, 0.008, 0.047], [0.032, 0.024, 0.026], w, 10, 7); egg(b, [0, 0.02, 0.073], [0.008, 0.006, 0.005], p, 6, 5); for (const s of [-1, 1]) { egg(b, [s * 0.042, 0.088, -0.005], [0.018, 0.034, 0.012], C(o.ear), 8, 6); egg(b, [s * 0.042, 0.083, 0.005], [0.01, 0.02, 0.006], p, 6, 5); rod(b, [s * 0.017, 0.039, 0.056], [s * 0.038, 0.036, 0.05], 0.0035, C('#4a3a2c')); for (const y of [0.004, 0.013]) rod(b, [s * 0.02, y, 0.068], [s * 0.085, y + 0.006, 0.058], 0.0012, w); } }
/** Pangur on her feet: the body from the hips forward, one leg from its joint down, the tail from its root. */
export function catBody(b, o = PANGUR) { const w = C(o.fur), g = C(o.patch); egg(b, [0, 0, 0], [0.066, 0.075, 0.095], w, 14, 9); egg(b, [0, 0.008, 0.11], [0.06, 0.066, 0.15], w, 14, 9); egg(b, [0, 0.012, 0.2], [0.056, 0.068, 0.075], w, 12, 8); egg(b, [0, 0.05, 0.245], [0.042, 0.055, 0.05], w, 12, 8); egg(b, [0.012, 0.045, 0.03], [0.05, 0.036, 0.085], g, 12, 8); }
export function catLeg(b, o = PANGUR) { const w = C(o.fur); egg(b, [0, -0.035, 0], [0.028, 0.06, 0.036], w, 9, 7); egg(b, [0, -0.1, 0.003], [0.017, 0.06, 0.02], w, 8, 6); egg(b, [0, -0.156, 0.013], [0.02, 0.014, 0.029], C(o.soft), 8, 6); }
export function catTail(b, o = PANGUR) { let l = [0, 0, 0]; for (let i = 1; i <= 8; i++) { const a = i / 8, q = [0, 0.27 * a, -0.09 * Math.sin(a * 2.6)]; egg(b, q, [0.021 - a * 0.005, 0.03, 0.021 - a * 0.005], C(i > 5 ? o.patch : o.fur), 8, 6); l = q; } }
/** What reminds of a catch, small enough for the window sill; i as in CATCH. */
function trophy(b, i) {
  const wood = C('#8a6038', 0.2), glass = [150, 190, 170, 170], brown = C('#5b3d28', 0.15), red = C('#c4452e', 0.2);
  if (i === 0) { b.block(0, 0, 0.2, 0.02, 0, 0.15, 0, L.white, wood); b.block(0, 0.011, 0.17, 0.004, 0.015, 0.135, 0, L.white, C('#9fc4cf')); egg(b, [0, 0.072, 0.016], [0.055, 0.02, 0.006], C('#6f7b84', 0.3), 12, 6); b.quad([0.045, 0.072, 0.018], [0.075, 0.052, 0.018], [0.075, 0.094, 0.018], [0.05, 0.075, 0.018], UV, L.white, C('#6f7b84')); } // a photo of the mullet
  if (i === 1) { rod(b, [0, 0.03, 0], [0, 0.17, -0.005], 0.036, brown); egg(b, [0, 0.03, 0.045], [0.036, 0.03, 0.07], brown, 10, 7); b.block(0, 0.025, 0.075, 0.15, 0, 0.012, 0, L.white, C('#22190f')); for (let k = 0; k < 3; k++) { const a = k * 2.1; rod(b, [Math.cos(a) * 0.015, 0.16, Math.sin(a) * 0.015], [Math.cos(a) * 0.045, 0.27 + k * 0.02, Math.sin(a) * 0.04], 0.0035, C('#3f7a45')); egg(b, [Math.cos(a) * 0.045, 0.28 + k * 0.02, Math.sin(a) * 0.04], [0.02, 0.018, 0.02], C(['#e7b94f', '#e58a9a', '#f2ede0'][k]), 8, 6); } } // the boot is a flower pot now
  if (i === 2) { rod(b, [-0.1, 0.02, 0], [0.13, 0.025, 0], 0.006, C('#2a2a2e', 0.5)); for (let k = 0; k < 5; k++) rod(b, [-0.08, 0.03 + (k % 2) * 0.012, (k - 2) * 0.007], [0.08, 0.024, (k - 2) * 0.004], 0.011, C(k % 2 ? '#27466b' : '#1f3857')); rod(b, [0.13, 0.025, 0], [0.145, 0.025, 0.03], 0.007, wood); }
  if (i === 3) { egg(b, [0, 0.03, 0], [0.045, 0.022, 0.032], red, 12, 7); for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) rod(b, [s * 0.035, 0.025, -0.015 + k * 0.014], [s * 0.066, 0.002, -0.028 + k * 0.024], 0.004, red); rod(b, [s * 0.03, 0.03, 0.02], [s * 0.055, 0.045, 0.045], 0.006, red); egg(b, [s * 0.056, 0.053, 0.05], [0.014, 0.012, 0.011], red, 8, 6); egg(b, [s * 0.012, 0.055, 0.024], [0.006, 0.007, 0.006], C('#17130f', 0.5), 6, 5); } } // a crab made of clay
  if (i === 4) { rod(b, [0, 0, 0], [0, 0.13, 0], 0.034, glass); rod(b, [0, 0.13, 0], [0, 0.19, 0], 0.013, glass); rod(b, [0, 0.185, 0], [0, 0.21, 0], 0.012, C('#b98a5a')); rod(b, [0, 0.02, 0], [0.004, 0.11, 0], 0.02, C('#f1e6cf')); rod(b, [0, 0.06, 0], [0, 0.07, 0], 0.0355, C('#b3262e')); }
  if (i === 5) { const g = C('#1f8a4c'), w = C('#f1ead8'); for (let k = 0; k < 5; k++) rod(b, [-0.055 + k * 0.018, 0.018, 0], [-0.037 + k * 0.018, 0.018, 0], 0.018, k % 2 ? w : g); egg(b, [0.045, 0.018, 0.018], [0.022, 0.018, 0.035], g, 9, 6); }
  if (i === 6) { const m = C('#c9a24a', 0.7), n = 10; for (let k = 0; k < n; k++) { const a = k / n * 6.2832, e = (k + 1) / n * 6.2832; rod(b, [-0.05 + Math.cos(a) * 0.022, 0.008, Math.sin(a) * 0.022], [-0.05 + Math.cos(e) * 0.022, 0.008, Math.sin(e) * 0.022], 0.006, m); } rod(b, [-0.028, 0.008, 0], [0.06, 0.008, 0], 0.006, m); for (const x of [0.04, 0.056]) rod(b, [x, 0.008, 0], [x, 0.008, 0.024], 0.005, m); }
}
