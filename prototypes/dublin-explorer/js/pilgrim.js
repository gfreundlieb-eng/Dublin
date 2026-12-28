// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// The pilgrim way along Thomas Street and James's Street: a passport with five stamps, so that the long way to the Storehouse has
// a goal of its own. Each stamp is another small job: look up and count, buy an apple, put a story in order, walk three times
// round the fountain; the last stamp at St James's Church shows the way to the Storehouse.
// S.way = { pass: 1, got: { john: 1, … }, laps: n }. The places: liberties.js. Sources: evidence/door.md, iteration 93.
import { LAPS } from './layout.js';

/** id, who and where one gets the stamp; pos = where the person stands and looks. */
export const STAMPS = [
  { id: 'start', who: 'Bríd', body: 'f', face: '👵', mark: '👣', place: 'High Street end', pos: [-683, 277.2, 1.2], look: { top: 'long', topCol: '#2c5a8c', hair: 'buns', hairCol: '#c9c4ba', skin: '#f0cdb2', hat: 'beanie', hatCol: '#e3b23c' } },
  { id: 'john', who: 'Brother Tom', body: 'm', face: '🧔', mark: '🔔', place: "John's Lane Church", pos: [-764.4, 275.2, 0.3], look: { top: 'coat', topCol: '#26221f', hair: 'buzz', hairCol: '#8b857a', skin: '#e2ab88', hat: 'none', beard: true } },
  { id: 'market', who: 'Dolores', body: 'f', face: '👩‍🦰', mark: '🍎', place: 'Liberty Market', look: { top: 'jacket', topCol: '#2f6b45', hair: 'long', hairCol: '#a4502a', skin: '#f3d1b8', hat: 'none' } },
  { id: 'emmet', who: 'Kathleen', body: 'f', face: '👩‍🏫', mark: '📜', place: "St Catherine's Church", pos: [-912, 292.3, -2.9], look: { top: 'coat', topCol: '#7a2f3a', hair: 'waves', hairCol: '#3a2418', skin: '#e8b896', hat: 'none' } },
  { id: 'water', who: 'Christy', body: 'm', face: '👴', mark: '⛲', place: 'The old fountain', pos: [-1118.4, 281.3, -0.7], look: { top: 'jacket', topCol: '#5a5038', hair: 'buzz', hairCol: '#d9d4c8', skin: '#e8b896', hat: 'cap', hatCol: '#3b4a3a' } },
  { id: 'james', who: 'Manus', body: 'm', face: '🧑', mark: '🐚', place: "St James's Church", pos: [-1042.4, 294.9, 2.9], look: { top: 'parka', topCol: '#1f4f9c', hair: 'curls', hairCol: '#5a3b22', skin: '#f0cdb2', hat: 'none' } },
];
export const NEED = STAMPS.length - 1; // the first person only gives one the passport
/** What happened to Robert Emmet, in the right order. */
const STORY = ['In July 1803 he led a rising in this street.', 'He hid for some weeks.', 'The soldiers found him.', 'He gave a famous speech at his trial.', 'He was hanged in front of this church.'];
const HELLO = { start: 'Hello there! Are you walking to the Storehouse? Then take a pilgrim passport with you!', john: 'Good evening! You look like a pilgrim. But first you have to look up.', market: "Howya, love! Lovely apples, fresh this morning! You look hungry.", emmet: 'Do you know what happened here? I have mixed up my notes. Can you help me?', water: "D'you know what people did here in the old days? They walked round this fountain three times.", james: 'Welcome to the end of the street, and to the start of the Camino!' };

