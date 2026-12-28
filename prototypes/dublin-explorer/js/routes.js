// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Three routes, each made for one lesson: five places, a short quiz about them, a few sentences to write, and a result to show.
// Together the routes lead to all fifteen sights.
import { SIGHTS, QUIZ, GLOSSARY, POSTCARD } from './content.js';
import { ALL } from './words.js';
import { levelOf, hidden } from './levels.js';

const has = (t, re) => (t.match(re) || []).length;
/** How many different past tense verbs a text has. */
export const past = t => new Set((t.toLowerCase().match(/[a-z]+/g) || []).filter(w => POSTCARD.pastVerbs.includes(w) || /^(began|died|left|opened|started|happened|stopped|built|came|became|called|gave|paid|survived)$/.test(w))).size;
export const ROUTES = [
  { id: 'freedom', icon: '🕯️', title: 'Hunger, freedom and sport', about: 'What happened in Dublin in the past, and what do people do today?', places: ['famine', 'oconnell', 'gpo', 'spire', 'croke'],
    task: 'What happened in Dublin in the past? Write at least four sentences. Use the past simple.', phrases: ['In 1845 …', 'In 1916 …', 'Many people …', 'Today you can see …', 'I was surprised that …'],
    list: t => [[past(t) >= 3, 'Three verbs in the past simple'], [has(t, /\b(1[0-9]{3}|20[0-9]{2})\b/g) >= 1, 'A year (for example 1916)']] },
  { id: 'music', icon: '🎻', title: 'Songs, books and a bridge', about: 'Which places should your friends see?', places: ['hapenny', 'templebar', 'molly', 'trinity', 'kells'],
    task: 'A friend is coming to Dublin. What should your friend see? Write at least four sentences and give reasons.', phrases: ['You should visit … because …', 'If you like music, …', 'You can see …', "Don't miss …", 'It is famous for …'],
    list: t => [[/\b(should|must|can|don.t miss|if you)\b/i.test(t), 'A tip (You should … / You can …)'], [/\b(because|so|famous for)\b/i.test(t), 'A reason (because …)']] },
  { id: 'castle', icon: '🏰', title: 'A castle, a park and the sea', about: 'Which place do you like best?', places: ['guinness', 'patricks', 'castle', 'green', 'fortyfoot'],
    task: 'Compare the places on your route. Write at least four sentences.', phrases: ['… is older than …', '… is more interesting than …', 'The best place was …', '… is not as big as …', 'I liked … because …'],
    list: t => [[/\b(\w+er|more \w+|less \w+|better|worse) than\b|\bas \w+ as\b/i.test(t), 'A comparison (older than … / as big as …)'], [/\b(the best|the most \w+|the \w+est|favou?rite)\b/i.test(t), 'Your favourite (the best … / the most …)']] },
];
const byId = id => ROUTES.find(q => q.id === id), words = t => has(t, /[A-Za-zÀ-ÿ'’]+/g), sentences = t => t.split(/[.!?]+/).filter(s => words(s) >= 3).length;
const short = id => SIGHTS[id].title.replace(' (General Post Office)', '');

export class Routes {
  /** ui: the helpers of game.js; ui.S() = the saved game; ui.go(id) puts the player beside a sight. */
  constructor(ui) { this.ui = ui; }
  get now() { const s = this.ui.S().route; return s && byId(s.id) ? s : null; }
  get plan() { return this.now && byId(this.now.id); }
  /** The next place on the route, or null when all five are done. */
  next() { return this.now ? this.plan.places.find(p => !this.now.done[p]) || null : null; }
  ready() { return !!this.now && !this.next(); }
  tick(dt) { if (this.now) this.now.time += dt; }
  /** For the bar with the arrow: "2/5" in front of the name of the place. */
  count(id) { const i = this.now ? this.plan.places.indexOf(id) : -1; return i < 0 ? '' : `${i + 1}/${this.plan.places.length} · `; }
  /** The quick check of a sight is right; tries = 0 if it was answered before the route began. */
  check(id, tries) { const s = this.now; if (!s || s.done[id] || !this.plan.places.includes(id)) return; s.done[id] = 1; if (tries <= 1) s.first++; const S = this.ui.S(); S.target = this.next(); this.ui.save(); }
  /** Changes the last button of an info board into the way onwards. */
  button(b, id) {
    if (!b || !this.now || !this.now.done[id]) return; const n = this.next(); b.textContent = n ? `Next: ${short(n)} ➜` : 'To the route quiz ➜';
    b.onclick = () => { this.ui.closeModal(); if (n) { this.ui.S().target = n; this.ui.save(); this.ui.toast(`Next place: ${short(n)}. Follow the arrow!`); } else this.quiz(); };
  }
  list(first) {
    const { openModal, head, esc, S, closeModal } = this.ui, got = S().routes || {}, now = this.now;
    openModal(`${head('🧭', 'Three routes', 'One route is made for one lesson')}<div class="body"><p>Each route has five places, a short quiz and a few sentences to write. At the end you get a result for your teacher.</p>
      ${ROUTES.map(q => { const on = now?.id === q.id, r = got[q.id], k = on ? q.places.filter(p => now.done[p]).length : 0; return `<div class="note"><h3>${q.icon} ${esc(q.title)} ${r ? '✓' : ''}</h3><p style="margin:0 0 6px">${esc(q.about)}</p><p class="small" style="margin:0 0 10px">${q.places.map(p => `${on && now.done[p] ? '✓ ' : ''}${esc(short(p))}`).join(' → ')}</p><div class="btnrow" style="margin:0"><button class="btn" data-r="${q.id}">${on ? `Continue (${k}/5)` : r ? 'Do it again' : 'Start here'}</button>${r ? `<button class="btn sec" data-show="${q.id}">🏅 My result</button>` : ''}</div></div>`; }).join('')}
      <div class="btnrow">${now ? '<button class="btn sec" id="rStop">Stop the route</button>' : ''}<button class="btn sec" data-close>${first ? 'No route, just explore' : 'Back to the city'}</button></div></div>`, c => {
      c.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { closeModal(); if (now?.id === b.dataset.r) this.resume(); else this.start(b.dataset.r); });
      c.querySelectorAll('[data-show]').forEach(b => b.onclick = () => this.result(b.dataset.show));
      c.querySelector('#rStop')?.addEventListener('click', () => { const s = S(); if (this.plan.places.includes(s.target)) s.target = null; s.route = null; this.ui.save(); closeModal(); });
    });
  }
  start(id) { const S = this.ui.S(), q = byId(id); S.route = { id, done: {}, first: 0, time: 0 }; S.target = q.places[0]; this.ui.go(q.places[0]); this.ui.save(); this.ui.toast(`${q.icon} ${q.title}: place 1 is ${short(q.places[0])}. Read the green board!`, 5000); }
  resume() { const n = this.next(); if (!n) return this.quiz(); this.ui.S().target = n; this.ui.save(); this.ui.toast(`Next place: ${short(n)}. Follow the arrow!`); }
  quiz() {
    if (!this.ready()) return; const { S, openModal, head, esc, answers, sound } = this.ui, q = this.plan, s = this.now, list = QUIZ.filter(x => q.places.includes(x.s)); if (s.score !== undefined) return this.write(); let i = 0, score = 0;
    const show = () => { const x = list[i]; openModal(`${head(q.icon, `Question ${i + 1} of ${list.length}`, q.title)}<div class="body"><div class="prog"><i style="width:${i / list.length * 100}%"></i></div><div class="q"><h3 style="font-size:21px">${esc(x.q)}</h3><div class="ans">${answers(x.a, x.q + q.id, hidden(x, levelOf(S())))}</div><div class="fb" aria-live="polite"></div></div><div class="btnrow"><button class="btn hide" id="next">${i + 1 < list.length ? 'Next question ➜' : 'Go on ➜'}</button></div></div>`, c => {
      let over = false; const n = c.querySelector('#next'), fb = c.querySelector('.fb');
      c.querySelectorAll('.ans button').forEach(b => b.onclick = () => { if (over) return; over = true; const ok = +b.dataset.i === x.c; sound.play(ok ? 'right' : 'wrong', 0.6); b.classList.add(ok ? 'ok' : 'no'); if (ok) { score++; fb.textContent = '✓ Correct!'; } else { c.querySelector(`.ans button[data-i="${x.c}"]`).classList.add('ok'); fb.textContent = `✗ The right answer is: ${x.a[x.c]}`; } n.classList.remove('hide'); n.focus(); });
      n.onclick = () => { if (++i < list.length) return show(); s.score = score; s.of = list.length; this.ui.save(); this.write(); };
    }); };
    show();
  }
  write() {
    const { openModal, head, esc, S } = this.ui, q = this.plan, s = this.now, easy = levelOf(S()) === 'easy', need = easy ? this.ui.tune.route_sentences_easy : this.ui.tune.route_sentences; if (!s) return; const NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
    openModal(`${head('✏️', 'Now write', `${q.title} · quiz: ${s.score} of ${s.of}`)}<div class="body"><p>${esc(q.task.replace('four', NUM[need]))}</p><textarea id="rT" placeholder="${esc(q.phrases[0])}">${esc(s.text || '')}</textarea><b class="small">Useful phrases (tap to add):</b><div class="phr">${q.phrases.map(p => `<button>${esc(p)}</button>`).join('')}</div><ul class="chk" id="rC"></ul><div class="btnrow"><button class="btn" id="rF">I'm finished ✓</button><button class="btn sec" data-close>Later</button></div><p class="small" id="rW" aria-live="polite"></p></div>`, c => {
      const ta = c.querySelector('#rT'), check = () => { const t = s.text = ta.value, low = t.toLowerCase(); this.ui.save(); const places = q.places.filter(p => (KEYS[p] || []).some(k => low.includes(k))).length, l = [[sentences(t) >= need, `${need} sentences (${sentences(t)})`], [places >= 2, `Two places from your route (${places})`], ...q.list(t)]; c.querySelector('#rC').innerHTML = l.map(([ok, x]) => `<li class="${ok ? 'y' : ''}">${ok ? '✓' : '○'} ${esc(x)}</li>`).join(''); return l.every(x => x[0]); };
      let warned = false; ta.addEventListener('input', () => { warned = false; c.querySelector('#rW').textContent = ''; check(); }); check();
      c.querySelectorAll('.phr button').forEach(b => b.onclick = () => { const v = ta.value; ta.value = v + (v && !/\s$/.test(v) ? ' ' : '') + b.textContent.replace(/\s*…\s*$/, ' ').replace(/^…\s*/, ''); ta.focus(); check(); });
      c.querySelector('#rF').onclick = () => { if (!check() && !warned) { warned = true; c.querySelector('#rW').textContent = 'Some points on the list are still missing. Tap “I\'m finished” again if you want to finish anyway.'; return; } this.finish(); };
    });
  }
  finish() { const S = this.ui.S(), s = this.now, again = S.routes?.[s.id]; (S.routes = S.routes || {})[s.id] = { first: s.first, score: s.score, of: s.of, text: s.text, min: Math.max(1, Math.round(s.time / 60)) }; S.route = null; S.target = null; if (!again) this.ui.addPoints(this.ui.tune.points_route); this.ui.save(); this.ui.sound.play('found', 0.6); this.result(s.id); }
  result(id) {
    const { openModal, head, esc, S } = this.ui, q = byId(id), r = S().routes[id], left = ROUTES.filter(x => !S().routes[x.id]), vocab = ALL[levelOf(S())].filter(x => x.from?.some(p => q.places.includes(p))).map(x => x.w), every = Math.max(1, vocab.length / 10), ten = vocab.filter((_, i) => Math.floor(i / every) !== Math.floor((i - 1) / every)).slice(0, 10);
    openModal(`${head('🏅', 'Route finished!', 'Show this to your teacher')}<div class="body cert"><div class="big2">${esc(S().name || 'Explorer')}</div><h3>${q.icon} ${esc(q.title)}</h3>
      <div class="grid3"><div><b>${q.places.length}/${q.places.length}</b>places</div><div><b>${r.first}/${q.places.length}</b>right at once</div><div><b>${r.score}/${r.of}</b>quiz</div><div><b>${r.min}</b>minute${r.min === 1 ? '' : 's'}</div></div>
      <div class="facts" style="text-align:left"><b>My text (${words(r.text || '')} words)</b><p style="white-space:pre-wrap;margin:0">${esc(r.text || '–')}</p></div>
      <div class="facts" style="text-align:left"><b>Ten words to remember</b><ul>${ten.map(w => `<li>${esc(w)} = ${esc(GLOSSARY[w] || GLOSSARY[w.toLowerCase()])}</li>`).join('')}</ul></div>
      <div class="btnrow" style="justify-content:center"><button class="btn" data-close>Back to the city</button><button class="btn sec" id="rPr">🔤 Practise these words</button>${left.length ? '<button class="btn sec" id="rMore">🧭 The other routes</button>' : ''}</div></div>`, c => { c.querySelector('#rPr').onclick = () => this.ui.practise(ten); c.querySelector('#rMore')?.addEventListener('click', () => this.list()); });
  }
}
const KEYS = { famine: ['famine'], oconnell: ['connell'], gpo: ['gpo', 'post office'], spire: ['spire'], croke: ['croke'], hapenny: ['penny'], templebar: ['temple bar'], molly: ['molly'], trinity: ['trinity'], kells: ['kells'], guinness: ['guinness', 'storehouse'], patricks: ['patrick'], castle: ['castle'], green: ['green', 'park'], fortyfoot: ['forty foot'], fourcourts: ['four courts'], centre: ['shopping centre'], christ: ['christ church'], wilde: ['oscar wilde','merrion square'], custom: ['custom house'], beckett: ['beckett'], barracks: ['collins barracks','barracks'], joyce: ['james joyce house','joyce house','joyce'], garden: ['garden of remembrance','remembrance'], emmet: ['emmet','catherine'], camino: ['camino','st james\'s church'], kilmainham: ['kilmainham','gaol'] };
