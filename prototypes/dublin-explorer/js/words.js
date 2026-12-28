// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// The word trainer. It asks about the green words of the sights the player has found and about the Dublin words
// of the mission, always in the sentence where the player met them. Every word climbs four steps: understand it,
// choose it, write it, know it. A mistake puts it one step back, and it returns at the end of the same round.
import { SIGHTS, GLOSSARY } from './content.js';
import { MISSION, DUBLIN } from './story.js';
import { rng } from './math.js';
import { ROOMS } from './roomlore.js';
import './triplore.js'; import './glenlore.js'; import './moherlore.js';
import { read, levelOf } from './levels.js';

/** Words that are too special to learn at this level, or the same in German; their help in the texts stays. */
const SKIP = new Set(['Fusiliers', 'portico', 'atrium', 'calfskin', 'fermentation', 'steel frame', 'stout', 'nationalist', 'hurley', 'Martello tower', 'patrons', 'bronze', 'hunger', 'hurling']);
/** Words of one kind stand together as answers, so that the form of a word does not give it away. */
const KINDS = { done: ['founded', 'renamed', 'unveiled', 'handed over', 'inaugurated', 'modelled on', 'survived', 'rang'], how: ['hungry', 'crowded', 'cobbled', 'freezing', 'grand', 'Deadly'], do: ['feed', 'cheer'], say: ['Thanks a million', 'Howya', "What's the craic", 'Mind yourself', "You're a legend", 'love', 'pet'], who: ['Monks', 'pedestrians', 'fishmonger', 'busker', 'park keeper', 'patron saint', 'dean', 'lad', 'the guards', 'Garda', 'ghost'] };
/** Words that mean nearly the same never stand together. */
const NEAR = [['Famine', 'hunger', 'hungry'], ['disease', 'illnesses', 'fever'], ['tram', 'DART'], ['hurling', 'hurley', 'stadium'], ['the guards', 'Garda'], ['love', 'pet'], ['toll', 'rent', 'lease'], ['bronze', 'cast iron', 'stainless steel'], ['footbridge', 'quay'], ['grand', 'Deadly'], ['cockles', 'mussels'], ['Rising', 'feud']];
export const STEPS = ['new', 'I understand it', 'I can use it', 'I know it'], KNOWN = 3, WAIT = [0, 1, 2, 4]; // rounds until a word comes back

