// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Mr. G: a regular who sits at the bar of every pub, always there before you. His looks (a mullet, a
// moustache, an open hooded jacket over a striped shirt, wide jeans, brown boots), how he drinks, and what he says.
import { m4 } from './math.js';
import { MATS, paintMat } from './mats.js';
const mix = (a, b, t) => a + (b - a) * t, sat = v => v < 0 ? 0 : v > 1 ? 1 : v, sm = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };

export const MRG = { body: 'm', top: 'openhood', topCol: '#4b4c50', shirt: '#d6ea2e', pattern: 0, bottom: 'wide', bottomCol: '#33424f', denim: true, shoeCol: '#5a2f22', hair: 'swept', hairCol: '#4d3524', skin: '#e2b193', hat: 'none', beard: false, extra: ['tache'], prop: 'pint', tall: 1.02,
  self: { face: [0.0, 0.02, 0.0, 0.0], mood: [1.6, 0.6], eye: 1.05, lid: 0.12 }, manner: 'mrg' };

/** His meshes: hair, moustache and the glass. T = the tools of figures.js. */
export function buildMrG(out, T, raw) {
  const { Net, on, cap, head, chest, male, dy } = T; if (!male) return;
  { // a mullet: short and parted in the middle at the front, short sides, waves that run back and fall over the collar
    const s = new Net(head), top = [0, 1.25]; cap(s, 0.52, 0.012, top, 19); const n = 30;
    for (let i = 0; i < n; i++) for (const row of [0, 1]) {
      const a = mix(1.3, Math.PI * 2 - 1.3, (i + row * 0.5) / (n - 1)), back = 0.5 - 0.5 * Math.cos(a), long = sm(0.66, 0.94, back), q = ((i * 7 + row * 3) % 5) / 4, len = 0.012 + 0.014 * q + long * (0.15 + 0.035 * q - row * 0.03), w = 0.015 + 0.0035 * q, ph = i * 1.3 + row, d = a < Math.PI ? 1 : -1, e0 = mix(0.34, 0.12, long); if (row && long < 0.1 && i % 2) continue;
      const L = [on(a - d * 0.3 * (1 - long), 0.98, 0.004), on(a - d * 0.14 * (1 - long), 0.64, 0.013 + 0.007 * row + 0.004 * Math.sin(ph)), on(a, e0, 0.012 + 0.007 * long + 0.008 * row)], from = L[2], R = Math.hypot(from[0], from[2] + 0.009);
      for (let j = 1; j <= 6; j++) { const t = j / 6, y = from[1] - len * t, wave = Math.sin(t * 7.5 + ph * 0.6), wide = R + long * (0.01 * wave - 0.016 * Math.sin(t * 2.6) + 0.06 * sm(1.56 + dy, 1.45 + dy, y)) + (1 - long) * 0.002, A = a + d * 0.34 * t * (1 - long) + 0.07 * long * Math.sin(t * 6 + ph); L.push([Math.sin(A) * wide * 1.02, y, -0.009 + Math.cos(A) * wide]); }
      s.lock(L, t => { const k = w * (0.55 + 0.6 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.62)) * (1 - 0.9 * sm(0.66, 1, t)); return [k, k * 0.52]; }, { n: 6, more: 2, side: [Math.cos(a), 0, -Math.sin(a)] }); }
    for (const d of [1, -1]) for (const [l, w] of [ // short at the front: up from the parting and back over the temples in one wave
      [[[0.03, 0.96, 0.004], [0.2, 0.93, 0.026], [0.46, 0.76, 0.03], [0.72, 0.53, 0.02], [0.96, 0.4, 0.019], [1.16, 0.36, 0.026]], 0.0165],
      [[[0.04, 1.04, 0.005], [0.34, 1.02, 0.029], [0.76, 0.82, 0.026], [1.1, 0.6, 0.02], [1.42, 0.45, 0.026], [1.7, 0.34, 0.018]], 0.019],
      [[[0.05, 1.14, 0.006], [0.5, 1.1, 0.026], [1.02, 0.92, 0.021], [1.42, 0.72, 0.026], [1.85, 0.48, 0.019]], 0.02],
      [[[0.05, 1.26, 0.006], [0.7, 1.19, 0.024], [1.3, 1.02, 0.02], [1.8, 0.8, 0.026], [2.2, 0.5, 0.019]], 0.021],
      [[[0.05, 0.9, 0.003], [0.16, 0.84, 0.016], [0.36, 0.64, 0.02], [0.56, 0.47, 0.014], [0.7, 0.42, 0.014]], 0.0085]])
      s.lock(l.map(([a, e, o]) => on(d * a, e, o)), t => { const k = w * (0.5 + 0.6 * Math.sin(Math.min(1, t * 1.2) * Math.PI * 0.6)) * (1 - 0.85 * sm(0.72, 1, t)); return [k, k * 0.45]; }, { n: 7, more: 4, side: [0.3, 1, 0] });
    out.hair_swept = s.mesh(); }
  if (raw.hair_beard) { // a neat moustache that ends at the upper lip; no beard
    const s = new Net(head), b = raw.hair_beard, used = [];
    for (let i = 0; i < b.P.length; i += 3) { const p = [b.P[i], b.P[i + 1], b.P[i + 2]], h = p[1] - dy, sx = Math.sign(p[0]) || 1; if (h < 1.636 || Math.abs(p[0]) > 0.03 || p[2] < 0.06 || used.some(q => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < 0.004)) continue; used.push(p); const w = Math.sin(used.length * 2.4) * 0.001;
      s.lock([p, [p[0] + sx * 0.004, p[1] - 0.001, p[2] + 0.003], [p[0] + sx * 0.01, p[1] - 0.0035 + w, p[2] + 0.002], [p[0] + sx * 0.014, p[1] - 0.007 + w, p[2] - 0.002]], t => { const k = 0.0038 * (1 - 0.6 * sm(0.5, 1, t)); return [k, k]; }, { n: 6, more: 1, side: [0, 1, 0] }); }
    out.tache = s.mesh(); }
  { // a pint: base in the origin, black with a head like cream
    const s = new Net(head), ring = (y, r) => u => { const a = u * Math.PI * 2; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, tube = (reg, l) => { s.reg = reg; s.grid((u, v) => { const k = v * (l.length - 1), i = Math.min(l.length - 2, Math.floor(k)), f = k - i, A = ring(...l[i])(u), B = ring(...l[i + 1])(u); return [A.map((q, j) => mix(q, B[j], f))]; }, 18, l.length - 1, false); };
    tube(0, [[0, 0.001], [0, 0.031], [0.05, 0.0335], [0.09, 0.0405], [0.125, 0.0425]]); tube(1, [[0.125, 0.0427], [0.15, 0.0437], [0.152, 0.001]]); out.pint = s.mesh(); }
}
export const GPAINT = { tache: ['#46301f'], pint: ['#140a06', '#f1e4c4'] };

