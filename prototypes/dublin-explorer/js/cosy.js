// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Cosy corners between the hostel and the city: Mrs Kinsella and her window boxes (she remembers the player's name, and the flowers
// grow each day that somebody waters them), a small bakery with a new play on words on its board every day, a shelf where people
// swap books, Sophie's yellow umbrella in a stand beside the bay window, and raindrops on that window with Pangur watching them.
// S.quay = { ...; lady: 1, bloom: 0-3, water: day, puns: [which], baked: day, books: [which], lent: day }. Everything is optional.
import { Builder, C, WHITE } from './builder.js';
import { L } from './textures.js';
import { rng } from './math.js';
import { rod } from './traffic.js';
import { block, egg } from './place.js';
import { PUNS, chalkUV } from './chalk.js';
import { HOUSE_FRONTS } from './world.js';

const LIT = [255, 204, 128, 0], UV = [[0, 0], [1, 0], [1, 1], [0, 1]], YELLOW = '#f2c21c';
/** The sentences are from old books whose authors came from Dublin. */
const BOOKS = [
  { id: 'gulliver', col: '#28456e', title: "Gulliver's Travels", by: 'Jonathan Swift, 1726', line: 'My father had a small estate in Nottinghamshire; I was the third of five sons.', de: 'estate = Landgut', q: 'How many brothers has Gulliver got?', a: ['four', 'five', 'three'], no: 'There are five sons, and he is one of them.', note: "Swift was the head of St Patrick's Cathedral. You can visit his grave there." },
  { id: 'dracula', col: '#7a1f28', title: 'Dracula', by: 'Bram Stoker, 1897', line: 'Listen to them, the children of the night. What music they make!', de: 'the children of the night = die Kinder der Nacht', q: 'Count Dracula hears animals outside. Which ones?', a: ['wolves', 'cats', 'seagulls'], no: 'They howl at the moon …', note: 'The most famous vampire in the world was invented by a man from Dublin.' },
  { id: 'prince', col: '#b98a2e', title: 'The Happy Prince', by: 'Oscar Wilde, 1888', line: 'High above the city, on a tall column, stood the statue of the Happy Prince.', de: 'column = Säule', q: 'Where is the Happy Prince?', a: ['On top of a high column.', 'In a tall tower.', 'Under the city.'], no: 'column = Säule. He stands on it.', note: 'Wilde grew up at Merrion Square. Today a colourful statue of him sits there on a rock.' },
  { id: 'dubliners', col: '#2f5d4a', title: 'Dubliners', by: 'James Joyce, 1914', line: "Lily, the caretaker's daughter, was literally run off her feet.", de: 'caretaker = Hausmeister', q: 'What does “run off her feet” mean?', a: ['She was very busy.', 'She fell down.', 'She ran away.'], no: 'There is a big party, and Lily has to do everything.', note: "This story happens on the quays: the house stands at Usher's Island, on the other side of the river." },
  { id: 'yeats', col: '#5a4a7d', title: 'The Wind Among the Reeds', by: 'W. B. Yeats, 1899', line: 'Tread softly because you tread on my dreams.', de: 'to tread = treten', q: 'What does he ask for?', a: ['Be careful with my dreams.', 'Tell me your dreams.', 'Go to sleep now.'], no: 'to tread softly = to walk very carefully.', note: 'Yeats was born in Dublin. He won the Nobel Prize in 1923.' },
  { id: 'pygmalion', col: '#a5551d', title: 'Pygmalion', by: 'George Bernard Shaw, 1913', line: "I'm a good girl, I am.", de: '', q: 'Why does Eliza say “I am” again at the end?', a: ['To make it stronger.', 'She has forgotten the word.', 'It is a question.'], no: 'She is a bit angry and wants everybody to believe her.', note: 'Eliza sells flowers and learns to speak like a lady. The musical “My Fair Lady” tells her story, too.' }];
const LADY = n => [
  { say: 'Oh, hello there! Could you give me a hand, love? My watering can is very heavy.', ask: 'Offer to help her.', a: ['Of course! Let me help you.', 'Of course! Let me to help you.', 'Of course! Leave me help you.'], no: '“Let me” + verb, without “to”: “Let me help you.”' },
  { say: "You're very kind! I've lived on the quays for seventy years. What's your name?", ask: 'Introduce yourself.', a: [`I'm ${n}. Nice to meet you!`, `I'm ${n}. Nice to learn you!`, `I'm ${n}. Nice to meeting you!`], no: 'jemanden kennenlernen = to MEET somebody: “Nice to meet you!”' }];
const GROW = [['There are only green leaves yet.', "Thank you, love! Now they'll grow."], ['Small buds! Something is going to happen soon.', "Thank you, love! Now they'll grow."], ['The first flowers are out!', "Look! The first flowers are out. That's because of you!"], ['Everything is in bloom! People stop and take photos.', 'Have you ever seen such lovely flowers? Here, take one for your window!']];
/** The house on the north quay near x: the middle of its wall (or of its pane number k) a hand in front of it, turned as the wall is; w = how wide it is. */
function front(x, k = null) { const h = HOUSE_FRONTS.filter(q => q.z > 60 && q.z < 100).reduce((a, q) => Math.abs(q.x - x) < Math.abs(a.x - x) ? q : a), u = k === null ? 0 : ((k + 0.5) / h.gur - 0.5) * h.w, c = Math.cos(h.yaw), s = Math.sin(h.yaw), v = 0.08; return { x: h.x + u * c + v * s, z: h.z - u * s + v * c, yaw: h.yaw, y: 0, w: h.w }; }

