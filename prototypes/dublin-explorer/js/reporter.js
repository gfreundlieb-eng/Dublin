// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// The front page: a small newspaper in Middle Abbey Street needs a trainee. A stuffed hedgehog is missing from the Dead Zoo. The player asks people
// the right questions (question words, also as the subject), follows the trail through the east of the city, and at the end writes
// the front page (past passive). The newspaper, the people and the whole story are invented; the places are real.
// S.paper = { on: 1, got: { when: 1, … }, end: 1 }. The places: eastside.js, deadzoo.js. Sources: evidence/door.md, iteration 97.
const PEOPLE = {
  editor: { who: 'Maeve', role: 'editor of The Daily Scoop', body: 'f', face: '👩‍💼', icon: '📰', at: 'Independent House', exact: [-108.6, -82, 0.2], look: { top: 'jacket', topCol: '#6d2733', bottomCol: '#26292f', hair: 'waves', hairCol: '#7a2f1c', skin: '#f3d1b8', hat: 'none', glasses: true } },
  keeper: { who: 'Fergal', role: 'looks after the Dead Zoo', body: 'm', face: '👨‍🦳', icon: '🦔', at: 'the Dead Zoo', exact: [188.4, 350, Math.PI / 2], look: { top: 'jacket', topCol: '#25324a', bottomCol: '#25324a', hair: 'buzz', hairCol: '#b8b0a0', skin: '#e8b896', hat: 'cap', hatCol: '#25324a' } },
  reader: { who: 'Brigid', role: "helps at Sweny's", body: 'f', face: '👵', icon: '🍋', at: "Sweny's", exact: [184.3, 187.4, Math.PI / 2 + 0.1], look: { top: 'coat', topCol: '#d8d2c2', bottomCol: '#4a4640', hair: 'buns', hairCol: '#c8c0b0', skin: '#f0cdb2', hat: 'none', glasses: true } },
  garda: { who: 'Garda Nolan', role: 'on duty in College Street', body: 'f', face: '👮‍♀️', icon: '🧤', at: 'the Garda station', exact: [69.6, 147.9, 0], look: { top: 'jacket', topCol: '#1d2a4a', bottomCol: '#1a2238', hair: 'buns', hairCol: '#2a1c14', skin: '#d8a886', hat: 'cap', hatCol: '#1d2a4a' } },
  props: { who: 'Jack', role: 'makes the props at the Abbey Theatre', body: 'm', face: '🧑‍🎨', icon: '🎭', at: 'the Abbey Theatre', exact: [62.6, -73, Math.PI + 0.07], look: { top: 'jumper', topCol: '#3f6b5a', bottomCol: '#2f3a4a', hair: 'parted', hairCol: '#5a3b22', skin: '#f0cdb2', hat: 'none', beard: true } },
};
/** The seven questions and the three sentences for the front page. want = what one would like to know; told = the answer. */
export const LINES = [
  { id: 'when', at: 'keeper', say: 'You are from the newspaper? Terrible, just terrible! The glass case is empty!', want: 'You want to know the time.', a: ['When did you last see the hedgehog?', 'When saw you the hedgehog last?', 'When did you last saw the hedgehog?'], no: 'Question word + DID + person + basic verb: when did you SEE …', told: 'At five yesterday, when we closed. This morning he was gone, but the glass case was locked. What kind of thief locks the case again?', card: 'Last seen: 5 o\'clock. Case locked again!' },
  { id: 'key', at: 'keeper', say: 'Nothing is broken, you see. No glass on the floor.', want: 'You want to know the person with a key.', a: ['Who has a key?', 'Who does have a key?', 'Who have a key?'], no: 'WHO is the subject here, so there is no “does”: who HAS a key?', told: "Only the director and I. And the director is on holiday since this morning! Oh, wait … a man with a big box asked me the way to Sweny's.", card: "Man with a big box → Sweny's" },
  { id: 'came', at: 'reader', say: 'Hush, we are reading! Oh, the newspaper? Then come closer.', want: 'You want to know the person.', a: ['Who came in with a big box this morning?', 'Who did come in with a big box this morning?', 'Who was come in with a big box this morning?'], no: 'WHO is the subject: no “did”, just the past form. Who CAME in?', told: 'A nice young man. He bought lemon soap and said: ‘It\'s for my little friend in the box. He has been dead for a hundred years, and he smells!’', card: 'He bought lemon soap for “a little friend”.' },
  { id: 'where', at: 'reader', say: 'Everybody laughed. And then he ran off, because he was late.', want: 'You want to know the way he took.', a: ['Where did he go after that?', 'Where went he after that?', 'Where did he went after that?'], no: 'WHERE + did + he + basic verb: where did he GO?', told: 'Towards College Street. He forgot one glove here, so I took it to the Garda station.', card: 'He lost a glove → Garda station' },
  { id: 'glove', at: 'garda', say: 'Yes, the glove is here. It is a funny one: green, with gold stars.', want: 'You want to know the words on it.', a: ['What was written on it?', 'What was wrote on it?', 'What did written on it?'], no: 'Passive in the past: WAS + third form. Write, wrote, WRITTEN.', told: '“Property of the Abbey Theatre.” And one more thing: nobody has told us about a thief.', card: 'Glove: “Property of the Abbey Theatre”' },
  { id: 'why', at: 'props', say: 'My glove! Thank you! … What? I am in the newspaper?', want: 'You want to know the reason.', a: ['Why did you take the hedgehog?', 'Why you took the hedgehog?', 'Why did you took the hedgehog?'], no: 'WHY + did + you + basic verb: why did you TAKE …', told: 'Take? I borrowed him! He is the star of our new play for children. The director gave him to me last night. She even wrote a letter for Fergal.', card: 'Borrowed for a play for children!' },
  { id: 'letter', at: 'props', say: 'Fergal must know that! There was a letter for him.', want: 'You want to know what happened to the letter.', a: ['Where did you put the letter?', 'Where you did put the letter?', 'Where have you put the letter last night?'], no: '“Last night” is over, so we need the past: where DID you PUT it?', told: 'Under the doormat of the museum, so that it stays dry. That was clever, wasn\'t it? … Oh. Nobody looks under a doormat.', card: 'The letter is under the doormat.' },
  { id: 'head', at: 'editor', page: 1, say: 'Under the doormat! Ha! Quick, we need a headline.', want: 'Which headline is right?', a: ['HEDGEHOG WAS NOT STOLEN', 'HEDGEHOG DID NOT STOLEN', 'HEDGEHOG WAS NOT STOLE'], no: 'Steal, stole, STOLEN: he WAS not STOLEN.' },
  { id: 'lent', at: 'editor', page: 1, say: 'Good! Now the first sentence.', want: 'Who had him?', a: ['He was borrowed by the Abbey Theatre.', 'He borrowed the Abbey Theatre.', 'He was borrowed from the Abbey Theatre.'], no: 'The theatre did it: BY the Abbey Theatre. “From” would mean that the theatre gave him away.' },
  { id: 'found', at: 'editor', page: 1, say: 'And how does our story end?', want: 'What about the letter?', a: ['A letter was found under the doormat.', 'A letter has found under the doormat.', 'A letter was find under the doormat.'], no: 'Find, found, FOUND: a letter WAS FOUND.' },
];
const LINKS = { 'small:longstone': 'The Long Stone, in College Street', 'small:gallery': 'The National Gallery: a famous picture nobody recognised', wilde: 'Oscar Wilde, across from the coloured doors' };

