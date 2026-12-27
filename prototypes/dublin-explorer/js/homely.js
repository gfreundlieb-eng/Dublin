// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Feeling at home: a small scarf for Crisps (Mrs Kinsella knits it), a music box on the mantelpiece of every pub, barmen who
// remember what one had last time, and a guest book in the hostel lounge where somebody always writes something back.
// S.pets = how often the dog was stroked; S.knit = { at: 1 asked for, 2 ready, 3 on the dog; col }; S.box = verses that were heard;
// S.usual = { pub: [item, how often] }; S.book = [[day, sentence]].
import { Builder, C } from './builder.js';
import { L } from './textures.js';
import { rng } from './math.js';
import { kit } from './pubs.js';
import { menuOf, tillOf } from './purse.js';
import { mul, at, ry, pelts } from './animals.js';

const HAND = '"Comic Sans MS", "Chalkboard SE", "Bradley Hand", "Segoe Print", casual, Nunito, cursive';
export const WOOL = { yellow: ['#f0b91c', '#f4ead0'], green: ['#2f7d46', '#e8e4cf'], blue: ['#2f63a8', '#e6e8ea'] };
const COLD = "He's shivering again. Do you know anybody who can knit?", SMART = 'Look at him! The best-dressed regular in Dublin.', BIG = 'A scarf for a dog? How big is he?', WHICH = 'And which colour would he like?', DONE = 'There you are, pet! I had a ball of wool left. Keep him warm!';
/** The old song, one verse for each music box: the lines, the text that is read out, a question. */
const SONG = [
  [["In Dublin's fair city,", 'where the girls are so pretty,', 'I first set my eyes on sweet Molly Malone,', 'as she wheeled her wheelbarrow', 'through streets broad and narrow,', 'crying: “Cockles and mussels, alive, alive, oh!”'], '“Broad” is the opposite of …', ['narrow', 'long', 'empty'], 'Look at the same line: “streets broad and …”', 'cockles = Herzmuscheln, mussels = Miesmuscheln, broad = breit'],
  [['She was a fishmonger,', 'and sure, it was no wonder,', 'for so were her father and mother before.', 'And they each wheeled their barrow', 'through streets broad and narrow,', 'crying: “Cockles and mussels, alive, alive, oh!”'], 'What did her parents do?', ['They sold fish, too.', 'They built wheelbarrows.', 'They sang in a pub.'], '“… for so were her father and mother before.”', 'a fishmonger = eine Fischhändlerin, no wonder = kein Wunder'],
  [['She died of a fever,', 'and no one could save her,', 'and that was the end of sweet Molly Malone.', 'Now her ghost wheels her barrow', 'through streets broad and narrow,', 'crying: “Cockles and mussels, alive, alive, oh!”'], 'Who wheels the barrow now?', ['Her ghost.', 'Her sister.', 'Nobody.'], 'Read the fourth line again.', 'a fever = Fieber, a ghost = ein Geist'],
];
const USUAL = 'Good to see you again! The usual?', HOUSE = "And today it's on the house!", KNOWN = [
  [['Yes, please. The usual!', 'Yes, please. The usually!', 'Yes, please. The normal!'], '“The usual” is what you always order. “Usually” only goes with a verb.'],
  [['The same as last time, please.', 'The same like last time, please.', 'The same than last time, please.'], 'In English it is: the same AS.'],
  [['You know me so well! Yes, please.', 'You know me so good! Yes, please.', 'You know me so nice! Yes, please.'], 'HOW do you know me? Well! (good – well)'],
];
/** What other guests have written, and what one of them writes under one's own sentence. */
const GUESTS = [['I came for the music and stayed for the people.', 'Freya, Denmark'], ['It rained every day. I loved every day.', 'Lucía, Spain'], ['I only came in for one.', 'Mr. G'], ['🐾', 'Pangur']];
const REPLY = [['Same here!', 'Freya'], ['🐾', 'Pangur'], ['What a lovely sentence!', 'Sophie'], ["I'll drink to that!", 'Mr. G'], ['Me too! See you at breakfast.', 'Lucía'], ['You are always welcome here.', 'the night porter'], ["That's the spirit!", 'Oisín']];
const STARTS = [['The best thing today was', 'Das Beste heute war …'], ['Today I saw', 'Heute habe ich … gesehen'], ['I will never forget', 'Ich werde … nie vergessen'], ['I was surprised that', 'Ich war überrascht, dass …'], ['Tomorrow I would like to', 'Morgen würde ich gern …'], ['Today somebody told me', 'Heute hat mir jemand … erzählt'], ['If I could stay longer, I would', 'Wenn ich länger bleiben könnte, würde ich …']];
/** Slips that are easy to make in German; a tip, not a wall: the same sentence is taken the second time. */
const SLIPS = [[/(^|\s)i(\s|'|$)/, 'Write “I” with a capital letter, always.'], [/\bbecome\b/i, '“To become” means “werden”. Do you mean “get”?'], [/\binformations\b/i, '“Information” has no plural.'], [/\b(have|has) \w+ .*\b(yesterday|ago)\b/i, 'Yesterday is over: use the simple past (I saw, I ate, I went).'], [/\bsince \w+ (days?|weeks?|years?)\b/i, 'For how long? FOR three days. Since when? SINCE Monday.'], [/\b(saw|ate|went|did|had|bought|was)ed\b|\b(goed|eated|buyed|seed|comed|taked|thinked)\b/i, 'One verb is irregular. Look at it again.'], [/\s,/, 'There is no space before a comma.']];

export class Homely {
  /** ui: the helpers of inside.js; mrg: Mr. G, whose card and whose dog this belongs to. */
  constructor(ui, mrg) { this.ui = ui; this.mrg = mrg; this.key = ''; this.meshes = []; this.t = 0; this.wind = 0; this.asked = ''; }
  get S() { return this.ui.S(); }
  say(t, body = 'f', who = '') { if (this.ui.canSpeak()) this.ui.voice.say(t, { body, who }); }
  gain(n = this.ui.tune.points_find) { this.ui.addPoints(n); this.ui.save(); return ` +${n} points`; }
  get day() { return this.ui.purse().day.n; }

  // ---------------------------------------------------------------- a scarf for Crisps
  get knit() { return this.S.knit || {}; }
  /** The dog was stroked. True if Mr. G says something new because of it. */
  stroked() { const S = this.S; S.pets = (S.pets || 0) + 1; const ask = !this.knit.at && S.pets > 1; if (ask) S.knit = { at: 1 }; this.ui.save(); if (!ask) return false; this.ui.toast(`🐶 “${COLD}” 🧶 Think of the lady with the window boxes on the quays …`, 7500); this.mrg.speak(COLD); return true; }
  row() { return this.knit.at === 2 ? '<button class="btn" id="hScarf">🧣 Put the scarf on Crisps</button>' : ''; }
  extras(k) { k.querySelector('#hScarf')?.addEventListener('click', () => { this.S.knit = { ...this.knit, at: 3 }; this.ui.closeModal(); this.mrg.pup.pet(); this.ui.sound.play('found', 0.6); this.ui.toast(`🧣 Crisps wags his tail. “${SMART}”${this.gain()}`, 6500); this.mrg.speak(SMART); }); }
  /** At the window boxes: Mrs Kinsella measures, asks and knits. */
  order(done) {
    const { quiz } = this.ui.purse(), P = this.ui.purse(), base = { icon: '🧶', face: '👵', body: 'f', who: 'beckie', title: 'Mrs Kinsella', sub: 'She takes out her knitting needles' };
    quiz.call(P, { ...base, say: BIG, ask: 'Crisps is quite small. What do you say?', hint: this.ui.easy() ? 'a loaf of bread = ein Laib Brot' : '', a: ["He's as big as a loaf of bread.", "He's as big like a loaf of bread.", "He's so big than a loaf of bread."], no: 'Two things are the same: AS big AS.', key: 'knit1' }, () => this.colour(done));
  }
  colour(done) {
    const { openModal, closeModal, head, esc, sound } = this.ui; this.say(WHICH, 'f', 'beckie');
    openModal(`${head('🧶', 'Mrs Kinsella', 'Choose the wool')}<div class="body"><div class="tour"><div class="av">👵</div><div class="bubble"><span>${esc(`“${WHICH}”`)}</span></div></div><div class="btnrow" style="flex-direction:column;align-items:stretch">${Object.keys(WOOL).map(n => `<button class="btn" data-w="${n}" style="background:${{ yellow: '#a8740c', green: '#2f6e40', blue: '#2d568c' }[n]}">🧶 I think he'd like ${n}.</button>`).join('')}</div></div>`, k => k.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
      this.S.knit = { at: 2, col: b.dataset.w }; const pts = this.gain(); sound.play('found', 0.5); this.say(DONE, 'f', 'beckie');
      openModal(`${head('🧣', 'A very small scarf', 'Knitted while you were talking')}<div class="body"><div class="tour"><div class="av">👵</div><div class="bubble"><span>${esc(`“${DONE}”`)}</span></div></div><p><b>Pet</b> does not only mean <i>Haustier</i>: in Ireland people say “pet” to somebody they like.</p><p>Now find Crisps. He sleeps under the stool of Mr. G, in any pub.</p><div class="stamp">${pts.trim()}</div><div class="btnrow"><button class="btn" id="hBye">Thank you so much!</button></div></div>`, c => { c.querySelector('#hBye').onclick = () => { closeModal(); done?.(); }; });
    }));
  }
  /** Chunky knitting: balls of wool round the neck, two ends on the floor. Same place as the body in pubdog.js. */
  scarf(r) {
    if (this.scarfCol === this.knit.col && this.wool) return this.wool; if (this.wool) this.ui.drop([this.wool]); const b = new Builder(), { e } = pelts(rng(77)), [A, B] = WOOL[this.scarfCol = this.knit.col] || WOOL.yellow, col = i => C(i % 3 === 2 ? B : A); b.at(0, 0);
    const c = [0.112, 0.082, 0.146]; for (let row = 0; row < 3; row++) for (let i = 0; i < 16; i++) { const a = (i + row * 0.5) / 16 * Math.PI * 2, y = c[1] + Math.cos(a) * 0.108, q = Math.sin(a) * 0.114; e(b, [c[0] + (row - 1) * 0.026 + 0.012 * Math.cos(a), Math.max(0.022, y), c[2] + q], [0.024, 0.024, 0.026], col(row * 2 + 1), 8, 6); }
    for (const [x, z, dx, n] of [[0.085, 0.262, -0.22, 7], [0.15, 0.258, 0.16, 5]]) for (let i = 0; i < n; i++) { const p = [x + dx * i * 0.02, Math.max(0.014, 0.05 - i * 0.02), z + i * 0.02]; for (const s of [-1, 0, 1]) e(b, [p[0] + s * 0.019, p[1], p[2]], [0.015, 0.012, 0.014], col(i % 4 > 1 ? 2 : 0), 8, 5); if (i === n - 1) for (const s of [-2, -1, 0, 1, 2]) e(b, [p[0] + s * 0.012, 0.007, p[2] + 0.024], [0.004, 0.005, 0.018], C(B), 6, 4); }
    return this.wool = b.finish(r)[0];
  }

  // ---------------------------------------------------------------- the music box
  /** The musicians stop and listen while it plays. */
  get hush() { return this.wind > 0; }
  get heard() { return this.S.box || 0; }
  wound() { this.wind = 31; this.start = true; }
  still() { this.wind = 0; this.start = false; this.ui.sound.halt('box'); }
  box() {
    const { openModal, head, esc, sayRow, bindSay, easy } = this.ui, n = this.heard, i = n < SONG.length ? n : this.again = ((this.again ?? -1) + 1) % SONG.length, fresh = n < SONG.length, [lines, ask, a, no, de] = SONG[i]; this.still(); this.wound();
    openModal(`${head('🎶', 'The music box', `“Molly Malone”, verse ${i + 1} of ${SONG.length}`)}<div class="body"><p class="small" style="margin-top:0">You turn the small handle. The musicians stop and listen …</p><div style="border-left:4px solid #c9982f;padding:4px 0 4px 14px;font-style:italic;line-height:1.55">${lines.map(esc).join('<br>')}</div>${easy() ? `<p class="small">🔤 ${esc(de)}</p>` : ''}${sayRow(true)}<span class="hide" id="hSay">${esc(lines.join(' '))}</span>${fresh ? this.mrg.morning.q(ask, a, 'box' + i) : '<p>You know the whole song now. Sing along!</p>'}<div class="btnrow"><button class="btn" data-close>Listen to the end</button></div></div>`, k => { bindSay(k, '#hSay', 'm', { who: 'connor' }); if (fresh) this.mrg.morning.ask(k, no, fb => { this.S.box = i + 1; const p = this.gain(); fb.textContent = i + 1 === SONG.length ? `✓ Correct! Now you know the whole song. The statue of Molly stands in Suffolk Street.${p}` : `✓ Correct! There is a box like this in every pub. The next one plays the next verse.${p}`; }); });
  }
  boxMesh(r) {
    if (this.casket) return this.casket; const mesh = f => { const b = new Builder(), k = kit(b, 0, 0, 0), { e } = pelts(rng(9)); b.at(0, 0); f(b, k, e); return b.finish(r)[0]; }, G = C('#d2a03a', 0.6), W = C('#7a3f22', 0.35), D = C('#5d1a22', 0.1);
    return this.casket = {
      box: mesh((b, k) => { k.box(-0.115, 0.115, 0.012, 0.09, -0.075, 0.075, L.wood, W, 0.6); k.box(-0.122, 0.122, 0, 0.014, -0.082, 0.082, L.white, G); k.box(-0.12, 0.12, 0.088, 0.096, -0.08, 0.08, L.white, G); k.box(-0.104, 0.104, 0.0955, 0.0975, -0.064, 0.064, L.white, D); k.box(-0.115, 0.115, 0.096, 0.225, -0.088, -0.074, L.wood, W, 0.6); k.box(-0.1, 0.1, 0.108, 0.213, -0.0745, -0.0725, L.white, D); for (const x of [-0.055, 0.055]) k.box(x - 0.012, x + 0.012, 0.045, 0.057, 0.075, 0.078, L.white, G); }),
      crank: mesh((b, k, e) => { k.box(0, 0.035, -0.005, 0.005, -0.005, 0.005, L.white, G); k.box(0.03, 0.038, -0.004, 0.045, -0.005, 0.005, L.white, G); e(b, [0.047, 0.042, 0], [0.016, 0.01, 0.01], C('#efe6d2', 0.3), 8, 6); }),
      molly: mesh((b, k, e) => { b.cyl(0, 0, 0, 0.005, 0.052, 0.052, 20, L.white, G); const S = C('#e8c3a4'), H = C('#7a3a1a'), DR = C('#2f6e5a'); b.cyl(-0.018, 0, 0.005, 0.05, 0.022, 0.009, 14, L.white, DR); e(b, [-0.018, 0.06, 0], [0.011, 0.016, 0.009], C('#efe6d2')); e(b, [-0.018, 0.084, 0], [0.0095, 0.011, 0.0095], S, 10, 8); e(b, [-0.021, 0.088, 0], [0.0105, 0.0105, 0.011], H, 10, 8); e(b, [-0.03, 0.08, 0], [0.006, 0.012, 0.008], H, 8, 6); for (const s of [-1, 1]) { e(b, [-0.007, 0.056, s * 0.01], [0.014, 0.0035, 0.0035], S, 8, 5); k.box(-0.002, 0.018, 0.046, 0.049, s * 0.0105 - 0.0015, s * 0.0105 + 0.0015, L.white, C('#5a3420')); } k.box(0.012, 0.04, 0.026, 0.042, -0.013, 0.013, L.white, C('#8a5a30')); e(b, [0.026, 0.043, 0], [0.012, 0.006, 0.011], C('#8fa3b5', 0.3), 8, 6); e(b, [0.036, 0.015, 0], [0.0105, 0.0105, 0.003], C('#3a2a1c'), 12, 6); }) };
  }
  boxAt(room) { const h = room.honour; return h && [h.at[0] + h.u + 0.76, 1.45, h.at[1] + 0.23]; }

  // ---------------------------------------------------------------- the usual
  /** Something was paid at the bar of a pub. */
  bought(id, i) { const S = this.S; if (!menuOf(id, true)?.some(q => q.id === i.id)) return; const u = S.usual?.[id]; S.usual = { ...S.usual, [id]: [i.id, u?.[0] === i.id ? u[1] + 1 : 1] }; }
  last(id) { const u = this.S.usual?.[id]; return u && menuOf(id, true)?.find(i => i.id === u[0]); }
  /** The barman asks first; false if he does not know the player yet, or has asked already since one came in. */
  usual(id, title) {
    const i = this.last(id), P = this.ui.purse(); if (!i || this.asked === id) return false; const S = this.S, n = S.asked || 0, free = (n + 1) % this.ui.tune.usual_free === 0; if (!free && i.cents > P.day.left) return false; this.asked = id; P.at = tillOf(id); this.ui.warm('till');
    P.quiz({ icon: i.icon, title: 'The usual', sub: `Last time you had: ${i.name}`, say: USUAL, ...P.at, face: P.at.body === 'm' ? '👨‍💼' : '👩‍💼', ask: 'Yes, that would be nice. What do you say?', a: KNOWN[n % KNOWN.length][0], no: KNOWN[n % KNOWN.length][1], key: 'usual' + n, other: 'Something else today', back: () => this.ui.menu(id, true, title) }, () => { S.asked = n + 1; this.ui.save(); if (!free) return P.counter(i); P.pay({ ...i, cents: 0 }); this.say(HOUSE, P.at.body, P.at.who); P.receipt({ ...i, cents: 0 }); }); return true;
  }

  // ---------------------------------------------------------------- the guest book
  get pages() { return this.S.book || []; }
  get written() { return this.pages.some(([n]) => n === this.day); }
  page() {
    const { esc } = this.ui, mine = this.pages.slice(-3), line = (t, who, me) => `<p style="max-width:none;margin:0 0 2px;color:${me ? '#1d3f94' : '#3c3a36'};transform:rotate(${me ? -0.5 : 0.4}deg)">${esc(t)}</p><p style="max-width:none;margin:0 0 12px;text-align:right;font-size:.86em;color:#6b6253">– ${esc(who)}</p>`;
    const far = (this.lounge?.pages || []).slice(-3), l = GUESTS.slice(mine.length + far.length > 1 ? 2 : 0).map(([t, w]) => line(t, w)); return `<div style="font-family:${HAND.replace(/"/g, "'")};background:repeating-linear-gradient(#fbf6e6 0 27px,#d8cfb8 27px 28px);color:#3c3a36;padding:14px 18px 6px;border-radius:4px 10px 10px 4px;box-shadow:inset 14px 0 14px -14px #0006,0 3px 10px #0003;line-height:1.35;overflow-wrap:anywhere;margin-bottom:12px">${l.join('')}${mine.map(([n, t]) => line(t, `${this.S.name || 'me'}, day ${n}`, true) + (n < this.day ? (([a, w]) => `<p style="margin:-10px 0 12px 22px;font-size:.9em;color:#8a3b2a">↳ ${esc(a)} – ${esc(w)}</p>`)(REPLY[n % REPLY.length]) : '')).join('')}${far.map(([i, n, t, a, w]) => `<div style="border-top:2px dotted #c9b98f;padding-top:8px">${line(`${i} ${t}`, `${this.S.name || 'me'}, after ${n}`, true)}${a ? `<p style="margin:-10px 0 12px 22px;font-size:.9em;color:#8a3b2a">↳ ${esc(a)} – ${esc(w)}</p>` : ''}</div>`).join('')}</div>`;
  }
  /** One sentence for each day, and one after each day trip. */
  book() {
    const { openModal, head, esc, easy, sound } = this.ui, n = this.day, far = this.lounge?.blank, T = far && this.lounge.trip(far), [start, de] = T ? [T[2], T[3]] : STARTS[(n - 1) % STARTS.length], done = !far && this.written;
    openModal(`${head('📖', 'The guest book', 'In the lounge of the hostel')}<div class="body">${this.page()}${done ? '<p style="text-align:center">Your sentence for today is in the book. Perhaps somebody writes an answer tonight!</p>' : `<h3 style="margin:16px 0 6px">${T ? `${T[0]} You have been to ${esc(T[1])}! Write one sentence about your trip` : 'Write one sentence about your day'}</h3><textarea id="hTxt" rows="3" maxlength="180" style="width:100%" aria-label="Your sentence">${esc(start)} </textarea>${easy() ? `<p class="small">🔤 ${esc(start)} … = ${esc(de)}${T ? `<br>💡 ${esc(T[6])}` : ''}</p>` : '<p class="small">You can also begin in your own way.</p>'}<p class="fb" aria-live="polite"></p>`}<div class="btnrow">${done ? '' : '<button class="btn" id="hPen">🖊️ Write it in the book</button>'}<button class="btn sec" data-close>${done ? 'Close the book' : 'Later'}</button></div></div>`, k => {
      let told = ''; const b = k.querySelector('#hPen'), fb = k.querySelector('.fb'), x = k.querySelector('#hTxt'); if (b) b.onclick = () => {
        const t = x.value.replace(/\s+/g, ' ').trim(), words = t.split(' ').filter(Boolean).length, need = (t.startsWith(start) ? start.split(' ').length : 2) + 2; if (words < need) { fb.textContent = '✗ Write a little more, please.'; return; }
        const tip = SLIPS.find(([q]) => q.test(t))?.[1] || (/[.!?…]["”']?$/.test(t) ? '' : 'Put a full stop at the end.'); if (tip && told !== t) { told = t; fb.textContent = `💡 ${tip} If you are happy with your sentence, tap again.`; sound.play('tap', 0.5); return; }
        if (far) this.lounge.wrote(far, t); else { this.S.book = [...this.pages, [n, t]].slice(-30); this.gain(); } sound.play('found', 0.5); this.book(); }; });
  }
  note() { const { esc } = this.ui, l = this.pages, n = this.heard; return (l.length ? `<div class="note"><h3>📖 My sentences in the guest book</h3>${l.map(([d, t]) => `<p class="mine"><b>Day ${d}</b><br>${esc(t)}</p>`).join('')}</div>` : '') + (n ? `<div class="note"><h3>🎶 “Molly Malone” (${n}/${SONG.length})</h3>${SONG.slice(0, n).map(([v]) => `<p>${v.map(esc).join('<br>')}</p>`).join('')}</div>` : ''); }

  // ---------------------------------------------------------------- in the rooms
  /** Somebody comes in or goes out. */
  enter(room) { this.still(); this.asked = ''; this.greeted = false; if (this.boxAt(room)) this.ui.sound.need('box'); }
  update(dt, room, p, tell) {
    this.t += dt; if (this.wind > 0) { this.wind -= dt; if (this.start && this.ui.sound.play('box', this.ui.tune.box_volume)) this.start = false; }
    if (!this.greeted && room.staff?.length && this.last(room.id)) { const who = room.staff.map(c => [Math.hypot(c.pos[0] - p[0], c.pos[2] - p[2]), c]).sort((a, b) => a[0] - b[0])[0]; if (who[0] < 4.5) { this.greeted = true; tell(who[1], 'The usual?'); } }
  }
  build(room) { const b = new Builder(); b.at(0, 0); if (!room.bookAt) return []; const [x, y, z] = room.bookAt, k = kit(b, x, z, Math.PI), P = C('#fbf6e6'), I = C('#2a4a9a'), K = C('#6d2430', 0.2), n = Math.min(4, this.pages.length), T = (u, v, h) => k.P(u, y + h - v * 0.32, v), slab = (u0, u1, v0, v1, h, col) => b.quad(T(u0, v1, h), T(u1, v1, h), T(u1, v0, h), T(u0, v0, h), [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, col, [0, 1, 0]);
    slab(-0.25, 0.25, -0.17, 0.17, 0.012, K); for (const s of [-1, 1]) { slab(s < 0 ? -0.235 : 0.004, s < 0 ? -0.004 : 0.235, -0.155, 0.155, 0.026, P); for (let i = 0; i < 4 + (s > 0 ? n - 4 + 1 : 0); i++) for (let j = 0; j < 2; j++) { const w = 0.17 - ((i * 5 + j * 3) % 4) * 0.025, v = -0.12 + i * 0.066 + j * 0.022, u = s < 0 ? -0.215 : 0.03; slab(u, u + w * (j ? 0.6 : 1), v, v + 0.005, 0.029, I); } }
    for (let i = 0; i < 8; i++) { const a = T(0.1 + i * 0.012, 0.11 - i * 0.004, 0.04); k.box(0.1 + i * 0.012, 0.112 + i * 0.012, a[1], a[1] + 0.009, 0.106 - i * 0.004, 0.114 - i * 0.004, L.white, i > 6 ? C('#d2a03a', 0.6) : C('#1f2a4a', 0.5)); } return b.finish(this.ui.ctx().r); }
  draw(r, room) {
    const q = room.pup; if (q && this.knit.at === 3) r.drawMesh(this.scarf(r), mul(at(...q.pos), ry(q.yaw))); const a = this.boxAt(room);
    if (a) { const M = this.boxMesh(r), t = this.wind > 0 ? this.t : 0, slow = 0.35, m = mul(at(...a), ry(-slow)); if (this.wind > 0) this.turn = (this.turn || 0) + Math.min(1, this.wind / 6) * 0.02; r.drawMesh(M.box, m); r.drawMesh(M.molly, mul(m, mul(at(0, 0.0975, 0), ry(this.turn || 0)))); r.drawMesh(M.crank, mul(m, mul(at(0.115, 0.05, 0), spin(t * 5)))); }
    const key = `${room.id} ${this.pages.length}`; if (key !== this.key || this.for !== room) { if (this.meshes.length) this.ui.drop(this.meshes); this.key = key; this.for = room; this.meshes = this.build(room); } for (const m of this.meshes) r.drawMesh(m);
  }
  places(room) { const out = [], a = this.boxAt(room); if (a) out.push({ id: 'hBox', pos: [a[0], a[2] + 1.25], at: [a[0], a[1] + 0.42, a[2]], icon: '🎶', done: this.heard >= SONG.length }); if (room.bookAt) out.push({ id: 'hBook', pos: [room.bookAt[0], room.bookAt[2] - 0.75], at: [room.bookAt[0], room.bookAt[1] + 0.4, room.bookAt[2]], icon: '📖', done: this.written && !this.lounge?.blank }); return out; }
  /** What can be done here, if it is nearer than `reach`. */
  spot(room, p, reach) { let best = null, b = Math.min(1.7, reach); for (const s of this.places(room)) { const d = Math.hypot(s.pos[0] - p[0], s.pos[1] - p[2]); if (d < b) { b = d; best = { id: s.id }; } } return best; }
  what(id) { return { hBox: '🎶 Wind up the music box', hBook: this.written && !this.lounge?.blank ? '📖 Look into the guest book' : '📖 Write in the guest book' }[id]; }
  marks(room, p) { return this.places(room).map(s => ({ key: s.id, x: s.at[0], y: s.at[1], z: s.at[2], cls: s.done ? 'mk done' : 'mk', icon: s.icon, label: '', d: Math.hypot(s.pos[0] - p[0], s.pos[1] - p[2]) })); }
  act(id) { return id === 'hBox' ? this.box() : this.book(); }
}
/** The handle turns round the long side of the box. */
const spin = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