/** How he sits: a hand at the glass on the bar; now and then a long, slow sip. ch.bar = where the glass stands in the room. */
const M = new Float32Array(16);
export function drinks(ch, dt) {
  const m = ch.m, W = ch.world, S = ch.sip ||= { t: 4 + ch.uid % 5, w: 0, tilt: 0, p: null }, h = m.bone('Head') * 16; S.t += dt; const near = ch.far < 3.2, k = S.t % 13;
  const c = Math.cos(ch.yaw), s = Math.sin(ch.yaw), dx = (ch.bar[0] - ch.pos[0]) / ch.scale, dz = (ch.bar[2] - ch.pos[2]) / ch.scale, bar = [dx * c - dz * s, (ch.bar[1] - ch.pos[1]) / ch.scale, dx * s + dz * c];
  const up = sm(7.4, 8.5, k) * (1 - sm(11, 12.1, k)), sip = sm(8.5, 9.1, k) * (1 - sm(10.4, 10.9, k)), toast = near && !S.met ? 1 : 0; if (toast && k > 7) S.t += dt; // he finishes his sip a little faster when somebody comes
  const a = 0.22 + 0.85 * sip, mouth = [W[h + 12], W[h + 13] + 0.045, W[h + 14] + 0.105], sipAt = [mouth[0], mouth[1] - 0.147 * Math.cos(a) - 0.01, mouth[2] + 0.147 * Math.sin(a) + 0.042], arc = Math.sin(up * Math.PI) * 0.05;
  const p = bar.map((v, i) => mix(v, sipAt[i], up) + (i === 2 ? arc : 0)), tilt = a * up; S.p = p;
  m4.fromRT(M, [Math.sin(-tilt / 2), 0, 0, Math.cos(tilt / 2)], p); ch.glassAt ||= new Float32Array(26 * 16); for (let b = 0; b < 26; b++) ch.glassAt.set(M, b * 16);
  const mid = [p[0], p[1] + 0.065 * Math.cos(tilt), p[2] - 0.065 * Math.sin(tilt)]; ch.reach(m.arms.r, [mid[0] - 0.055, mid[1] - 0.012, mid[2] - 0.055], [-0.55, -0.8, -0.25]);
  ch.chin(0.3 * sip * up + (near ? 0.04 * Math.sin(S.t * 1.7) : 0), near ? 0.05 : 0); ch.own.mood = [ch.look.self.mood[0] + (near ? 1.1 : 0) * (1 - up), ch.look.self.mood[1] + (near ? 0.8 : 0)];
  const F = ch.look.self.face, j = ch.talks ? 0.12 + 0.16 * Math.abs(Math.sin(S.t * 9) * Math.sin(S.t * 5.3)) : 0; ch.own.face = [F[0], F[1], F[2], F[3] + j];
}

