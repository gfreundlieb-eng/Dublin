// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Reading aids: larger letters, more space between lines, letters and words, and the sentence that is
// being read aloud is marked. The "Aa" button stands at the top of every card.
export const AIDS = { big: ['A', 'Larger letters'], airy: ['↕', 'More space'] };

/** Splits a text into sentences. A dot inside a number (2.50) does not end one. */
export const sentences = t => (String(t).match(/[\s\S]+?(?:[.!?…]+["'”’)]*(?=\s|$)|$)/g) || []).filter(x => x.trim());

/** Sets the reading aids of the player on a card. */
export function dress(card, read) { for (const k in AIDS) card.classList.toggle(k, !!read?.[k]); }

/** The "Aa" button at the top of a card: change(read) is called with the new settings. */
export function bindAids(card, read, change) {
  const top = card.querySelector('header'), aa = top?.querySelector('[data-aa]'); if (!aa) return;
  aa.onclick = () => { const old = card.querySelector('.aids'), on = !old; aa.setAttribute('aria-expanded', on); if (old) return old.remove();
    const row = document.createElement('div'); row.className = 'aids'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Reading aids');
    for (const k in AIDS) { const b = document.createElement('button'); b.dataset.aid = k; b.innerHTML = `<b>${AIDS[k][0]}</b> ${AIDS[k][1]}`; b.setAttribute('aria-pressed', !!read[k]); b.onclick = () => { read[k] = !read[k]; b.setAttribute('aria-pressed', read[k]); dress(card, read); change(read); }; row.append(b); }
    top.append(row); };
}

/** Puts every sentence of these elements into a span of its own (links to words stay as they are) and returns the spans. */
export function split(els) {
  return els.flatMap(el => {
    const have = [...el.querySelectorAll('.sn')]; if (have.length) return have;
    const cuts = []; let at = 0; for (const s of sentences(el.textContent)) cuts.push(at += s.length); // where each sentence ends
    const out = []; let pos = 0, span = null; const open = () => { if (!span) { span = document.createElement('span'); span.className = 'sn'; out.push(span); } return span; };
    for (const node of [...el.childNodes]) {
      if (node.nodeType !== 3) { pos += node.textContent.length; open().append(node); }
      else { let t = node.data; node.remove(); while (t) { const n = Math.min(t.length, cuts[0] - pos || t.length); open().append(t.slice(0, n)); t = t.slice(n); pos += n; if (pos >= cuts[0]) { cuts.shift(); span = null; } } }
      while (cuts.length && pos >= cuts[0]) { cuts.shift(); span = null; }
    }
    el.append(...out); return out;
  });
}
/** Marks sentence i (-1 = none) and moves it into view. */
export function mark(spans, i) { spans.forEach((s, k) => s.classList.toggle('now', k === i)); spans[i]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
