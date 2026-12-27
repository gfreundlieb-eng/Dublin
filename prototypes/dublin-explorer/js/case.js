// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// A detective story: the Book of Kells has disappeared. Four witnesses, six suspects, one thief. Who did it changes with
// every case, and so do the witnesses' words. S.case = { n: solved, on, seen: [clues], out: [crossed out], caught, wrong }

const base = { top: 'coat', beard: false, prop: null, scarf: null }, GREEN = '#2f6b45', BLUE = '#28509c';
/** f = woman; green = colour of the coat (else blue); gl = glasses; hat. The four together fit only one person. */
export const SUSPECTS = [
  { name: 'Fiona Daly', voice: 'louise', job: 'a painter', f: 1, green: 1, gl: 0, hat: 1, face: '👩‍🎨', why: 'I wanted to paint like the monks. I only needed the book for one night!' },
  { name: 'Conor Walsh', voice: 'daniel', job: 'a bookseller', f: 0, green: 1, gl: 1, hat: 0, face: '👨‍💼', why: 'All my life I have sold books, but never such a beautiful one. I just wanted to hold it.' },
  { name: 'Emily Hart', voice: 'laura', job: 'a tourist', f: 1, green: 0, gl: 1, hat: 0, face: '👱‍♀️', why: 'You can only see two pages a day! I wanted to know what was on the other pages.' },
  { name: 'Sean Murphy', voice: 'sean', job: 'a street musician', f: 0, green: 1, gl: 0, hat: 1, face: '🧑‍🎤', why: 'I was writing a song about the book. I needed some ideas!' },
  { name: 'Grace Burke', voice: 'orna', job: 'a teacher', f: 1, green: 0, gl: 1, hat: 1, face: '👩‍🏫', why: 'My students never believed me that the book was real. I wanted to show it to them.' },
  { name: 'Professor Quinn', voice: 'alan', job: 'a historian', f: 0, green: 0, gl: 0, hat: 0, face: '👨‍🏫', why: 'I found a mistake in my own book about it. I had to check one page!' },
];
const lookOf = s => ({ ...base, topCol: s.green ? GREEN : BLUE, shirtCol: '#e9e6df', hair: s.f ? 'long' : 'parted', hairCol: '#4a2f1d', skin: '#e8b896', hat: s.hat ? 'cap' : 'none', hatCol: '#4a4a52', wear: { glasses: !!s.gl }, bottom: 'trousers', bottomCol: '#2a2d38', shoeCol: '#1b1a1a' });
const HIDE = [{ at: [142, 2], name: 'Tara Street station', say: 'the station in Tara Street' }, { at: [98, 474], name: 'the bandstand in the park', say: "the bandstand in St Stephen's Green" }, { at: [-324, 264], name: 'the castle gate', say: 'the gate of Dublin Castle' }, { at: [-141, 104], name: "the Ha'penny Bridge", say: "the Ha'penny Bridge" }];
/** The witnesses. say(s, h): their words, h = where the thief wants to go; q + a: the question, first answer right; clue for the file. */
const WITNESS = [
  { name: 'Tom', job: 'the guard of the library', face: '💂', body: 'm', at: [20, 206], look: { top: 'jacket', topCol: '#1b2a55', hat: 'garda', hatCol: '#1b2a55', hair: 'buzz', hairCol: '#2a1a12', skin: '#8d5a3a' },
    say: s => `I was sitting on my chair when I heard a strange noise. I ran into the Long Room, but the glass box was already open! It was dark, so I only saw somebody running away. But I heard ${s.f ? 'her' : 'his'} voice. ${s.f ? 'She' : 'He'} said: ‘At last!’`,
    q: 'What do we know now?', de: 'Was wissen wir jetzt? Achte auf „he/she“ und „his/her“.', a: s => s.f ? ['The thief is a woman.', 'The thief is a man.', 'Tom saw the face of the thief.'] : ['The thief is a man.', 'The thief is a woman.', 'Tom saw the face of the thief.'], clue: s => s.f ? 'The thief is a woman.' : 'The thief is a man.' },
  { name: 'Mrs Doyle', job: 'waiting for the tram', face: '👵', body: 'f', at: [-26, 224], look: { top: 'jacket', topCol: '#8a3a5a', hair: 'buns', hairCol: '#c9c6be', skin: '#f3d1b8', hat: 'none', prop: 'bag', propCol: '#5a2c18' },
    say: s => `I was waiting for the tram when somebody ran past me with a big bag. So rude! I didn't see the face, but I remember the coat. It was the same colour as ${s.green ? 'the grass in the park' : 'the sky on a sunny day'}.`,
    q: 'What colour was the coat?', de: 'Welche Farbe hatte der Mantel?', a: s => s.green ? ['Green', 'Blue', 'Grey'] : ['Blue', 'Green', 'Grey'], clue: s => `The thief's coat is ${s.green ? 'green' : 'blue'}.` },
  { name: 'Liam', job: 'who sells newspapers', face: '🧔', body: 'm', at: [-28, 318], look: { top: 'hoodie', topCol: '#c9582a', hair: 'parted', hairCol: '#6e3420', skin: '#f3d1b8', beard: true, hat: 'beanie', hatCol: '#2a2d38' },
    say: s => s.gl ? "Somebody stopped here and bought a map of Dublin. But then they couldn't read it, because there was rain all over their glasses! They had to clean them first." : 'Somebody stopped here and looked at the bus times over there. The letters are so small that I can\'t read them without my glasses. But this person had no problem at all, and they weren\'t wearing any.',
    q: 'What does Liam tell us?', de: 'Was erfahren wir von Liam?', a: s => s.gl ? ['The thief wears glasses.', "The thief doesn't wear glasses.", 'The thief sells maps.'] : ["The thief doesn't wear glasses.", 'The thief wears glasses.', "The thief can't read."], clue: s => s.gl ? 'The thief wears glasses.' : "The thief doesn't wear glasses." },
  { name: 'Aoife', job: 'a student with an umbrella', face: '👩‍🎓', body: 'f', at: [66, 152], look: { top: 'jacket', topCol: '#e3b23c', hair: 'long', hairCol: '#1d1410', skin: '#d9a27c', hat: 'none', prop: 'umbrella', propCol: '#a51d24' },
    say: (s, h) => (s.hat ? "It was very windy. Somebody was carrying a heavy bag in one hand and holding their hat with the other. If they hadn't held it, it would have flown into the river!" : 'The poor thing was wet from head to foot! No umbrella, no hat, nothing. The rain was running through their hair.') + ` Then they asked me the way to ${h.say}. They said: ‘I'll wait there until it gets dark.’`,
    q: 'What did Aoife see?', de: 'Was hat Aoife gesehen?', a: s => s.hat ? ['The thief was wearing a hat.', 'The thief had an umbrella.', 'The hat flew into the river.'] : ["The thief wasn't wearing a hat.", 'The thief was wearing a hat.', 'The thief had an umbrella.'], clue: (s, h) => `The thief ${s.hat ? 'wears a' : 'has no'} hat and is waiting at ${h.name}.` },
];
const ORDER = [2, 3, 0, 5, 4, 1];
export class Case {
  /** ui: the helpers of game.js; ui.reset(ch) = put a figure at a place with a look. */
  constructor(ui) { this.ui = ui; this.people = []; }
  get st() { const s = this.ui.S(); return s.case || (s.case = { n: 0, seen: [], out: [] }); }
  get thief() { return SUSPECTS[this.st.who ?? 0]; }
  get hide() { return HIDE[this.st.hid ?? 0]; }
  /** What stands in the city: the inspector always, the witnesses during a case, the thief at the end. */
  cast() {
    const me = this, chat = (id, who, o) => ({ id: 'case-' + id, who, icon: '🔎', ...o });
    return [{ ...chat('chief', 'Inspector Moore', { face: '🕵️', body: 'f', pos: [38, 204], look: { top: 'coat', topCol: '#a58a5a', shirtCol: '#2a2d38', hair: 'long', hairCol: '#2a1a12', skin: '#e8b896', hat: 'cap', hatCol: '#7a6238' }, open: () => me.open(), isDone: () => me.st.n > 0 && !me.st.on, info: 'The Book of Kells is gone!', shown: () => true }) },
      ...WITNESS.map((w, i) => chat(i, w.name, { face: w.face, body: w.body, pos: w.at, look: w.look, open: () => me.hear(i), isDone: () => me.st.seen.includes(i), info: 'Witness: ' + w.job, shown: () => !!me.st.on })),
      chat('thief', 'the stranger', { body: 'f', pos: [0, 60], look: lookOf(SUSPECTS[0]), open: () => me.confront(), isDone: () => false, info: 'Is this the thief?', shown: () => !!me.st.on && !!me.st.caught, place: () => me.hide.at, dress: () => ({ body: me.thief.f ? 'f' : 'm', look: lookOf(me.thief) }) })];
  }
  next() { const s = this.st, i = [0, 1, 2, 3].find(k => !s.seen.includes(k)); return !s.on ? null : s.caught ? 'case:thief' : i === undefined ? 'case:chief' : 'case:' + i; }
  go(t) { this.ui.S().target = t; this.ui.save(); this.ui.stage(); this.ui.closeModal(); }
  talk(el, text, body, who) { const { canSpeak, say } = this.ui; if (canSpeak()) say(text, { body, el, who }); }
  open() {
    const { openModal, head, esc, canSpeak } = this.ui, s = this.st; if (s.on) return this.file();
    const t = s.n ? 'You again! I am so glad. You won\'t believe it: somebody has taken the book AGAIN. Will you help me?' : "Thank goodness, you're here! I'm Inspector Moore. The Book of Kells has disappeared. It is 1,200 years old, and it is raining outside! I need somebody with good ears and good eyes.";
    openModal(`${head('🔎', s.n ? `Case number ${s.n + 1}` : 'The Book of Kells is gone!', 'Inspector Moore')}<div class="body"><div class="tour"><div class="av">🕵️</div><div class="bubble"><span>“${esc(t)}”</span></div></div><p>Four people saw something. Talk to them, find out who the thief is, and bring the book back.</p><div class="btnrow"><button class="btn" id="kGo">I'll take the case!</button><button class="btn sec" data-close>Maybe later</button></div></div>`, c => { this.talk(c.querySelector('.bubble span'), t, 'f'); c.querySelector('#kGo').onclick = () => { const k = s.n + (this.ui.S().name || '').length; Object.assign(s, { on: true, who: ORDER[k % 6], hid: (s.n + k + (s.n >> 1)) % 4, seen: [], out: [], caught: false, wrong: 0, slips: 0 }); this.go(this.next()); this.ui.toast('Follow the arrow to the first witness!'); }; });
  }
  hear(i) {
    const { openModal, head, esc, answers, easy, canSpeak, save, sound, addPoints, tune } = this.ui, s = this.st, w = WITNESS[i], T = this.thief, text = w.say(T, this.hide), had = s.seen.includes(i), veil = canSpeak() && !easy() && !had;
    openModal(`${head('🔎', w.name, w.job[0].toUpperCase() + w.job.slice(1))}<div class="body"><div class="duo"><div><div class="tour"><div class="av">${w.face}</div><div class="bubble ${veil ? 'veil' : ''}"><span>“${esc(text)}”</span></div></div>${canSpeak() ? `<div class="say"><button data-l="1">🔊 Listen again</button><button data-l="0">🐢 Slowly</button>${veil ? '<button id="show">👁 Show the text</button>' : ''}</div>` : ''}</div><div class="q"><h3>${esc(w.q)}${easy() ? `<br><span class="de">🇩🇪 ${esc(w.de)}</span>` : ''}</h3><div class="ans">${answers(w.a(T), 'case' + s.n + i)}</div><div class="fb" aria-live="polite"></div><div class="btnrow"><button class="btn hide" id="kN">Write it down ➜</button></div></div></div></div>`, c => {
      const el = c.querySelector('.bubble span'), fb = c.querySelector('.fb'), show = () => c.querySelector('.bubble').classList.remove('veil'); this.talk(el, text, w.body); c.querySelectorAll('[data-l]').forEach(b => b.onclick = () => this.ui.say(text, { body: w.body, slow: b.dataset.l === '0', el })); c.querySelector('#show')?.addEventListener('click', show); let over = false;
      c.querySelectorAll('.ans button').forEach(b => b.onclick = () => { if (over) return; if (+b.dataset.i) { s.slips++; sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = '✗ No. Listen again, every word is important!'; return; } over = true; show(); sound.play('right', 0.6); b.classList.add('ok'); fb.textContent = '✓ A new clue: ' + w.clue(T, this.hide); if (!had) { s.seen.push(i); addPoints(tune.points_clue); } save(); const n = c.querySelector('#kN'); n.classList.remove('hide'); n.onclick = () => this.file(); });
    });
  }
  /** The file: clues, suspects to cross out, and the accusation. */
  file() {
    const { openModal, head, esc, save, sound } = this.ui, s = this.st, all = s.seen.length === 4, T = this.thief;
    if (s.caught) return openModal(`${head('🔎', 'Case file', T.name)}<div class="body"><p>You know who it was: <b>${esc(T.name)}</b>. The thief is waiting at ${esc(this.hide.name)}.</p><div class="btnrow"><button class="btn" id="kF">Show me the way ➜</button></div></div>`, c => c.querySelector('#kF').onclick = () => this.go('case:thief'));
    const draw = c => { c.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('out', s.out.includes(+b.dataset.s))); };
    openModal(`${head('🔎', 'Case file', `${s.seen.length} of 4 clues`)}<div class="body"><div class="facts"><b>📝 Clues</b><ul>${s.seen.length ? s.seen.map(i => `<li>${esc(WITNESS[i].clue(T, this.hide))} <span class="de">(${esc(WITNESS[i].name)})</span></li>`).join('') : '<li>Nothing yet. Talk to the witnesses!</li>'}</ul></div>
      <p style="margin:12px 0 6px"><b>${all ? 'Who is the thief?' : 'The suspects.'}</b> Tap a person to cross them out${all ? '. When only one is left, accuse them!' : '.'}</p><div class="sus">${SUSPECTS.map((p, i) => `<button data-s="${i}"><b>${p.face}</b><strong>${esc(p.name)}</strong><small>${esc(p.job)}</small><span>${p.green ? '🟩 green' : '🟦 blue'} coat · ${p.gl ? 'glasses' : 'no glasses'} · ${p.hat ? 'hat' : 'no hat'}</span></button>`).join('')}</div><div class="fb" aria-live="polite"></div>
      <div class="btnrow">${all ? '<button class="btn" id="kA">Accuse! ⚖️</button>' : '<button class="btn" id="kW">Next witness ➜</button>'}<button class="btn sec" data-close>Close</button></div></div>`, c => {
      draw(c); c.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const i = +b.dataset.s; s.out = s.out.includes(i) ? s.out.filter(q => q !== i) : [...s.out, i]; save(); draw(c); }); c.querySelector('#kW')?.addEventListener('click', () => this.go(this.next()));
      c.querySelector('#kA')?.addEventListener('click', () => { const fb = c.querySelector('.fb'), left = SUSPECTS.filter((p, i) => !s.out.includes(i)); if (left.length !== 1) { fb.textContent = left.length ? `There are still ${left.length} suspects. Read the clues and cross out the others.` : 'You have crossed out everybody!'; return; }
        const p = left[0]; if (p !== T) { s.wrong++; sound.play('wrong', 0.6); const bad = p.f !== T.f ? 0 : p.green !== T.green ? 1 : p.gl !== T.gl ? 2 : 3; s.out = []; save(); draw(c); fb.textContent = `✗ ${p.name} is innocent! That doesn't go with this clue: “${WITNESS[bad].clue(T, this.hide)}”`; return; }
        s.caught = true; save(); sound.play('found', 0.7); this.file(); });
    });
  }
  confront() {
    const { openModal, head, esc, answers, sound, easy, canSpeak } = this.ui, T = this.thief, s = this.st, b = T.f ? 'f' : 'm'; const hi = 'Me? Oh … good evening. I am just … er … enjoying the rain.';
    openModal(`${head(T.face, T.name, T.job[0].toUpperCase() + T.job.slice(1))}<div class="body"><div class="tour"><div class="av">${T.face}</div><div class="bubble"><span>“${esc(hi)}”</span></div></div><h3>What do you ask? Choose the correct question.${easy() ? '<br><span class="de">🇩🇪 Du willst wissen: Warum haben Sie das Buch genommen?</span>' : ''}</h3><div class="ans">${answers(['Why did you take the book?', 'Why did you took the book?', 'Why you have taken the book?'], 'conf' + s.n)}</div><div class="fb" aria-live="polite"></div></div>`, c => {
      this.talk(c.querySelector('.bubble span'), hi, b, T.voice); c.querySelectorAll('.ans button').forEach(q => q.onclick = () => { if (+q.dataset.i) { s.slips++; q.classList.add('no'); sound.play('wrong', 0.6); c.querySelector('.fb').textContent = '✗ After “did” the verb stays in its first form: did … take.'; return; } this.solved(); }); });
  }
  solved() {
    const { openModal, head, esc, addPoints, tune, save, sound, did, cheer, S } = this.ui, T = this.thief, s = this.st, gain = Math.max(10, tune.points_case - s.wrong * 10 - s.slips * 2); s.n++; s.on = false; s.caught = false; if (S().target?.startsWith('case:')) S().target = null; addPoints(gain); did('case'); save(); this.ui.stage(); sound.play('found', 0.8); cheer('🔎', 'Case solved!', 'The Book of Kells is safe');
    openModal(`${head('🔎', 'Case solved!', `You caught ${T.name}`)}<div class="body"><div class="tour"><div class="av">${T.face}</div><div class="bubble">“${esc(T.why)} I'm so sorry. Here it is. It is still dry, I promise!”</div></div><div class="tour"><div class="av">🕵️</div><div class="bubble">“Brilliant work, detective! The book is back in the library, and Dublin can sleep again.”</div></div><div class="stamp">✓ +${gain} points</div><div class="btnrow"><button class="btn" data-close>Back to the city</button></div></div>`, c => this.talk(null, `${T.why} I'm so sorry. Here it is.`, T.f ? 'f' : 'm'));
  }
  /** The box in the notebook. */
  note() { const s = this.st; return `<div class="note"><h3>🔎 The Book of Kells is gone! (${s.n} solved)</h3><p style="margin:8px 0">${s.on ? `${s.seen.length} of 4 clues found.` : 'Inspector Moore is standing at the library of Trinity College.'} <button class="btn sec" data-case>${s.on ? 'Open the case file' : 'Show me the way'}</button></p></div>`; }
  bind(m) { m.querySelector('[data-case]')?.addEventListener('click', () => this.st.on ? this.file() : this.go('case:chief')); }
}
