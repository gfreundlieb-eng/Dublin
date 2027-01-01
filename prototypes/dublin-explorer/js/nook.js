// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// More cosy corners along the river: a washing line across a side street, whose owner misses a sock each day; candles in the windows,
// an old Irish custom, which are lit after the player has lit the first one; a robin that comes to somebody who stands still with some
// crumbs of a scone; postcards for the green post box, and an answer from home the next day; and tea at a small table when all of
// Mrs Kinsella's flowers are out.
// S.quay = { ...; sock: day of the last search, hunt: 1 while it goes on, has: 1 = in the hand, socks: how many are back, candle: 1,
// crumbs: 0-3, robins: visits, cards: [[day, who, picture, text]], mail: {who, day}, replies, tea: 1 }. Everything is optional.
import { Builder, C } from './builder.js';
import { L } from './textures.js';
import { rng, m4, hang } from './math.js';
import { rod } from './traffic.js';
import { block, egg } from './place.js';
import { WINDOWS } from './world.js';
import { SIGHTS } from './content.js';
import { Tuesday } from './visits.js';

const FLAME = [255, 243, 196, 0], UV = [[0, 0], [1, 0], [1, 1], [0, 1]], M4 = m4.create();
const SOCKS = [
  { col: '#2f8a4c', two: '#f6f2e8', mark: 'stripes', what: 'green sock with white stripes', say: "It's green with white stripes. Look under Mrs Kinsella's window!", de: 'under = unter', a: ["It must be under Mrs Kinsella's window.", "It must be over Mrs Kinsella's window.", "It must be on Mrs Kinsella's roof."] },
  { col: '#c0302c', two: '#f6f2e8', mark: 'heart', what: 'red sock with a white heart', say: "It's red with a white heart. Look behind the baker's board!", de: 'behind = hinter, board = Tafel', a: ["It must be behind the baker's board.", "It must be in front of the baker's board.", "It must be between the baker's boards."] },
  { col: '#2f5f9c', two: '#f6f2e8', mark: 'dots', what: 'blue sock with white dots', say: "It's blue with white dots. Look next to the book shelf at the river!", de: 'next to = neben', a: ['It must be next to the book shelf.', 'It must be next the book shelf.', 'It must be inside the river.'] }];
const ROBIN = ['“Spideog” is the Irish word for robin. You say it like this: SPID-johg.', 'Robins sing all winter. In the city they even sing at night, under the street lamps.', 'Many people in Ireland say: “Robins appear when loved ones are near.”'];
const WHO = {
  gran: { icon: '👵', name: 'my grandma', to: 'Grandma', reply: n => `My dear ${n}, thank you so much for your postcard! It is on my fridge now. Everybody who comes into my kitchen has to read it. Don't forget to wear a warm hat! Lots of love, Grandma`, q: 'Where is your postcard now?', a: ['It is on her fridge.', 'It is under her bed.', 'She has given it to a neighbour.'], no: 'Read again: “It is on my fridge now.”' },
  home: { icon: '🏠', name: 'my family', to: 'everyone', reply: n => `Hi ${n}, your card arrived this morning, and we have read it three times. The house is so quiet without you! When you come home, we're going to cook your favourite dinner. Big hugs from all of us`, q: 'What are they going to do?', a: ["They're going to cook your favourite dinner.", "They're going to come to Dublin.", "They're going to read the card for the first time."], no: 'Look for “we\'re going to …”.' },
  pal: { icon: '🧑‍🤝‍🧑', name: 'my best friend', to: 'my friend', reply: n => `Hey ${n}! Your card is so cool! I showed it to the whole class, and now everybody wants to go to Dublin. Can you bring me something small? But not a sheep, please! See you soon!`, q: 'What does your friend want?', a: ['A small souvenir.', 'A real Irish sheep.', 'Another postcard.'], no: 'Look for “Can you bring me …?”' } };
/** The answer to all the looking. It is there as soon as the two have found each other. */
WHO.rose = { icon: '👵', who: 'colleen', name: 'Rose and Jack', to: 'Rose and Jack', reply: () => "My dear friend, we have danced every evening this week! Next Friday we're taking the train to Galway, together. My daughter has already put a second cup on the table. You will always find a third one there. Love, Rose and Jack", q: 'What are Rose and Jack going to do next Friday?', a: ["They're going to Galway together.", "They're taking the ship to America.", "They're going to look for their photo."], no: 'Look for “Next Friday …”.' };
const PICS = [['bridge', "The Ha'penny Bridge"], ['door', 'A red Dublin door'], ['robin', 'A robin in the snow'], ['cat', 'Pangur, the hostel cat']];
const CANDLE = [
  { say: 'On Christmas Eve we put a candle in the window. It tells every traveller: you are welcome here.', ask: 'What does the candle mean?', a: ['Even a stranger can find a warm place here.', 'The shop in this house is open.', 'Somebody in this house has a birthday.'], no: 'a traveller = jemand auf Reisen, welcome = willkommen' },
  { say: "The youngest person in the house lights the candle. That's you, love! Would you like to do it?", ask: 'Say yes in a friendly way.', a: ["Yes, I'd love to!", "Yes, I'd love it to do!", 'Yes, I would like do it!'], no: '“I\'d love to!” is enough: the verb is already in the question.' }];
const TEA = [
  { say: 'Come and sit down! The kettle has just boiled. How do you take your tea?', ask: 'What do you say?', a: ['With milk and no sugar, please.', 'With the milk and none sugar, please.', 'I take it with a cup, please.'], no: 'She asks about milk and sugar: “with milk”, “no sugar”.', de: 'kettle = Wasserkocher' },
  { say: 'When I was a girl, boats used to carry barrels of Guinness down the river. We waved, and the men waved back!', ask: 'Ask her about her childhood.', a: ['Where did you use to play?', 'Where did you used to play?', 'Where do you use to play?'], no: 'After “did” the verb has no -d: “did you USE to”.', de: 'used to = früher (immer), barrel = Fass' },
  { say: "Right here on the quays! There weren't many cars then, but lots of bicycles and horses.", ask: 'How were the quays different? Say it with “used to”.', a: ['There used to be lots of horses here.', 'There use to be lots of horses here.', 'There used to being lots of horses here.'], no: 'früher = used to + verb: “There used to be …”', de: 'the quays = die Straßen am Fluss' },
  { say: 'Would you like another scone, love?', ask: 'Be polite!', a: ["Yes, please. They're delicious!", 'Yes, I want one more.', 'Yes, give me that one.'], no: 'It is not wrong, but it sounds rude. Use “please”.', de: 'delicious = köstlich' }];