/** What he says, one after the other: in the first pub he meets you, in the next one he is there already, and so on. The first answer is right. */
const T = [
  ["“Ah, hello there! I'm Mr. G. I only came in for one.”", 'How do you answer?', ['Nice to meet you, Mr. G!', 'Nice to met you, Mr. G!', 'I am nice to meet you, Mr. G!'], 'After “to” the verb stays as it is: nice TO MEET you.', 'mrg1'],
  ["“You again! No, no, I didn't run. I know a short cut.”", 'You are surprised. What do you ask?', ['How did you get here so fast?', 'How you got here so fast?', 'How did you got here so fast?'], 'A question in the past: did + get.', 'mrg2'],
  ["“You can't hurry a good pint. First you pour, then you wait, then you fill it up. It takes about two minutes.”", 'What must you do in the middle?', ['Wait.', 'Sing.', 'Pay twice.'], 'First …, then …, then …', 'mrg3'],
  ["“Do you like my shirt? I've had it since the nineties.”", 'How long has he had his shirt?', ['For about thirty years.', 'Since about thirty years.', 'Before about thirty years.'], 'FOR + how long (for thirty years), SINCE + when it started (since the nineties).', 'mrg4'],
  ["“I was going to go home an hour ago. But then the band started to play …”", 'Why is he still here?', ['Because of the music.', 'Because he has lost his keys.', 'Because it is raining.'], 'Listen: what started an hour ago?', 'mrg5'],
  ["“Could you do me a favour? Could you ask the barman for some crisps?”", 'You are happy to help.', ['Of course! Which flavour would you like?', 'Of course! Which flavour you like?', 'Of course! What flavour want you?'], 'A polite question: which … WOULD YOU like?', 'mrg6'],
  ["“If I won the lottery, I would buy this stool. Then nobody could take my place.”", 'And you? Finish: If I won the lottery, …', ["… I'd buy everybody a hot chocolate.", "… I'll bought everybody a hot chocolate.", '… I would bought everybody a hot chocolate.'], 'If I won …, I WOULD BUY (the verb has no ending).', 'mrg7'],
  ["“People often ask me: Mr. G, how can you be in every pub at the same time? I tell them: I'm just very thirsty.”", 'You have an idea. What do you ask?', ['Do you have a twin brother?', 'Do you has a twin brother?', 'Are you have a twin brother?'], 'Do you HAVE …?', 'mrg8'],
  ["“One day I'll write a book: All the Pubs of Dublin. I've been working on it for years. Very hard work.”", 'What has he been doing for years?', ['He has been “working” on his book.', 'He has been cleaning the pub.', 'He has been learning to swim.'], 'What does he want to write?', 'mrg9'],
  ["“That's it. You have found me in every single pub in Dublin. Nobody has ever done that. Respect! The next hot chocolate is on me.”", '“… is on me” means:', ['He is going to pay for it.', 'It has fallen on his shirt.', 'He wants to drink it.'], 'If something is “on me”, you do not need money.', 'mrg10'],
];
/** By the sea: what he says, a question, answers (the first is right), help, what happens then. */
const AWAY = {
  abbey: ["“If anybody asks: you haven't seen me here. I told them that I was at the dentist.”", 'What do you promise?', ["Don't worry. I haven't seen you.", "Don't worry. I haven't saw you.", "Don't worry. I didn't saw you."], 'HAVE + third form: see, saw, SEEN.', 'He winks at you.'],
  stream: ['“I wanted to walk to the lighthouse. But the lighthouse is so far, and the pub is so near.”', 'What do you suggest?', ["Why don't we go together tomorrow?", "Why we don't go together tomorrow?", "Why don't we going together tomorrow?"], "Why DON'T WE + go?", '“Tomorrow! Great idea.” He orders another one.'],
  caseys: ['“I came here for the fresh air. It\'s very fresh. So I went inside.”', 'What do you ask him?', ['Have you seen the lakes yet?', 'Have you saw the lakes yet?', 'Did you have seen the lakes yet?'], 'HAVE you + third form: see, saw, SEEN.', '“From the window. Both of them. Very wet.”'],
  fisher: ['“They say that you can see America from here. I have been looking for an hour. I can only see the bottom of my glass.”', 'What do you ask him?', ['How long have you been sitting here?', 'How long do you sit here?', 'Since when are you sitting here?'], 'It began in the past and is still going on: HAVE you BEEN sittING.', '“Since the wind was only a breeze.”'],
  mcgann: ['“I held on to my hat, as the ranger told me. So the wind took my umbrella.”', 'What do you say?', ["If I were you, I'd stay inside.", "If I was you, I'll stay inside.", 'If I would be you, I stayed inside.'], "IF I WERE you, I'D (= I would) …", '“Now that is what I call good advice.”'],
  wall: ['“A deer walked past the hole in the wall and looked at me. I lifted my glass. It ran away.”', 'What do you say?', ['Maybe you should have waved.', 'Maybe you should have wave.', 'Maybe you should waved.'], 'SHOULD HAVE + third form: should have waved.', '“You are right. I never wave. That is my problem.”'],
  heather: ['“A thousand years ago the monks lived here without a single pub. That\'s why they built such a high tower. They were looking for one.”', 'You are not quite sure. What do you say?', ["That can't be true!", "That mustn't be true!", "That don't can be true!"], '“Das kann nicht stimmen” = That CAN\'T be true.', 'He puts his hand on his heart.'],
};
const LINES_AWAY = ["Even the seals know me here.", "Sea air makes me thirsty."], LINES_WEST = ["Even the puffins know me here.", "So much wind makes me thirsty."], LINES_PARK = ["Even the deer know me here.", "All this clean air makes me thirsty."], LINES_HILLS = ["Even the goats know me here.", "Mountain air makes me thirsty."];
export const LINES = ['Only one more …', 'Sláinte!', 'This seat is taken. By me.', 'Have we met before?', "Ah, it's a grand evening.", 'No, I was here first!'];
/** What one learns about the dog, one after the other. */
const DOG = ['🐶 “That\'s Crisps. He sleeps more than I drink.”', '🐶 Crisps lifts his head, looks at you and yawns.', '🐶 “I gave him one crisp, once. Now that\'s his name.”', '🐶 Crisps wags his tail and goes back to sleep.'];
export const HIS = { body: 'm', who: 'mrg', only: true }; // his own voice or none
export class MrG {
  /** ui: the helpers of inside.js. */
  constructor(ui, pubs, pup) { this.ui = ui; this.pubs = pubs; this.pup = pup; }
  /** He says it with his own voice, if it has been recorded. */
  speak(t) { const { voice, canSpeak } = this.ui; if (canSpeak() && voice.knows([t])) voice.say(t, HIS); }
  /** His beer mats that the player keeps: { pub: 1 }. */
  get mats() { return this.ui.S().mats || {}; }
  row(id) { return `${this.morning.row()}${this.home.row()}<button class="btn sec" id="gMat">${this.mats[id] ? '🟩 Look at the beer mat' : '🖊️ What are you drawing?'}</button><button class="btn sec" id="gPup">🐶 Stroke the dog</button>${this.ui.late().open ? '<button class="btn" id="gKey">🔑 “Fancy a lock-in?”</button>' : ''}`; }
  /** The buttons of row(). */
  extras(k, id) {
    const { closeModal, toast } = this.ui, late = this.ui.late(); this.morning.extras(k); this.home.extras(k); k.querySelector('#gKey')?.addEventListener('click', () => { closeModal(); this.speak('Fancy a lock-in?'); late.start(); }); k.querySelector('#gMat')?.addEventListener('click', () => this.mat(id)); k.querySelector('#gPup')?.addEventListener('click', () => { closeModal(); this.pup.pet(); if (this.home.stroked()) return; const t = DOG[this.dogs = ((this.dogs ?? -1) + 1) % DOG.length]; toast(t, 5000); this.speak(t.replace('🐶 ', '')); });
  }
  /** One mat: what does the saying mean? */
  mat(id) {
    const { S: get, openModal, head, esc, answers, sound, addPoints, save, tune, toast } = this.ui, [say, means, wrong, example] = MATS[id], had = this.mats[id], all = Object.keys(MATS).length, full = `<p style="margin:10px 0 0"><b>${esc(say)}</b><br>= ${esc(means)}</p><p class="small">${esc(example)}</p>`;
    openModal(`${head('🖊️', had ? "Mr. G's beer mat" : 'Mr. G is drawing', had ? 'It is yours.' : '“I only draw when I have to wait. So, always.”')}<div class="body"><canvas id="gCv" width="480" height="480" style="display:block;width:min(220px,60vw);margin:0 auto;transform:rotate(-3deg)" role="img" aria-label="${esc(say)}"></canvas>${this.ui.sayRow(true)}<span class="hide" id="gSay">${esc(say)}</span>${had ? full : `<div class="q"><h3>${esc(`“${say}”`)} What does he mean?</h3><div class="ans">${answers([means, ...wrong], 'mat' + id)}</div><div class="fb" aria-live="polite"></div></div><div id="gEx" class="hide">${full}</div>`}<div class="btnrow"><button class="btn" data-close>${had ? 'Close' : 'Go on'}</button></div></div>`, k => {
      paintMat(k.querySelector('#gCv'), id); this.ui.bindSay(k, '#gSay', 'm', HIS); this.speak(say); const fb = k.querySelector('.fb'); let over = false; k.querySelectorAll('.ans button').forEach(b => b.onclick = () => { if (over) return; if (+b.dataset.i) { sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = '✗ Look at the drawing, and think of the example: ' + example; return; }
        over = true; b.classList.add('ok'); const S = get(); S.mats = { ...this.mats, [id]: 1 }; addPoints(tune.points_find); save(); const n = Object.keys(S.mats).length; sound.play(n === all ? 'found' : 'right', 0.6); fb.textContent = `✓ “Well done! Here, you can keep it.” Beer mat ${n} of ${all}. +${tune.points_find} points`; k.querySelector('#gEx').classList.remove('hide'); this.speak('Well done! Here, you can keep it.'); if (n === all) toast('📸 You have all his drawings now. The barman looks for his camera. Talk to Mr. G again!', 6000); }); });
  }
  /** The collection in the notebook. */
  note() { const { esc } = this.ui, l = Object.keys(MATS).filter(id => this.mats[id]); return l.length ? `<div class="note"><h3>🖊️ Mr. G's beer mats (${l.length}/${Object.keys(MATS).length})</h3><ul>${l.map(id => `<li><b style="display:inline">${esc(MATS[id][0])}</b> = ${esc(MATS[id][1])}</li>`).join('')}</ul></div>` : ''; }
  get met() { return this.ui.S().mrg || []; }
  man(room) { return room?.people.find(c => c.look.manner === 'mrg'); }
  /** Is he next to the player? */
  near(room, p) { const c = this.man(room); return !!c && Math.hypot(c.pos[0] - p[0], c.pos[2] - p[2]) < 1.75; }
  /** In a pub on a day trip. He is not really there, he says: it does not count for his round of Dublin. */
  away(id, room) {
    const { S: get, openModal, head, esc, gloss, answers, sound, addPoints, save, tune } = this.ui, S = get(), c = this.man(room), T = S.trips = S.trips || {}, done = T.mrg?.[id], q = AWAY[id], name = this.met.length ? 'Mr. G' : 'A man with a pint', west = id === 'fisher' || id === 'mcgann', L = id === 'wall' ? LINES_PARK : west ? LINES_WEST : id === 'caseys' || id === 'heather' ? LINES_HILLS : LINES_AWAY, old = done && L[(T.line = (T.line || 0) + 1) % L.length], text = old ? `“${old}”` : q[0]; if (c) { c.talks = true; c.sip && (c.sip.met = 1); setTimeout(() => { c.talks = false; }, 4200); }
    openModal(`${head('🍺', name, id === 'wall' ? 'At the bar, at the edge of the park' : west ? 'At the bar, at the edge of Europe' : id === 'caseys' || id === 'heather' ? 'At the bar, in the mountains' : 'At the bar, by the sea')}<div class="body"><div class="tour"><div class="av">🥸</div><div class="bubble"><span>${old ? esc(text) : gloss(text)}</span></div></div>${this.ui.sayRow(true)}${old ? '' : `<div class="q"><h3>${esc(q[1])}</h3><div class="ans">${answers(q[2], 'away' + id)}</div><div class="fb" aria-live="polite"></div></div>`}<div class="btnrow"><button class="btn${old ? '' : ' sec'}" data-close>See you!</button><button class="btn sec" id="gPup">🐶 Stroke the dog</button></div></div>`, k => {
      this.ui.bindSay(k, '.bubble span', 'm', HIS); this.speak(text); k.querySelector('#gPup').onclick = () => { this.ui.closeModal(); this.pup.pet(); this.ui.toast(`🐶 ${id === 'wall' ? 'The dog smells of wet leaves. He has met a deer, and he will never forget it.' : 'The dog has the smell of the sea in his fur. He is very proud of it.'}`, 4600); };
      const fb = k.querySelector('.fb'); let over = false; k.querySelectorAll('.ans button').forEach(b => b.onclick = () => { if (over) return; if (+b.dataset.i) { sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = '✗ ' + q[3]; return; } over = true; b.classList.add('ok'); T.mrg = { ...T.mrg, [id]: 1 }; addPoints(tune.points_find); save(); sound.play('right', 0.6); fb.textContent = `✓ ${q[4]} +${tune.points_find} points`;  const own = this.ui.voice.heard(q[4])[0]; if (own) this.speak(own); }); });
  }
  talk(id, room) {
    if (AWAY[id]) return this.away(id, room);
    const { S: get, openModal, head, esc, gloss, answers, sound, addPoints, save, tune, toast } = this.ui, S = get(), c = this.man(room), old = this.met.includes(id), n = old ? -1 : this.met.length, last = this.met.length + 1 >= this.pubs, q = old ? null : last ? T[T.length - 1] : T[Math.min(n, T.length - 2)];
    if (c) { c.talks = true; c.sip && (c.sip.met = 1); } const quiet = () => { if (c) c.talks = false; }; setTimeout(quiet, 4200);
    if (old) { const l = LINES[(S.mrgLine = (S.mrgLine || 0) + 1) % LINES.length]; save(); return openModal(`${head('🍺', 'Mr. G', 'At the bar, as always')}<div class="body"><div class="tour"><div class="av">🥸</div><div class="bubble"><span>${esc(`“${l}”`)}</span></div></div>${this.ui.sayRow(true)}<div class="btnrow"><button class="btn" data-close>See you, Mr. G!</button>${this.row(id)}</div></div>`, k => { this.ui.late().knock(k.querySelector('.av')); this.extras(k, id); this.ui.bindSay(k, '.bubble span', 'm', HIS); this.speak(l); }); }
    openModal(`${head('🍺', 'Mr. G', 'At the bar')}<div class="body"><div class="tour"><div class="av">🥸</div><div class="bubble"><span>${gloss(q[0])}</span></div></div>${this.ui.sayRow(true)}<div class="q"><h3>${esc(q[1])}</h3><div class="ans">${answers(q[2], q[4])}</div><div class="fb" aria-live="polite"></div></div><div class="btnrow" id="gRow"><button class="btn sec" data-close>See you!</button></div></div>`, k => {
      this.ui.late().knock(k.querySelector('.av')); this.ui.bindSay(k, '.bubble span', 'm', HIS); this.speak(q[0]); const fb = k.querySelector('.fb'); let over = false; k.querySelectorAll('.ans button').forEach(b => b.onclick = () => { if (over) return; if (+b.dataset.i) { sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = '✗ ' + q[3]; return; }
        over = true; b.classList.add('ok'); k.querySelector('#gRow').insertAdjacentHTML('beforeend', this.row(id)); this.extras(k, id); S.mrg = [...this.met, id]; const pts = tune.points_find; addPoints(pts); save(); sound.play(last ? 'found' : 'right', 0.6); fb.textContent = last ? `✓ Sláinte! He lifts his glass to you. +${pts} points` : `✓ ${['Sláinte!', 'Good answer!', 'You are gas!', 'Fair play to you!'][n % 4]} +${pts} points`; if (last) toast('🍺 Mr. G has never bought anybody a drink before.', 5000); }); });
  }
}
