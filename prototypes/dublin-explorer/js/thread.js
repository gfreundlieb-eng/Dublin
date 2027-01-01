// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// The red thread: the class trip in five chapters, one suggestion at a time in the bar at the top, and a short tip when one
// meets something for the first time. Everything is worked out from the saved game. S.ch = the last chapter that was announced
// (its number), S.tips = { tip: 1 } what has been explained. The last evening itself is in js/farewell.js.

/** done(n) with the numbers of game.js; say = what Sophie says when the chapter begins. */
export const CHAPTERS = [
  { icon: '🎒', title: 'The lost backpack', aim: 'Help Sophie to find her backpack. Her passport is inside, and she needs it before the class flies home!', done: n => n.mission },
  { icon: '🔭', title: 'Discovering Dublin', aim: n => `Find ${n.final} sights and read the green boards. (${Math.min(n.sights, n.final)}/${n.final})`, done: n => n.sights >= n.final, say: "Thank you again for your help! Now let's see the city. Read the green boards: the tourists always ask about something that you have read there." },
  { icon: '✉️', title: 'The class task', aim: 'Do the Dublin quiz and write a postcard.', done: n => n.S.finished, say: 'You know so much about Dublin already! Our teacher has got a task for the class: a short quiz, and then a postcard to somebody at home.' },
  { icon: '🥾', title: 'Out of the city', aim: n => `Go on three day trips with Sophie. (${n.trips}/3)`, done: n => n.trips >= 3, say: 'Have you seen the poster in our hostel? We can go on day trips! The more you know about Dublin, the further we can go: first the sea, then the mountains, then the cliffs in the west.' },
  { icon: '🌙', title: 'The last evening', aim: 'Meet Sophie in the lounge of the hostel.', done: n => n.S.bye, say: 'Tomorrow we are going home. I can hardly believe it! Come to the lounge of the hostel tonight. I have got something for you.' },
];
const TIPS = {
  sight: ['📖', 'A green board', 'Read it carefully. You need these facts for the tourists and the quiz!'],
  tourist: ['❓', 'A tourist has a question', 'Not sure? Visit the sight first and come back.'],
  chat: ['💬', 'People in Dublin', 'Talk to them if you like. You learn sentences for everyday life.'],
  bike: ['🚲', 'Too far to walk?', 'Rent a bike for one day. You can get off anywhere.'],
  luas: ['🚊', 'The Luas', "The tram goes from O'Connell Street to St Stephen's Green."],
  dart: ['🚆', 'The DART', 'This green train takes you to the sea.'],
  pub: ['🍀', 'A famous pub', 'Read about the house and answer one question.'],
  small: ['🔵', 'A little place', 'A blue plaque tells you a short story. You can find all of them in your 📒 notes.'],
  door: ['🚪', 'You can go inside!', 'Look for the signs in the room, or order something.'],
  money: ['🕰️', 'Your day', 'Time passes and you get hungry. Tap the clock at the top!'],
  words: ['🔤', 'New words', 'You can practise the green words in your 📒 notes.'],
  pass: ['🛂', 'Your passport', 'Tap your points at the top: badges, ranks and tasks of the day.'],
  photo: ['📷', 'A picture for your postcard', 'Take photos of the city with the camera button.'],
};

export class Thread {
  /** ui: the helpers of game.js; numbers(), calm() = nothing else is going on, sights(), tourists(), trips() = lists with distances,
   *  mission() = the next person of the mission, ends() = what is still open, lead(target), final(), cheer(). */
  constructor(ui) { this.ui = ui; this.t = 0; this.gap = 0; this.skipped = new Set(); this.now = null; }
  get S() { return this.ui.S(); }
  /** The chapter one is in; 5 = the story is over. */
  get at() { const n = this.ui.numbers(), i = CHAPTERS.findIndex(c => !c.done(n)); return i < 0 ? CHAPTERS.length : i; }
  /** Sophie is waiting for the last talk. */
  get bye() { return this.at === CHAPTERS.length - 1; }
  aim(c) { return typeof c.aim === 'function' ? c.aim(this.ui.numbers()) : c.aim; }