export class Pilgrim {
  /** W.liberty = the number of Dolores's stall. */
  constructor({ W }) { this.W = W; this.turn = 0; this.last = null; this.on = false; this.list = STAMPS.map(p => ({ id: 'way-' + p.id, quay: 'way', who: p.who, icon: p.mark, body: p.body, look: p.look, exact: p.pos, ...(p.pos ? {} : { stall: W.liberty }), open: () => this.open(p.id), isDone: () => p.id === 'start' ? !!this.S.pass : this.has(p.id), info: 'The pilgrim way', pack: 'way' })); }
  cast() { return this.list; }
  get S() { const S = this.ui.S(); const w = S.way = S.way || {}; w.got = w.got || {}; return w; }
  has(id) { return !!this.S.got[id]; }
  /** How many of the five stamps there are. */
  count() { return STAMPS.filter(p => this.has(p.id)).length; }
  /** Who is next: the first without a stamp, in the order of the street; a person near St James's comes last. */
  next() { return !this.S.pass ? STAMPS[0] : STAMPS.slice(1, -1).find(p => !this.has(p.id)) || (this.has('james') ? null : STAMPS[NEED]); }
  goal() { const n = this.next(); return n && 'chat:way-' + n.id; }
  passport() { return `<div class="way" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0">${STAMPS.slice(1).map(p => { const ok = this.has(p.id); return `<div style="width:96px;height:96px;padding:0 9px;box-sizing:border-box;border-radius:50%;border:3px ${ok ? 'solid #1f4f9c' : 'dashed #9aa3ad'};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-size:11px;line-height:1.15;font-weight:700;color:${ok ? '#1f4f9c' : '#6b7480'};${ok ? 'transform:rotate(' + (p.id.length % 3 * 7 - 7) + 'deg);background:#eef4ff' : ''}"><span style="font-size:26px;${ok ? '' : 'filter:grayscale(1);opacity:.45'}">${p.mark}</span>${this.ui.esc(p.place)}</div>`; }).join('')}</div>`; }
  note() { const { esc } = this.ui, n = this.count(), w = this.next(); return `<div class="note"><h3>🐚 The pilgrim way (${n}/${NEED})</h3><p class="small" style="margin:0 0 4px">${this.S.pass ? n === NEED ? 'Your pilgrim passport is full. Buen camino!' : 'Five stamps on the way from Thomas Street to St James’s Church.' : 'Bríd gives you a pilgrim passport at the start of Thomas Street.'}</p>${this.S.pass ? this.passport() : ''}${w ? `<p><button class="gl" data-way="1">Show me the way to ${esc(w.who)}</button></p>` : ''}</div>`; }
  bind(c) { c.querySelector('[data-way]')?.addEventListener('click', () => this.ui.lead(this.goal())); }

