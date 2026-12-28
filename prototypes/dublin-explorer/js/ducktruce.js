// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// The duck truce: street players show a story of 1916 on St Stephen's Green. The Countess is at the College of Surgeons, the Major at the
// Shelbourne Hotel, the park keeper at the lake. There are no phones, so the player carries what they say from one to the other
// (reported speech). When everybody has got the message, all is quiet and the ducks get their supper.
// S.truce = { on: 1, got: { ask: 1, will: 1, like: 1, tired: 1, late: 1 }, end: 1 }. The places: greenside.js. Sources: evidence/door.md, iteration 96.
import { DUCK_KEEPER } from './layout.js';

const PEOPLE = {
  keeper: { who: 'Donal', role: 'plays James Kearney, the park keeper', body: 'm', face: '👨‍🌾', icon: '🦆', exact: DUCK_KEEPER, look: { top: 'coat', topCol: '#3b4a3a', hair: 'buzz', hairCol: '#8b857a', skin: '#e8b896', hat: 'cap', hatCol: '#2f3a30', beard: true } },
  countess: { who: 'Aoife', role: 'plays Countess Markievicz', body: 'f', face: '👩', icon: '🎭', exact: [-62.9, 433.4, Math.PI / 2], look: { top: 'coat', topCol: '#4c5a3a', bottomCol: '#4c5a3a', hair: 'waves', hairCol: '#5a3b22', skin: '#f3d1b8', hat: 'none' } },
  major: { who: 'Hugh', role: 'plays the Major', body: 'm', face: '🧔', icon: '🎭', exact: [89.2, 346.6, 0], look: { top: 'jacket', topCol: '#7a6a48', bottomCol: '#6d5f42', hair: 'parted', hairCol: '#3a2418', skin: '#f0cdb2', hat: 'cap', hatCol: '#6d5f42' } },
};
/** The five things one says; at = to whom. card = what was said word for word. */
export const LINES = [
  { id: 'ask', at: 'countess', say: 'Tell the Major: I will … [a tram rings its bell] … And ask him: Do you … [ding, ding!]', q: 'The tram was too loud. What do you say to the Countess?', a: ['Sorry, could you say that again, please?', 'Sorry, could you that say again, please?', 'Sorry, what you have said?'], no: 'Verb first, then “that”: could you SAY THAT again?' },
  { id: 'will', at: 'major', card: 'I will stop at noon.', by: 'The Countess', say: 'Halt! Ah, the messenger. What did the Countess say?', q: 'Tell him her message.', a: ['She said that she would stop at noon.', 'She said that I will stop at noon.', 'She said me that she stops at noon.'], no: 'Her words were “I WILL stop.” So: she said that SHE WOULD stop. And never “said me”.' },
  { id: 'like', at: 'major', card: 'Do you like ducks?', by: 'The Countess', say: 'At noon. Hm. Was that all?', q: 'Tell him her question.', a: ['She asked if you liked ducks.', 'She asked do you like ducks.', 'She asked that you like ducks.'], no: 'A yes/no question becomes: she asked IF you LIKED …' },
  { id: 'tired', at: 'keeper', card: 'My men are tired.', by: 'The Major', say: 'There you are! What did the Major say?', q: 'Tell the keeper his message.', a: ['He said that his men were tired.', 'He said that my men are tired.', 'He told that his men were tired.'], no: '“MY men ARE” → he said that HIS men WERE … And “told” needs a person: he told ME.' },
  { id: 'late', at: 'keeper', card: "Don't be late!", by: 'The Major', say: 'So he will stop, too! Anything else?', q: 'Tell the keeper what he has to do.', a: ['He told you not to be late.', "He told you don't be late.", 'He told you to not late.'], no: "An order: he told you TO do it. With “don't”: he told you NOT TO be late." },
];
const LINKS = { 'small:marsh': "Marsh's Library: books that were hit in 1916", gpo: 'The GPO, where the rising began', kilmainham: 'Kilmainham Gaol, where it ended for the leaders' };