  // ---------------------------------------------------------------- what comes next
  /** Everything that makes sense now, the best first: { key, icon, text, go = target or act = function, far }. */
  options() {
    const { ui } = this, k = this.at, n = ui.numbers(), body = ui.body?.(), gig = k && ui.gig?.(), out = [body, gig].filter(Boolean), near = (a, b) => a.far - b.far;
    const [sight, ...others] = ui.sights().filter(s => !s.done).sort(near), ask = ui.tourists().filter(t => t.ready).sort(near)[0], S = sight && { key: 's' + sight.id, icon: '📖', text: sight.name, go: sight.id, far: sight.far }, T = ask && { key: 't' + ask.id, icon: '❓', text: `${ask.name} needs your help`, go: 'tour:' + ask.id, far: ask.far };
    const walk = [S, T].filter(Boolean).sort(near), old = k ? ui.photo().options() : []; out.push(...old); // the open question of the story comes first
    if (k === 0) { const m = ui.mission(); if (m) out.push({ key: 'm' + m.step, icon: '🎒', text: m.who, go: 'mission', far: m.far }); }
    if (k === 2) out.push(n.S.quiz ? { key: 'post', icon: '✉️', text: 'Write your postcard', act: () => ui.final() } : { key: 'quiz', icon: '⭐', text: ui.photo().fire ? 'Do the Dublin quiz with Rose' : 'Start the Dublin quiz', ...(ui.photo().fire ? { go: 'home:0', far: ui.home() } : { act: () => ui.final() }) });
    if (k === 3) { const l = ui.trips().filter(t => !t.went), t = l.find(t => t.open); if (t && !old.some(o => o.icon === '📸' && /look for Jack|find Jack/.test(o.text))) { const far = ui.home(); out.push({ key: 'trip' + t.id, icon: '🎒', text: `Day trip to ${t.name}${far > ui.tune.lift_from ? '' : ': go to the hostel'}`, ...(far > ui.tune.lift_from ? { act: () => this.lift(t.name) } : { go: 'home:0' }), far }); } else if (S && !t && l[0]) S.text += ` (${l[0].left} more for ${l[0].name})`; }
    if (k === 4) out.push({ key: 'bye', icon: '🌙', text: 'Sophie is waiting in the lounge', go: 'home:0', far: ui.home() });
    out.push(...walk, ...(k ? others.slice(0, 2).map(s => ({ key: 's' + s.id, icon: '📖', text: s.name, go: s.id, far: s.far })) : [])); if (k > 4 || !walk.length) for (const e of ui.ends()) if (e.have < e.all && e.go && !out.some(o => o.go === e.go)) out.push({ key: 'e' + e.name, icon: e.icon, text: e.name, go: e.go });
    return out;
  }
  /** The one suggestion for the bar at the top, or null. */
  hint() { return this.now; }
  look() { this.now = this.ui.free() ? this.options().find(o => !this.skipped.has(o.key)) || null : null; }
  /** Not this one, please. */
  skip() { if (this.now) this.skipped.add(this.now.key); this.look(); this.ui.sound.play('tap', 0.4); }
  take(o = this.now) { if (!o) return; this.skipped.delete(o.key); if (o.act) return o.act(); this.ui.lead(o.go); this.now = null; }

  /** A long way back to the hostel before a day trip: Sophie can come with a taxi. */
  lift(name, rose = false) {
    const { openModal, head, esc, closeModal, ride } = this.ui; openModal(`${head('🚕', 'A message from Sophie', rose ? 'Rose is waiting' : `Day trip to ${name}`)}<div class="body"><div class="tour"><div class="av">👩</div><div class="bubble"><span>“${rose ? 'Rose is sitting by the fire in our lounge. She has to see this photo! But the hostel' : `Our trip to ${esc(name)} is ready! But the hostel`} is a long way from you. I'm in a taxi just round the corner. Shall I pick you up?”</span></div></div><div class="btnrow"><button class="btn" id="lYes">🚕 Yes, please!</button><button class="btn sec" id="lNo">I'd rather go on my own</button></div></div>`, c => { c.querySelector('#lYes').onclick = () => { closeModal(); ride(!rose); }; c.querySelector('#lNo').onclick = () => { closeModal(); this.ui.lead('home:0'); }; });
  }

