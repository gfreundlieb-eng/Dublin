// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Small things to take home from Howth: Skipper the harbour cat who walks after the player as far as the chip shop, a knot
// that a fisherman teaches, a postcard that hangs in the hostel afterwards, and the ride home on the DART with Sophie
// asleep at the window. S.trips = { ..., cat: 1, knot: 1, card: [picture, text], rug: 1 }. The rest of the trips: trips.js.
import { catBody, catHead, catLeg, catTail, poseCat } from './quays.js';
import { Builder, C } from './builder.js';
import { L } from './textures.js';
import { Ride } from './ride.js';
import { CARDS, cardURL, STOPS } from './rideart.js';

export const SAID = { teach: 'Watch the rabbit! It comes out of the hole, runs round the tree, and goes back down the hole.', pull: 'Now pull! Fair play to you. That knot would hold a ship.', sleep: 'Five more minutes, please.', wake: 'Are we there already? You are so good to me.', next: n => `The next station is ${n}.`, end: 'This is Connolly. All change, please.' };
const TABLE = [-59.7, -8.2], GREY = { fur: '#77736c', patch: '#4c4945', soft: '#f3efe6', ear: '#5c5852' };
const turn = a => Math.atan2(Math.sin(a), Math.cos(a));

/** Skipper: waits at the quay, walks behind the player, sits down in front of the chip shop, and stays there once fed. */
export class HarbourCat {
  constructor(r, grid, fed) { const mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; }; this.mesh = { body: mesh(b => catBody(b, GREY)), head: mesh(b => catHead(b, GREY)), leg: mesh(b => catLeg(b, GREY)), tail: mesh(b => catTail(b, GREY)) }; this.all = Object.values(this.mesh); this.grid = grid; this.c = { pos: [0, 0, 0], yaw: 2, v: 0, step: 0, sit: 1, trail: [], idle: 0 }; this.t = 0; this.put(fed ? TABLE : [-73, 6.4]); this.mode = fed ? 'home' : 'wait'; }
  put([x, z]) { const [a, b] = this.grid.nearestWalkable(x, z, 4); this.c.pos = [a, this.grid.ground(a, b), b]; this.c.trail = []; }
  /** Returns what has just happened: 'up' she gets up, 'shop' she has reached the chip shop. */
  update(dt, p) {
    const c = this.c, T = c.trail, far = Math.hypot(p[0] - c.pos[0], p[2] - c.pos[2]), shop = (x, z) => Math.hypot(x - TABLE[0], z - TABLE[1]); let goal = null, want = 0, said = null; this.t += dt;
    if (this.mode === 'wait' && far < 5) { this.mode = 'walk'; c.trail = []; said = 'up'; }
    if (this.mode === 'walk') { const l = T[T.length - 1]; if (!l || Math.hypot(l[0] - p[0], l[1] - p[2]) > 0.4) T.push([p[0], p[2]]); while (T.length > 1 && Math.hypot(T[0][0] - c.pos[0], T[0][1] - c.pos[2]) < 0.4) T.shift(); if (far > 1.9) { goal = T[0]; want = Math.min(7, 1 + (far - 1.4) * 2.2); c.idle = 0; } else c.idle += dt; if (far > 34 || p[0] > 22) { this.put(TABLE); this.mode = 'beg'; } else if (shop(c.pos[0], c.pos[2]) < 4.5) { this.mode = 'beg'; said = 'shop'; } }
    if (this.mode === 'beg' && shop(c.pos[0], c.pos[2]) > 0.5) { goal = TABLE; want = 1.6; c.idle = 0; } else if (this.mode !== 'walk') c.idle += dt;
    const sit = !goal && c.idle > 1.2 ? 1 : 0; if (goal && c.sit > 0.4) want = 0; c.v += (want - c.v) * Math.min(1, dt * 6); c.sit += (sit - c.sit) * Math.min(1, dt * 5); let face = far < 6 && c.sit > 0.3 ? Math.atan2(p[0] - c.pos[0], p[2] - c.pos[2]) : null;
    if (goal && c.v > 0.05) { const x = goal[0] - c.pos[0], z = goal[1] - c.pos[2], q = Math.hypot(x, z) || 1, s = Math.min(q, c.v * dt); c.pos[0] += x / q * s; c.pos[2] += z / q * s; face = Math.atan2(x, z); }
    if (face !== null) c.yaw += turn(face - c.yaw) * Math.min(1, dt * 8); c.pos[1] += (this.grid.ground(c.pos[0], c.pos[2]) - c.pos[1]) * Math.min(1, dt * 14); c.step += dt * (3 + c.v * 3.4); return said;
  }
  draw(r, cam) { if (Math.hypot(this.c.pos[0] - cam[0], this.c.pos[2] - cam[2]) < 45) poseCat(r, this.mesh, this.c, this.t); }
}

