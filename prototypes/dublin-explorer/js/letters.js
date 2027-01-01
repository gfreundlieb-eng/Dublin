// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Six letters for Nora, the postwoman. There is no arrow: somebody says the way ("Turn left at the bridge"), and the player
// has to find the place and give the letter to the person who is waiting there. Every letter starts where the one before was delivered.
// S.post = { n: letters delivered, on: true while one is on the way, tries }
export const NORA = { id: 'nora', who: 'Nora', icon: '✉️', body: 'f', face: '👩‍🦰', pos: [-47, -96], post: 1, look: { top: 'jacket', topCol: '#1f6b3a', hair: 'buns', hairCol: '#9a4a22', skin: '#f3d1b8', hat: 'cap', hatCol: '#1f6b3a', prop: 'bag', propCol: '#c9a227' } };
/** say: the way, told by the one who gives the letter; at, r: the right place; via: corners on the way (for the test). */
export const LETTERS = [
  { who: 'Flower seller', body: 'f', face: '💐', icon: '✉️', look: { top: 'coat', topCol: '#7a3a6a', hair: 'buns', hairCol: '#8a8a8a', skin: '#f3d1b8', hat: 'none', bottomCol: '#2a3a5e' },
    to: 'the flower seller at the big statue', by: 'Nora', at: [-2, -30], r: 15, via: [[-40, -60]], de: 'Geh die O\'Connell Street hinunter zum Fluss. Kurz vor der Brücke steht eine große Statue.',
    say: "Stand with the post office behind you. Turn right and walk down O'Connell Street. Just before the bridge there is a big statue with a man on top. Stop there!", thanks: 'Oh, a letter from my brother in Canada! Thanks a million.' },
  { who: 'Barman', body: 'm', face: '🍺', icon: '✉️', room: 'tbar',
    to: 'the barman of the red pub', by: 'the flower seller', at: [-190, 120], r: 17, via: [[-60, 20], [-156, 81], [-150, 110]], de: 'Vor der Brücke rechts am Fluss entlang, über die weiße Fußgängerbrücke, durch den Bogen, dann rechts.',
    say: "Walk to the river, but don't cross the big bridge. Turn right and follow the river to the white footbridge. Cross it and go through the arch on the other side of the road. Turn right. The red pub is on your left.", thanks: 'Grand! I was waiting for this one. Mind the wet stones!' },
  { who: 'Guard', body: 'm', face: '💂', icon: '✉️', look: { top: 'coat', topCol: '#1a2440', hair: 'buzz', hairCol: '#4a2f1d', skin: '#e8b896', hat: 'cap', hatCol: '#1a2440', bottomCol: '#1a2036' },
    to: 'the guard at the castle gate', by: 'the barman', at: [-324, 262], r: 17, via: [[-260, 122], [-328, 180]], de: 'Weiter die Straße entlang (Fluss rechts), am Ende links in die Parliament Street, bis zum Tor der Burg.',
    say: 'Leave the pub and turn left. Walk on to the end of the street. Then turn left again and go straight on. At the end of the street, in front of you, is the gate of the castle.', thanks: 'A letter for me? Usually I only get bills! Thank you.' },
  { who: 'Busker', body: 'm', face: '🎸', icon: '✉️', look: { top: 'jacket', topCol: '#6b4a2a', hair: 'curls', hairCol: '#4a2f1d', skin: '#d49a6a', hat: 'none', prop: 'guitar' },
    to: 'the lady with the wheelbarrow', by: 'the guard', at: [-39, 212], r: 15, via: [[-200, 220], [-70, 205]], de: 'Mit dem Rücken zur Burg rechts in die Dame Street, bis kurz vor das Trinity College. Dort steht Molly Malone.',
    say: "Stand with the castle behind you. Turn right into Dame Street and go straight on for a while. Just before you get to the big college, look for a lady with a wheelbarrow. She sells fish, but she never says a word!", thanks: '(Molly says nothing, of course. But a busker beside her takes the letter and smiles.) “That\'s for me! I always get my post here.”' },
  { who: 'Man at the lake', body: 'm', face: '🦆', icon: '✉️', look: { top: 'jacket', topCol: '#3f5a3a', hair: 'buzz', hairCol: '#c9c9c9', skin: '#f3d1b8', hat: 'cap', hatCol: '#5a4a34', beard: true },
    to: 'the man who feeds the ducks', by: 'the busker', at: [45, 394], r: 20, via: [[-34, 335], [-30, 372]], de: 'Die Grafton Street bis zum Ende, durch den Steinbogen in den Park, bis zur Brücke über den See.',
    say: 'Walk down Grafton Street, away from the college. At the end of the street you will see a big stone arch. Go through it into the park. Keep left until you come to the lake. Stop on the bridge over the water.', thanks: 'Quack! I mean: thank you! The ducks were getting hungry.' },
  { who: 'Student', body: 'f', face: '🎓', icon: '✉️', look: { top: 'hoodie', topCol: '#1f5f8a', hair: 'ponytail', hairCol: '#1d1410', skin: '#b07447', hat: 'beanie', hatCol: '#c62828', pack: 'plain' },
    to: 'the student under the bell tower', by: 'the man at the lake', at: [52, 191], r: 24, via: [[-30, 372], [-30, 235], [0, 187]], de: 'Zurück durch den Bogen, die Grafton Street hinauf, an Molly vorbei. Rechts durch das Tor des Trinity College auf den Platz.',
    say: "Go back through the arch and up Grafton Street, past the lady with the wheelbarrow. Then you'll see the front gate of Trinity College on your right. Go through the gate and into the big square. She is waiting near the bell tower.", thanks: 'My exam results! … I passed! I passed! Thank you so much!' },
];
export class Letters {
  /** ui: the helpers of game.js; pos() = where the player stands. */
  constructor(ui) { this.ui = ui; }
  get st() { const s = this.ui.S(); return s.post || (s.post = { n: 0 }); }
  get finished() { return this.st.n >= LETTERS.length; }
  /** Where the way of the next letter begins. */
  from() { const n = this.st.n; return n ? LETTERS[n - 1].at : [NORA.pos[0], NORA.pos[1]]; }
  /** The people who wait for a letter. One sees them only while their letter is on the way, and until the next one is on its way. */
  cast() { return LETTERS.map((L, i) => ({ id: 'post-' + i, post: 1, letter: 1, who: L.who, icon: '✉️', body: L.body, face: L.face, pos: L.at, look: L.look, shown: () => this.waits(i), open: () => this.meet(i), isDone: () => !(this.carries && this.st.n === i) })).filter((c, i) => !LETTERS[i].room); }
  /** A letter is in the bag, and the way has been told. */
  get carries() { return !!this.st.on && !this.st.wait && !this.finished; }
  waits(i) { const s = this.st; return !!s.on && !s.wait && s.n === i || s.n === i + 1 && !(s.on && !s.wait) && this.just === i; }
  meet(i) { const L = LETTERS[i]; if (this.carries && this.st.n === i) return this.deliver(); this.ui.openModal(`${this.ui.head('✉️', L.who, 'You have met')}<div class="body"><div class="tour"><div class="av">${L.face}</div><div class="bubble"><span>“${this.ui.esc(L.thanks)}”</span></div></div><div class="btnrow">${this.finished ? '<button class="btn" data-close>See you!</button>' : `<button class="btn" id="lN">Next letter: for ${this.ui.esc(LETTERS[this.st.n].to)} ➜</button><button class="btn sec" data-close>Later</button>`}</div></div>`, c => c.querySelector('#lN')?.addEventListener('click', () => this.give())); }
  /** The letter for the barman is given at the bar. id = the house one is in. What the big button says there, or null. */
  bar(id) { const L = LETTERS[this.st.n]; return this.carries && L.room && this.no !== id ? '✉️ Give the letter' : null; }
  ask(id) { const L = LETTERS[this.st.n]; if (L.room === id) return this.deliver(); this.no = id; const { openModal, head, sound } = this.ui; this.st.tries++; sound.play('wrong', 0.4); openModal(`${head('✉️', 'The wrong pub', 'But a friendly one')}<div class="body"><div class="tour"><div class="av">👨</div><div class="bubble"><span>“Sorry, that's not for me. You need the red pub! Listen to the way again.”</span></div></div><div class="btnrow"><button class="btn" data-close>Thanks anyway!</button></div></div>`); }
  /** In front of the right house: who waits inside? */
  door(id) { const L = LETTERS[this.st.n]; return this.carries && L.room === id ? `: the ${L.who.toLowerCase()} is waiting` : ''; }
  open() {
    const { openModal, head, esc, S, canSpeak, say } = this.ui, n = this.st.n, F = this.finished, t = F ? "You're a star! All my letters are where they should be. If you like, you can do the round again." : n ? `You have delivered ${n} of my 6 letters. Can you take the next one?` : "Hiya! I'm Nora. My bicycle is broken, and I still have six letters in my bag. Could you help me? Nobody uses a map here: people tell you the way!";
    openModal(`${head('✉️', 'Nora, the postwoman', F ? 'All six letters delivered' : `Letter ${n + 1} of 6`)}<div class="body"><div class="tour"><div class="av">${NORA.face}</div><div class="bubble"><span>“${esc(t)}”</span></div></div>${n && !F ? '<p class="small">The next way starts where you delivered the last letter. The arrow takes you there.</p>' : ''}<div class="btnrow"><button class="btn" id="lGo">${F ? 'Start again' : n ? "Yes, I'll take it" : 'Of course I can!'}</button><button class="btn sec" data-close>Not now</button></div></div>`, c => {
      if (canSpeak()) say(t, { body: 'f' }); c.querySelector('#lGo').onclick = () => { if (F) this.st.n = 0; this.give(); }; });
  }
  /** Hand over the next letter: first back to the start, if the player is far from it. */
  give() { this.just = -1; this.no = null; const p = this.ui.pos(), f = this.from(), s = this.st; s.on = true; s.tries = 0; s.heard = 0; s.wait = Math.hypot(p[0] - f[0], p[2] - f[1]) > 45; this.ui.S().target = s.wait ? 'post:0' : null; this.ui.save(); this.ui.closeModal(); if (!s.wait) this.tell(); this.draw(); this.ui.stage(); }
  tell(slow) { const L = LETTERS[this.st.n]; if (L && this.ui.canSpeak()) this.ui.say(L.say, { body: this.st.n % 2 ? 'm' : 'f', slow }); }
  /** The box with the way; el = its element in the page. */
  draw() {
    const { el, esc, easy, canSpeak } = this.ui, s = this.st, L = LETTERS[s.n]; el.classList.toggle('hide', !s.on || !L); if (!s.on || !L) return; const veil = canSpeak() && !easy() && !s.shown, hear = canSpeak() && !s.wait;
    el.innerHTML = s.wait ? `<b>✉️ Letter ${s.n + 1} of 6</b><p>Follow the arrow to the start.</p><div><button data-x>Later</button></div>` : `<b>✉️ For ${esc(L.to)}</b><p class="${veil ? 'veil' : ''}">${esc(L.say)}${easy() ? `<br><span class="de">🇩🇪 ${esc(L.de)}</span>` : ''}</p><div>${hear ? '<button data-h>🔊 Again</button>' : ''}${veil ? '<button data-s>👁 Text</button>' : ''}<button data-m>${this.small ? '▾' : '▴'}</button><button data-x>Later</button><button data-ok>🆘 I'm lost</button></div>`; el.classList.toggle('small', !!this.small);
    const on = (q, f) => { const b = el.querySelector(q); if (b) b.onclick = f; }; on('[data-h]', () => this.tell(true)); on('[data-s]', () => { s.shown = 1; this.draw(); }); on('[data-m]', () => { this.small = !this.small; this.draw(); }); on('[data-x]', () => { s.on = false; if (/^post:/.test(this.ui.S().target)) this.ui.S().target = null; this.ui.save(); this.draw(); this.ui.stage(); this.ui.toast('Nora keeps the letter for you. Come back when you like!'); }); on('[data-ok]', () => this.lost());
  }
  /** Once in a while: has the player reached the start of the way? */
  update() { const s = this.st; if (s.on && !this.seen) { this.seen = true; this.draw(); } if (!s.on || !s.wait) return; const p = this.ui.pos(), f = this.from(); if (Math.hypot(p[0] - f[0], p[2] - f[1]) < 14) { s.wait = false; if (this.ui.S().target === 'post:0') this.ui.S().target = null; this.ui.save(); this.draw(); this.ui.stage(); this.tell(); } }
  /** Help in steps: the text again, then how far and where to, then the arrow. */
  lost() {
    const { pos, save, sound, toast } = this.ui, s = this.st, L = LETTERS[s.n], p = pos(), dx = L.at[0] - p[0], dz = L.at[1] - p[2], d = Math.hypot(dx, dz), way = Math.abs(dx) > Math.abs(dz) ? dx > 0 ? 'east (right on the map)' : 'west (left on the map)' : dz > 0 ? 'south (down on the map)' : 'north (up on the map)'; sound.play('tap', 0.4);
    if (d < L.r + 25) return toast(L.room ? 'You are very near! Go into the red pub and give the letter to the barman.' : 'You are very near! Look for somebody with the sign ✉️.', 5000); s.tries++; s.shown = 1; save(); this.draw();
    if (s.tries < 2) { this.tell(true); return toast('Listen and read again. Where do you have to turn?', 4500); } if (s.tries < 3) return toast(`It is about ${Math.round(d / 10) * 10} metres to the ${way}.`, 5000); this.ui.S().target = 'post:1'; save(); toast('No problem! Follow the arrow this time.', 4500);
  }
  deliver() {
    const { openModal, head, esc, addPoints, tune, save, sound, did, cheer, canSpeak, say } = this.ui, s = this.st, L = LETTERS[s.n]; if (/^post:/.test(this.ui.S().target)) this.ui.S().target = null;
    const gain = Math.max(2, tune.points_letter - s.tries * 3), again = s.done > s.n; s.n++; s.done = Math.max(s.done || 0, s.n); s.on = false; s.shown = 0; this.just = s.n - 1; if (!again) addPoints(gain); did('letter'); this.ui.mark(!s.tries); save(); sound.play('found', 0.7); this.draw(); this.ui.stage(); if (this.finished) cheer('✉️', 'All letters delivered!', 'Nora is very proud of you');
    openModal(`${head('✉️', 'Delivered!', `Letter ${s.n} of 6`)}<div class="body"><div class="tour"><div class="av">${L.face}</div><div class="bubble"><span>“${esc(L.thanks)}”</span></div></div>${again ? '' : `<div class="stamp">✓ +${gain} points</div>`}<div class="btnrow">${this.finished ? '<button class="btn" data-close>Back to the city</button>' : `<button class="btn" id="lN">Next letter: for ${esc(LETTERS[s.n].to)} ➜</button><button class="btn sec" data-close>Later</button>`}</div></div>`, c => { if (canSpeak()) say(L.thanks, { body: s.n % 2 ? 'f' : 'm' }); c.querySelector('#lN')?.addEventListener('click', () => this.give()); });
  }
}