  // ---------------------------------------------------------------- the chapters
  tick(dt) {
    this.gap -= dt; this.t -= dt; if (this.t > 0) return; this.t = 0.5; const S = this.S, k = this.at;
    if (S.ch === undefined) S.ch = S.points > 0 ? k : 0; if (!S.tips) S.tips = S.points > 100 ? Object.fromEntries(Object.keys(TIPS).map(t => [t, 1])) : {};
    if (!this.off && this.ui.calm() && (k ? this.ui.photo().tick(this.ui.at()) : this.ui.photo().early(this.ui.at()))) return; // first the new piece, then the new chapter
    if (S.ch !== k && this.ui.calm()) { const on = k > S.ch; S.ch = k; this.skipped.clear(); this.ui.save(); if (on && k < CHAPTERS.length && !this.off) return this.card(k); }
    this.look();
  }
  /** The question of the story that is still open. */
  open1() { const q = this.ui.photo().question(), { esc } = this.ui; return q ? `<div class="note"><h3>❓ ${esc(q.q)}</h3><p style="margin:0">${esc(q.how)}</p></div>` : ''; }
  steps(k) { return `<div class="chs" role="img" aria-label="Chapter ${Math.min(k + 1, CHAPTERS.length)} of ${CHAPTERS.length}">${CHAPTERS.map((c, i) => `<i class="${i < k ? 'got' : i === k ? 'on' : ''}">${i < k ? '✓' : c.icon}</i>`).join('')}</div>`; }
  /** A new chapter begins. */
  card(k = this.at) {
    const { openModal, head, esc, closeModal, sound } = this.ui, c = CHAPTERS[k]; this.look(); const o = this.now || this.options()[0]; sound.play('found', 0.6); if (k === 4) this.ui.evening(); if (k === 2) this.tip('photo', true);
    openModal(`${head(c.icon, c.title, `Chapter ${k + 1} of ${CHAPTERS.length}`)}<div class="body">${this.steps(k)}<div class="tour"><div class="av">👩</div><div class="bubble"><span>“${esc(c.say)}”</span></div></div><p><b>${esc(this.aim(c))}</b></p>${this.open1()}<div class="btnrow">${o ? `<button class="btn" id="chGo">${o.act ? `${o.icon} ${esc(o.text)}` : 'Show me the way ➜'}</button>` : ''}<button class="btn sec" data-close>I'd like to look around first</button></div><p class="small">💾 Everything is saved. The end of a chapter is a good place for a break.</p></div>`, q => { const b = q.querySelector('#chGo'); if (b) b.onclick = () => { closeModal(); this.take(o); }; });
  }
  /** The story so far, what makes sense now, and what is still open. */
  open() {
    const { openModal, head, esc, closeModal, ends } = this.ui, k = this.at, l = this.options().slice(0, 3), left = ends(), m = o => o.far === undefined ? '' : ` · ${Math.round(o.far)} m`;
    openModal(`${head('🧳', 'My trip to Dublin', k < CHAPTERS.length ? `Chapter ${k + 1} of ${CHAPTERS.length}: ${CHAPTERS[k].title}` : 'You have finished the story')}<div class="body">${this.steps(k)}${k < CHAPTERS.length ? `<p><b>${esc(this.aim(CHAPTERS[k]))}</b></p>` : '<p><b>The story is over, but Dublin is still there for you.</b></p>'}${this.open1()}
      ${l.length ? `<div class="note"><h3>💡 What can I do next?</h3><div class="btnrow" style="flex-direction:column;align-items:stretch;margin:0">${l.map((o, i) => `<button class="btn ${i ? 'sec' : ''}" data-o="${i}">${o.icon} ${esc(o.text)}${m(o)}</button>`).join('')}</div></div>` : ''}
      <div class="note"><h3>🧩 What is still open?</h3><p class="small" style="margin:0 0 8px">You don't have to do all this. Choose what you like.</p><div class="ends">${left.map((e, i) => `<div class="${e.have >= e.all ? 'got' : ''}"><span>${e.icon} ${esc(e.name)}</span><div class="prog"><i style="width:${Math.min(100, e.have / e.all * 100)}%"></i></div><b>${e.have >= e.all ? '✓' : `${e.have}/${e.all}`}</b>${e.have < e.all && e.go ? `<button class="gl" data-e="${i}" aria-label="Show me the way: ${esc(e.name)}">Go ➜</button>` : '<s></s>'}</div>`).join('')}</div></div>
      <div class="btnrow"><button class="btn sec" data-close>Back to the city</button></div></div>`, c => { c.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { closeModal(); this.take(l[+b.dataset.o]); }); c.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { closeModal(); this.ui.lead(left[+b.dataset.e].go); }); });
  }

  // ---------------------------------------------------------------- the first time
  /** Explains something once. There is some time between two tips, and none before one has talked to Sophie. */
  tip(k, now = false) {
    const S = this.S, t = TIPS[k]; if (!t || !S.tips || S.tips[k] || this.off || !now && (this.gap > 0 || !this.ui.ready())) return; S.tips[k] = 1; this.gap = this.ui.tune.tip_gap; this.ui.save(); this.ui.cheer(...t, 6.5);
  }
}