export class Cosy {
  /** Q = the QuayLife it belongs to: its helpers, its cards and its list of people. */
  constructor(Q, { W, edge }) {
    this.Q = Q; const g = Q.grid, r = Q.r, mesh = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; }, at = Q.at;
    this.box = front(-696); this.shop = front(-506, 0); const sx = -435; this.shelf = { x: sx, z: edge(sx) + 0.05, yaw: Math.PI }; for (const o of [this.box, this.shop, this.shelf]) { const p = at(o, 0, 1.2); o.y = g.ground(...p); }
    this.stand = (([x, z]) => ({ x, z, y: Q.bay.y, yaw: Q.bay.yaw }))(at(Q.bay, -1.95, 0.42)); this.board = (([x, z]) => ({ x, z, y: this.shop.y, yaw: this.shop.yaw - 0.35 }))(at(this.shop, -2.15, 0.95));
    for (const [o, w, d, v] of [[this.box, this.box.w / 2, 0.32, 0], [this.shop, 1.75, 0.55, 0], [this.shelf, 0.42, 0.22, 0], [this.stand, 0.2, 0.2, 0], [this.board, 0.34, 0.3, 0]]) { const p = at(o, 0, v); block(g, p[0], p[1], o.yaw, w, d); }
    this.mesh = { box: mesh(b => house(b, this.box.w)), shop: mesh(bakery), shelf: mesh(shelf), stand: mesh(stand), brolly: mesh(brolly), can: mesh(can), pot: mesh(b => { plant(b, 0, 0, 3, rng(5), 1); }), bloom: [0, 1, 2, 3].map(n => mesh(b => boxes(b, n))), board: PUNS.map((_, i) => mesh(b => aboard(b, i))), drops: mesh(drops), drop: mesh(b => { egg(b, [0, 0, 0], [0.011, 0.018, 0.006], C('#a9c0ce', 0.9), 7, 5); rod(b, [0, 0.01, 0], [0, 0.07, 0], 0.003, C('#8ea6b5', 0.9)); }), eyes: mesh(b => { for (const s of [-1, 1]) { egg(b, [s * 0.027, 0.04, 0.047], [0.0125, 0.0135, 0.011], C('#a9b84a', 0.6), 9, 6); egg(b, [s * 0.0285, 0.04, 0.0535], [0.006, 0.0105, 0.0065], C('#15120e', 0.7), 7, 5); } }) };
    for (const [o, u, v, y, s] of [[this.box, -1.4, 1.1, 1.5, 0.16], [this.shop, -0.5, 1.5, 1.6, 0.2], [this.shelf, 0, 0.7, 1.7, 0.2]]) { const p = at(o, u, v); W.lights.push([p[0], o.y + y, p[1], s]); }
    { const p = at(this.shop, 1.25, 0.3); W.steam.push([p[0], this.shop.y + 2.35, p[1]]); }
    const one = (id, o, u, v, turn, look, more) => ({ id: 'quay-' + id, quay: id, pack: 'cosy', icon: more.icon, look, exact: [...at(o, u, v), o.yaw + turn], goal: at(o, u, v + 0.9), open: () => this[id](), isDone: () => !!Q.st.done[id], info: 'On the quays', ...more });
    this.list = [one('lady', this.box, -1.4, 0.95, Math.PI - 0.5, { top: 'long', topCol: '#7f5f8f', hair: 'buns', hairCol: '#d9d6cf', skin: '#efcdb6', bottomCol: '#4a4652', hat: 'none' }, { who: 'Mrs Kinsella', icon: '🌺', body: 'f', still: true }),
      one('baker', this.shop, 1.0, 1.0, 0, { top: 'long', topCol: '#f3efe6', hair: 'buzz', hairCol: '#6b4528', beard: true, skin: '#f0c9ab', bottomCol: '#3b4654', hat: 'none' }, { who: 'Donal', icon: '🥐', body: 'm' })];
    const R = rng(1759); this.run = Array.from({ length: 8 }, (_, i) => ({ u: i ? -1.15 + R() * 2.3 : 0.5, y: 0.75 + R() * 1.2, v: 0.12 + R() * 0.2, w: R() * 2 })); this.pose = { pos: [0, 0, 0], yaw: 0, v: 0, step: 0, sit: 1, look: 0, nod: 0, paw: 0, eyes: this.mesh.eyes };
  }
  get ui() { return this.Q.ui; }
  get st() { return this.Q.st; }
  /** A new day begins on a new date, or after the evening with Sophie. */
  get day() { return `${new Date().toDateString()} ${this.ui.S().days || 0}`; }
  get dayNo() { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + (this.ui.S().days || 0); }
  get pun() { return this.dayNo % PUNS.length; }
  get name() { return this.ui.S().name || 'Explorer'; }
  /** Is the yellow umbrella on its way with the player? */
  get lent() { return !!this.Q.ui && this.st.lent === this.day; }
  /** What the player holds in the rain: the umbrella that Sophie has lent. */
  get hand() { return this.lent && this.Q.wet ? { prop: 'umbrella', propCol: YELLOW } : null; }
  meet() { const p = this.Q.people; if (p.lady) p.lady.scale = 0.93; }
  /** What stands here for somebody at p: 'umbrella' or 'shelf'. */
  near(p) { const own = this.Q.nook?.near(p); if (own) return own; const d = o => Math.hypot(o.x - p[0], o.z - p[2]); return this.Q.wet && !this.lent && !this.Q.evening && d(this.stand) < 1.9 ? 'umbrella' : d(this.shelf) < 2.6 ? 'shelf' : null; }
  label(k) { return this.Q.nook.label(k) || (k === 'shelf' ? '📚 Look at the books' : "☂️ Take Sophie's umbrella"); }
  act(k) { return this.Q.nook.label(k) ? this.Q.nook.act(k) : k === 'shelf' ? this.books() : this.borrow(); }
  marks() { const l = [[this.shelf, 'cs', '📚', 'Book swap', 2.5, this.st.books?.length === BOOKS.length]]; if (this.Q.wet && !this.lent && !this.Q.evening) l.push([this.stand, 'cu', '☂️', "Sophie's umbrella", 1.7, false]); return [...l, ...this.Q.nook.marks()]; }
  say(t, body, who) { this.Q.talk(t, body, who); }

  // ---------------------------------------------------------------- Mrs Kinsella
  lady() {
    const { quiz, closeModal, save } = this.ui, q = LADY(this.name), st = this.st, step = k => k === q.length ? (st.lady = 1, this.Q.finish('lady'), save(), this.flowers('Lovely to meet you! I never forget a name.')) : quiz({ ...q[k], icon: '🌺', face: '👵', body: 'f', who: 'beckie', title: 'Mrs Kinsella', sub: `Window boxes on the quays · ${k + 1} of ${q.length}`, key: 'lady' + k }, () => step(k + 1));
    const T = this.ui.S().trips; if (st.lady && T?.breda === 2) { T.breda = 3; save(); this.ui.addPoints(this.ui.tune.points_book); this.ui.sound.play('found', 0.5); return this.flowers('Breda is coming on Tuesday? Then I must bake something!'); }
    if (this.Q.nook.tuesday.on) return this.Q.nook.tuesday.open(() => this.flowers('Water them, love, and we will watch you.'));
    return st.lady ? this.flowers("Hello again, love! It's lovely to see you.") : step(0);
  }
  /** The card with the flowers: once a day they get water. */
  flowers(hello) {
    const { openModal, head, esc, sound, save, toast, addPoints, tune, easy, closeModal } = this.ui, st = this.st, n = st.bloom || 0, wet = st.water === this.day, full = n >= 3;
    openModal(`${head('🌺', 'The window boxes', 'Mrs Kinsella')}<div class="body"><div class="tour"><div class="av">👵</div><div class="bubble"><span>“${esc(hello.replace('love!', this.name + '!'))}”</span></div></div>${picture(n)}<p style="text-align:center;font-weight:800">${GROW[n][0]}</p><p class="small" style="text-align:center">${full ? 'A small pot with one of her flowers stands in your window at the hostel.' : wet ? 'They have had enough water for today. Come back tomorrow!' : easy() ? 'to water = gießen, a watering can = eine Gießkanne' : 'Her watering can is full.'}</p><div class="btnrow">${full || wet ? '' : '<button class="btn" id="cWater">💧 Water the flowers</button>'}${this.ui.S().knit?.at === 1 ? '<button class="btn" id="cKnit">🧶 “Could you knit a scarf for a dog, please?”</button>' : ''}${this.ui.S().trips?.gloves && !this.ui.S().trips.breda ? '<button class="btn" id="cGlove">🧤 “Do you like my new gloves?”</button>' : ''}${full && !this.Q.nook.tuesday.on ? '<button class="btn" id="cTea">🫖 Have tea with her</button>' : ''}<button class="btn sec" data-close>Goodbye!</button></div></div>`, c => {
      this.say(hello, 'f', 'beckie'); const gl = c.querySelector('#cGlove'); if (gl) gl.onclick = () => this.pattern(); const kn = c.querySelector('#cKnit'); if (kn) kn.onclick = () => this.ui.knit(); const tea = c.querySelector('#cTea'); if (tea) tea.onclick = () => this.Q.nook.tea(); const b = c.querySelector('#cWater'); if (b) b.onclick = () => { st.bloom = n + 1; st.water = this.day; addPoints(tune.points_book); save(); sound.play('splash', 0.35); closeModal(); const t = GROW[n + 1][1]; this.say(t, 'f', 'beckie'); toast(`${n + 1 > 2 ? '🌺' : '🌱'} “${t}” +${tune.points_book} points`, 5200); }; });
  }

  /** She knows whose hands have made the gloves. */
  pattern() {
    const { quiz, closeModal, save, toast, addPoints, tune } = this.ui; quiz({ icon: '🧤', title: 'Mrs Kinsella', sub: 'She turns your hands over and looks at every row', face: '👵', body: 'f', mute: 1, say: "Two plain, one purl, and a little star at the thumb. That's Breda's pattern!", ask: 'You want to know more. What do you ask?', hint: this.ui.easy() ? 'a pattern = ein Muster' : '', a: ['Did you use to knit together?', 'Did you used to knitting together?', 'Were you use to knit together?'], no: 'früher immer = USED TO. In a question: DID you USE TO …?', key: 'breda' }, () => {
      closeModal(); this.ui.S().trips.breda = 1; addPoints(tune.points_book); save(); toast(`🧤 “Every Tuesday, at this window. If you see her on the bus, tell her the kettle is on!” +${tune.points_book} points`, 7000); });
  }

  // ---------------------------------------------------------------- the bakery
  baker() {
    const { quiz, menu, closeModal, toast, save, tune, addPoints } = this.ui, st = this.st, i = this.pun, p = PUNS[i], counter = () => menu('bakery', 'The Cosy Crumb'); st.puns = st.puns || [];
    if (st.baked === this.day) return counter(); const old = st.puns.includes(i);
    if (old) { st.baked = this.day; save(); this.Q.people.baker && this.Q.crowd.sayText(this.Q.people.baker, 'You know this one already!', 3); this.say('You know this one already! But the bread is still warm.', 'm', 'jd'); return counter(); }
    quiz({ icon: '🥐', face: '👨‍🍳', body: 'm', who: 'jd', title: 'Donal, the baker', sub: `The joke of the day · ${st.puns.length} of ${PUNS.length} so far`, say: 'Good morning! Have you read my board today? Did you get the joke?', ask: p.q, extra: slate(p), a: p.a, no: p.no, key: 'pun' + i }, () => {
      const first = !st.done.baker; st.puns.push(i); st.baked = this.day; this.Q.finish('baker'); if (!first) addPoints(tune.points_book); save();
      this.ui.openModal(`${this.ui.head('🥐', 'The joke of the day', `${st.puns.length} of ${PUNS.length}`)}<div class="body">${slate(p)}<p>${p.why}</p><div class="btnrow"><button class="btn" id="cBuy">🥖 Buy something</button><button class="btn sec" id="cBye">Bye, Donal!</button></div></div>`, c => { this.say(p.say, 'm', 'jd'); c.querySelector('#cBuy').onclick = counter; c.querySelector('#cBye').onclick = () => { closeModal(); this.say('Ha! You got it! Come back tomorrow for the next one.', 'm', 'jd'); toast(`🥐 “Ha! You got it! Come back tomorrow for the next one.” +${first ? tune.points_quay : tune.points_book} points`, 4600); }; }); });
  }

  // ---------------------------------------------------------------- the book shelf
  books() {
    const { openModal, head, esc } = this.ui, l = this.st.books = this.st.books || [];
    openModal(`${head('📚', 'Book swap', `You have opened ${l.length} of ${BOOKS.length} books`)}<div class="body"><p>Take a book, leave a book! Neighbours put these here. All the writers lived in Dublin.</p><div style="display:flex;gap:6px;justify-content:center;align-items:flex-end;padding:12px 10px 0;border-radius:14px 14px 0 0;background:#3f2a1a;border-bottom:12px solid #8a6038">${BOOKS.map((b, i) => `<button data-b="${i}" aria-label="${esc(b.title)}, ${esc(b.by)}" style="flex:1 1 0;max-width:66px;min-width:40px;height:${[158, 170, 146, 164, 152, 160][i]}px;border:0;border-radius:5px 5px 2px 2px;cursor:pointer;background:${b.col};color:#fff4dc;box-shadow:inset 5px 0 0 rgba(255,255,255,.16),inset -4px 0 0 rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;padding:6px 2px"><span style="writing-mode:vertical-rl;font:700 14px Georgia,serif;line-height:1.1">${l.includes(b.id) ? '✓ ' : ''}${esc(b.title)}</span></button>`).join('')}</div><div class="btnrow"><button class="btn sec" data-close>Close</button></div></div>`, c => c.querySelectorAll('[data-b]').forEach(b => b.onclick = () => this.read(+b.dataset.b)));
  }
  read(i) {
    const { quiz, easy, addPoints, save, tune, toast, sound } = this.ui, b = BOOKS[i], l = this.st.books;
    quiz({ icon: '📖', face: '📖', body: 'm', who: 'connor', title: b.title, sub: b.by, say: b.line, hint: easy() ? b.de : '', ask: b.q, a: b.a, no: b.no, key: 'book' + i, back: () => this.books() }, () => {
      const fresh = !l.includes(b.id); if (fresh) { l.push(b.id); if (this.st.done.shelf) addPoints(tune.points_book); this.Q.finish('shelf'); save(); this.ui.did('book', b.id); } sound.play('found', 0.4);
      this.ui.openModal(`${this.ui.head('📖', b.title, b.by)}<div class="body"><p style="font:italic 600 19px Georgia,serif;text-align:center;padding:6px 10px">“${this.ui.esc(b.line)}”</p><p>${this.ui.esc(b.note)}</p>${l.length === BOOKS.length ? '<div class="stamp">📚 You have opened all six books!</div>' : ''}<div class="btnrow"><button class="btn" id="cBack">📚 Put it back</button></div></div>`, c => { c.querySelector('#cBack').onclick = () => this.books(); }); });
  }

  // ---------------------------------------------------------------- the umbrella
  borrow() {
    const { quiz, closeModal, toast, save, sound, stage } = this.ui, st = this.st, take = () => { st.lent = this.day; const first = !st.done.umbrella; this.Q.finish('umbrella'); save(); closeModal(); this.ui.hands(); toast(`☂️ Sophie's yellow umbrella keeps you dry today.${first ? ` +${this.ui.tune.points_quay} points` : ''}`, 4600); };
    if (st.done.umbrella) return take();
    quiz({ icon: '☂️', face: '👩', body: 'f', who: 'zoey', title: "Sophie's umbrella", sub: 'There is a message for you', say: "It's raining again! Take my umbrella if you like. Just bring it back tonight!", ask: 'What do you write back?', a: ['Thanks! I\'ll borrow it until tonight.', 'Thanks! I\'ll lend it until tonight.', 'Thanks! I\'ll borrow it by tonight.'], no: 'borrow = ausleihen (you get it), lend = verleihen (you give it). And: until tonight = bis heute Abend.', key: 'umbrella' }, take);
  }

  update(dt, player) {
    const Q = this.Q, p = player.pos, st = this.st, now = !!this.hand; if (now !== this.held) { this.held = now; this.ui.hands(); }
    if (st.lent && st.lent !== this.day) { delete st.lent; this.ui.save(); this.ui.toast("☂️ Sophie's umbrella is back in its stand.", 3600); }
    if ([this.stand, this.shelf].some(o => Math.hypot(o.x - p[0], o.z - p[2]) < 14)) this.ui.warm('cosy');
    const a = Q.people.lady; if (a && this.Q.nook.tuesday.on) { /* she knits */ } else if (a && this.Q.nook.seated) a.grip = null; else if (a) { a.grip = { r: [-0.1, 1.0, 0.3], l: null }; if (a.far > 34) this.hi = false; else if (a.far < 7 && !this.hi && st.lady && !this.busy) { this.hi = true; Q.crowd.sayText(a, `Hello again, ${this.name}!`, 4); } }
    if (Q.wet) for (const [i, d] of this.run.entries()) { d.w -= dt; if (d.w > 0) continue; const go = Math.sin(d.y * 23 + i * 2) > -0.35 ? 1 : 0.12; d.y -= dt * d.v * go; if (d.y < 0.72) { d.y = 1.95; d.w = 0.3 + (i * 0.37 + this.Q.t) % 1.6; if (i) d.u = -1.15 + Q.R() * 2.3; else d.u = 0.35 + Q.R() * 0.55; } }
  }
  /** Pangur sits in the window and follows a raindrop; now and then she tries to catch it. */
  watch(dt = 0.016) {
    const Q = this.Q, w = Q.bay, d = this.run[0], c = this.pose, q = Q.at(w, 0.62, 0.62), t = Q.t; c.pos = [q[0], w.y + 0.7, q[1]]; c.yaw = w.yaw; const side = Math.max(-0.7, Math.min(0.7, (d.u - 0.62) * 1.6)), up = Math.max(-0.6, Math.min(0.5, (1.12 - d.y) * 0.8)); c.look += (side - c.look) * Math.min(1, dt * 5); c.nod += (up - c.nod) * Math.min(1, dt * 5); const near = d.y < 1.35 && d.y > 0.95 ? Math.max(0, Math.sin(t * 7)) : 0; c.paw += (near - c.paw) * Math.min(1, dt * 9); const cat = Q.cat; Q.cat = c; Q.drawCat(); Q.cat = cat;
  }
  rain(reach) { const Q = this.Q, w = Q.bay, M = this.mesh; Q.put(M.drops, w.x, w.y, w.z, w.yaw); if (reach < 45) return; for (const d of this.run) { const q = Q.at(w, d.u, 1.085); Q.put(M.drop, q[0], w.y + d.y, q[1], w.yaw); } }
  draw(cam, reach) {
    const Q = this.Q, M = this.mesh, on = (o, r) => Math.hypot(o.x - cam[0], o.z - cam[2]) < Math.min(r, reach), it = (m, o) => Q.put(m, o.x, o.y, o.z, o.yaw), st = this.st;
    if (on(this.box, 90)) { it(M.box, this.box); if (on(this.box, 60)) it(M.bloom[st.bloom || 0], this.box); } if (on(this.shop, 90)) it(M.shop, this.shop); if (on(this.board, 50)) it(M.board[this.pun], this.board); if (on(this.shelf, 60)) it(M.shelf, this.shelf);
    if (on(this.stand, 45)) { it(M.stand, this.stand); if (!this.lent) it(M.brolly, this.stand); if ((st.bloom || 0) > 2) { const p = Q.at(Q.bay, 0.2, 0.92); Q.put(M.pot, p[0], Q.bay.y + 0.655, p[1], Q.bay.yaw, 0.8); } }
    const a = Q.people.lady; if (a && a.far < 40 && !Q.nook.seated && !Q.nook.tuesday.on) { const s = Math.sin(a.yaw), c = Math.cos(a.yaw), k = a.scale || 1, x = -0.1, z = 0.34; Q.put(M.can, a.pos[0] + (x * c + z * s) * k, a.pos[1] + 0.98 * k, a.pos[2] + (z * c - x * s) * k, a.yaw, k); }
  }
}