export class DuckTruce {
  constructor() { this.list = Object.entries(PEOPLE).map(([id, p]) => ({ id: 'truce-' + id, quay: 'truce', pack: 'way', who: p.who, icon: p.icon, body: p.body, look: { prop: null, ...p.look }, exact: p.exact, info: 'The duck truce', open: () => this.open(id), isDone: () => this.S.end || !!this.S.on && !LINES.some(l => l.at === id && !this.has(l.id)) && this.next() !== id })); }
  cast() { return this.list; }
  get S() { const S = this.ui.S(), q = S.truce = S.truce || {}; q.got = q.got || {}; return q; }
  has(id) { return !!this.S.got[id]; }
  count() { return LINES.filter(l => this.has(l.id)).length; }
  /** Whom to talk to next. */
  next() { return this.S.end ? null : !this.S.on ? 'keeper' : LINES.find(l => !this.has(l.id))?.at || 'keeper'; }
  goal() { const n = this.next(); return n && 'chat:truce-' + n; }
  slip(l) { return `<div style="margin:8px 0;padding:9px 12px;border-radius:8px;border:2px dashed #a08a6a;background:#fbf4e2;color:#2f2a22">📝 <b>${this.ui.esc(l.by)}:</b> “${this.ui.esc(l.card)}”</div>`; }
  note() {
    const { esc } = this.ui, n = this.count(); if (!this.S.on) return `<div class="note"><h3>🦆 The duck truce (0/${LINES.length})</h3><p class="small">Street players on St Stephen's Green are looking for a messenger. Donal waits at the lake, next to the bridge.</p><p><button class="gl" data-truce="1">Show me the way to Donal</button></p></div>`;
    return `<div class="note"><h3>🦆 The duck truce (${n}/${LINES.length})</h3><p class="small">${this.S.end ? 'Everybody stopped, and the ducks got their supper.' : `Next: ${esc(PEOPLE[this.next()].who)}, who ${esc(PEOPLE[this.next()].role)}.`}</p><ul>${LINES.filter(l => l.card && this.has(l.id)).map(l => `<li>“${esc(l.card)}” → <b style="display:inline">${esc(l.a[0])}</b></li>`).join('')}</ul>${this.S.end ? '' : '<p><button class="gl" data-truce="1">Show me the way</button></p>'}</div>`;
  }
  bind(c) { c.querySelector('[data-truce]')?.addEventListener('click', () => this.ui.lead(this.goal())); }