// ---------------------------------------------------------------- the rope of the bowline, five pictures
const rope = s => {
  const line = (d, w = 11) => `<path d="${d}" fill="none" stroke="#5a4020" stroke-width="${w + 5}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#e3c17e" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#b98f4a" stroke-width="2.4" stroke-dasharray="3 9"/>`, bunny = (x, y) => `<text x="${x}" y="${y}" font-size="30" text-anchor="middle">🐇</text>`;
  const tree = line('M150 4V84'), big = end => line(`M126 104C96 122 66 160 92 192C122 222 206 218 218 176${end}`), top = line('M150 84C150 74 172 76 176 96'), low = line('M126 104C128 126 172 130 176 96'); let art;
  if (s === 0) art = tree + line('M150 84C132 84 124 92 126 104') + big('C224 158 222 146 216 134') + low + top + bunny(214, 132);
  if (s === 1) art = tree + line('M150 84C132 84 124 92 126 104') + big('C224 140 170 146 158 104C156 90 172 70 184 56') + low + bunny(188, 54);
  if (s === 2) art = line('M158 104C156 88 186 74 184 50C182 26 122 24 116 50') + tree + line('M150 84C132 84 124 92 126 104') + big('C224 140 172 148 160 116') + low + top + bunny(112, 58);
  if (s === 3) art = line('M158 104C156 88 186 74 184 50C182 26 122 24 118 50C116 72 138 82 146 104C150 120 146 134 142 146') + tree + line('M150 84C132 84 124 92 126 104') + big('C224 140 172 148 160 116') + low + top + bunny(140, 164);
  if (s === 4) art = line('M150 4V80') + line('M138 98C96 128 70 168 96 194C126 220 190 218 206 188C222 158 190 122 162 98') + line('M146 100L134 142') + line('M126 74C140 62 164 62 174 74', 13) + line('M124 92C140 80 166 80 176 92', 13) + line('M128 108C142 98 162 98 172 108', 13);
  return `<svg viewBox="0 0 300 224" role="img" aria-label="A rope, step ${s + 1} of 5" style="display:block;width:100%;max-width:330px;max-height:36vh;margin:4px auto;border-radius:16px;background:#dfe9e6">${art}</svg>`;
};
const STEPS = [[['out of the hole.', 'out from the hole.', 'off the hole.'], 'The rabbit comes', 'OUT OF a hole, a house, a train: von innen nach außen.'], [['round the tree.', 'through the tree.', 'over the tree.'], 'Then it runs', 'It goes once ROUND the tree: um … herum.'], [['back down the hole.', 'back under the hole.', 'back up the hole.'], 'And it goes', 'The hole is below the rabbit. So it goes DOWN.']];