// ---------------------------------------------------------------- pictures on the cards
const slate = p => `<div aria-label="The board says: ${p.say}" style="max-width:250px;margin:8px auto;padding:14px 10px;border-radius:12px;background:#20292a;border:9px solid #8a6038;text-align:center;color:#f4f1e6;font:700 23px 'Comic Sans MS','Chalkboard SE',Georgia,serif;line-height:1.3">${p.lines.map(t => /[A-Z]{3}/.test(t) ? `<span style="color:#ffd873;font-size:29px">${t}</span>` : t).join('<br>')}</div>`;
const picture = n => { const R = rng(31), s = []; for (let i = 0; i < 17; i++) { const x = 34 + i * 15.5 + R() * 6, h = [10, 20, 28, 34][n] * (0.75 + R() * 0.4), y = 92 - h; s.push(`<path d="M${x} 96Q${x + 3} ${92 - h / 2} ${x} ${y}" stroke="#4f8a4a" stroke-width="3" fill="none"/><ellipse cx="${x - 5}" cy="${92 - h * 0.4}" rx="7" ry="4" fill="#5d9c55"/><ellipse cx="${x + 5}" cy="${92 - h * 0.6}" rx="7" ry="4" fill="#4f8a4a"/>`); const c = ['#d8322a', '#ee7f96', '#fff1f2', '#e5533c'][i % 4]; if (n === 1 && i % 2) s.push(`<circle cx="${x}" cy="${y}" r="3.5" fill="${c}"/>`); if (n === 3 || n === 2 && i % 3 === 0) for (let k = 0; k < 5; k++) s.push(`<circle cx="${x + Math.cos(k * 1.257) * 5}" cy="${y + Math.sin(k * 1.257) * 5}" r="4.6" fill="${c}"/>`), s.push(`<circle cx="${x}" cy="${y}" r="3" fill="#f6cf57"/>`); } return `<svg viewBox="0 0 320 130" role="img" aria-label="Window box with flowers" style="width:100%;max-width:430px;display:block;margin:6px auto;border-radius:16px;background:#cfe0e4"><rect x="52" y="0" width="216" height="92" fill="#ffe3ac" stroke="#fff" stroke-width="9"/><path d="M160 0v92" stroke="#fff" stroke-width="6"/>${s.join('')}<rect x="20" y="94" width="280" height="30" rx="5" fill="#2f5d4a"/><rect x="20" y="94" width="280" height="6" rx="3" fill="#3f7a61"/></svg>`; };

