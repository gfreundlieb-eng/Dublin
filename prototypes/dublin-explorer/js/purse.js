// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Pocket money: some euros for each day of the trip. Breakfast is free at the hostel; lunch, dinner, a bike and souvenirs
// cost money. In the evening one tells Sophie what one spent it on. Nobody gets stuck: walking and soup at the hostel are free.
// Prices are made up for the game, near what one pays in Dublin; the day ticket for a bike costs what dublinbikes asked for it.

const it = (id, icon, name, say, cents, kind = 'snack') => ({ id, icon, name, say, cents, kind });
const PUB = [it('stew', '🍲', 'Irish stew with brown bread', 'the Irish stew', 1450, 'meal'), it('soup', '🥣', 'Vegetable soup', 'the vegetable soup', 750, 'meal'), it('choc', '☕', 'Hot chocolate', 'a hot chocolate', 420)];
export const MENUS = {
  cart: [it('cocoa', '☕', 'Hot chocolate with marshmallows', 'a hot chocolate with marshmallows', 390, 'cup'), it('ctea', '🍵', 'Cup of tea', 'a cup of tea', 260, 'cup'), it('scone', '🧁', 'Warm scone with jam', 'a warm scone with jam', 320), it('cookie', '🍪', 'Oat cookie', 'an oat cookie', 220)],
  bakery: [it('sausage', '🥧', 'Warm sausage roll', 'a warm sausage roll', 380, 'meal'), it('soda', '🥪', 'Soda bread with cheese', 'the soda bread with cheese', 450, 'meal'), it('bscone', '🧁', 'Fruit scone', 'a fruit scone', 250), it('gur', '🍰', 'Gur cake, an old Dublin cake', 'a slice of gur cake', 220)],
  corner: [it('roll', '🥖', 'Chicken fillet roll', 'a chicken fillet roll', 550, 'meal'), it('sandwich', '🥪', 'Cheese sandwich', 'a cheese sandwich', 420, 'meal'), it('apple', '🍎', 'Apple', 'an apple', 80), it('water', '💧', 'Bottle of water', 'a bottle of water', 160), it('bar', '🍫', 'Chocolate bar', 'a chocolate bar', 190)],
  supermacs: [it('burger', '🍔', 'Burger and chips', 'a burger and chips', 980, 'meal'), it('curry', '🍟', 'Curry chips', 'the curry chips', 560, 'meal'), it('lemonade', '🥤', 'Lemonade', 'a lemonade', 290)],
  chipper: [it('cod', '🐟', 'Cod and chips', 'the cod and chips', 1350, 'meal'), it('chips', '🍟', 'Bag of chips', 'a bag of chips', 520, 'meal')],
  bewleys: [it('lunch', '🥣', 'Soup and brown bread', 'the soup and brown bread', 850, 'meal'), it('tea', '🫖', 'Pot of tea', 'a pot of tea', 390), it('bun', '🍒', 'Cherry bun', 'a cherry bun', 360)],
  gifts: [it('card', '💌', 'Postcard', 'a postcard', 120, 'gift'), it('magnet', '🧲', 'Fridge magnet', 'a fridge magnet', 450, 'gift'), it('keysheep', '🐑', 'Sheep key ring', 'a sheep key ring', 550, 'gift'), it('socks', '🧦', 'Shamrock socks', 'the shamrock socks', 700, 'gift')],
  eason: [it('card', '💌', 'Postcard', 'a postcard', 120, 'gift'), it('pen', '🖊️', 'Harp pen', 'a pen with a harp', 250, 'gift'), it('tales', '📗', 'Irish fairy tales', 'a book of Irish fairy tales', 800, 'gift')],
};
MENUS.phoenix = MENUS.cart; // the tea rooms in the Phoenix Park
MENUS.howth = MENUS.chipper; // The Hungry Seal sells the same good things
/** Who stands behind the counter: the same voice that takes the order there (js/roomlore.js). */
const TILL = { cart: 'kate f', bakery: 'jd m', corner: 'grit m', supermacs: 'jordan f', chipper: 'grit m', howth: 'grit m', abbey: 'jemmy m', stream: 'robyn f', caseys: 'brian m', heather: 'louise f', fisher: 'stephen m', mcgann: 'natalie f', phoenix: 'kate f', wall: 'brian m', bewleys: 'louise f', gifts: 'cleo f', eason: 'thomas m', palace: 'seand m', gogarty: 'sinead f', auld: 'brian m', quays: 'jeremy m', brazen: 'robyn f', cobble: 'jemmy m', oval: 'jordan f', stag: 'patrick m', odon: 'stephenn m', tbar: 'zoey f' };
export const tillOf = id => { const [who, body] = (TILL[id] || 'kate f').split(' '); return { who, body }; };
export const menuOf = (id, pub) => MENUS[id] || (pub ? PUB : null);
const FREE = { id: 'free', icon: '🥣', name: 'Soup and toast in the hostel kitchen', say: 'soup and toast', cents: 0, kind: 'meal' }, TICKET = { id: 'bike', icon: '🚲', name: 'Bike ticket for one day', say: 'a bike for one day', cents: 350, kind: 'bike' };
export const eur = c => '€' + (c / 100).toFixed(2);
const ASK = [
  { a: s => [`Could I have ${s}, please?`, `Could I become ${s}, please?`, `Give me ${s}!`], no: '“Become” means “werden”. Say: “Could I have …, please?”' },
  { a: s => [`I'd like ${s}, please.`, `I will ${s}, please.`, `I like ${s} to have.`], no: '“Ich will” is not “I will”. Say: “I\'d like …, please.”' },
  { a: s => [`Can I get ${s}, please?`, `Can I ${s} get, please?`, `You must give me ${s}.`], no: 'The verb comes before the thing: “Can I get …?”' },
];
const RENT = [
  { say: 'Howya! Would you like to rent a bike?', a: ["Yes, please. I'd like a bike for one day.", 'Yes, I will a bike for one day.', 'Yes. Give me a bike!'], no: '“Ich will” is not “I will”. Say: “I\'d like …”' },
  { say: 'No bother! You must be fourteen or older. How old are you?', a: ["I'm fifteen years old.", 'I have fifteen years.', 'I am fifteen years.'], no: 'In English you ARE fifteen, or you are fifteen years OLD.' },
  { say: 'Grand. One more thing: on which side of the road do we ride in Ireland?', a: ['On the left.', 'On the right.', 'In the middle.'], no: 'Look at the cars! Ireland is not like Germany here.' },
];

