// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Learning overview: what the player can do already and what is still hard. Every first answer to a question counts, by skill.
// S.skill = { read: [right, wrong], ... }, S.hard = [{ q, a, k }] = questions answered wrong, at most 20, gone when right.
const SKILLS = { read: ['📖', 'Reading', 'I can understand texts about Dublin.'], talk: ['💬', 'Talking', 'I can be polite and say what I want in a shop, a café or a pub.'], listen: ['👂', 'Listening', 'I can understand what people tell me.'], way: ['🧭', 'Finding the way', 'I can follow directions in English.'], words: ['🔤', 'Words', 'I can remember and write new words.'] };
const ENOUGH = 5, GOOD = 0.7;

export class Learn {
  /** ui: S(), save(), openModal, head, esc, words = the word trainer, level(), stats() = [[number, text]], box = the window. */
  constructor(ui) {
    this.ui = ui; this.now = 'read';
    ui.box.addEventListener('click', e => { const b = e.target.closest?.('.ans button'); if (!b || this.now === 'words') return; const ok = b.classList.contains('ok'), no = b.classList.contains('no'); if (!ok && !no) return; const box = b.parentNode; if (!box) return; const q = this.asked, again = box.dataset.seen; box.dataset.seen = 1; if (again && !ok) return; this.mark(this.now, ok, q, b.textContent, !!again); });
    ui.box.addEventListener('click', e => { const b = e.target.closest?.('.ans button'); this.asked = b?.closest('.q')?.querySelector('h3')?.firstChild?.textContent?.trim().replace(/^Quick check: /, '') || ''; }, true); // before the answer changes the page
  }
  /** One answer. later = right, but not at the first try. */
  mark(k, ok, q = '', a = '', later = false) {
    const S = this.ui.S(), s = S.skill = S.skill || {}, h = S.hard = S.hard || []; if (!later) { const c = s[k] = s[k] || [0, 0]; c[ok ? 0 : 1]++; }
    if (q) { const i = h.findIndex(x => x.q === q); if (!ok && i < 0) { h.push({ q: q.slice(0, 160), a: '', k }); if (h.length > 20) h.shift(); } else if (ok && i >= 0) { if (later) h[i].a = a.slice(0, 160); else h.splice(i, 1); } } this.ui.save();
  }
  rate(k) { const [r, w] = this.ui.S().skill?.[k] || [0, 0], n = r + w; return { n, part: n ? r / n : 0, can: n >= ENOUGH && r / n >= GOOD }; }
  /** Words that went a step back or were never right. */
  hardWords() { const { words } = this.ui; return words.met().filter(x => { const b = words.store.box[x.w]; return b && b[0] < (b[2] || 0) || b && !b[0]; }); }
  note() { const l = Object.keys(SKILLS), n = l.filter(k => this.rate(k).can).length; return `<div class="note"><h3>📈 What I have learnt (${n}/${l.length})</h3><p class="small" style="margin:0 0 8px">What can you do already? What is still hard?</p><button class="btn" id="leO">Show me</button></div>`; }
  bind(c) { c.querySelector('#leO')?.addEventListener('click', () => this.open()); }
  /** The same as plain text, for the teacher. */
  text() { const S = this.ui.S(), w = this.ui.words, hard = this.hardWords().map(x => x.w); return [`Dublin Explorer – ${S.name || 'Explorer'} (${this.ui.level()})`, ...this.ui.stats().map(([n, t]) => `${t}: ${n}`), '', ...Object.entries(SKILLS).map(([k, [, name]]) => { const r = this.rate(k); return `${name}: ${r.n ? `${Math.round(r.part * 100)} % right at the first try (${r.n} answers)` : 'no answers yet'}`; }), `Words known: ${w.known()} of ${w.met().length}`, ...(hard.length ? [`Hard words: ${hard.join(', ')}`] : []), ...((S.hard || []).length ? ['Hard questions:', ...S.hard.map(x => `- ${x.q}${x.a ? ` → ${x.a}` : ''}`)] : [])].join('\n'); }
  open() {
    const { openModal, head, esc, S, words } = this.ui, hard = this.hardWords(), qs = [...(S().hard || [])].reverse(), low = Object.keys(SKILLS).map(k => [k, this.rate(k)]).filter(x => x[1].n).sort((a, b) => a[1].part - b[1].part)[0];
    const tip = !low ? 'Start with a sight: read the green board and answer the question.' : low[1].part >= 0.85 ? 'Great work! Try the “Challenge” level or the case of the stolen page.' : { read: 'Read the text once more before you answer. The answer is always in it.', talk: 'Choose the friendly sentences: “Could I …, please?” and “Thank you!”', listen: 'Listen twice, first at normal speed, then slowly.', way: 'Practise with Nora: she has letters to deliver.', words: 'Do one round of the word trainer every day.' }[low[0]];
    openModal(`${head('📈', 'What I have learnt', `${S().name || 'Explorer'} · ${this.ui.level()}`)}<div class="body"><div class="grid3">${this.ui.stats().map(([n, t]) => `<div><b>${n}</b>${esc(t)}</div>`).join('')}</div>
      <table class="skill">${Object.entries(SKILLS).map(([k, [icon, name, can]]) => { const r = this.rate(k); return `<tr><td>${icon}</td><td><b>${name}</b><br><span class="${r.can ? 'can' : ''}">${r.can ? '✓ ' : ''}${esc(can)}</span><div class="prog"><i style="width:${r.part * 100}%"></i></div></td><td>${r.n ? `${Math.round(r.part * 100)} %` : '–'}</td></tr>`; }).join('')}</table>
      <p class="small">The bar shows how many answers were right at the first try. You get the ✓ after ${ENOUGH} answers, when ${GOOD * 100} % are right.</p><div class="facts"><b>💡 Tip for you</b><p style="margin:4px 0 0">${esc(tip)}</p></div>
      <h3 style="margin:16px 0 6px">🧗 Still hard</h3>${hard.length ? `<p style="margin:0 0 8px">${hard.slice(0, 12).map(x => `<b>${esc(x.w)}</b> = ${esc(x.de)}`).join(' · ')}</p><button class="btn" id="leW">Practise these words</button>` : ''}
      ${qs.length ? `<p class="small" style="margin:12px 0 4px">These questions were not right at once. Think first, then tap to see the answer.</p>${qs.slice(0, 8).map(x => `<details><summary>${esc(x.q)}</summary><p>${x.a ? `✓ ${esc(x.a)}` : 'You have not found the answer yet. Try the question again in the city!'}</p></details>`).join('')}` : hard.length ? '' : '<p>Nothing at the moment. Well done! 🌟</p>'}
      <div class="btnrow" style="margin-top:16px"><button class="btn sec" id="leC">📋 Copy for my teacher</button><button class="btn sec" data-close>Back to the city</button></div><textarea id="leT" class="hide" readonly aria-label="My results as text" style="height:180px"></textarea></div>`, c => {
      c.querySelector('#leW')?.addEventListener('click', () => words.start(hard.map(x => x.w)));
      c.querySelector('#leC').onclick = async e => { const b = e.currentTarget, t = this.text(), box = c.querySelector('#leT'); box.value = t; box.classList.remove('hide'); let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch { box.focus(); box.select(); } b.textContent = ok ? '✓ Copied' : 'Copy the text below'; };
    });
  }
}