export class Reporter {
  constructor() { this.list = Object.entries(PEOPLE).map(([id, p]) => ({ id: 'paper-' + id, quay: 'paper', pack: 'way', who: p.who, icon: p.icon, body: p.body, look: { prop: null, ...p.look }, exact: p.exact, info: 'The front page', open: () => this.open(id), isDone: () => this.S.end || !!this.S.on && !LINES.some(l => l.at === id && !this.has(l.id)) })); }
  cast() { return this.list; }
  get S() { const S = this.ui.S(), q = S.paper = S.paper || {}; q.got = q.got || {}; return q; }
  has(id) { return !!this.S.got[id]; }
  count() { return LINES.filter(l => this.has(l.id)).length; }
  /** Whom to talk to next. */
  next() { return this.S.end ? null : !this.S.on ? 'editor' : LINES.find(l => !this.has(l.id))?.at || 'editor'; }
  goal() { const n = this.next(); return n && 'chat:paper-' + n; }
  /** The notebook of the reporter: what one has found out. */
  notes() { const l = LINES.filter(q => q.card && this.has(q.id)); return l.length ? `<div style="margin:8px 0;padding:9px 12px;border-radius:8px;border:2px dashed #a08a6a;background:#fbf4e2;color:#2f2a22">🗒️ <b>Your notes</b>${l.map(q => `<br>• ${this.ui.esc(q.card)}`).join('')}</div>` : ''; }
  page() { return `<div style="margin:10px 0;padding:14px 16px;border-radius:4px;border:1px solid #8a8472;background:#f4eedd;color:#1d1b17;font-family:Georgia,serif;text-align:center"><div style="font-size:1.25em;font-weight:700;border-bottom:2px solid #1d1b17;padding-bottom:5px">The Daily Scoop</div><div style="font-size:1.2em;font-weight:700;margin:9px 0 2px">HEDGEHOG WAS NOT STOLEN</div><div style="font-size:2.4em;line-height:1.15">🦔</div><div style="text-align:left;margin-top:4px">He was borrowed by the Abbey Theatre. A letter was found under the doormat. The star of the new play smells of lemons.</div><div style="font-size:.85em;margin-top:8px"><i>by our new reporter</i></div></div>`; }
  note() {
    const { esc } = this.ui, n = this.count(); if (!this.S.on) return `<div class="note"><h3>📰 The front page (0/${LINES.length})</h3><p class="small">A small newspaper in Abbey Street is looking for a trainee. Maeve waits in front of Independent House.</p><p><button class="gl" data-paper="1">Show me the way to Maeve</button></p></div>`;
    return `<div class="note"><h3>📰 The front page (${n}/${LINES.length})</h3>${this.S.end ? this.page() : `<p class="small">Next: ${esc(PEOPLE[this.next()].who)}, at ${esc(PEOPLE[this.next()].at)}.</p>${this.notes()}<p><button class="gl" data-paper="1">Show me the way</button></p>`}</div>`;
  }
  bind(c) { c.querySelector('[data-paper]')?.addEventListener('click', () => this.ui.lead(this.goal())); }