export class Purse {
  /** ui: the helpers of game.js; ui.home() = is the player at the hostel, ui.food() = places to eat nearby, ui.show(text) = the money in the top bar. */
  constructor(ui) { this.ui = ui; }
  /** Today: n = number of the day, left = cents, log = [[id, cents, kind, say]] of what was paid. */
  get day() { const S = this.ui.S(), d = S.purse; if (d && Number.isFinite(d.left) && Array.isArray(d.log)) return d; return S.purse = { n: 1, left: Math.round(this.ui.tune.pocket_money * 100), log: [] }; }
  /** What there is every morning: legends get more. */
  get gets() { return Math.round(this.ui.tune.pocket_money * 100) + (this.ui.rank() >= 7 ? 1000 : 0); }
  get bike() { return this.day.log.some(l => l[0] === 'bike'); }
  meals() { return this.day.log.filter(l => l[2] === 'meal'); }
  shown() { this.ui.show(eur(this.day.left)); }
  days() { return this.ui.S().days || 0; }
  pay(i) { const d = this.day; if (i.cents > d.left) return false; d.left -= i.cents; d.log.push([i.id, i.cents, i.kind, i.say]); this.ui.paid?.(i); this.ui.save(); this.shown(); this.ui.did('spend'); return true; }
  /** What one can eat or buy in this house. */
  menu(id, pub, title) {
    this.at = tillOf(id); this.ui.warm('till');
    const { openModal, head, esc } = this.ui, l = menuOf(id, pub), left = this.day.left;
    openModal(`${head('💶', title, `You have ${eur(left)} left today.`)}<div class="body"><div class="wares">${l.map(i => `<div><b>${i.icon}</b><strong>${esc(i.name)}</strong><span>${eur(i.cents)}${i.kind === 'meal' ? ' · a meal' : ''}</span><button class="btn" data-i="${i.id}" ${i.cents > left ? 'disabled' : ''}>${i.cents > left ? '🔒 Too expensive' : 'Order'}</button></div>`).join('')}</div>
      <p class="small">Your money has to last for lunch and dinner. What you save is yours tomorrow, too.</p><div class="btnrow"><button class="btn sec" data-close>Not now, thanks</button></div></div>`, c => c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => this.order(l.find(i => i.id === b.dataset.i), () => this.menu(id, pub, title))));
  }
  /** Say it politely, then pay. done = what comes after that, back = where the card came from. */
  order(i, back, done = null) {
    const n = this.day.log.length + this.days(), q = ASK[n % ASK.length];
    this.quiz({ icon: i.icon, title: i.name, sub: `${eur(i.cents)} · at the counter`, say: 'Hiya! What can I get you?', ...this.at, face: this.at?.body === 'm' ? '👨‍💼' : '👩‍💼', ask: 'What do you say?', a: q.a(i.say), no: q.no, key: i.id + n, back }, () => this.counter(i, done));
  }
  /** The price, a note, and the change to check. */
  counter(i, done) {
    const d = this.day, note = [500, 1000, 2000, 5000].find(v => v >= i.cents), back = note - i.cents, exact = !back || note > d.left, end = () => { this.pay(i); this.receipt(i, done); }; if (exact) return end();
    const wrong = [back + 100, back >= 100 ? back - 50 : back + 50], easy = this.ui.easy();
    this.quiz({ icon: '💶', title: 'Check your change', sub: i.name, say: `That's ${eur(i.cents)}, please.`, ...this.at, face: this.at?.body === 'm' ? '👨‍💼' : '👩‍💼', ask: `You pay with a ${eur(note).replace('.00', '')} note. How much change do you get?`, hint: easy ? `${eur(note)} − ${eur(i.cents)} = ?` : '', a: [back, ...wrong].map(eur), no: `Work it out: ${eur(note)} minus ${eur(i.cents)}.`, key: 'change' + i.id + d.log.length }, end);
  }
  receipt(i, done) {
    const { openModal, head, esc, sound, hold } = this.ui, left = this.day.left, m = this.meals().length; sound.play('found', 0.5); if (i.kind !== 'bike' && i.kind !== 'coin') hold(i.kind === 'gift' ? 'bag' : i.kind === 'meal' ? PUB.includes(i) ? null : 'bag' : 'cup'); // in a pub one eats at the table
    const line = i.kind === 'meal' ? m === 1 ? 'That was your lunch. ✓' : m === 2 ? 'That was your dinner. ✓ Now go back to the hostel and tell Sophie about your day.' : 'You were really hungry!' : i.kind === 'gift' ? 'A nice present to take home.' : i.kind === 'bike' ? 'You can take a bike at every station today.' : 'Enjoy it!';
    openModal(`${head(i.icon, 'Here you are!', i.name)}<div class="body"><div class="stamp">${i.cents ? `✓ Paid: ${eur(i.cents)}` : '✓ On the house!'}</div><p>${esc(line)}</p><p><b>You have ${eur(left)} left.</b></p><div class="btnrow"><button class="btn" id="pOk">${done ? '🚲 Get on the bike' : 'Thanks! Bye!'}</button></div></div>`, c => { c.querySelector('#pOk').onclick = () => { this.ui.closeModal(); done?.(); }; });
  }
  /** One line of a person and three answers, the first is right. */
  quiz(q, next) {
    const { openModal, head, esc, answers, sound, canSpeak, say } = this.ui;
    openModal(`${head(q.icon, q.title, q.sub)}<div class="body"><div class="tour"><div class="av">${q.face || '🧑‍💼'}</div><div class="bubble"><span>“${esc(q.say)}”</span></div></div>${q.show || ''}<div class="q"><h3>${esc(q.ask)}</h3>${q.hint ? `<p>${esc(q.hint)}</p>` : ''}${q.extra || ''}<div class="ans">${answers(q.a, q.key)}</div><div class="fb" aria-live="polite"></div></div><div class="btnrow"><button class="btn hide" id="pNext">Go on ➜</button><button class="btn sec" id="pBack">${q.other || (q.back ? 'Back' : 'Later')}</button></div></div>`, c => {
      const fb = c.querySelector('.fb'), go = c.querySelector('#pNext'); let over = false; if (canSpeak()) say(q.say, { body: q.body || 'f', who: q.who || '', only: !!q.mute }); c.querySelector('#pBack').onclick = () => q.back ? q.back() : this.ui.closeModal();
      c.querySelectorAll('.ans button').forEach(b => b.onclick = () => { if (over) return; if (+b.dataset.i) { sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = '✗ ' + q.no; return; } over = true; sound.play('right', 0.6); b.classList.add('ok'); fb.textContent = '✓ Correct!'; go.classList.remove('hide'); go.focus(); go.onclick = next; });
    });
  }
  /** At a station. ride = get on. The first time somebody explains it, later one only pays. */
  rent(name, ride) {
    const { openModal, head, S, save } = this.ui; if (this.bike) return ride(); if (this.ui.rank() >= 6) { this.pay({ ...TICKET, cents: 0 }); return ride(); } this.at = { who: 'john', body: 'm' }; this.ui.warm('till');
    if (this.day.left < TICKET.cents) return openModal(`${head('🚲', `Bike station: ${name}`)}<div class="body"><p>A bike costs ${eur(TICKET.cents)} for one day. You only have ${eur(this.day.left)} left.</p><p>Walking is free, and the Luas is waiting in O'Connell Street!</p><div class="btnrow"><button class="btn" data-close>OK, I'll walk</button></div></div>`);
    if (S().biker) return this.order(TICKET, null, ride);
    const step = k => k === RENT.length ? (S().biker = 1, save(), this.counter(TICKET, ride)) : this.quiz({ ...RENT[k], icon: '🚲', title: `Bike station: ${name}`, sub: `${eur(TICKET.cents)} for one day`, ask: 'What do you say?', face: '👨‍🔧', body: 'm', who: 'john', key: 'rent' + k }, () => step(k + 1)); step(0);
  }
  /** The card behind the money in the top bar. */
  open() {
    const { openModal, head, esc, home, food, lead, closeModal } = this.ui, d = this.day, m = this.meals(), at = home(), row = (ok, icon, t, x = '') => `<li>${ok ? '✓' : '○'} ${icon} <b style="display:inline">${t}</b>${x ? ` – ${x}` : ''}</li>`, full = m.length > 1;
    const near = full ? [] : food();
    openModal(`${head('💶', 'My pocket money', `Day ${d.n} in Dublin · ${eur(d.left)} left`)}<div class="body">
      <div class="note"><h3>Today</h3><ul style="list-style:none;padding-left:4px">${row(true, '🥣', 'Breakfast', 'free at the hostel')}${row(m.length > 0, '🥪', 'Lunch', m[0] ? `${esc(m[0][3])}, ${eur(m[0][1])}` : 'buy something to eat')}${row(m.length > 1, '🍲', 'Dinner', m[1] ? `${esc(m[1][3])}, ${eur(m[1][1])}` : 'buy a second meal')}${row(full && false, '💬', 'In the evening', 'find Sophie in the window of the hostel')}</ul><p class="small" style="margin:6px 0 0">If you like: rent a bike 🚲 (${eur(TICKET.cents)}) or buy a souvenir 🎁.</p></div>
      ${this.ui.S().souvenirs?.length ? `<p class="small">🧺 In your bike basket: ${this.ui.S().souvenirs.length} souvenir${this.ui.S().souvenirs.length > 1 ? 's' : ''}</p>` : ''}
      ${d.log.length ? `<div class="note"><h3>What I paid for</h3><ul>${d.log.map(l => `<li>${esc(l[3])}: ${eur(l[1])}</li>`).join('')}</ul></div>` : ''}
      ${near.length ? `<div class="note"><h3>Where can I eat?</h3><div class="btnrow" style="flex-direction:column;align-items:stretch;margin:0">${near.map(p => `<button class="btn sec" data-go="${p.go}">${esc(p.name)} · ${p.m} m</button>`).join('')}</div></div>` : ''}
      <div class="btnrow">${full ? at ? '<button class="btn" id="pEve">💬 Tell Sophie about your day</button>' : '<button class="btn" data-go="home:0">🏠 Show me the way to the hostel</button>' : at ? '<button class="btn sec" id="pFree">🥣 Eat soup and toast here (free)</button>' : ''}<button class="btn sec" data-close>Close</button></div></div>`, c => {
      c.querySelectorAll('[data-go]').forEach(b => b.onclick = () => lead(b.dataset.go)); c.querySelector('#pFree')?.addEventListener('click', () => { this.pay(FREE); this.open(); }); c.querySelector('#pEve')?.addEventListener('click', () => this.evening()); });
  }
  /** In the evening: talk about the day in the simple past. */
  evening() {
    const { S, save, tune, addPoints, easy } = this.ui, d = this.day, m = this.meals(), face = '👩', gift = d.log.find(l => l[2] === 'gift'), b = d.log.find(l => l[0] === 'bike'), paid = l => l[1] ? eur(l[1]) : null, X = m[0][3], Y = m[1], spot = Y[0] === 'free' ? 'at the hostel' : 'in a pub', qs = [];
    qs.push({ say: 'Hi! How was your day? What did you have for lunch?', a: [`I had ${X} for lunch.`, `I haved ${X} for lunch.`, `I have ${X} for lunch yesterday.`], no: 'It is over, so use the simple past: have – had.' });
    if (b) qs.push({ say: 'Sounds good! And how did you get around?', a: [`I rented a bike. It cost ${eur(b[1])}.`, `I rent a bike. It costed ${eur(b[1])}.`, `I have rent a bike. It costs ${eur(b[1])}.`], no: 'rent – rented, but cost – cost. It never changes!' });
    if (gift) qs.push({ say: 'Did you buy a present, too?', a: [`Yes, I bought ${gift[3]} for ${eur(gift[1])}.`, `Yes, I buyed ${gift[3]} for ${eur(gift[1])}.`, `Yes, I buy ${gift[3]} for ${eur(gift[1])} today morning.`], no: 'buy – bought. It is an irregular verb.' });
    qs.push(paid(Y) ? { say: 'And how much did you pay for dinner?', a: [`I paid ${paid(Y)} for ${Y[3]}.`, `I payed ${paid(Y)} for ${Y[3]}.`, `I did paid ${paid(Y)} for ${Y[3]}.`], no: 'pay – paid. Look at the spelling.' } : { say: 'And what did you eat for dinner?', a: [`I ate ${Y[3]} ${spot}. It was free!`, `I eated ${Y[3]} ${spot}. It was free!`, `I eat ${Y[3]} ${spot}. It were free!`], no: 'eat – ate. And: it was.' });
    const spent = d.log.reduce((n, l) => n + l[1], 0); qs.push({ say: 'How much money did you spend today?', hint: easy() ? d.log.map(l => eur(l[1])).join(' + ') : `Your purse: ${eur(d.left + spent)} in the morning, ${eur(d.left)} now.`, a: [`I spent ${eur(spent)}.`, `I spent ${eur(spent + 200)}.`, `I spent ${eur(Math.max(50, spent - 150))}.`], no: 'Work it out again.' });
    const end = () => { const s = S(); s.days = (s.days || 0) + 1; s.purse = { n: d.n + 1, left: d.left + this.gets, log: [] }; addPoints(tune.points_evening); save(); this.shown(); this.ui.did('day'); this.night(d); };
    const step = k => k === qs.length ? easy() ? end() : this.write(end) : this.quiz({ ...qs[k], icon: '💬', title: 'An evening with Sophie', sub: `Question ${k + 1} of ${qs.length}`, face, who: 'zoey', ask: 'What do you say?', key: 'eve' + d.n + k }, () => step(k + 1)); step(0);
  }
  /** Challenge: two or three sentences of one's own. */
  write(end) {
    const { openModal, head, S, save } = this.ui;
    openModal(`${head('✍️', 'Your travel diary', 'Write two or three sentences.')}<div class="body"><p><b>What did you spend your money on? Was it worth it?</b></p><p class="small">Use the simple past: I bought …, I paid …, It cost …, I didn't have enough money for …</p><textarea id="pTxt" rows="5" maxlength="600" style="width:100%" aria-label="Your travel diary"></textarea><p class="fb" aria-live="polite"></p><div class="btnrow"><button class="btn" id="pDone">I'm finished ✓</button></div></div>`, c => {
      c.querySelector('#pDone').onclick = () => { const t = c.querySelector('#pTxt').value.trim(); if (t.split(/\s+/).filter(Boolean).length < 8) { c.querySelector('.fb').textContent = 'Write a little more, please: at least eight words.'; return; } const s = S(); s.diary = [...(s.diary || []), [this.day.n, t]].slice(-7); save(); end(); }; });
  }
  night(d) {
    const { openModal, head, tune } = this.ui, saved = d.left;
    openModal(`${head('🌙', 'Good night!', `Day ${d.n} is over`)}<div class="body"><div class="stamp">+${tune.points_evening} points</div><p>${saved >= 100 ? `Well planned! You saved <b>${eur(saved)}</b>, and you still have it tomorrow.` : 'Your money lasted for the whole day. Well done!'}</p><p>A new morning: breakfast is ready, and you get <b>${eur(this.gets)}</b> pocket money. Now you have <b>${eur(this.day.left)}</b>.</p><div class="btnrow"><button class="btn" data-close>Good morning, Dublin! ☀️</button>${this.ui.book?.done === false ? '<button class="btn sec" id="pBook">📖 Write in the guest book</button>' : ''}</div></div>`, c => c.querySelector('#pBook')?.addEventListener('click', () => this.ui.book.open()));
  }
  note() { const { esc, S } = this.ui, l = S().diary || []; return l.length ? `<div class="note"><h3>✍️ My travel diary</h3>${l.map(([n, t]) => `<p class="mine"><b>Day ${n}</b><br>${esc(t)}</p>`).join('')}</div>` : ''; }
}