/** What the player does with these things; T = trips.js. */
export class Harbour {
  constructor(trips) { this.T = trips; this.ui = trips.ui; }
  get st() { return this.T.st; }
  done(id, k, n) { const S = this.ui.S(); S.rooms = S.rooms || {}; (S.rooms[id] = S.rooms[id] || {})[k] = 1; const p = this.T.gain(n); this.ui.sound.play('found', 0.55); return p; }
  /** Somebody has come into a room of a trip. */
  enter(m) { if (m.id === 'howth') { if (!m.cat) { m.cat = new HarbourCat(this.ui.ctx().r, m.grid, !!this.st.cat); m.loose.push(...m.cat.all); } this.cat = m.cat; this.spot = m.spots.find(s => s.id === 'cat'); } if (m.id === 'dart') { if (!this.ride) { this.ride = new Ride(this.ui.ctx().r, this.ui.tune); } m.ride = this.ride; m.spare = () => { const l = [...m.meshes, ...this.ride.all]; this.ride = null; return l; }; this.ride.begin(); this.hi = 1.2; m.sophie.nap = 1; m.sophie.own.lid = 1; } }
  update(dt, m) {
    const { sound, toast } = this.ui; if (m.id === 'howth' && this.cat) { const s = this.cat.update(dt, this.ui.at()), c = this.cat.c; this.spot.pos = [c.pos[0], c.pos[2]]; this.spot.at = [c.pos[0], c.pos[1] + 0.75, c.pos[2]]; if (s === 'up') { sound.play('meow', 0.6); toast('🐈 A harbour cat gets up and walks after you. What does she want?', 4600); } if (s === 'shop') { sound.play('meow', 0.7); toast('🐈 The cat sits down in front of the chip shop and looks at you. Aha!', 5200); } }
    if (m.id !== 'dart') return; const R = this.ride; if (this.hi > 0 && (this.hi -= dt) <= 0) toast(this.st.rug ? '🚆 The train home. Sophie is already asleep.' : '🚆 Sophie had the afternoon off and came out to travel home with you. But the sea air has made her tired …', 6500);
    if (m.sophie.wakes > 0 && (m.sophie.wakes -= dt) >= 0) m.sophie.nap += (0 - m.sophie.nap) * Math.min(1, dt * 2.5);
    const e = R.update(dt), free = document.getElementById('modal')?.classList.contains('hide') && !this.ui.voice.run, tell = t => { if (free && this.ui.canSpeak()) this.ui.voice.say(t, { body: 'f', who: 'robyn', only: true }); };
    if (e === 'go') { const n = STOPS[R.at + 1]; toast(`🔊 The next station is ${n}.`, 3200); tell(SAID.next(n)); }
    if (e === 'stop' && R.last) { toast('🚉 This is Connolly, in the middle of Dublin. All change, please!', 6000); tell(SAID.end); m.sophie.own.lid = 0; m.sophie.wakes = 4; this.T.inside.tell(m.sophie, 'Are we there already?'); }
  }
  draw(r, m) { if (m.id !== 'dart' || !this.ride) return; this.ride.draw(r); if (this.st.rug) { const c = m.sophie, s = Math.sin(c.yaw), k = Math.cos(c.yaw); r.drawMesh(this.ride.rug, new Float32Array([k, 0, -s, 0, 0, 1, 0, 0, s, 0, k, 0, ...c.pos, 1])); } }
  act(kind) { return this[kind](); }