// ---------------------------------------------------------------- the shapes; all look along +z, the wall is at z = 0
const LEAF = ['#4f8a4a', '#5d9c55', '#3f7540'], BLOOM = ['#d8322a', '#ee7f96', '#f7e6ea', '#e5533c'];
/** One plant: n = how far it is, 0 leaves to 3 in bloom. pot = in a pot of its own. */
function plant(b, x, z, n, R, pot = 0, y = 0) {
  if (pot) { const t = C('#b5623c', 0.05); b.cyl(x, z, y, y + 0.11, 0.045, 0.06, 12, L.white, t); b.cyl(x, z, y + 0.1, y + 0.13, 0.068, 0.068, 12, L.white, t); y += 0.12; }
  const h = [0.06, 0.09, 0.11, 0.12][n]; for (let i = 0; i < 8; i++) { const a = i * 0.785 + R(), d = 0.02 + R() * 0.055; egg(b, [x + Math.cos(a) * d, y + h * (0.15 + R() * 0.6), z + Math.sin(a) * d], [0.036, 0.016, 0.036], C(LEAF[i % 3]), 7, 4); }
  const f = [0, 2, 2, 5][n], col = C(BLOOM[Math.floor(R() * 4)], 0.05); for (let i = 0; i < f; i++) { const a = i * 2.4 + R(), d = 0.012 + i * 0.012, p = [x + Math.cos(a) * d, y + h + 0.015 + R() * 0.035, z + Math.sin(a) * d + 0.015]; rod(b, [x, y, z], p, 0.0035, C('#4f8a4a')); if (n === 1) egg(b, p, [0.009, 0.014, 0.009], col, 6, 4); else { for (let k = 0; k < 5; k++) { const q = k * 1.257 + a; egg(b, [p[0] + Math.cos(q) * 0.013, p[1], p[2] + Math.sin(q) * 0.013], [0.013, 0.009, 0.013], col, 6, 3); } egg(b, [p[0], p[1] + 0.006, p[2]], [0.006, 0.006, 0.006], C('#f6cf57'), 5, 3); } }
}
function boxes(b, n) { const R = rng(77); for (const u of [-1.4, 1.4]) for (let i = 0; i < 12; i++) plant(b, u - 0.53 + i * 0.096, 0.18 + (i % 2) * 0.09, n, R, 0, 0.84); for (const [u, z] of [[-0.66, 0.3], [0.66, 0.3]]) plant(b, u, z, Math.max(0, n - (u > 0 ? 1 : 0)), R, 1); }
/** The ground floor of an old house: a red door with a fanlight between windows, as wide as the house above it (w). */
function house(b, w) {
  const wall = C('#6f8f86'), white = C('#cfc9bb', 0.15), green = C('#2f5d4a', 0.3), red = C('#a3222a', 0.45), brass = C('#d9b45a', 0.7), B = (u, z, w, d, y0, y1, col) => b.block(u, z, w, d, y0, y1, 0, L.white, col);
  B(0, -0.12, w, 0.36, 0, 4.1, wall); B(0, 0.02, w, 0.22, 3.98, 4.22, white); B(0, 0.04, w, 0.12, 0, 0.26, C('#8d948f')); for (const s of [-1, 1]) B(s * (w / 2 - 0.14), 0.03, 0.28, 0.14, 0.26, 3.98, white);
  for (const u of [-1.4, 1.4, -3.3, 3.3]) { const near = Math.abs(u) < 2; B(u, 0.075, 1.12, 0.05, 0.8, 2.87, white); B(u, 0.1, 0.94, 0.02, 0.9, 2.74, LIT); for (const x of [-0.24, 0, 0.24]) B(u + x, 0.115, 0.03, 0.02, 0.9, 2.74, white); for (const y of [1.36, 1.82, 2.28]) B(u, 0.115, 0.94, y === 1.82 ? 0.03 : 0.02, y - 0.014, y + 0.014, white); for (const s of [-1, 1]) B(u + s * 0.4, 0.106, 0.13, 0.014, 0.9, 2.74, C('#efe4cb')); B(u, 0.14, 1.2, 0.12, 0.76, 0.81, white); if (near) { B(u, 0.23, 1.2, 0.24, 0.62, 0.84, green); B(u, 0.352, 1.1, 0.012, 0.7, 0.72, brass); for (const s of [-1, 1]) B(u + s * 0.45, 0.16, 0.05, 0.1, 0.48, 0.62, C('#24282c', 0.4)); } }
  B(0, 0.08, 1.06, 0.08, 0, 3.1, white); B(0, 0.125, 0.82, 0.03, 0.1, 2.5, red); for (const s of [-1, 1]) for (const [y0, y1] of [[0.25, 0.85], [1.05, 2.3]]) B(s * 0.19, 0.145, 0.27, 0.014, y0, y1, C('#8c1b23', 0.45)); egg(b, [0.31, 1.02, 0.17], [0.026, 0.026, 0.026], brass, 8, 6); B(0, 0.145, 0.2, 0.016, 0.93, 0.98, brass); rod(b, [-0.05, 1.6, 0.165], [0.05, 1.6, 0.165], 0.014, brass); B(0, 0.24, 1.1, 0.36, 0, 0.1, C('#a9aba5'));
  { const n = 10, p = i => { const a = i / n * Math.PI; return [Math.cos(a) * 0.38, 2.58 + Math.sin(a) * 0.3, 0.128]; }; for (let i = 0; i < n; i++) { b.tri([0, 2.58, 0.128], p(i), p(i + 1), [[0, 0], [1, 0], [1, 1]], L.white, LIT); if (i % 2) rod(b, [0, 2.58, 0.134], p(i), 0.007, white); rod(b, p(i), p(i + 1), 0.012, white); } }
}
const loaf = (b, x, y, z, s = 1, col = '#b8733a') => { egg(b, [x, y + 0.05 * s, z], [0.1 * s, 0.055 * s, 0.062 * s], C(col, 0.08), 10, 6); for (const k of [-1, 0, 1]) rod(b, [x + k * 0.045 * s - 0.012, y + 0.1 * s, z - 0.022], [x + k * 0.045 * s + 0.012, y + 0.1 * s, z + 0.022], 0.006, C('#e8c48a')); };
function bakery(b) {
  const teal = C('#174a4a', 0.3), gold = C('#d9b45a', 0.6), wood = C('#8a6038', 0.2), cream = C('#f1e6cf'), B = (u, z, w, d, y0, y1, col) => b.block(u, z, w, d, y0, y1, 0, L.white, col);
  B(0, -0.14, 3.6, 0.4, 0, 3.02, teal); B(0, 0.1, 3.7, 0.24, 2.98, 3.08, gold); b.quad([-1.7, 2.62, 0.075], [1.7, 2.62, 0.075], [1.7, 2.95, 0.075], [-1.7, 2.95, 0.075], chalkUV(6), L.chalk, WHITE);
  // the window: warm light, two shelves full of bread
  B(-0.5, 0.065, 2.1, 0.02, 0.78, 2.12, LIT); for (const s of [-1, 1]) B(-0.5 + s * 1.07, 0.26, 0.08, 0.44, 0.7, 2.2, teal); B(-0.5, 0.26, 2.2, 0.46, 0.64, 0.74, wood); B(-0.5, 0.26, 2.2, 0.46, 2.12, 2.2, teal); B(-0.5, 0.2, 2.06, 0.24, 1.3, 1.33, wood); B(-0.5, 0.16, 2.06, 0.16, 1.72, 1.75, wood); for (const x of [-0.85, -0.15]) B(x, 0.475, 0.03, 0.03, 0.74, 2.12, teal);
  const R = rng(12), kinds = ['#b8733a', '#8a5226', '#d49a52', '#a5622e']; for (const [y, z, n, s] of [[0.74, 0.3, 8, 1.15], [1.33, 0.2, 9, 1], [1.75, 0.17, 10, 0.85]]) for (let i = 0; i < n; i++) loaf(b, -1.42 + (i + 0.5) * 1.86 / n, y, z + (R() - 0.5) * 0.04, s * (0.85 + R() * 0.25), kinds[Math.floor(R() * 4)]);
  for (let i = 0; i < 5; i++) { rod(b, [-1.36 + i * 0.07, 0.76, 0.4], [-1.32 + i * 0.075, 1.12, 0.36], 0.024, C('#c98a45', 0.08)); } // baguettes
  // the door
  B(1.12, 0.07, 0.94, 0.05, 0, 2.3, gold); B(1.12, 0.095, 0.84, 0.03, 0.06, 2.24, teal); B(1.12, 0.115, 0.6, 0.012, 0.9, 2.05, LIT); B(1.12, 0.12, 0.6, 0.012, 1.46, 1.49, teal); rod(b, [0.78, 0.95, 0.15], [0.78, 1.25, 0.15], 0.014, gold); B(1.12, 0.2, 1.0, 0.3, 0, 0.05, C('#a9aba5'));
  const n = 14; for (let i = 0; i < n; i++) { const x0 = -1.68 + i * 0.24, x1 = x0 + 0.24, col = i % 2 ? cream : C('#c0563c'), q = (z0, y0, z1, y1) => { b.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], UV, L.white, col); b.quad([x1, y0 - 0.01, z0], [x0, y0 - 0.01, z0], [x0, y1 - 0.01, z1], [x1, y1 - 0.01, z1], UV, L.white, col); }; q(0.95, 2.28, 0.07, 2.6); q(0.955, 2.12, 0.95, 2.28); }
  for (const x of [-1.66, 1.66]) rod(b, [x, 2.5, 0.08], [x, 2.24, 0.94], 0.014, C('#24282c', 0.5)); for (let i = 0; i < 8; i++) egg(b, [-1.5 + i * 0.43, 2.1, 0.9], [0.026, 0.034, 0.026], [255, 204, 128, 0], 7, 5);
}
/** The board on the pavement. */
function aboard(b, i) { const w = C('#8a6038', 0.2), P = (u, y, s) => [u, y, s * (0.24 - y * 0.23)]; for (const s of [1, -1]) { const q = [P(-0.3 * s, 0.12, s), P(0.3 * s, 0.12, s), P(0.3 * s, 0.88, s), P(-0.3 * s, 0.88, s)]; b.quad(...q, chalkUV(i), L.chalk, WHITE); const k = [q[1], q[0], q[3], q[2]].map(([x, y, z]) => [x, y, z - s * 0.012]); b.quad(...k, UV, L.white, C('#3a2a1c')); for (const u of [-0.32, 0.32]) rod(b, P(u, 0, s), P(u, 0.94, s), 0.024, w); for (const y of [0.1, 0.9]) rod(b, P(-0.32, y, s), P(0.32, y, s), 0.022, w); } }
/** A little house for books on a post. */
function shelf(b) {
  const red = C('#a63a2e', 0.25), wood = C('#8a6038', 0.2), dark = C('#3f2a1a'), roof = C('#3c4a50', 0.2), B = (u, z, w, d, y0, y1, col) => b.block(u, z, w, d, y0, y1, 0, L.white, col);
  B(0, 0, 0.11, 0.11, 0, 0.95, wood); B(0, 0, 0.4, 0.3, 0, 0.06, wood); for (const s of [-1, 1]) rod(b, [s * 0.05, 0.7, 0], [s * 0.28, 0.95, 0], 0.024, wood); B(0, 0, 0.92, 0.38, 0.93, 0.98, red); B(0, 0, 0.92, 0.38, 1.6, 1.64, red); B(0, -0.17, 0.9, 0.03, 0.98, 1.6, red); B(0, -0.15, 0.84, 0.012, 0.98, 1.6, dark); for (const s of [-1, 1]) B(s * 0.44, 0, 0.035, 0.38, 0.98, 1.6, red); B(0, 0, 0.84, 0.3, 1.28, 1.3, wood);
  const R = rng(1904), cols = [...BOOKS.map(k => k.col), '#efe4cb', '#7d9c6b', '#c4452e', '#2f6f86']; for (const y of [0.98, 1.3]) { let x = -0.41; while (x < 0.36) { const w = 0.03 + R() * 0.03, h = 0.19 + R() * 0.07, lean = R() < 0.12; B(x + w / 2, 0.0, w - 0.004, 0.18, y, y + h, C(cols[Math.floor(R() * cols.length)], 0.1)); if (R() < 0.6) B(x + w / 2, 0.092, w - 0.012, 0.004, y + h * 0.7, y + h * 0.78, C('#e8c86a', 0.4)); x += w + (lean ? 0.04 : 0); } }
  for (const s of [-1, 1]) { const p = [[s * 0.56, 1.6, 0.26], [s * 0.56, 1.6, -0.24], [0, 1.95, -0.24], [0, 1.95, 0.26]]; b.quad(...(s > 0 ? p : [p[1], p[0], p[3], p[2]]), UV, L.white, roof); b.quad(...(s > 0 ? [p[1], p[0], p[3], p[2]] : p), UV, L.white, dark); } for (const z of [0.18, -0.18]) { const p = [[-0.46, 1.62, z], [0.46, 1.62, z], [0, 1.91, z]]; b.tri(...(z > 0 ? p : [p[1], p[0], p[2]]), [[0, 0], [1, 0], [0.5, 1]], L.white, red); } egg(b, [0, 1.73, 0.185], [0.05, 0.05, 0.02], [255, 204, 128, 0], 10, 6);
  B(0, 0.2, 0.92, 0.02, 0.78, 0.92, wood); b.quad([-0.44, 0.795, 0.212], [0.44, 0.795, 0.212], [0.44, 0.905, 0.212], [-0.44, 0.905, 0.212], chalkUV(7), L.chalk, WHITE);
}
function stand(b) { const k = C('#8d6a3c', 0.5), n = 10; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, e = (i + 1) / n * 6.2832, p = (q, y) => [Math.cos(q) * 0.13, y, Math.sin(q) * 0.13]; for (const y of [0.02, 0.26, 0.5]) rod(b, p(a, y), p(e, y), 0.011, k); rod(b, p(a, 0.02), p(a, 0.5), 0.007, k); } egg(b, [0, 0.015, 0], [0.13, 0.012, 0.13], C('#3a2a1c'), 12, 4); }
/** Folded, with its handle up. */
function brolly(b) { const y = C(YELLOW, 0.15), d = C('#d9a514', 0.15); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; rod(b, [0.02 + Math.cos(a) * 0.008, 0.06, Math.sin(a) * 0.008], [0.05 + Math.cos(a) * 0.034, 0.62, Math.sin(a) * 0.034], 0.017, i % 2 ? y : d); } rod(b, [0.05, 0.6, 0], [0.062, 0.82, 0], 0.009, C('#d9d6cf', 0.6)); let l = [0.062, 0.82, 0]; for (let i = 1; i < 7; i++) { const a = i / 6 * Math.PI, q = [0.062 + 0.035 * (1 - Math.cos(a)), 0.82 + Math.sin(a) * 0.045, 0]; rod(b, l, q, 0.013, C('#8a5a2e', 0.3)); l = q; } }
/** A watering can, held at its handle. */
function can(b) { const m = C('#4f8a7a', 0.55), n = 10; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, e = (i + 1) / n * 6.2832, p = (q, y) => [Math.cos(q) * 0.085, y, 0.1 + Math.sin(q) * 0.1]; b.quad(p(e, -0.24), p(a, -0.24), p(a, -0.05), p(e, -0.05), UV, L.white, m); b.tri([0, -0.055, 0.1], p(e, -0.055), p(a, -0.055), [[0, 0], [1, 0], [0, 1]], L.white, C('#5f9d8c', 0.4)); } rod(b, [0, -0.19, 0.19], [0, 0.0, 0.42], 0.014, m); egg(b, [0, 0.005, 0.43], [0.038, 0.03, 0.02], C('#d9b45a', 0.6), 8, 5); rod(b, [0, -0.05, 0.19], [0, 0.01, 0.08], 0.01, m); rod(b, [0, 0.01, 0.08], [0, 0, -0.02], 0.012, m); rod(b, [0, 0, -0.02], [0, -0.18, 0.0], 0.01, m); }
/** Drops that stay where they are on the pane. */
function drops(b) { const R = rng(406), w = C('#9db4c2', 0.9); for (let i = 0; i < 70; i++) { const s = 0.4 + R() * 0.8; egg(b, [-1.2 + R() * 2.4, 0.72 + R() * 1.27, 1.082], [0.009 * s, 0.012 * s, 0.004], w, 6, 4); } }
