// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// The pub spotter: a card for each of the nine pubs in pubs.js, about its house, its music and its writers.
// near = said openly where the pub stands a little away from its real place. Sources: evidence/door.md, iteration 29.
export const LORE = {
  palace: { title: 'The Palace Bar', where: 'Fleet Street', text: ['This red-brick pub opened in 1823.', 'The offices of a newspaper, The Irish Times, were just around the corner. In the 1930s and 1940s its editor and many writers met in the back room.'], q: 'Who often met here?', a: ['Newspaper people and writers.', 'Football players.', 'Sailors from the port.'], no: 'Read about the back room again.' },
  gogarty: { title: 'Oliver St. John Gogarty', where: 'Fleet Street, corner of Anglesea Street', text: ['This yellow and green pub has the name of a Dublin doctor and writer.', 'In 1904 Gogarty rented the round tower in Sandycove, and the writer James Joyce stayed there for a few days. You can see this tower at the Forty Foot!'], q: 'What was Oliver St. John Gogarty?', a: ['A doctor and writer.', 'A king of Ireland.', 'A singer in a rock band.'], no: 'Read the first sentence again.' },
  auld: { title: 'The Auld Dubliner', where: 'Temple Bar, corner of Anglesea Street', text: ['“Auld” is another word for “old”. People say it in Dublin and in Scotland.', 'The walls are deep red. Look at the side of the house, too: there is coloured glass and a wall picture.'], q: 'What does “auld” mean?', a: ['Old.', 'Cold.', 'Loud.'], no: 'Read the first sentence again.' },
  quays: { title: 'The Quays Bar', where: 'Temple Bar, next to Merchant\'s Arch', text: ['Green and gold tiles and round windows make this front easy to find.', 'A quay is a place where ships stop at a river. You say it like “key”. The River Liffey is just behind the pub.'], q: 'Which word sounds like “quay”?', a: ['Key.', 'Way.', 'Queen.'], no: 'Look for the word in “…”.' },
  brazen: { title: 'The Brazen Head', where: 'Bridge Street', text: ['It looks like a little castle! The pub says that there has been an inn here since 1198. That is why many people call it the oldest pub in Dublin.', 'The house behind the yard is younger. It is from about 1755. Walk through the gate and look around.'], q: 'How old is the house that you can see today?', a: ['From about 1755.', 'From 1198.', 'From 1916.'], no: 'There are two years in the text. Which one is about the house?' },
  cobble: { title: 'The Cobblestone', where: 'at the north end of Smithfield Square', text: ['Musicians play traditional Irish music here nearly every day.', 'In 2021 a company wanted to build a hotel here. Thousands of people protested, and the pub was saved.'], q: 'Why did people protest in 2021?', a: ['They wanted to save the pub.', 'The music was too loud.', 'The food was too expensive.'], no: 'What did the company want to build?' },
  oval: { title: 'The Oval', where: 'Middle Abbey Street', text: ['The first Oval was destroyed in the Easter Rising in 1916. The GPO is only a few steps away.', 'The new house was built in 1917 and 1918, with red brick and a big window that comes out of the wall.'], q: 'What happened to the first Oval?', a: ['It was destroyed in 1916.', 'It moved to Cork.', 'It became a school.'], no: 'Think of the GPO: what happened there in 1916?' },
  stag: { title: "The Stag's Head", where: 'Dame Court', near: 'In real life it stands in a small lane just behind Dame Street.', text: ['A stag is a male deer. Look up: there are two stone stags with golden antlers.', 'The house is from 1895. The lane is easy to miss, but the owner had a big picture of a stag put into the pavement of Dame Street. It shows people the way.'], q: 'Why is there a stag in the pavement?', a: ['It shows people the way to the pub.', 'Deer lived in this street.', 'It is a sign for bus drivers.'], no: 'Read the last sentence again.' },
  odon: { title: "O'Donoghue's", where: 'Merrion Row', near: "In real life it stands a few steps away, between St Stephen's Green and Merrion Square.", text: ['This house was a shop for food first. It became a pub in 1934.', 'The Dubliners began to play their folk songs here in the early 1960s. Later the band was famous all over the world.'], q: 'Who started here in the 1960s?', a: ['The Dubliners.', 'The Beatles.', 'U2.'], no: 'Read about the 1960s again.' },
};
export const LORE_IDS = Object.keys(LORE);

/** ui: what the cards need from the game. Found pubs are saved in S.pubs = { id: 1 }. */
export class PubLore {
  constructor(ui) { this.ui = ui; }
  found(id) { return !!this.ui.S().pubs?.[id]; }
  count() { return LORE_IDS.filter(i => this.found(i)).length; }
  open(id) {
    const { S, openModal, head, esc, answers, sayRow, bindSay, addPoints, tune, save, sound } = this.ui, p = LORE[id], old = this.found(id); if (S().target === 'pub:' + id) { S().target = null; save(); }
    openModal(`${head('🍀', p.title, p.where)}<div class="body">${old ? '<div class="stamp">✓ Pub spotted</div>' : ''}${sayRow(true)}<div class="txt">${p.text.map(t => `<p>${esc(t)}</p>`).join('')}</div>${p.near ? `<p class="small">📍 ${esc(p.near)}</p>` : ''}
      <div class="q"><h3>${esc(p.q)}</h3><div class="ans">${answers(p.a, id)}</div><div class="fb" aria-live="polite"></div></div><div class="btnrow"><button class="btn" data-close>Back to the street</button></div></div>`, c => {
      bindSay(c, '.txt p', 'm'); const fb = c.querySelector('.fb'); let over = false;
      c.querySelectorAll('.ans button').forEach(b => b.onclick = () => { if (over) return; if (+b.dataset.i) { sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = '✗ ' + p.no; return; }
        over = true; b.classList.add('ok'); const s = S(); if (!this.found(id)) { (s.pubs = s.pubs || {})[id] = 1; addPoints(tune.points_pub); } save(); const n = this.count(), all = n === LORE_IDS.length; sound.play(all && !old ? 'found' : 'right', 0.6); fb.textContent = `✓ Correct!${old ? '' : ` +${tune.points_pub} points.`} ${all ? 'You have spotted all nine pubs! 🎉' : `Pub spotter: ${n} of ${LORE_IDS.length}`}`; });
    });
  }
  note() { const { esc } = this.ui; return `<div class="note"><h3>🍀 Pub spotter (${this.count()}/${LORE_IDS.length})</h3><p class="small" style="margin:0 0 8px">Famous pubs with beautiful fronts. Look for the clover on your map.</p><ul>${LORE_IDS.map(i => `<li>${this.found(i) ? '✓ ' : ''}<b style="display:inline">${esc(LORE[i].title)}</b> – ${esc(LORE[i].where)}${this.found(i) ? '' : ` <button class="gl" data-pub="${i}">Show me the way</button>`}</li>`).join('')}</ul></div>`; }
  bind(c) { c.querySelectorAll('[data-pub]').forEach(b => b.onclick = () => this.ui.lead('pub:' + b.dataset.pub)); }
}