  // ---------------------------------------------------------------- the people
  open(id) {
    const p = STAMPS.find(q => q.id === id); if (id !== 'start' && this.has(id)) return this.again(p); if (this.S.pass) return id === 'start' ? this.again(p) : this.task(p);
    const go = () => { this.S.pass = 1; this.ui.save(); this.ui.sound.play('found', 0.5); this.ui.openModal(`${this.ui.head('🐚', 'Your pilgrim passport', 'Five stamps on one street')}<div class="body"><p>Pilgrims to Santiago get a stamp in every place. Collect <b>five stamps</b> on the way to St James’s Church. It is on your way to the Storehouse!</p>${this.passport()}<p class="small">You find the passport in your 📒 notes. Follow the blue signs with the yellow shell.</p><div class="btnrow"><button class="btn" id="wGo">${id === 'start' ? "Let's go!" : 'Get the first stamp here'}</button></div></div>`, c => { c.querySelector('#wGo').onclick = () => { if (id !== 'start') return this.task(p); this.ui.lead(this.goal()); this.ui.toast('🐚 Follow the arrow to the first stamp: the church with the very high tower.', 5200); }; }); };
    this.quiz(p, { say: id === 'start' ? HELLO.start : 'Have you got a pilgrim passport? No? Here, take one of mine!', ask: 'What do you say?', a: ["That's very kind of you. What do I have to do?", "That's very kind from you. What must I to do?", "That's very friend of you. What I have to do?"], no: 'kind OF you. And after “have to” comes the verb: to DO.' }, go);
  }
  quiz(p, q, next) { this.ui.quiz({ icon: p.mark, title: p.who, sub: p.place, face: p.face, body: p.body, who: 'way-' + p.id, mute: 1, key: 'way-' + p.id + (q.k || ''), ...q }, next); }
  again(p) { const n = this.next(); this.ui.toast({ start: '👵 “Have you got all your stamps? Follow the yellow shells!”', john: '🔔 “Twelve, and every one of them has seen more rain than you and me.”', market: '🍎 “Was the apple nice? Tell your friends, love!”', emmet: '📜 “Now I can tell the story without my notes. Thank you!”', water: "⛲ “I still walk round it every morning. It's cheaper than a gym.”", james: '🐚 “Buen camino! The Storehouse is down the lane, you can\'t miss it.”' }[p.id] + (n && p.id !== 'james' ? ` Next stamp: ${n.place}.` : ''), 5200); }
  task(p) {
    if (p.id === 'john') return this.quiz(p, { say: HELLO.john + ' How many men of stone are standing on this side of the tower, over the round window?', ask: 'Look up at the tower! What do you answer?', a: ['There are three of them.', 'There is three of them.', 'There are five of them.'], no: 'Go back and look up at the tower. And more than one: there ARE.', other: '👀 Let me look again' },
      () => this.quiz(p, { k: 2, say: 'Three on every side, so there are twelve. James Pearse made them.', ask: 'How can you say it, too?', a: ['They were made by James Pearse.', 'They were made from James Pearse.', 'They are make by James Pearse.'], no: 'Passive: were + MADE. And who did it? BY …' }, () => this.stamp(p, '“You have good eyes! Most people never look up.”')));
    if (p.id === 'market') return this.quiz(p, { say: HELLO.market, ask: 'You want to know the price. What do you ask?', a: ['How much are the apples?', 'How much cost the apples?', 'How many are the apples?'], no: 'How much ARE the apples? Or: how much DO the apples cost?' },
      () => this.quiz(p, { k: 2, say: 'Six for two euro. But for a pilgrim, one is free!', ask: 'What do you answer?', a: ["Thank you! I'll take the smallest one.", "Thank you! I'll take the most small one.", "Thank you! I'll become the smallest one."], no: 'small – smaller – the SMALLEST. And “become” means “werden”.' }, () => { this.stamp(p, '“The smallest? Not at all, love. Here, take the biggest!”'); }));
    if (p.id === 'emmet') return this.order(p);
    if (p.id === 'water') return this.quiz(p, { say: HELLO.water, ask: 'You want to know more. What do you ask?', a: ['Why did they do that?', 'Why they did that?', 'Why did they that?'], no: 'A question in the past: why DID they DO …?' }, () => { this.walk(true); });
    const left = STAMPS.slice(1, -1).filter(q => !this.has(q.id)); if (left.length) { this.ui.openModal(`${this.ui.head('🐚', p.who, p.place)}<div class="body"><div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>“${this.ui.esc(HELLO.james)} Show me your passport. ${left.length === 1 ? 'One stamp is' : left.length + ' stamps are'} still missing.”</span></div></div>${this.passport()}<div class="btnrow"><button class="btn" id="wNext">Show me the way to ${this.ui.esc(left[0].who)}</button><button class="btn sec" data-close>Later</button></div></div>`, c => { c.querySelector('#wNext').onclick = () => this.ui.lead(this.goal()); }); return; }
    this.why(p);
  }
  /** Five sentences to put in order. */
  order(p) {
    const { openModal, head, esc, sound } = this.ui, mix = [3, 0, 4, 2, 1]; let n = 0;
    openModal(`${head('📜', p.who, p.place)}<div class="body"><div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>“${esc(HELLO.emmet)}”</span></div></div><div class="q"><h3>The story of Robert Emmet: what happened first, and then?</h3><p class="small">Tap the sentences in the right order. The board next to the gate can help you.</p><div class="ans">${mix.map(i => `<button data-o="${i}">${esc(STORY[i])}</button>`).join('')}</div><div class="fb" aria-live="polite"></div></div><div class="btnrow"><button class="btn hide" id="wOk">Go on ➜</button><button class="btn sec" data-close>Later</button></div></div>`, c => {
      const fb = c.querySelector('.fb'); c.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { if (b.classList.contains('ok')) return; if (+b.dataset.o !== n) { sound.play('wrong', 0.6); fb.textContent = n ? `✗ Not yet. What happened after “${STORY[n - 1]}”?` : '✗ That was later. How did it all begin?'; return; } b.classList.add('ok'); b.textContent = `${++n}. ${STORY[n - 1]}`; sound.play('right', 0.5); fb.textContent = n < 5 ? '✓' : '✓ Correct!'; if (n === 5) { const o = c.querySelector('#wOk'); o.classList.remove('hide'); o.onclick = () => this.stamp(p, '“That is it! First, then, after that, in the end: now it is a real story.”'); } });
    });
  }
  // ---------------------------------------------------------------- three times round the fountain
  walk(begin) { this.on = true; this.turn = 0; this.last = null; this.done = 0; if (begin) { this.ui.closeModal(); this.ui.toast(`⛲ “It was an old custom: for the dead, and for good luck, some say. Go on, walk round it ${this.ui.tune.way_laps === 3 ? 'three' : this.ui.tune.way_laps} times!”`, 6500); } }
  update(player, busy) {
    if (!this.on || busy) return; const x = player.pos[0] - LAPS[0], z = player.pos[2] - LAPS[1], d = Math.hypot(x, z); if (d > 40) { this.on = false; this.last = null; return this.ui.toast('⛲ You have left the fountain. Talk to Christy when you want to try again.', 4200); } if (d > 12) { this.last = null; return; }
    const a = Math.atan2(x, z); if (this.last !== null) { let k = a - this.last; k -= Math.round(k / 6.28318) * 6.28318; this.turn += k; } this.last = a; const n = Math.floor(Math.abs(this.turn) / 6.28318 + 0.02), all = this.ui.tune.way_laps; if (n <= this.done) return; this.done = n;
    if (n < all) { this.ui.sound.play('right', 0.5); return this.ui.toast(`⛲ ${n === 1 ? 'Once' : n === 2 ? 'Twice' : n + ' times'} round the fountain! ${all - n} more.`, 3200); } this.on = false; this.stamp(STAMPS[4], '“Three times! Once, twice, three times. Now nothing can go wrong for you.”');
  }
  why(p) {
    const { openModal, head, esc } = this.ui, A = [['I want to see the world.', '“Good! Then walk slowly. The world is not in a hurry.”'], ['I need time to think.', '“The best thoughts come after ten kilometres. Trust me.”'], ['I want to meet new people.', '“You have met five of them already, on one single street!”']];
    openModal(`${head('🐚', p.who, p.place)}<div class="body"><div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>“${esc(HELLO.james)} All the other stamps are here, well done! One question for every pilgrim: why are you walking?”</span></div></div><div class="q"><h3>There is no wrong answer. What do you say?</h3><div class="ans">${A.map(([t], i) => `<button data-y="${i}">${esc(t)}</button>`).join('')}</div></div></div>`, c => c.querySelectorAll('[data-y]').forEach(b => b.onclick = () => this.stamp(p, A[+b.dataset.y][1])));
  }
  stamp(p, line) {
    const { openModal, closeModal, head, esc, sound, tune, addPoints, save, lead, seen } = this.ui; this.S.got[p.id] = 1; addPoints(tune.points_way); save(); const n = this.next(), all = !n, far = !seen('guinness'); sound.play(all ? 'found' : 'right', 0.7);
    openModal(`${head(p.mark, all ? 'Your passport is full!' : 'A new stamp!', `${this.count()} of ${NEED} · +${tune.points_way} points`)}<div class="body"><div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>${esc(line)}</span></div></div>${this.passport()}${all ? `<p>You have walked the first mile of the Camino. The rest of the way is in Spain … or you walk down the lane next to the church: ${far ? 'there is the <b>Guinness Storehouse</b>!' : 'you know the Storehouse already.'}</p><p class="small"><b>Buen camino!</b> = Have a good walk! That is what pilgrims say to each other.</p>` : `<p class="small">Next stamp: <b>${esc(n.place)}</b></p>`}<div class="btnrow"><button class="btn" id="wOn">${all ? far ? '🍺 Show me the way to the Storehouse' : 'Buen camino!' : '🐚 Show me the next stamp'}</button><button class="btn sec" data-close>Close</button></div></div>`, c => { c.querySelector('#wOn').onclick = () => { if (all && !far) return closeModal(); lead(all ? 'guinness' : this.goal()); }; });
  }
}