const kind = w => Object.keys(KINDS).find(k => KINDS[k].includes(w)) || 'thing', near = (a, b) => NEAR.some(g => g.includes(a) && g.includes(b));
const german = w => GLOSSARY[w] || GLOSSARY[w.toLowerCase()] || DUBLIN[w], plain = t => t.replace(/\[\[|\]\]/g, '');
const same = t => t.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim();
/** The sentence of a text around a word, cut into before and after. */
function around(text, w) {
  for (const s of text.split(/(?<=[.!?])\s+(?=[A-Z“\[])/)) { let i = s.indexOf(`[[${w}]]`), n = w.length + 4; if (i < 0) { i = plain(s).toLowerCase().indexOf(w.toLowerCase()); if (i < 0) continue; const p = plain(s); return [p.slice(0, i), p.slice(i, i + w.length), p.slice(i + w.length)]; } return [plain(s.slice(0, i)), w, plain(s.slice(i + n))]; }
  return null;
}
/** Every word that can be learned in a level: { w, de, from (sight, or null for the mission), parts (sentence) }. */
const collect = level => {
  const out = new Map();
  for (const id of Object.keys(SIGHTS)) for (const t of read(id, level).text) for (const m of t.matchAll(/\[\[(.+?)\]\]/g)) { const w = m[1]; if (!out.has(w) && !SKIP.has(w) && german(w)) out.set(w, { w, de: german(w), from: [id], parts: around(t, w) }); else out.get(w)?.from.push(id); }
  for (const id of ['howth', 'dart', 'glendalough', 'bus', 'moher', 'coach', 'abbey', 'stream', 'caseys', 'heather', 'fisher', 'mcgann', 'phoenix', 'wall']) for (const [k, s] of Object.entries(ROOMS[id]?.spots || {})) for (const t of s.text ? [].concat(s.text) : []) for (const m of t.matchAll(/\[\[(.+?)\]\]/g)) { const w = m[1], had = out.get(w); if (had) (had.trip ||= []).push([id, k]); else if (german(w)) out.set(w, { w, de: german(w), from: [], trip: [[id, k]], place: ROOMS[id].title, parts: around(t, w) }); }
  for (const w of Object.keys(DUBLIN)) for (const st of MISSION.steps) for (const t of [...st.talk.map(x => x.say), st.then]) { if (out.has(w)) break; const parts = around(t, w); if (parts) out.set(w, { w, de: DUBLIN[w], from: null, parts }); }
  return [...out.values()];
};
export const ALL = { easy: collect('easy'), challenge: collect('challenge') };
/** How far two spellings are apart: 0 = same, 1 = one letter wrong, missing, too many or swapped, 2 = more. */
export function apart(a, b) {
  if (a === b) return 0; if (Math.abs(a.length - b.length) > 1) return 2; let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  const p = a.slice(i, a.length - j), q = b.slice(i, b.length - j); return Math.max(p.length, q.length) <= 1 || (p.length === 2 && q === p[1] + p[0]) ? 1 : 2;
}

export class Words {
  /** ui: the helpers of game.js; ui.S() = the saved game. */
  constructor(ui) { this.ui = ui; }
  get store() { const S = this.ui.S(); return S.vocab || (S.vocab = { round: 0, box: {} }); }
  /** The words of the level; the steps a word has reached count in both levels. */
  get all() { return ALL[levelOf(this.ui.S())]; }
  /** Words the player has met. */
  met() { const S = this.ui.S(); return this.all.filter(x => x.from ? x.from.some(id => S.visited[id]) || x.trip?.some(([r, k]) => S.rooms?.[r]?.[k]) : S.words?.[x.w]); }
  step(w) { return this.store.box[w]?.[0] || 0; }
  due() { const v = this.store; return this.met().filter(x => (v.box[x.w]?.[1] || 0) <= v.round); }
  known() { return this.met().filter(x => this.step(x.w) >= KNOWN).length; }
  /** The words of the next round: those that are due, started ones before new ones; only = these words first. */
  pick(n, only) {
    const v = this.store, R = rng(7001 + v.round * 31), mix = l => l.map(x => [R(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    if (only) return mix(this.all.filter(x => only.includes(x.w))).slice(0, n);
    const due = mix(this.due()), rank = x => { const b = v.box[x.w]; return b ? (b[0] >= KNOWN ? 1 : 0) : 0.5; }, list = due.sort((a, b) => rank(a) - rank(b)).slice(0, n);
    return list.length < n ? [...list, ...mix(this.met().filter(x => !list.includes(x))).sort((a, b) => v.box[a.w][1] - v.box[b.w][1]).slice(0, n - list.length)] : list; // nothing due: those that come next
  }
  /** Three wrong answers that fit in form but not in meaning. */
  others(x) { const R = rng([...x.w].reduce((s, c) => s * 31 + c.charCodeAt(0) >>> 0, this.store.round + 5)), l = this.all.filter(y => y.w !== x.w && !near(x.w, y.w) && y.de !== x.de && !around(plain(x.parts.join('')), y.w)), k = kind(x.w), met = new Set(this.met().map(y => y.w)); return l.map(y => [(kind(y.w) === k ? 0 : 2) + (met.has(y.w) ? 0 : 0.5) + R(), y]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(y => y[1]); }

  // ---------------------------------------------------------------- a round
  start(only) {
    const { toast, tune, save } = this.ui, list = this.pick(tune.words_round, only); if (!list.length) return toast('Find a sight first. Its green words come into your word list.', 4000);
    this.run = { queue: list.map(x => ({ x, again: false })), n: list.length, done: 0, right: 0, up: [], missed: [], pts: 0 }; this.store.round++; save(); this.ask();
  }
  /** An answer is settled. first = right at the first try. */
  settle(q, first) {
    const v = this.store, r = this.run, w = q.x.w, was = this.step(w); if (!q.again) this.ui.mark(first); if (q.again) { if (!first) r.queue.push(q); return; }
    if (first) { r.right++; const now = Math.min(KNOWN, was + 1), best = v.box[w]?.[2] || 0; v.box[w] = [now, v.round + WAIT[now], Math.max(best, now)]; if (now > was) r.up.push(w); if (now > best) { r.pts += this.ui.tune.points_word; this.ui.addPoints(this.ui.tune.points_word); } }
    else { v.box[w] = [Math.max(0, was - 1), v.round, v.box[w]?.[2] || 0]; r.missed.push(w); r.queue.push({ x: q.x, again: true, step: q.step }); }
    this.ui.save();
  }
  ask() {
    const { openModal, head, esc, sound, answers, canSpeak, say } = this.ui, r = this.run, q = r.queue.shift(); if (!q) return this.end();
    const x = q.x, step = q.step ?? (q.step = Math.min(2, this.step(x.w))), [a, mid, b] = x.parts, hear = canSpeak(), wrong = this.others(x), write = step === 2, last = () => !r.queue.length;
    const line = step === 0 ? `${esc(a)}<b class="wd">${esc(mid)}</b>${esc(b)}` : `${esc(a)}<b class="gap">${write ? esc(mid[0]) : ''}${'_'.repeat(5)}</b>${esc(b)}`;
    const list = step === 0 ? [x.de, ...wrong.map(y => y.de)] : [x.w, ...wrong.map(y => y.w)];
    openModal(`${head('🔤', q.again ? 'Once more' : `Word ${r.done + 1} of ${r.n}`, x.from ? SIGHTS[x.from[0]]?.title || x.place : 'Dublin English')}<div class="body"><div class="prog"><i style="width:${r.done / r.n * 100}%"></i></div>
      <div class="bubble"><span>${line}</span></div>${hear && step === 0 ? '<div class="say"><button id="wS">🔊 Listen</button></div>' : ''}
      <div class="q"><h3>${step === 0 ? `What does “${esc(mid)}” mean?` : `Which word is missing?<br><span class="de">🇩🇪 ${esc(x.de)}</span>`}</h3>
      ${write ? `<form class="wr"><input id="wI" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="30" aria-label="Write the missing word" placeholder="${esc(mid[0])} …"><button class="btn" type="submit">Check</button></form><p class="small" style="margin:8px 0 0">${x.w.includes(' ') ? `${x.w.split(' ').length} words` : `${mid.length} letters`}, starts with “${esc(mid[0])}”</p>` : `<div class="ans two">${answers(list, x.w + this.store.round)}</div>`}
      <div class="fb" aria-live="polite"></div></div><div class="btnrow"><button class="btn hide" id="next">Next ➜</button><button class="btn sec" data-close>Stop</button></div></div>`, c => {
      const fb = c.querySelector('.fb'), next = c.querySelector('#next'); let over = false, tries = 0;
      const full = () => `<b>${esc(x.w)}</b> = ${esc(x.de)}`, finish = ok => { over = true; sound.play(ok ? 'right' : 'wrong', 0.6); this.settle(q, ok); if (ok) this.ui.did('word'); if (!q.again) r.done++; const g = c.querySelector('.gap'); if (g) { g.className = 'wd'; g.textContent = mid; } fb.innerHTML = ok ? `✓ Correct! ${full()}` : `✗ Remember: ${full()}. This word comes back.`; if (hear && step) say(plain(x.parts.join(''))); next.textContent = last() ? 'Finish ➜' : 'Next ➜'; next.classList.remove('hide'); next.focus(); };
      c.querySelector('#wS')?.addEventListener('click', () => say(plain(x.parts.join(''))));
      c.querySelectorAll('.ans button').forEach(e => e.onclick = () => { if (over) return; const ok = e.dataset.i === '0'; e.classList.add(ok ? 'ok' : 'no'); if (!ok) c.querySelector('.ans button[data-i="0"]').classList.add('ok'); finish(ok); });
      const i = c.querySelector('#wI'); if (i) { i.focus({ preventScroll: true }); c.querySelector('form').onsubmit = e => { e.preventDefault(); if (over) return; const t = same(i.value); if (!t) return; const d = Math.min(apart(t, same(mid)), apart(t, same(x.w))); if (d === 0) { i.disabled = true; i.classList.add('ok'); return finish(true); } if (d === 1 && !tries++) { fb.textContent = '✎ Almost! Look at the spelling and try again.'; return; } i.disabled = true; i.classList.add('no'); finish(false); }; }
      next.onclick = () => this.ask();
    });
  }
  end() {
    const { openModal, head, esc, sound } = this.ui, r = this.run, all = this.met().length, more = this.due().length; sound.play('found', 0.6);
    openModal(`${head('🔤', 'Round finished!', `${this.known()} of ${all} words known`)}<div class="body"><div class="grid3"><div><b>${r.right}/${r.n}</b>right at once</div><div><b>${r.up.length}</b>one step up</div><div><b>+${r.pts}</b>points</div></div>
      ${r.missed.length ? `<div class="facts"><b>These words come back in the next round</b><ul>${r.missed.map(w => `<li>${esc(w)} = ${esc(german(w))}</li>`).join('')}</ul></div>` : '<p><b>No mistakes. Great! 🌟</b></p>'}
      <div class="btnrow"><button class="btn" id="wA">${more ? 'Another round' : 'Practise again'}</button><button class="btn sec" id="wL">My word list</button><button class="btn sec" data-close>Back to the city</button></div></div>`, c => { c.querySelector('#wA').onclick = () => this.start(); c.querySelector('#wL').onclick = () => this.list(); });
  }
  /** The box at the top of the notebook. */
  note() { const all = this.met(), k = this.known(), d = this.due().length; return `<div class="note"><h3>🔤 My words ${all.length ? `(${k}/${all.length} known)` : ''}</h3>${all.length ? `<div class="prog"><i style="width:${k / all.length * 100}%"></i></div><p class="small" style="margin:0 0 8px">${d ? `${d} word${d > 1 ? 's' : ''} to practise now.` : 'Nothing to practise at the moment. Well done!'}</p><button class="btn" id="wGo">Practise</button> <button class="btn sec" id="wAll">My word list</button>` : '<p class="small" style="margin:0">Find a sight first. Its green words come into this list.</p>'}</div>`; }
  bind(c) { c.querySelector('#wGo')?.addEventListener('click', () => this.start()); c.querySelector('#wAll')?.addEventListener('click', () => this.list()); }
  list() {
    const { openModal, head, esc } = this.ui, l = this.met(); openModal(`${head('🔤', 'My word list', `${this.known()} of ${l.length} words known`)}<div class="body"><p class="small">Every word has three steps: understand it, choose it, write it.</p><table class="wl">${[...l].sort((a, b) => a.w.localeCompare(b.w)).map(x => { const s = this.step(x.w); return `<tr><td><b>${esc(x.w)}</b></td><td>${esc(x.de)}</td><td class="st" aria-label="${STEPS[s]}">${'●'.repeat(s)}${'○'.repeat(KNOWN - s)}</td></tr>`; }).join('')}</table><div class="btnrow"><button class="btn" id="wGo">Practise</button><button class="btn sec" data-close>Close</button></div></div>`, c => this.bind(c));
  }
}
