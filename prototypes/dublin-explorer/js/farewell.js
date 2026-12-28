// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// The last evening: Sophie in the lounge of the hostel, when all three day trips are over. She asks what one remembers, one says
// which trip was the best and writes one last sentence, and she gives away the yellow duck from her backpack.
// S.bye = { best: trip, text: last sentence, day }
const BEST = { howth: ['🌊', 'Howth and the seals', 'Howth', 'I knew it! The seal looked at you as if you had a fish in your pocket.'], glendalough: ['⛰️', 'Glendalough and the two lakes', 'Glendalough', 'Yes! It was so quiet there that I could hear the ducks think.'], moher: ['🌅', 'The Cliffs of Moher', 'The view from the cliffs', 'Oh, that sunset! I have never held on to my hat for so long.'] };

export class Farewell {
  /** L = the lounge (js/lounge.js) with its helpers; ui also has numbers(), cert(), trip() = the page about the story. */
  constructor(L) { this.L = L; this.ui = L.ui; }
  quiz(q, next) { this.L.quiz({ icon: '🌙', title: 'The last evening', face: '👩', voice: 1, key: 'bye' + q.say.length, ...q }, next); }
  start() {
    this.quiz({ sub: 'Sophie moves over and makes room for you', say: 'There you are! Do you remember our first day? I was so sad. What was wrong?', ask: 'What had happened before you met her?', a: ['You had lost your backpack.', 'You have lost your backpack yesterday.', 'You had lose your backpack.'], no: 'It happened before you met her, a long time ago: HAD + LOST.' }, () =>
      this.quiz({ sub: 'She laughs', say: 'And we looked everywhere! Who had it in the end?', ask: 'Do you still know?', a: ['The police had it. Garda Byrne gave it back.', 'Maureen had it. She kept chips in it.', 'A gull had it. It flew away.'], no: 'Think of the last person you talked to before you brought it back.' }, () => this.best()));
  }
  best() {
    const { openModal, head, esc } = this.ui, l = Object.entries(BEST).filter(([id]) => this.L.went(id)); if (!l.length) return this.words('howth');
    openModal(`${head('🌙', 'The last evening', 'Sophie gives you a cup of tea')}<div class="body"><div class="tour"><div class="av">👩</div><div class="bubble"><span>“We were in three places outside Dublin. Which trip did you like best?”</span></div></div><div class="btnrow" style="flex-direction:column;align-items:stretch">${l.map(([id, [i, t]]) => `<button class="btn sec" data-b="${id}">${i} ${esc(t)}</button>`).join('')}</div><p class="small">There is no wrong answer here.</p></div>`, c => c.querySelectorAll('[data-b]').forEach(b => b.onclick = () => this.why(b.dataset.b)));
  }
  why(id) {
    const [icon, , name, re] = BEST[id]; this.quiz({ icon, sub: 'She smiles', say: `${re} Was it as nice as you thought?`, ask: 'It was even nicer! What do you say?', a: [`${name} was more beautiful than I expected.`, `${name} was more beautiful as I expected.`, `${name} was beautifuller than I expected.`], no: 'schöner als = MORE beautiful THAN' }, () => this.words(id));
  }
  words(id) {
    const { openModal, head, esc, easy, sound } = this.ui, start = 'I will never forget ', need = easy() ? 7 : 10;
    openModal(`${head('✍️', 'One last sentence', 'Sophie opens her travel book')}<div class="body"><div class="tour"><div class="av">👩</div><div class="bubble"><span>“Everybody in our class writes one sentence in my book. What will you never forget, and why?”</span></div></div><textarea id="fT" rows="3" maxlength="240" style="width:100%" aria-label="Your last sentence">${esc(start)}</textarea>${easy() ? '<p class="small">🔤 I will never forget … because … = Ich werde … nie vergessen, weil …</p>' : ''}<p class="fb" aria-live="polite"></p><div class="btnrow"><button class="btn" id="fG">🖊️ Write it in her book</button></div></div>`, c => {
      let told = ''; c.querySelector('#fG').onclick = () => { const t = c.querySelector('#fT').value.replace(/\s+/g, ' ').trim(), n = t.split(' ').filter(Boolean).length, fb = c.querySelector('.fb'); if (n < need) { fb.textContent = `✗ Write a little more, please: at least ${need} words (now ${n}).`; return; } if (!/\bbecause\b/i.test(t) && told !== t) { told = t; fb.textContent = '💡 Can you say why? Use “because”. If you are happy with your sentence, tap again.'; return; } sound.play('right', 0.6); this.duck(id, t); };
    });
  }
  duck(best, text) {
    this.quiz({ icon: '🦆', sub: 'She takes something small and yellow off her backpack', say: 'This is for you. Without you I would never have seen it again!', ask: 'The yellow duck! What do you say?', a: ["Thank you so much! I'll miss you. Let's stay in touch!", "Thank you so much! I'll miss you. Let's stay in contact us!", "Thank you so much! I miss you will. Let's stay by touch!"], no: 'in Kontakt bleiben = STAY IN TOUCH' }, () => {
      const S = this.ui.S(), { tune, addPoints, save, sound } = this.ui; S.bye = { best, text, day: this.L.day }; addPoints(tune.points_bye); save(); sound.play('cheer', 0.5); this.L.wave(); this.album();
    });
  }
  /** What one takes home. */
  album() {
    const { openModal, head, esc, numbers, S, tune } = this.ui, n = numbers(), s = S(), box = (a, b) => `<div><b>${a}</b>${b}</div>`;
    openModal(`${head('🦆', 'The end of the trip', 'And the beginning of a friendship')}<div class="body cert"><div class="stamp">🎉 +${tune.points_bye} points</div><h3>What ${esc(s.name || 'you')} will take home</h3><div class="grid3">${box(n.sights, 'sights')}${box(n.tourists, 'tourists helped')}${box(n.trips, 'day trips')}${box(n.words, 'new words known')}${box(BEST[s.bye.best]?.[0] || '💚', 'the best trip')}${box('🦆', 'a yellow duck')}</div><div class="facts" style="text-align:left"><b>In Sophie's book</b><p style="margin:0">${esc(s.bye.text)}</p></div><p>The story is over, but the city is still open: there are friends to help, letters to deliver and shamrocks to find.</p>${this.ui.S().case?.n ? '' : '<div class="note"><h3>❓ Who stole the old book from the library?</h3><p style="margin:0">Inspector Moore is still looking for somebody with sharp eyes. She is at Trinity College.</p></div>'}<div class="btnrow" style="justify-content:center"><button class="btn" id="fC">🏅 Show my certificate</button><button class="btn sec" id="fE">🧩 What is still open?</button></div></div>`, c => { c.querySelector('#fC').onclick = () => this.ui.cert(); c.querySelector('#fE').onclick = () => this.ui.trip(); });
  }
}