  petCat() {
    const { toast, sound, closeModal } = this.ui, P = this.ui.purse(), C1 = this.cat; if (this.st.cat || C1.mode !== 'beg') { sound.play('purr', 0.9); C1.c.idle = 2; return toast(this.st.cat ? '🐈 Skipper purrs like a small boat. She has had enough fish for today.' : '🐈 Her fur is thick and smells of the sea. She looks over at the chip shop.', 4600); }
    P.quiz({ icon: '🐈', title: 'Skipper, the harbour cat', sub: 'She looks at you, then at the chip shop', face: '🐈', say: 'Meow?', mute: 1, ask: 'What do you say to the man in the shop?', a: ['Could I have a little fish for the cat, please?', 'Could I have a few fish for the cat, please?', 'Could I have many fish for the cat, please?'], no: 'You only want a small piece. “A little” + something you cannot count: a little fish, a little milk.', key: 'catfish' }, () => { this.st.cat = 1; C1.mode = 'home'; const p = this.done('howth', 'cat'); sound.play('purr', 1); closeModal(); toast(`🐈 “That's Skipper. She comes every day!” She eats, washes her face and purrs.${p}`, 6500); });
  }
  knot() {
    const { openModal, closeModal, head, esc, answers, sound, toast } = this.ui, by = { body: 'm', who: 'john' }, talk = t => { if (this.ui.canSpeak()) this.ui.voice.say(t, by); }, again = this.st.knot; let first = true;
    const show = k => openModal(`${head('🪢', 'The bowline', "Christy's favourite knot")}<div class="body">${again ? '<div class="stamp">✓ You can do it</div>' : ''}<div class="tour"><div class="av">👨‍🦳</div><div class="bubble"><span>“${esc(k < 3 ? SAID.teach : SAID.pull)}”</span></div></div>${rope(k)}${k < 3 ? `<div class="q"><h3>${esc(STEPS[k][1])} …</h3><div class="ans">${answers(STEPS[k][0], 'knot' + k)}</div><div class="fb" aria-live="polite"></div></div><div class="btnrow"><button class="btn sec" data-close>Later</button></div>` : k === 3 ? '<div class="btnrow"><button class="btn" id="kPull">💪 Pull!</button></div>' : `<p>The bowline is a loop that never gets smaller, and you can always open it again. Sailors have used it for hundreds of years.</p><div class="btnrow"><button class="btn" id="kOk">Thanks, Christy!</button></div>`}</div>`, c => {
      if (first) { first = false; talk(SAID.teach); } if (k === 4) talk(SAID.pull); const fb = c.querySelector('.fb'); let over = false; c.querySelectorAll('.ans button').forEach(b => b.onclick = () => { if (over) return; if (+b.dataset.i) { sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = '✗ ' + STEPS[k][2]; return; } over = true; b.classList.add('ok'); fb.textContent = '✓ Correct!'; sound.play('right', 0.6); setTimeout(() => { if (b.isConnected) show(k + 1); }, 650); });
      const pull = c.querySelector('#kPull'), ok = c.querySelector('#kOk'); if (pull) pull.onclick = () => { sound.play('step0', 0.6); show(4); }; if (ok) ok.onclick = () => { closeModal(); if (again) return; this.st.knot = 1; toast(`🪢 Christy gives you the rope. It will hang in the hostel.${this.done('howth', 'knot')}`, 5200); };
    }); show(0);
  }
  /** The postcard from its two sides. */
  side(i, text) { const { esc } = this.ui; return `<img src="${cardURL(i)}" alt="${esc(CARDS[i][1])}" style="display:block;width:100%;max-width:420px;margin:0 auto;border:8px solid #fff;border-radius:6px;box-shadow:0 3px 10px #0003">${text ? `<div style="background:#fbf6ea;color:#2b2a33;border-radius:12px;padding:14px 16px;margin:12px auto;max-width:436px;font:600 17px/1.5 Georgia,serif;white-space:pre-wrap">${esc(text)}</div>` : ''}`; }
  showCard() { const { openModal, head } = this.ui, q = this.st.card; openModal(`${head('🏞️', 'A postcard from Howth', 'On the wall of the hostel')}<div class="body">${this.side(q[0], q[1])}<p class="small">Sophie has written on the wall: “Best post of the year!”</p><div class="btnrow"><button class="btn" data-close>OK</button></div></div>`); }
  card() {
    const { openModal, closeModal, head, esc, toast, sound, easy } = this.ui, P = this.ui.purse(), name = this.ui.S().name || 'me'; if (this.st.card) return openModal(`${head('🏞️', 'Postcards', 'One for Sophie is on its way')}<div class="body">${this.side(...this.st.card)}<div class="btnrow"><button class="btn" data-close>OK</button></div></div>`);
    openModal(`${head('🏞️', 'Postcards from Howth', 'Take one, they are free today')}<div class="body"><p>Sophie would love some post. Which picture will she like best?</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">${CARDS.map(([, t], i) => `<button data-p="${i}" style="border:0;background:none;padding:0;cursor:pointer;font:700 15px var(--ui,inherit);color:inherit"><img src="${cardURL(i)}" alt="" style="display:block;width:100%;border:5px solid #fff;border-radius:6px;box-shadow:0 2px 8px #0003;margin-bottom:6px">${esc(t)}</button>`).join('')}</div><div class="btnrow"><button class="btn sec" data-close>Later</button></div></div>`, c => c.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      const pic = +b.dataset.p, text = [], Q = [{ a: ["I'm sitting at the harbour of Howth.", 'I sit at the moment at the harbour of Howth.', "I'm sit at the harbour of Howth."], no: 'It is happening now: I\'m sittING.', hint: easy() ? 'jetzt gerade → present progressive' : '' }, { a: ["I've just seen a seal!", "I've just saw a seal!", 'I just have seen a seal!'], no: "have + JUST + third form: I've just seen.", hint: easy() ? 'gerade eben → have / has just …' : '' }, { a: ['I wish you were here!', 'I wish you are here!', 'I wish you be here!'], no: 'After “I wish” English goes one step back: you WERE here.', hint: easy() ? 'Ich wünschte, du wärst hier.' : '' }];
      const step = k => k < Q.length ? P.quiz({ ...Q[k], icon: '✍️', face: '📝', title: 'A postcard for Sophie', sub: `Sentence ${k + 1} of ${Q.length}`, say: `Dear Sophie, ${text.join(' ')} …`, mute: 1, ask: 'Which sentence is right?', key: 'howcard' + k }, () => { text.push(Q[k].a[0]); step(k + 1); }) : (() => { const all = `Dear Sophie,\n${text.join(' ')}\nLove, ${name}`; openModal(`${head('💌', 'Ready for the post', 'To Sophie, The Hostel, Smithfield, Dublin 7')}<div class="body">${this.side(pic, all)}<div class="btnrow"><button class="btn" id="cSend">📮 Post it</button></div></div>`, d => { d.querySelector('#cSend').onclick = () => { this.st.card = [pic, all]; const p = this.done('howth', 'card'); sound.play('door', 0.4); closeModal(); toast(`📮 Your card is on its way. Look at the wall in the hostel when you are back!${p}`, 5600); }; }); })(); step(0);
    }));
  }
  sleep() {
    const { closeModal, toast, sound } = this.ui, P = this.ui.purse(), m = this.T.inside.room, tell = t => { this.T.inside.tell(m.sophie, t); }; if (m.sophie.wakes !== undefined && m.sophie.wakes > -1 && this.ride.last) { this.T.say(SAID.wake, 'f', 'zoey'); return tell('You are so good to me.'); }
    if (this.st.rug) { this.T.say(SAID.sleep, 'f', 'zoey'); return tell('Five more minutes, please …'); }
    P.quiz({ icon: '💤', title: 'Shh! Sophie', sub: 'Her head is resting against the window', face: '😴', say: 'Zzz …', mute: 1, ask: 'A little boy asks: “Why is she so quiet?” What do you whisper?', a: ["Because she's sleeping.", 'Because she sleeps.', "Because she's sleep."], no: 'It is happening right now, so you need BE + -ING.', key: 'nap' }, () => { this.st.rug = 1; const p = this.done('dart', 'sleep'); closeModal(); sound.play('step0', 0.3); this.T.say(SAID.sleep, 'f', 'zoey'); tell('Five more minutes, please …'); toast(`🧣 You put a warm rug over her. She smiles in her sleep.${p}`, 5600); });
  }
}