  open(id) {
    const p = PEOPLE[id], n = this.next(); if (this.S.end) return this.ui.toast({ keeper: '🦆 “Listen! The only shooting today was with cameras.”', countess: '🎭 “You carried my words better than I said them!”', major: '🎭 “Do I like ducks? I love them. But don\'t tell my men!”' }[id], 4600);
    if (!this.S.on) return id === 'keeper' ? this.begin(p) : this.talk(p, 'We are playing a story from 1916, and we still need a messenger. Donal is looking for one. He is down at the lake, next to the bridge.', 'Show me the way to Donal');
    if (n !== id) return this.talk(p, { keeper: this.has('ask') ? 'The ducks are getting hungry! Does the Major know?' : 'Go to the Countess first, please. She is at the big grey house with the columns.', countess: this.has('late') ? 'Is it quiet yet? Go to the lake!' : 'You have my message. Now carry it to the Major, at the hotel. And walk with your head down!', major: this.has('late') ? 'Go to the lake. Quick march!' : this.has('like') ? 'The park keeper is waiting for my answer. Down at the lake!' : 'Who goes there? No message, no answer! The Countess is over at the College of Surgeons.' }[id], `Show me the way to ${PEOPLE[n].who}`);
    this.step(LINES.find(l => !this.has(l.id)) || LINES[4]);
  }
  /** Somebody has only something to say. */
  talk(p, text, go) { const { openModal, head, esc } = this.ui; openModal(`${head(p.icon, p.who, p.role)}<div class="body"><div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>“${esc(text)}”</span></div></div><div class="btnrow"><button class="btn" id="tGo">${esc(go)}</button><button class="btn sec" data-close>Later</button></div></div>`, c => { c.querySelector('#tGo').onclick = () => this.ui.lead(this.goal()); }); }
  quiz(id, q, next) { const p = PEOPLE[id]; this.ui.quiz({ icon: p.icon, title: p.who, sub: p.role, face: p.face, body: p.body, who: 'truce-' + id, mute: 1, ...q }, next); }
  begin(p) {
    this.quiz('keeper', { key: 'truce0', say: 'You there! We are playing an old story from 1916, and our messenger is ill. Two sides are shooting at each other across this park. And I have to feed the ducks!', ask: 'You want to help. What do you say?', a: ["I'd love to help. What do I have to do?", 'I love to helping. What must I do?', "I'd love help. What have I do?"], no: "I'D LOVE TO help. And: what DO I HAVE TO do?" }, () => {
      const { openModal, head, sound, save } = this.ui; this.S.on = 1; save(); sound.play('found', 0.5);
      openModal(`${head('🦆', 'The duck truce', 'Easter 1916, played by street actors')}<div class="body"><div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>“The Countess and her rebels are in the College of Surgeons. The Major and his soldiers are in the Shelbourne Hotel. Nobody has a phone! Carry their words from one to the other. If both sides stop, I can feed the ducks.”</span></div></div><p>🔤 <b>truce</b> = Waffenruhe · <b>messenger</b> = Bote / Botin · <b>noon</b> = 12 Uhr mittags</p><div class="btnrow"><button class="btn" id="tGo">To the Countess!</button></div></div>`, c => { c.querySelector('#tGo').onclick = () => this.ui.lead(this.goal()); });
    });
  }
  step(l) {
    this.quiz(l.at, { key: 'truce-' + l.id, say: l.say, ask: l.q, extra: l.card ? this.slip(l) : '', a: l.a, no: l.no }, () => {
      const { sound, save, addPoints, tune } = this.ui; if (!this.has(l.id)) { this.S.got[l.id] = 1; addPoints(tune.points_truce); save(); } sound.play('right', 0.6);
      if (l.id === 'ask') return this.messages('countess', '“Of course! It is always the same with these trams.”', [LINES[1], LINES[2]], 'To the Major, at the hotel!');
      if (l.id === 'will') return this.step(LINES[2]); if (l.id === 'like') return this.messages('major', '“If I like … Of course I like ducks! Everybody likes ducks. Here is my answer for the park keeper.”', [LINES[3], LINES[4]], 'To the lake!');
      if (l.id === 'tired') return this.step(LINES[4]); this.finish();
    });
  }
  messages(id, line, list, go) { const { openModal, head, esc } = this.ui, p = PEOPLE[id]; openModal(`${head('📝', 'Two messages to carry', `${this.count()} of ${LINES.length}`)}<div class="body"><div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>${esc(line)}</span></div></div>${list.map(l => this.slip(l)).join('')}<p class="small">You are not the ${id === 'major' ? 'Major' : 'Countess'}! When you tell it to somebody else, <b>I</b> becomes <b>${id === 'major' ? 'he' : 'she'}</b>, and the verb goes one step back into the past.</p><div class="btnrow"><button class="btn" id="tGo">${go}</button></div></div>`, c => { c.querySelector('#tGo').onclick = () => this.ui.lead(this.goal()); }); }
  finish() {
    const { openModal, head, sound, save, addPoints, tune, feast, seen, lead, closeModal } = this.ui; if (!this.S.end) { this.S.end = 1; addPoints(tune.points_truce * 3); if (/^chat:truce/.test(this.ui.S().target || '')) this.ui.S().target = null; save(); } sound.play('found', 0.7);
    openModal(`${head('🔔', 'Noon!', 'Nobody shoots')}<div class="body"><div class="stamp">🦆 The duck truce · +${tune.points_truce * 3} points</div><div class="tour"><div class="av">👨‍🌾</div><div class="bubble"><span>“Hear that? Nothing! Come to the water with me. They are hungry.”</span></div></div><p>This is what people tell about Easter 1916: in the middle of the fighting, both sides stopped, so that James Kearney could feed the ducks. Some say once a day, some say twice, and some say it is only a good story. They also say that he got a certificate for being so brave.</p><p class="small">The real Countess Markievicz was second in command here. The Major is invented.</p><div class="btnrow"><button class="btn" id="tFeed">🌾 Feed the ducks</button></div><h3>The story goes on here:</h3><div class="btnrow" style="flex-direction:column;align-items:stretch">${Object.entries(LINKS).map(([i, t]) => `<button class="btn sec" data-l="${i}">${seen(i) ? '✓' : '➜'} ${t}</button>`).join('')}</div></div>`, c => {
      c.querySelector('#tFeed').onclick = () => { closeModal(); feast(); this.ui.toast('🌾 Oats, not bread: that is better for them. Stay at the water!', 5200); }; c.querySelectorAll('[data-l]').forEach(b => b.onclick = () => lead(b.dataset.l));
    });
  }
}