  open(id) {
    const p = PEOPLE[id], n = this.next(); if (this.S.end) return this.ui.toast({ editor: '📰 “Everybody is reading your story!”', keeper: '🦔 “He is back! And now I look under the doormat every morning.”', reader: '🍋 “I read your story aloud. The whole shop laughed.”', garda: '🧤 “Case closed. There never was a case!”', props: '🎭 “He was wonderful on stage. Not one mistake!”' }[id], 4600);
    if (!this.S.on) return id === 'editor' ? this.begin(p) : this.talk(p, 'Something strange has happened to a hedgehog. If you want to know more, talk to Maeve. She has a small newspaper in Abbey Street, at Independent House.', 'Show me the way to Maeve');
    if (n !== id) return this.talk(p, { editor: 'No story yet? Then ask more questions! A good reporter asks who, what, when, where and why.', keeper: this.has('key') ? "A man with a big box, on his way to Sweny's. Ask there!" : 'Sorry, I am busy.', reader: this.has('where') ? 'I took the glove to the Garda station in College Street.' : 'Hush! We are reading. Come back later, please.', garda: this.has('glove') ? 'The Abbey Theatre. Go north, over the river!' : 'Good evening. Everything is quiet here.', props: this.has('letter') ? 'Please write that I am sorry! And that the play is great!' : 'No time, no time! Our star needs a bath.' }[id], `Show me the way to ${PEOPLE[n].who}`);
    this.step(LINES.find(l => !this.has(l.id)));
  }
  /** Somebody has only something to say. */
  talk(p, text, go) { const { openModal, head, esc } = this.ui; openModal(`${head(p.icon, p.who, p.role)}<div class="body"><div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>“${esc(text)}”</span></div></div><div class="btnrow"><button class="btn" id="tGo">${esc(go)}</button><button class="btn sec" data-close>Later</button></div></div>`, c => { c.querySelector('#tGo').onclick = () => this.ui.lead(this.goal()); }); }
  quiz(id, q, next) { const p = PEOPLE[id]; this.ui.quiz({ icon: p.icon, title: p.who, sub: p.role, face: p.face, body: p.body, who: 'paper-' + id, mute: 1, ...q }, next); }
  begin(p) {
    this.quiz('editor', { key: 'paper0', say: 'My only reporter has a cold, and I have an empty front page! Can you write? Can you ask questions?', ask: 'You would like the job. What do you say?', a: ["I'm interested in working for you.", "I'm interested to work by you.", "I'm interesting in work for you."], no: "Interested IN + WORKING. And you work FOR somebody." }, () => {
      const { openModal, head, sound, save } = this.ui; this.S.on = 1; save(); sound.play('found', 0.5);
      openModal(`${head('📰', 'The front page', 'Your first day at The Daily Scoop')}<div class="body"><div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>“You start now! A stuffed hedgehog has disappeared from the Dead Zoo. That is what Dubliners call the Natural History Museum. Go there, find Fergal and ask him everything. Then follow the trail!”</span></div></div><p>🔤 <b>trainee</b> = Praktikantin / Praktikant · <b>stuffed</b> = ausgestopft · <b>headline</b> = Schlagzeile</p><p class="small">It is a long way. Take the Luas to St Stephen's Green or a bike!</p><div class="btnrow"><button class="btn" id="tGo">To the Dead Zoo!</button></div></div>`, c => { c.querySelector('#tGo').onclick = () => this.ui.lead(this.goal()); });
    });
  }
  step(l) {
    this.quiz(l.at, { key: 'paper-' + l.id, say: l.say, ask: l.want, hint: l.page ? '' : 'What do you ask?', extra: this.notes(), a: l.a, no: l.no }, () => {
      const { sound, save, addPoints, tune } = this.ui; if (!this.has(l.id)) { this.S.got[l.id] = 1; addPoints(tune.points_paper); save(); } sound.play('right', 0.6);
      if (l.page) { const n = LINES.find(q => !this.has(q.id)); return n ? this.step(n) : this.finish(); } this.answer(l);
    });
  }
  /** The answer to a question; afterwards the next question, or the way to the next person. */
  answer(l) { const { openModal, head, esc } = this.ui, p = PEOPLE[l.at], n = LINES.find(q => !this.has(q.id)), same = n.at === l.at; openModal(`${head(p.icon, p.who, `Question ${this.count()} of 7`)}<div class="body"><p class="small">You: “${esc(l.a[0])}”</p><div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>${/^“/.test(l.told) ? esc(l.told) : `“${esc(l.told)}”`}</span></div></div>${this.notes()}<div class="btnrow"><button class="btn" id="tGo">${same ? 'Ask one more question' : `To ${esc(PEOPLE[n.at].at)}!`}</button></div></div>`, c => { c.querySelector('#tGo').onclick = () => same ? this.step(n) : this.ui.lead(this.goal()); }); }
  finish() {
    const { openModal, head, sound, save, addPoints, tune, seen, lead, closeModal, fresh } = this.ui; if (!this.S.end) { this.S.end = 1; addPoints(tune.points_paper * 3); if (/^chat:paper/.test(this.ui.S().target || '')) this.ui.S().target = null; save(); fresh(); } sound.play('found', 0.7);
    openModal(`${head('📰', 'Stop press!', 'Your story is on the front page')}<div class="body"><div class="stamp">📰 The front page · +${tune.points_paper * 3} points</div>${this.page()}<div class="tour"><div class="av">👩‍💼</div><div class="bubble"><span>“That is a front page! The hedgehog is back in his glass case. Go and say hello to him.”</span></div></div><p class="small">The hedgehog, the newspaper and this story are invented. The places are real.</p><div class="btnrow"><button class="btn" id="tHog">🦔 To the Dead Zoo</button></div><h3>The story goes on here:</h3><div class="btnrow" style="flex-direction:column;align-items:stretch">${Object.entries(LINKS).map(([i, t]) => `<button class="btn sec" data-l="${i}">${seen(i) ? '✓' : '➜'} ${t}</button>`).join('')}</div></div>`, c => {
      c.querySelector('#tHog').onclick = () => { closeModal(); lead('small:deadzoo'); }; c.querySelectorAll('[data-l]').forEach(b => b.onclick = () => lead(b.dataset.l));
    });
  }
}