export class Nook {
  /** Q = the QuayLife it belongs to; c = the cosy corners of cosy.js, which are already there. */
  constructor(Q, c, W) {
    this.Q = Q; this.c = c; const g = Q.grid, r = Q.r, at = Q.at, mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; };
    // the line hangs between two houses of the side street
    const z = 77, wall = d => { let x = -656; while (Math.abs(x + 656) < 14 && !(g.tallAt(x, z) > 3)) x += d * 0.0625; return x; }; this.line = { x0: wall(-1), x1: wall(1), y: 5.75, z };
    let nz = 90; const nx = this.line.x0 - 1.6; while (nz > 74 && !(g.tallAt(nx, nz) > 3)) nz -= 0.0625; this.nuala = { x: nx, z: nz, yaw: 0.35, y: g.ground(nx, nz + 1.2) }; this.basket = { x: nx + 0.95, z: nz + 0.62, y: this.nuala.y, yaw: 0.3 };
    const px = -590; let pz = 94; while (pz > 74 && !(g.tallAt(px, pz) > 3)) pz -= 0.0625; this.post = { x: px, z: pz + 0.75, yaw: 0, y: g.ground(px, pz + 1.9) };
    const T = at(c.box, 3.15, 1.0); this.tuesday = new Tuesday(this); this.table = { x: T[0], z: T[1], y: c.box.y, yaw: 0 }; const low = WINDOWS.filter(w => w.n[1] > 0.6 && w.p[1] < 1.6 && Math.abs(w.p[2] - c.box.z) < 1), W0 = low.sort((a, b) => Math.abs(a.p[0] - T[0]) - Math.abs(b.p[0] - T[0]))[0]?.p || [T[0], 1, c.box.z + 0.1]; this.sill = [W0[0], W0[2], W0[1]];
    this.slot = (([x, z]) => ({ x, z, y: Q.bay.y, yaw: Q.bay.yaw }))(at(Q.bay, 1.95, 0.02));
    for (const [o, w, d] of [[this.post, 0.3, 0.3], [this.basket, 0.28, 0.22], [this.table, 0.95, 0.4]]) block(g, o.x, o.z, o.yaw, w, d);
    this.spots = [[...at(c.box, 1.1, 0.5), c.box.y], [...at(c.shop, -2.05, 0.4), c.shop.y], [...at(c.shelf, 0.72, 0.42), c.shelf.y]];
    const cloth = CLOTHES.map(f => mesh(f)); this.mesh = { cloth, sock: SOCKS.map(s => mesh(b => sock(b, s))), rope: mesh(b => this.rope(b)), basket: mesh(basket), post: mesh(pillar), slot: mesh(slot), mail: mesh(b => { b.block(0.02, 0.13, 0.2, 0.012, 1.3, 1.44, 0.1, L.white, C('#f6f0e2')); b.block(-0.03, 0.12, 0.17, 0.01, 1.31, 1.47, -0.12, L.white, C('#e7d3ae')); }), candle: mesh(b => candle(b, 1.25)), flame: mesh(b => flame(b, 1.25)), table: mesh(table), pot: mesh(cosyPot), robin: mesh(robin), wing: [-1, 1].map(s => mesh(b => wing(b, s))), crumb: mesh(b => { const R = rng(9); for (let i = 0; i < 7; i++) egg(b, [(R() - 0.5) * 0.14, 0.008, (R() - 0.5) * 0.14], [0.011, 0.008, 0.01], C('#d9a860'), 5, 4); }) };
    // candles in every fourth window along the quays, in groups that are drawn and lit together
    const mine = WINDOWS.filter(w => w.p[0] > -790 && w.p[0] < -250 && w.p[2] > 30 && w.p[2] < 96), R = rng(2512), groups = {}; for (const w of mine) if (R() < 0.24) { const k = Math.floor(w.p[0] / 45); (groups[k] = groups[k] || []).push(w); }
    this.windows = Object.values(groups).map(l => { const x = l.reduce((n, w) => n + w.p[0], 0) / l.length, z = l.reduce((n, w) => n + w.p[2], 0) / l.length, put = f => mesh(b => { for (const w of l) { b.at(w.p[0] - x, w.p[2] - z); f(b, 2.1, w.p[0] - x, w.p[1], w.p[2] - z); } }); return { x, z, n: l.length, wax: put(candle), fire: put(flame), at: l.map(w => [w.p[0], w.p[1] + 0.49, w.p[2]]) }; });
    this.list = [{ id: 'quay-nuala', quay: 'nuala', pack: 'nook', icon: '🧦', look: { top: 'jumper', topCol: '#3f7f86', hair: 'ponytail', hairCol: '#8a3f1c', skin: '#f3d1b8', bottomCol: '#3a4256', hat: 'none' }, exact: [nx, nz + 0.75, 0.35], goal: [nx, nz + 1.8], open: () => this.nualaTalk(), isDone: () => (Q.st.socks || 0) >= 3, info: 'On the quays', who: 'Nuala', body: 'f' }];
    this.t = 0; this.wait = 0; this.glow = 0; this.bird = null; this.R = rng(1225);
  }
  get ui() { return this.Q.ui; }
  get st() { return this.Q.st; }
  get day() { return this.c.day; }
  get which() { return (this.st.socks || 0) % SOCKS.length; }
  /** Is a sock lying somewhere now? */
  get lost() { return !!this.Q.ui && !!this.st.hunt && !this.st.has; }
  dist(p, x, z) { return Math.hypot(x - p[0], z - p[2]); }
  say(t, who = 'beckie') { this.Q.talk(t, 'f', who); }

  // ---------------------------------------------------------------- what stands here, for the button and the marks
  near(p) {
    if (!this.Q.ui) return null; const s = this.spots[this.which], st = this.st;
    if (this.lost && this.dist(p, s[0], s[1]) < 1.9) return 'sock'; if (this.bird?.state === 'here' && st.crumbs > 0) return 'robin';
    if (!st.candle && this.dist(p, this.sill[0], this.sill[1] + 1) < 2.1) return 'candle'; if (st.mail && st.mail.day !== this.day && this.dist(p, this.slot.x, this.slot.z) < 1.9) return 'mail';
    return this.dist(p, this.post.x, this.post.z) < 1.9 ? 'post' : null;
  }
  /** Rose and Jack write as soon as they have found each other. */
  wed() { const st = this.st; if (st.wed || st.mail || !this.ui.photo?.().has('end')) return; st.wed = 1; st.mail = { who: 'rose', day: 'wed' }; this.ui.save(); }
  /** Somebody has an idea for a very special card (js/photo.js). */
  get jack() { return this.ui.photo?.().paths.find(p => p.id === 'card'); }
  label(k) { if (k === 'post' && this.jack) return this.jack.ask1; return { sock: '🧦 Pick up the sock', robin: '🐦 Give the robin some crumbs', candle: '🕯️ Light the candle', mail: '💌 Open your letter', post: '📮 Write a postcard home' }[k]; }
  act(k) { return { sock: () => this.pick(), robin: () => this.feed(), candle: () => this.light(), mail: () => this.answer(), post: () => this.card() }[k]?.(); }
  marks() {
    const st = this.st, l = [[this.post, 'np', '📮', 'Post box', 2.3, !!st.cards?.length]], s = this.spots[this.which]; if (!st.candle) l.push([{ x: this.sill[0], y: this.sill[2], z: this.sill[1] }, 'nc', '🕯️', 'A candle', 1.3, false]);
    if (st.mail && st.mail.day !== this.day) l.push([this.slot, 'nm', '💌', 'A letter for you', 2.0, false]); return l;
  }

  // ---------------------------------------------------------------- the washing line
  nualaTalk() {
    const { quiz, closeModal, toast, save, addPoints, tune, sound, easy } = this.ui, st = this.st, n = st.socks || 0, s = SOCKS[this.which];
    if (st.has) { delete st.has; delete st.hunt; st.sock = this.day; st.socks = n + 1; if (n) addPoints(tune.points_book); const first = !st.done.nuala, t = n + 1 >= 3 ? "All my socks are together again! You're the best sock detective in Dublin!" : "You found it! You're a star! Now my feet won't be cold tonight."; this.Q.finish('nuala'); save(); sound.play('right', 0.6); closeModal(); this.say(t, 'louise'); return toast(`🧦 “${t}” +${first ? tune.points_quay : tune.points_book} points`, 5200); }
    if (n >= 3 || st.sock === this.day) { const t = 'Hello, sock detective! Everything is still on the line today.'; this.say(t, 'louise'); return toast(`🧺 “${t}”`, 4200); }
    const sub = `The washing line · sock ${n + 1} of 3`, go = () => { st.hunt = 1; save(); closeModal(); toast(`🧦 Find the ${s.what}! ${s.say.split('! ').pop().split('. ').pop()}`, 6000); }, where = () => quiz({ icon: '🧦', face: '👩‍🦰', body: 'f', who: 'louise', title: 'Nuala', sub, say: s.say, hint: easy() ? s.de : '', extra: picture(this.which), ask: 'Where is the sock? Say it in your own words.', a: s.a, no: 'Listen again: ' + s.say.split('. ').pop(), key: 'sock' + n }, go);
    if (st.hunt) return where();
    quiz({ icon: '🧦', face: '👩‍🦰', body: 'f', who: 'louise', title: 'Nuala', sub, say: 'Oh no, my washing! The wind has taken one of my socks again. Have you seen it?', ask: 'You need to know more about the sock.', a: ["No, I haven't. What does it look like?", "No, I haven't. How does it look like?", "No, I didn't. What looks it like?"], no: 'Wie sieht es aus? = WHAT does it look LIKE?', key: 'sock' }, where);
  }
  pick() { const { save, sound, toast } = this.ui; this.st.has = 1; save(); sound.play('found', 0.5); toast(`🧦 You have found the ${SOCKS[this.which].what}! Take it back to Nuala at the washing line.`, 5200); }

  // ---------------------------------------------------------------- the candles
  light() {
    const { quiz, openModal, head, closeModal, save, sound, tune } = this.ui, step = k => k < 2 ? quiz({ ...CANDLE[k], icon: '🕯️', face: '👵', body: 'f', who: 'beckie', title: 'A candle in the window', sub: `Mrs Kinsella · ${k + 1} of 2`, key: 'candle' + k }, () => step(k + 1)) : (() => {
      this.st.candle = 1; this.glow = 0; this.from = [...this.sill]; this.Q.finish('candle'); save(); sound.play('found', 0.5); this.say('Look down the river! Now everybody is lighting a candle.');
      openModal(`${head('🕯️', 'The first light', 'An old Irish custom')}<div class="body"><div style="text-align:center;font-size:64px;line-height:1.2" aria-hidden="true">🕯️</div><p style="text-align:center;font-weight:800">“Look down the river! Now everybody is lighting a candle.”</p><p>For hundreds of years, people in Ireland have put a candle in the window at Christmas. In 1990, President Mary Robinson put a light in her window, too: for all the Irish people who live far away from home.</p><div class="stamp">+${tune.points_quay} points</div><div class="btnrow"><button class="btn" data-close>Look at the lights ✨</button></div></div>`); })(); step(0);
  }

  // ---------------------------------------------------------------- the robin
  /** Somebody has bought a scone: there are crumbs for a bird. */
  scone() { const first = !this.st.robins; this.st.crumbs = 3; this.ui.save(); if (first) this.hint = 1.5; }
  feed() {
    const b = this.bird, st = this.st, { sound, save, toast, addPoints, tune } = this.ui; if (!b) return; const i = 3 - st.crumbs; st.crumbs--; b.crumb = [...b.pos]; b.peck = 2.2; b.near = Math.max(0.75, 1.5 - (i + 1) * 0.3); sound.play('tap', 0.2); const last = st.crumbs === 0; let more = '';
    if (last) { b.sing = 1; const n = st.robins = (st.robins || 0) + 1; if (n === 1) { more = ` +${tune.points_quay} points`; this.Q.finish('robin'); } b.perch = 3; } save(); toast(`🐦 ${ROBIN[i]}${more}`, 6000);
  }
  /** Lands, hops, eats, sits on the shoulder of a friend, flies away. */
  fly(dt, player, still) {
    const st = this.st, p = player.pos, moved = this.last ? Math.hypot(p[0] - this.last[0], p[2] - this.last[2]) : 0; this.last = [p[0], 0, p[2]]; const calm = moved < 0.012 && !this.ui.riding(); this.wait = calm ? this.wait + (still ? 0 : dt) : 0; let b = this.bird;
    if (!b) { if (!(st.crumbs > 0) || this.wait < this.ui.tune.robin_wait) return; const g = this.Q.grid, a0 = player.yaw; for (const d of [0.5, -0.5, 0.9, -0.9, 0, 1.6, -1.6, 2.6, 3.4]) { const x = p[0] + Math.sin(a0 + d) * 1.5, z = p[2] + Math.cos(a0 + d) * 1.5; if (g.canStand(x, z, 0.15) && Math.abs(g.ground(x, z) - p[1]) < 0.2) { this.bird = { state: 'come', t: 0, a: a0 + d, from: [x + Math.sin(a0 + d) * 6, p[1] + 4.5, z + Math.cos(a0 + d) * 6], to: [x, g.ground(x, z), z], pos: [0, -50, 0], yaw: 0, hop: 0, near: 1.5, flap: 1 }; break; } } this.wait = 0; return; }
    b.t += dt; const S = this.ui.sound, toP = Math.atan2(p[0] - b.pos[0], p[2] - b.pos[2]), turn = (y, k = 8) => { const a = y - b.yaw; b.yaw += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * k); }, glide = (T, end) => { const q = Math.min(1, b.t / T), e = 1 - (1 - q) ** 2; b.pos = b.from.map((v, i) => v + (b.to[i] - v) * e); if (i3(b)) b.pos[1] += Math.sin(q * Math.PI) * 0.25; b.flap = q < 1 ? 1 : 0; if (q >= 1) end(); };
    const away = () => { const a = toP + Math.PI + 0.4; b.state = 'go'; b.t = 0; b.from = [...b.pos]; b.to = [b.pos[0] + Math.sin(a) * 9, b.pos[1] + 6, b.pos[2] + Math.cos(a) * 9]; S.chirp?.([b.pos[0], b.pos[2]], 1); };
    if (b.state === 'come') { b.yaw = b.a + Math.PI; return glide(1.5, () => { b.state = 'here'; b.t = 0; S.chirp?.([b.pos[0], b.pos[2]], 2); if (st.crumbs === 3) this.ui.toast('🐦 Shh … a robin! Stand still.', 3600); }); }
    if (b.state === 'go') { turn(Math.atan2(b.to[0] - b.from[0], b.to[2] - b.from[2]), 12); return glide(1.7, () => { this.bird = null; this.wait = 0; }); }
    if (!calm) return away();
    if (b.state === 'up') { turn(player.yaw, 6); return glide(0.7, () => { b.state = 'perch'; b.t = 0; S.chirp?.([b.pos[0], b.pos[2]], 6); }); }
    if (b.state === 'perch') { b.pos = this.shoulder(player); b.yaw = player.yaw + 0.35 + Math.sin(b.t * 1.3) * 0.25; b.flap = 0; if (b.t > 3 && !b.again) { b.again = 1; S.chirp?.([b.pos[0], b.pos[2]], 5); } if (b.t > 7) away(); return; }
    // on the ground: a hop now and then, always a little nearer to a friend
    if (b.peck > 0) { b.peck -= dt; if (b.peck <= 0) { b.crumb = null; if (b.perch) { b.state = 'up'; b.t = 0; b.from = [...b.pos]; b.to = this.shoulder(player); return; } } return; }
    if (b.hop > 0) { b.hop -= dt * 5; const g = this.Q.grid, x = b.pos[0] + Math.sin(b.yaw) * dt * 0.9, z = b.pos[2] + Math.cos(b.yaw) * dt * 0.9; if (g.canStand(x, z, 0.08) && Math.hypot(x - p[0], z - p[2]) > 0.6) { b.pos[0] = x; b.pos[2] = z; } b.pos[1] = g.ground(b.pos[0], b.pos[2]) + Math.sin(Math.max(0, b.hop) * Math.PI) * 0.06; return; }
    b.rest = (b.rest || 0) - dt; if (b.rest <= 0) { b.rest = 0.5 + this.R() * 1.6; const far = Math.hypot(p[0] - b.pos[0], p[2] - b.pos[2]); if (far > b.near) b.yaw = toP + (this.R() - 0.5) * 0.5; else b.yaw = toP + (this.R() - 0.5) * 2.4; if (far > b.near || this.R() < 0.4) b.hop = 1; if (this.R() < 0.2) S.chirp?.([b.pos[0], b.pos[2]], 2); } if (b.t > 45) away();
  }
  shoulder(player) { const s = Math.sin(player.yaw), c = Math.cos(player.yaw), k = player.scale || 1; return [player.pos[0] - c * 0.185 * k + s * 0.03, player.pos[1] + 1.465 * k, player.pos[2] + s * 0.185 * k + c * 0.03]; }

  // ---------------------------------------------------------------- the post box
  card() {
    const jack = this.jack; if (jack) return this.ui.photo().follow(jack);
    const { openModal, head, toast } = this.ui, st = this.st, l = st.cards = st.cards || []; if (l.length && l[l.length - 1][0] === this.day) return openModal(`${head('📮', 'The post box', 'Next collection: this evening')}<div class="body">${front(l[l.length - 1][2])}<p>You have already sent a postcard today. ${st.mail ? 'Maybe there will be an answer tomorrow. Look at the letter box of the hostel!' : 'Come back tomorrow!'}</p><p class="small">Post boxes in Ireland used to be red. In 1922 the new Irish state painted them green.</p><div class="btnrow"><button class="btn" data-close>OK</button></div></div>`);
    let who = 'gran', pic = l.length % PICS.length; const draw = () => openModal(`${head('📮', 'A postcard home', 'Choose a card')}<div class="body"><h3>Who is it for?</h3><div class="chips">${Object.entries(WHO).map(([k, w]) => `<button class="chip" data-w="${k}" aria-pressed="${k === who}">${w.icon} ${w.name}</button>`).join('')}</div><h3>Which picture?</h3><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px">${PICS.map(([, t], i) => `<button data-p="${i}" aria-label="${t}" aria-pressed="${i === pic}" style="border:4px solid ${i === pic ? '#1f8a4c' : 'transparent'};border-radius:14px;padding:2px;background:none;cursor:pointer">${front(i)}</button>`).join('')}</div><div class="btnrow"><button class="btn" id="nGo">✍️ Write it</button><button class="btn sec" data-close>Later</button></div></div>`, c => {
      c.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { who = b.dataset.w; draw(); }); c.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { pic = +b.dataset.p; draw(); }); c.querySelector('#nGo').onclick = () => this.write(who, pic); }); draw();
  }
  /** The place the player has visited last, as it stands in a sentence. */
  sight() { const l = Object.keys(this.ui.S().visited || {}).filter(k => SIGHTS[k]); return l.length ? SIGHTS[l[l.length - 1]].title.split(' (')[0].replace(/^The /, 'the ') : 'the river Liffey'; }
  write(who, pic) {
    const { quiz, openModal, head, esc, easy, save, sound, toast, tune, addPoints, closeModal } = this.ui, st = this.st, n = st.cards.length, X = this.sight(), W = WHO[who], text = [], sub = k => `To ${W.to} · sentence ${k}`, C1 = [
      { hint: easy() ? 'yesterday = gestern → simple past' : '', a: [`Yesterday I visited ${X}.`, `Yesterday I have visited ${X}.`, `Yesterday I was visiting to ${X}.`], no: '“Yesterday” is over, so use the simple past: I visited.' },
      ...[[{ a: ["It rained a lot, but I didn't mind.", "It rained a lot, but I didn't minded.", "It rained a lot, but I don't minded."], no: 'After “didn\'t” the verb has no ending: I didn\'t mind.', hint: easy() ? "I didn't mind = es hat mir nichts ausgemacht" : '' }], [{ a: ['I met a white cat who likes the rain.', 'I meeted a white cat who likes the rain.', 'I met a white cat which she likes the rain.'], no: 'meet – met. And: a cat WHO likes the rain.', hint: easy() ? 'meet – met' : '' }], [{ a: ['The people here are friendlier than I thought.', 'The people here are more friendly as I thought.', 'The people here are friendlier as I thought.'], no: 'Vergleich: friendlier THAN.', hint: easy() ? 'than = als' : '' }]][n % 3]];
    const send = own => { if (own) text.push(own); const all = text.join(' '); openModal(`${head('📮', 'Your postcard', `To ${W.to}`)}<div class="body">${front(pic)}<div style="background:#fbf6ea;color:#2b2a33;border-radius:12px;padding:14px 16px;margin:10px 0;font:600 17px/1.5 Georgia,serif;display:flex;gap:12px"><div style="flex:1;white-space:pre-wrap">${esc(`Dear ${W.to === 'my friend' ? 'friend' : W.to},\n${all}\nSee you soon!\n${this.c.name}`)}</div><div aria-hidden="true" style="width:54px;height:64px;flex:none;border:3px dotted #1f8a4c;display:grid;place-items:center;font-size:30px;background:#e2f0e2">🐦</div></div><div class="btnrow"><button class="btn" id="nSend">📮 Post it</button></div></div>`, c => { c.querySelector('#nSend').onclick = () => { st.cards.push([this.day, who, pic, all]); st.cards = st.cards.slice(-8); st.mail = { who, day: this.day }; const first = !st.done.card; if (!first) addPoints(tune.points_book); this.Q.finish('card'); save(); sound.play('door', 0.4); closeModal(); toast(`📮 Plop! Your card is on its way. Maybe there will be an answer tomorrow. +${first ? tune.points_quay : tune.points_book} points`, 5200); }; }); };
    const own = () => openModal(`${head('✍️', 'One sentence of your own', `To ${W.to}`)}<div class="body"><p>${esc(text.join(' '))} …</p><p class="small">What did you eat? Who did you meet? What was funny?</p><textarea id="nTxt" rows="3" maxlength="240" style="width:100%" aria-label="Your own sentence"></textarea><p class="fb" aria-live="polite"></p><div class="btnrow"><button class="btn" id="nOk">Finished ✓</button></div></div>`, c => { c.querySelector('#nOk').onclick = () => { const t = c.querySelector('#nTxt').value.trim(); if (t.split(/\s+/).filter(Boolean).length < 4) { c.querySelector('.fb').textContent = 'Write a little more, please: at least four words.'; return; } send(t); }; });
    const step = k => k === C1.length ? easy() ? send() : own() : quiz({ ...C1[k], icon: '✍️', face: '📝', body: 'f', title: 'A postcard home', sub: sub(k + 1), say: `Dear ${W.to === 'my friend' ? 'friend' : W.to}, ${text.join(' ')} …`, mute: 1, ask: 'Which sentence is right?', key: 'card' + n + k }, () => { text.push(C1[k].a[0]); step(k + 1); }); step(0);
  }
  answer() {
    const { quiz, esc, easy, save, sound, closeModal, toast, tune, addPoints } = this.ui, st = this.st, w = WHO[st.mail.who] || WHO.gran, t = w.reply(this.c.name); sound.play('found', 0.4);
    quiz({ icon: '💌', face: w.icon, body: 'f', ...(w.who ? { who: w.who } : { mute: 1 }), title: 'A letter for you!', sub: `From ${w.name}`, say: t, ask: w.q, a: w.a, no: w.no, key: 'mail' + (st.replies || 0) }, () => { delete st.mail; st.replies = (st.replies || 0) + 1; addPoints(tune.points_book); save(); closeModal(); toast(`💌 You put the letter under your pillow. +${tune.points_book} points`, 4200); });
  }

  // ---------------------------------------------------------------- tea
  tea() {
    const { quiz, openModal, head, closeModal, save, easy, tune } = this.ui, st = this.st; this.sit(true);
    if (st.tea) { const t = "Sit down, love! There's always tea in the pot for you."; this.say(t); return openModal(`${head('🫖', 'Tea with Mrs Kinsella', 'At her small table')}<div class="body"><div class="tour"><div class="av">👵</div><div class="bubble"><span>“${t}”</span></div></div><p>You sit together and watch the river. The tea is hot, the scones are warm, and nobody is in a hurry.</p><p class="small">🧁 She gives you a scone to take with you. Somebody small would like the crumbs …</p><div class="btnrow"><button class="btn" id="nBye">Thank you for the tea!</button></div></div>`, c => { c.querySelector('#nBye').onclick = () => { this.scone(); closeModal(); }; }); }
    const end = () => { st.tea = 1; this.Q.finish('tea'); this.scone(); const t = "I knitted this for you. It's a little woolly hat for your teapot!"; this.say(t); openModal(`${head('🫖', 'A present', 'From Mrs Kinsella')}<div class="body"><div class="tour"><div class="av">👵</div><div class="bubble"><span>“${t}”</span></div></div>${teapot()}<p>In English it is called a <b>tea cosy</b>. The word “cosy” means <i>gemütlich</i>. It now stands in the window of the hostel.</p><div class="stamp">+${tune.points_quay} points</div><div class="btnrow"><button class="btn" data-close>Thank you so much!</button></div></div>`); };
    const step = k => k === TEA.length ? end() : quiz({ ...TEA[k], hint: easy() ? TEA[k].de : '', icon: '🫖', face: '👵', body: 'f', who: 'beckie', title: 'Tea with Mrs Kinsella', sub: `${k + 1} of ${TEA.length}`, key: 'tea' + k }, () => step(k + 1)); step(0);
  }
  /** Both sit down at the table, or get up again. */
  sit(on) {
    const p = this.p, a = this.Q.people.lady, T = this.table; if (!p || on === !!this.seated) return;
    if (on) { this.seated = { p: [...p.pos], yaw: p.yaw, a: a && [...a.pos], ay: a?.yaw }; const S = (o, s) => { o.pos[0] = T.x + s * (0.72 - 0.28); o.pos[2] = T.z; o.pos[1] = T.y + 0.03; o.yaw = -s * Math.PI / 2; o.play('sit', 0.15); }; S(p, 1); if (a) S(a, -1); }
    else { const s = this.seated; this.seated = null; p.pos.splice(0, 3, ...s.p); p.yaw = s.yaw; p.play('idle', 0.2); if (a) { a.pos = s.a; a.yaw = s.ay; a.play('idle', 0.2); } }
  }

  update(dt, player, still) {
    const Q = this.Q, st = this.st, p = player.pos, { toast, warm, save } = this.ui; this.t += dt; this.p = player; this.tuesday.update(dt, p, still);
    if (this.seated) { if (!still) this.sit(false); else { player.play('sit'); Q.people.lady?.play('sit'); } }
    if (this.dist(p, this.sill[0], this.sill[1]) < 18) warm('nook'); if (st.candle) this.glow += dt; if (this.hint > 0 && !still && (this.hint -= dt) <= 0) toast('🧁 You keep some crumbs of your scone. Go outside, stand still and wait …', 5200);
    this.wed(); if (st.crumbs > 0 || this.bird) this.fly(dt, player, still); if (st.mail && st.mail.day !== this.day && !still && this.told !== st.mail.day && this.dist(p, this.slot.x, this.slot.z) < 60) { this.told = st.mail.day; toast('💌 There is a letter for you in the letter box of the hostel!', 5200); }
    if (st.hunt && !still) { const s = this.spots[this.which], d = this.dist(p, s[0], s[1]); if (d < 6 && this.lost && !this.saw) { this.saw = 1; toast('👀 Something colourful is lying there …', 3000); } if (d > 20) this.saw = 0; }
  }
  /** Does this group of windows shine already? The light goes from house to house. */
  lit(g) { return !!this.st.candle && (!this.from || this.glow > 0.6 + Math.abs(g.x - this.from[0]) / 45); }
  /** Where the flames are, for the soft light around them (particles.js). */
  get glows() { if (!this.Q.ui || !this.st.candle) return []; const l = this.windows.filter(g => this.lit(g)); if (this.known?.n !== l.length) this.known = { n: l.length, at: [[this.sill[0], this.sill[2] + 0.45, this.sill[1]], ...l.flatMap(g => g.at)] }; return this.known.at; }
  /** One piece on the line, swinging in the wind; u = place along the line. */
  hang(mesh, x, i) { const l = this.line, h = (x - l.x0) / (l.x1 - l.x0), y = l.y - hang(h) * 0.42, a = 0.1 + Math.sin(this.t * 1.7 + i * 0.7) * 0.13 + Math.sin(this.t * 3.1 + i * 1.9) * 0.05; m4.fromRT(M4, [Math.sin(a / 2), 0, 0, Math.cos(a / 2)], [x, y, l.z]); this.Q.r.drawMesh(mesh, M4); }
  draw(cam, reach) {
    const Q = this.Q, M = this.mesh, st = this.st, on = (o, r) => Math.hypot(o.x - cam[0], o.z - cam[2]) < Math.min(r, reach), it = (m, o, k = 1) => Q.put(m, o.x, o.y, o.z, o.yaw, k), l = this.line, mid = (l.x0 + l.x1) / 2;
    if (Math.hypot(mid - cam[0], l.z - cam[2]) < Math.min(95, reach)) { Q.put(M.rope, mid, 0, l.z, 0); const w = l.x1 - l.x0; CLOTHES.forEach((_, i) => this.hang(M.cloth[i], l.x0 + w * (0.09 + i * 0.105), i)); for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) if (!k || (st.socks || 0) > i) this.hang(M.sock[i], l.x0 + w * (0.735 + i * 0.07 + k * 0.025), 9 + i * 2 + k); }
    if (on(this.basket, 45)) it(M.basket, this.basket); if (on(this.post, 80)) it(M.post, this.post); if (on(this.slot, 45)) { it(M.slot, this.slot); if (st.mail && st.mail.day !== this.day) it(M.mail, this.slot); }
    if (this.lost) { const [x, z, y] = this.spots[this.which]; if (Math.hypot(x - cam[0], z - cam[2]) < Math.min(40, reach)) { m4.fromRT(M4, [Math.SQRT1_2, 0, 0, Math.SQRT1_2], [x, y + 0.045, z - 0.15]); Q.r.drawMesh(M.sock[this.which], M4); } }
    const s = this.sill, by = this.sill[2]; if (Math.hypot(s[0] - cam[0], s[1] - cam[2]) < Math.min(70, reach)) { Q.put(M.candle, s[0], by, s[1], 0, 1.5); if (st.candle) Q.put(M.flame, s[0], by, s[1], 0, 1.5, 1.5 + Math.sin(this.t * 11) * 0.08); }
    for (const g of this.windows) { if (Math.hypot(g.x - cam[0], g.z - cam[2]) > Math.min(130, reach + 25)) continue; Q.put(g.wax, g.x, 0, g.z, 0); if (this.lit(g)) Q.put(g.fire, g.x, 0, g.z, 0); }
    if (((st.bloom || 0) > 2 || this.tuesday.on) && on(this.table, 60)) it(M.table, this.table); if (on(this.table, 60)) this.tuesday.draw(); if (st.tea && on(Q.bay, 45)) { const q = Q.at(Q.bay, 0.44, 0.97); Q.put(M.pot, q[0], Q.bay.y + 0.655, q[1], Q.bay.yaw + 0.4); }
    const b = this.bird; if (b && reach > 30) { const dip = b.peck > 0 ? Math.max(0, Math.sin(this.t * 13)) * 0.75 : 0, sy = Math.sin(b.yaw / 2), cy = Math.cos(b.yaw / 2), sx = Math.sin(dip / 2), cx = Math.cos(dip / 2); m4.fromRT(M4, [sx * cy, cx * sy, -sx * sy, cx * cy], b.pos); Q.r.drawMesh(M.robin, M4); const f = b.flap ? Math.sin(this.t * 42) * 0.9 : 0; for (const [i, w] of M.wing.entries()) { const e = i ? 1 : -1, a = b.flap ? e * (0.3 + f) : e * -1.25, c = Math.cos(b.yaw), s2 = Math.sin(b.yaw), qz = Math.sin(a / 2), qw = Math.cos(a / 2); m4.fromRT(M4, [qz * sy, qw * sy, qz * cy, qw * cy], [b.pos[0] + e * 0.032 * c, b.pos[1] + 0.085, b.pos[2] - e * 0.032 * s2]); Q.r.drawMesh(w, M4); } if (b.crumb) Q.put(M.crumb, b.crumb[0] + Math.sin(b.yaw) * 0.09, b.crumb[1], b.crumb[2] + Math.cos(b.yaw) * 0.09, 0); }
  }
  rope(b) { const l = this.line, n = 16, w = l.x1 - l.x0, p = i => [-w / 2 + w * i / n, l.y - hang(i / n) * 0.42, 0]; for (let i = 0; i < n; i++) rod(b, p(i), p(i + 1), 0.012, C('#e9e2d0')); for (const s of [-1, 1]) { b.block(s * w / 2 - s * 0.05, 0, 0.12, 0.12, l.y - 0.09, l.y + 0.09, 0, L.white, C('#2b2f33', 0.5)); } }
}
const i3 = b => b.state === 'up';

// ---------------------------------------------------------------- pictures on the cards
const picture = i => { const s = SOCKS[i], m = { stripes: '<path d="M58 34h44M58 52h44M58 70h44" stroke="#f6f2e8" stroke-width="8"/>', heart: '<path d="M80 74 62 54a10 10 0 0 1 18-10 10 10 0 0 1 18 10z" fill="#f6f2e8"/>', dots: [[70, 36], [90, 48], [70, 62], [92, 76], [74, 90], [104, 100], [124, 108]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#f6f2e8"/>`).join('') }[s.mark]; return `<svg viewBox="0 0 190 136" role="img" aria-label="A ${s.what}" style="height:120px;display:block;margin:6px auto"><path d="M58 12h44v66l36 18a18 18 0 0 1-8 34H86a28 28 0 0 1-28-28z" fill="${s.col}"/>${m}<path d="M55 8h50v14H55z" fill="#f6f2e8"/></svg>`; };
const front = i => { const k = PICS[i][0], art = { bridge: '<path d="M0 0h300v170H0z" fill="#f3b98a"/><path d="M0 110h300v60H0z" fill="#3f6f7c"/><path d="M0 116q150-92 300 0" fill="none" stroke="#fff" stroke-width="9"/><path d="M0 96q150-92 300 0" fill="none" stroke="#fff" stroke-width="4"/>' + Array.from({ length: 19 }, (_, j) => { const x = 8 + j * 15.8, y = 116 - 46 * (1 - ((x - 150) / 150) ** 2); return `<path d="M${x} ${y}v-20" stroke="#fff" stroke-width="2.5"/>`; }).join('') + [60, 150, 240].map(x => `<circle cx="${x}" cy="${x === 150 ? 38 : 56}" r="7" fill="#ffe08a"/>`).join(''), door: '<path d="M0 0h300v170H0z" fill="#a4553c"/><path d="M104 170V60a46 46 0 0 1 92 0v110z" fill="#fff"/><path d="M114 60a36 36 0 0 1 72 0z" fill="#ffe3ac"/><path d="M150 60V24M150 60l-26-26M150 60l26-26" stroke="#fff" stroke-width="4"/><path d="M114 66h72v104h-72z" fill="#b3202a"/><path d="M122 76h25v34h-25zM153 76h25v34h-25zM122 118h25v44h-25zM153 118h25v44h-25z" fill="#8f1720"/><circle cx="150" cy="92" r="6" fill="#e7b94f"/>', robin: '<path d="M0 0h300v170H0z" fill="#b9d4de"/><path d="M0 138q80-22 160-6t140-8v46H0z" fill="#fff"/><path d="M196 74l48 16-46 10z" fill="#5f4630"/><ellipse cx="162" cy="84" rx="48" ry="40" fill="#7a5a3c"/><ellipse cx="140" cy="82" rx="30" ry="32" fill="#e0622a"/><ellipse cx="152" cy="112" rx="28" ry="14" fill="#f4eee0"/><circle cx="134" cy="58" r="5" fill="#1c1713"/><path d="M112 64l-16 5 16 6z" fill="#3a2f26"/><path d="M150 122v18M168 122v18" stroke="#5b3d28" stroke-width="4"/>', cat: '<path d="M0 0h300v170H0z" fill="#27465a"/><path d="M50 16h200v126H50z" fill="#ffdf9e"/><path d="M50 16h200v126H50zM150 16v126" fill="none" stroke="#1d2b33" stroke-width="8"/><path d="M36 140h228v14H36z" fill="#7c5434"/><path d="M112 140q-8-58 38-58t38 58z" fill="#f6f1e6"/><circle cx="150" cy="74" r="25" fill="#f6f1e6"/><path d="M128 62l2-25 19 15zM172 62l-2-25-19 15z" fill="#d08a48"/><circle cx="141" cy="72" r="4" fill="#2a2a1c"/><circle cx="159" cy="72" r="4" fill="#2a2a1c"/><path d="M146 81h8l-4 5z" fill="#d98f8f"/>' }[k]; return `<svg viewBox="0 0 300 200" role="img" aria-label="${PICS[i][1]}" style="width:100%;max-width:360px;display:block;margin:0 auto;border-radius:10px;background:#fff"><g>${art}</g><text x="150" y="191" text-anchor="middle" font-family="Georgia,serif" font-size="15" font-weight="700" fill="#1f4d3c">Greetings from Dublin</text></svg>`; };
const teapot = () => '<svg viewBox="0 0 220 130" role="img" aria-label="A teapot with a woolly hat" style="height:130px;display:block;margin:4px auto"><path d="M52 84Q26 78 20 56" fill="none" stroke="#efe6d2" stroke-width="11" stroke-linecap="round"/><path d="M166 62q34 0 28 24t-34 20" fill="none" stroke="#efe6d2" stroke-width="10"/><ellipse cx="110" cy="112" rx="58" ry="14" fill="#efe6d2"/><path d="M50 108q-4-78 60-80 64 2 60 80z" fill="#2f7a55"/><path d="M52 92q58 14 116 0M54 74q56 14 112 0M66 54q44 11 88 0" fill="none" stroke="#f3e9cf" stroke-width="7" stroke-dasharray="8 6"/><circle cx="110" cy="22" r="15" fill="#d8422f"/></svg>';

// ---------------------------------------------------------------- the shapes
/** Two pegs and a piece of cloth that hangs from y = 0; w wide, h long. */
const pegs = (b, w) => { for (const s of [-1, 1]) b.block(s * (w / 2 - 0.05), 0.012, 0.018, 0.03, -0.055, 0.035, 0, L.white, C('#c99a5a')); }, sheet = (b, x, w, y0, y1, col) => b.block(x, 0, w, 0.014, y0, y1, 0, L.white, C(col));
const CLOTHES = [
  b => { pegs(b, 0.7); sheet(b, 0, 0.8, -1.05, 0, '#f3efe4'); for (const x of [-0.3, 0.3]) sheet(b, x, 0.05, -1.052, 0.001, '#b3262e'); for (const y of [-0.95, -0.85]) b.block(0, 0, 0.802, 0.016, y, y + 0.03, 0, L.white, C('#b3262e')); }, // a tea towel, very large
  b => { pegs(b, 0.5); for (const [x, y0] of [[0, -0.78]]) sheet(b, x, 0.56, y0, 0, '#e9e1cd'); for (const s of [-1, 1]) { b.block(s * 0.36, 0, 0.17, 0.02, -0.62, -0.02, 0, L.white, C('#e9e1cd')); b.block(s * 0.36, 0, 0.19, 0.03, -0.68, -0.6, 0, L.white, C('#d9cfb6')); } b.block(0, 0, 0.58, 0.03, -0.84, -0.76, 0, L.white, C('#d9cfb6')); for (const x of [-0.16, 0, 0.16]) for (let k = 0; k < 7; k++) for (const s of [-1, 1]) egg(b, [x + (k % 2 ? 0.02 : -0.02), -0.1 - k * 0.095, s * 0.012], [0.028, 0.05, 0.014], C('#f6f0df'), 6, 4); }, // an Aran jumper
  b => { pegs(b, 0.34); for (const s of [-1, 1]) b.block(s * 0.11, 0, 0.19, 0.02, -1.0, -0.2, 0, L.white, C('#34507a')); b.block(0, 0, 0.42, 0.024, -0.26, 0, 0, L.white, C('#34507a')); },
  b => { pegs(b, 0.44); sheet(b, 0, 0.5, -0.66, 0, '#1f8a4c'); for (const s of [-1, 1]) sheet(b, s * 0.33, 0.18, -0.28, 0, '#1f8a4c'); b.block(0, 0, 0.502, 0.018, -0.4, -0.28, 0, L.white, C('#f2c21c')); }, // a green jersey
  b => { pegs(b, 0.8); const c = ['#d98a3a', '#f3efe4', '#5a8f8a']; for (let i = 0; i < 9; i++) sheet(b, -0.4 + i * 0.1, 0.1, -1.2, 0, c[i % 3]); }, // a blanket
  b => { pegs(b, 0.3); sheet(b, 0, 0.36, -0.5, 0, '#e58a9a'); b.block(0, 0, 0.5, 0.02, -0.62, -0.42, 0, L.white, C('#e58a9a')); b.block(0, 0, 0.62, 0.018, -0.78, -0.6, 0, L.white, C('#ee9fae')); }]; // a small dress
/** Hangs from its open end at y = 0, the foot points to +x. */
export function sock(b, s) {
  const c = C(s.col), w = C(s.two), n = 8; b.block(0, 0.012, 0.018, 0.03, -0.05, 0.03, 0, L.white, C('#c99a5a')); for (let i = 0; i < n; i++) egg(b, [0, -0.03 - i * 0.034, 0], [0.056, 0.03, 0.03], i === 0 || s.mark === 'stripes' && i % 2 ? w : c, 10, 6); for (let i = 0; i < 5; i++) egg(b, [0.012 + i * 0.032, -0.29 - i * 0.004, 0], [0.034, 0.05, 0.03], s.mark === 'stripes' && i % 2 ? w : i === 4 || i === 0 ? w : c, 10, 6);
  if (s.mark === 'dots') for (const [x, y] of [[-0.025, -0.08], [0.025, -0.12], [-0.02, -0.165], [0.025, -0.21], [-0.01, -0.25], [0.075, -0.28], [0.11, -0.31]]) for (const z of [-1, 1]) egg(b, [x, y, z * 0.028], [0.012, 0.012, 0.006], w, 7, 4);
  if (s.mark === 'heart') for (const z of [-1, 1]) { for (const e of [-1, 1]) egg(b, [e * 0.013, -0.13, z * 0.027], [0.018, 0.018, 0.008], w, 8, 5); b.tri(...(z > 0 ? [[-0.03, -0.136, 0.034], [0, -0.18, 0.031], [0.03, -0.136, 0.034]] : [[0.03, -0.136, -0.034], [0, -0.18, -0.031], [-0.03, -0.136, -0.034]]), [[0, 0], [1, 0], [1, 1]], L.white, w); }
}
function basket(b) { const w = C('#b98a52'), d = C('#99703e'), n = 14, P = (a, r, y) => [Math.cos(a) * r * 1.3, y, Math.sin(a) * r]; for (let k = 0; k < 6; k++) for (let i = 0; i < n; i++) rod(b, P(i / n * 6.2832, 0.17 + k * 0.008, 0.03 + k * 0.05), P((i + 1) / n * 6.2832, 0.17 + k * 0.008, 0.03 + k * 0.05), 0.027, (i + k) % 2 ? w : d); const R = rng(3); for (let i = 0; i < 9; i++) egg(b, [(R() - 0.5) * 0.3, 0.24 + R() * 0.07, (R() - 0.5) * 0.18], [0.1, 0.05, 0.08], C(['#f3efe4', '#d98a3a', '#5a8f8a', '#e58a9a'][i % 4]), 9, 5); }
/** An Irish post box: a green pillar with a cap, a slot and gold letters. */
function pillar(b) {
  const g = C('#14613a', 0.45), d = C('#0e4629', 0.4), gold = C('#d9b45a', 0.7), k = 28, ring = (r0, y0, r1, y1, c) => b.cyl(0, 0, y0, y1, r0, r1, k, L.white, c); ring(0.27, 0, 0.27, 0.16, d); ring(0.235, 0.16, 0.235, 1.36, g); ring(0.25, 1.33, 0.27, 1.39, g); ring(0.29, 1.39, 0.29, 1.45, g); egg(b, [0, 1.45, 0], [0.285, 0.11, 0.285], g, 24, 8); ring(0.242, 0.2, 0.242, 0.225, gold); ring(0.242, 1.29, 0.242, 1.305, gold);
  b.block(0, 0.215, 0.27, 0.05, 1.1, 1.2, 0, L.white, d); b.block(0, 0.242, 0.21, 0.006, 1.135, 1.165, 0, L.white, C('#0a0f0c')); b.block(0, 0.215, 0.29, 0.06, 1.2, 1.22, 0, L.white, g); // the slot under its small roof
  b.block(0, 0.222, 0.17, 0.03, 0.82, 1.02, 0, L.white, C('#f4efe0')); for (let i = 0; i < 5; i++) b.block(0, 0.239, 0.12 - (i % 2) * 0.03, 0.003, 0.99 - i * 0.034, 0.998 - i * 0.034, 0, L.white, C('#27463a')); // when it is emptied
  for (const [x, y, w, h] of [[-0.07, 0.62, 0.016, 0.13], [-0.047, 0.735, 0.062, 0.015], [-0.047, 0.675, 0.062, 0.015], [-0.023, 0.675, 0.016, 0.075], [0.05, 0.62, 0.016, 0.13], [0.05, 0.735, 0.085, 0.015]]) b.block(x, 0.232, w, 0.012, y, y + h, 0, L.white, gold); b.block(0, 0.225, 0.3, 0.03, 0.28, 0.285, 0, L.white, d); egg(b, [0.13, 0.55, 0.2], [0.014, 0.014, 0.012], gold, 7, 5);
}
/** A brass letter box on the wall. */
function slot(b) { const m = C('#c9a24a', 0.75), d = C('#8a6d2c', 0.6); b.block(0, 0.06, 0.32, 0.12, 1.02, 1.36, 0, L.white, m); b.block(0, 0.075, 0.36, 0.17, 1.36, 1.385, 0, L.white, d); b.block(0, 0.123, 0.22, 0.006, 1.29, 1.315, 0, L.white, C('#1b160c')); b.block(0, 0.124, 0.16, 0.006, 1.1, 1.2, 0, L.white, C('#f4efe0')); b.block(0, 0.129, 0.1, 0.003, 1.145, 1.155, 0, L.white, C('#4a3a2c')); }
/** A candle on a sill, k = how large. */
function candle(b, k = 1, x = 0, y = 0, z = 0) { b.cyl(x, z, y, y + 0.02 * k, 0.055 * k, 0.06 * k, 8, L.white, C('#c9a24a', 0.6)); b.cyl(x, z, y + 0.02 * k, y + 0.19 * k, 0.024 * k, 0.022 * k, 8, L.white, C('#fbf4e2')); }
function flame(b, k = 1, x = 0, y = 0, z = 0) { egg(b, [x, y + 0.235 * k, z], [0.019 * k, 0.048 * k, 0.019 * k], FLAME, 8, 7); }
/** A small round table for two, with two chairs, a teapot, cups and scones. */
function table(b) {
  const iron = C('#2b3b36', 0.4), white = C('#f6f2e8', 0.4), blue = C('#3b6ea5', 0.4), wood = C('#8a6038', 0.2); b.cyl(0, 0, 0.68, 0.71, 0.36, 0.36, 24, L.white, wood); b.cyl(0, 0, 0.705, 0.712, 0.37, 0.37, 24, L.white, C('#efe6d2')); b.cyl(0, 0, 0.03, 0.68, 0.03, 0.025, 10, L.white, iron); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; rod(b, [0, 0.12, 0], [Math.cos(a) * 0.26, 0.015, Math.sin(a) * 0.26], 0.017, iron); }
  for (const s of [-1, 1]) { const x = s * 0.72; b.block(x, 0, 0.4, 0.4, 0.42, 0.455, 0, L.white, wood); b.block(x, 0, 0.36, 0.36, 0.455, 0.485, 0, L.white, C('#a33a3a')); for (const e of [-1, 1]) for (const f of [-1, 1]) rod(b, [x + e * 0.17, 0, f * 0.17], [x + e * 0.17, f && e === s ? 0.95 : 0.43, f * 0.17], 0.016, iron); for (const y of [0.68, 0.8, 0.92]) rod(b, [x + s * 0.17, y, -0.17], [x + s * 0.17, y, 0.17], 0.016, wood); }
  const y = 0.712; egg(b, [0, y + 0.075, -0.06], [0.085, 0.075, 0.08], blue, 14, 9); egg(b, [0, y + 0.152, -0.06], [0.04, 0.014, 0.04], blue, 10, 5); egg(b, [0, y + 0.172, -0.06], [0.013, 0.013, 0.013], white, 7, 5); rod(b, [0.07, y + 0.06, -0.06], [0.15, y + 0.13, -0.06], 0.014, blue); let q = [-0.07, y + 0.11, -0.06]; for (let i = 1; i < 7; i++) { const a = i / 6 * Math.PI, p = [-0.07 - Math.sin(a) * 0.055, y + 0.11 - i * 0.012, -0.06]; rod(b, q, p, 0.009, blue); q = p; }
  for (const s of [-1, 1]) { const x = s * 0.22, z = 0.07; b.cyl(x, z, y, y + 0.01, 0.065, 0.07, 14, L.white, white); b.cyl(x, z, y + 0.01, y + 0.07, 0.026, 0.04, 14, L.white, white); b.cyl(x, z, y + 0.062, y + 0.066, 0.036, 0.036, 12, L.white, C('#a9683a')); rod(b, [x + 0.038, y + 0.055, z], [x + 0.06, y + 0.035, z], 0.006, white); }
  b.cyl(0, 0.2, y, y + 0.012, 0.09, 0.1, 16, L.white, white); for (const [x, z] of [[-0.04, 0.19], [0.045, 0.185], [0, 0.24]]) { egg(b, [x, y + 0.035, z], [0.038, 0.026, 0.038], C('#d9a45c'), 9, 6); egg(b, [x, y + 0.052, z], [0.03, 0.012, 0.03], C('#a9622f'), 8, 4); } b.cyl(0.02, -0.24, y, y + 0.06, 0.026, 0.03, 10, L.white, white);
}
/** The teapot with its woolly hat, on the window sill. */
function cosyPot(b) { const g = '#2f7a55', w = '#f3e9cf', white = C('#efe6d2', 0.4); egg(b, [0, 0.03, 0], [0.066, 0.03, 0.066], white, 12, 6); rod(b, [0.05, 0.04, 0], [0.115, 0.09, 0], 0.011, white); rod(b, [-0.055, 0.1, 0], [-0.095, 0.075, 0], 0.008, white); rod(b, [-0.095, 0.075, 0], [-0.058, 0.035, 0], 0.008, white); for (let i = 0; i < 7; i++) { const r = 0.074 * Math.cos(i * 0.19), y = 0.035 + i * 0.016; egg(b, [0, y, 0], [r, 0.014, r], C(i % 2 ? w : g), 14, 5); } egg(b, [0, 0.158, 0], [0.026, 0.026, 0.026], C('#d8422f'), 9, 7); }
/** A robin as it stands; it looks along +z. */
function robin(b) { const k = C('#6f5539'), r = C('#dd5a22'), w = C('#efe8d8'), d = C('#1c1713', 0.6), leg = C('#5b3d28'); egg(b, [0, 0.075, -0.005], [0.042, 0.042, 0.052], k, 12, 9); egg(b, [0, 0.058, 0.008], [0.036, 0.03, 0.043], w, 10, 7); egg(b, [0, 0.082, 0.024], [0.037, 0.037, 0.036], r, 12, 8); egg(b, [0, 0.115, 0.022], [0.029, 0.028, 0.03], k, 12, 8); egg(b, [0, 0.108, 0.034], [0.0265, 0.025, 0.0235], r, 10, 8); for (const s of [-1, 1]) { egg(b, [s * 0.021, 0.121, 0.041], [0.0055, 0.0055, 0.005], d, 7, 5); rod(b, [s * 0.014, 0.045, 0], [s * 0.016, 0.003, 0.006], 0.0028, leg); for (const e of [-0.008, 0.002, 0.012]) rod(b, [s * 0.016, 0.003, 0.004], [s * 0.016 + e, 0.002, 0.022], 0.002, leg); } rod(b, [0, 0.112, 0.055], [0, 0.109, 0.073], 0.0042, d); b.block(0, -0.075, 0.026, 0.06, 0.082, 0.09, 0, L.white, C('#5b4429')); }
function wing(b, s) { const k = C('#5f4830'); egg(b, [s * 0.026, 0, -0.012], [0.032, 0.006, 0.03], k, 8, 4); egg(b, [s * 0.05, 0, -0.022], [0.026, 0.005, 0.022], C('#4f3b26'), 8, 4); }
