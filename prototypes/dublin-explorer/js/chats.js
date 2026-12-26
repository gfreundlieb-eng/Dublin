// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Three everyday conversations: ordering a drink, buying a present, asking the way. More than one answer can be
// right, and the talk goes on with what the player said. In Challenge some sentences are built word by word.
// A step: say = the person's line, task = what to do, de = the same in German (Easy).
//   opts: { t, re (what the person answers), set (kept for later lines), stay (good, but ask again), no (why it does not work) }
//   build + wrong: one sentence; Easy chooses it, Challenge puts its words in order. sum: a price to work out. map: a way to choose.
import { levelOf } from './levels.js';
import { rng } from './math.js';

const eur = n => '€' + n.toFixed(2);
export const CHATS = [
  { id: 'cafe', icon: '☕', title: 'A hot drink', who: 'Ciara', body: 'f', face: '👩', stall: 1, where: 'at the hot chocolate stall in Grafton Street', look: { top: 'jacket', topCol: '#2f6b45', hair: 'buns', hairCol: '#7a3b1e', skin: '#f3d1b8', hat: 'santa' },
    keep: [['Could I have …, please?', 'Könnte ich bitte … haben?'], ["I'd like …, please.", 'Ich hätte gern …, bitte.'], ["That's all, thank you.", 'Das ist alles, danke.'], ['To take away, please.', 'Zum Mitnehmen, bitte.']],
    steps: [
      { say: 'Hiya! What can I get you?', task: 'Order a hot drink. Be polite.', de: 'Bestelle höflich ein heißes Getränk.', opts: [
        { t: 'Could I have a hot chocolate, please?', re: 'One hot chocolate, no problem.', set: { drink: 'hot chocolate', a: 4.2 } },
        { t: "I'd like a cup of tea, please.", re: 'A cup of tea, lovely.', set: { drink: 'cup of tea', a: 3.2 } },
        { t: 'I become a tea, please.', no: '“Become” means “werden”. Say “Could I have …?” or “I\'d like …”.' },
        { t: 'Give me a hot chocolate!', no: 'Ciara raises her eyebrows. That is an order, not a polite question.' }] },
      { say: 'Would you like a mince pie, too? They are still warm.', task: 'You don\'t know mince pies. Ask what is in them.', de: 'Du kennst „mince pies“ nicht. Frage, was drin ist.', build: "What's in a mince pie?", wrong: ['What is a mince pie in?', 'What stands in a mince pie?'], why: 'You want to know what is inside: What is in …?', re: "Dried fruit and spices. No meat! They're sweet, and we eat them at Christmas." },
      { say: 'So, would you like one?', task: 'Yes or no? You decide.', de: 'Ja oder nein? Du entscheidest.', opts: [
        { t: "Yes, please. I'll have one.", re: 'Good choice!', set: { pie: ' and one mince pie', b: 2.5 } },
        { t: "No, thank you. That's all.", re: 'No problem at all.', set: { pie: '', b: 0 } },
        { t: 'No.', no: 'Only “no” sounds rude in English. Add something friendly.' },
        { t: 'Yes, I will one.', no: '“I will” is not “ich will”. Say “I\'d like one” or “I\'ll have one”.' }] },
      { say: 'Is that for here or to take away?', task: 'Tell her where you want to drink it.', de: 'Sage ihr, wo du es trinken möchtest.', opts: [
        { t: 'To take away, please.', re: 'Then you need a lid. There you go.' },
        { t: 'For here, please.', re: 'Lovely. You can stand under the roof, out of the rain.' },
        { t: 'I go away.', no: 'That means: “Ich gehe weg.” Look at the words Ciara used.' }] },
      { say: "One {drink}{pie}. That's {sum}, please.", task: 'You give her a ten-euro note. How much do you get back?', de: 'Du gibst ihr einen Zehn-Euro-Schein. Wie viel bekommst du zurück?', sum: v => 10 - v.a - v.b, off: [1, -0.5], re: 'That\'s right! And here is your change.' },
      { say: 'Here you are! Careful, it\'s hot.', task: 'Thank her and say goodbye.', de: 'Bedanke dich und verabschiede dich.', opts: [
        { t: 'Thanks a million! Bye!', re: "You're welcome! Bye, love!" },
        { t: 'Thank you! Have a nice evening!', re: 'You too! Mind yourself!' },
        { t: 'Please! Bye!', no: '“Please” is for asking. When you get something, you say “thank you”.' }] },
    ] },
  { id: 'shop', icon: '🎁', title: 'A present', who: 'Declan', body: 'm', face: '👨', stall: 2, where: 'at the Christmas gifts stall in Grafton Street', look: { top: 'long', topCol: '#28509c', hair: 'parted', hairCol: '#3a2a1e', skin: '#e8b896', hat: 'beanie', hatCol: '#a51d24', beard: true },
    keep: [["I'm looking for …", 'Ich suche …'], ["I'm just looking, thanks.", 'Ich schaue mich nur um, danke.'], ['Do you have it in another colour?', 'Haben Sie das in einer anderen Farbe?'], ['How much is it?', 'Wie viel kostet es?'], ['Can I pay by card, please?', 'Kann ich bitte mit Karte zahlen?']],
    steps: [
      { say: "How's it going? Can I help you?", task: 'You need a present for somebody in your family.', de: 'Du brauchst ein Geschenk für jemanden aus deiner Familie.', opts: [
        { t: "Yes, please. I'm looking for a present for my sister.", re: 'For your sister? Let me think …', set: { who: 'sister', she: 'she', doesnt: "doesn't" } },
        { t: "Yes, please. I'm looking for a present for my grandparents.", re: 'For your grandparents? How nice of you!', set: { who: 'grandparents', she: 'they', doesnt: "don't" } },
        { t: "I'm just looking, thanks.", stay: 1, re: 'Of course, take your time! … Have you found something?' },
        { t: 'Yes, I search a present for my sister.', no: 'In a shop you are “looking for” something: I\'m looking for …' }] },
      { say: 'I have woolly hats and these lovely candles. Everything is made in Ireland.', task: 'Choose a present.', de: 'Suche ein Geschenk aus.', opts: [
        { t: 'The hat looks warm. I like it.', re: "It is! It's real Irish wool.", set: { item: 'hat', c1: 'green', c2: 'blue', price: 18 } },
        { t: 'The candle is beautiful. I like it.', re: 'It smells of apples. Here, try it!', set: { item: 'candle', c1: 'white', c2: 'yellow', price: 14 } },
        { t: 'The hat likes me.', no: 'You like the hat. The hat can\'t like you! I like …' }] },
      { say: 'This {item} is red.', task: 'You don\'t want a red one. Ask for another colour.', de: 'Du möchtest keine rote Farbe. Frage nach einer anderen.', build: 'Do you have it in another colour?', wrong: ['Do you has it in another colour?', 'You have it in a other colour?'], why: 'A question in the present: Do you have …? And: another colour.', re: 'I do! I have it in {c1} or {c2}.' },
      { say: 'Which one would you like?', task: 'Choose a colour.', de: 'Wähle eine Farbe.', opts: [
        { t: 'The {c1} one, please.', re: 'The {c1} one. Your {who} will love it.', set: { col: 'c1' } },
        { t: "I'd like the {c2} one, please.", re: 'The {c2} one. Good choice!', set: { col: 'c2' } },
        { t: 'I will the {c1}, please.', no: '“I will” is not “ich will”. Say “I\'d like the {c1} one”.' }] },
      { say: 'Anything else you want to know?', task: 'Ask for the price.', de: 'Frage nach dem Preis.', build: 'How much is it?', wrong: ['How much costs it?', 'How many is it?'], why: 'The question for a price is “How much is …?”', re: "It's {price} euro. And the paper is free!" },
      { say: 'Cash or card?', task: 'Tell him how you want to pay.', de: 'Sage ihm, wie du bezahlen möchtest.', opts: [
        { t: 'Can I pay by card, please?', re: 'You can, of course. Just tap here.' },
        { t: "I'll pay cash. Here you are.", re: "That's perfect, thanks." },
        { t: 'I pay with the map.', no: 'A map shows you the way. For your bank card say “by card”.' }] },
      { say: "And here's your receipt. Keep it! If your {who} {doesnt} like the {item}, {she} can bring it back before the seventh of January.", task: 'What can you do with the receipt?', de: 'Was kannst du mit dem „receipt“ machen?', opts: [
        { t: 'You can bring the present back.', re: 'Exactly! Happy Christmas!' },
        { t: 'You can get a second present for free.', no: 'Listen again: what can your {who} do if {she} {doesnt} like it?' },
        { t: 'You can cook something with it.', no: 'You mean a “recipe” (Rezept). A “receipt” is the paper you get when you pay.' }] },
    ] },
  { id: 'way', icon: '🧭', title: 'Asking the way', who: 'Mr Kavanagh', body: 'm', face: '👴', pos: [10, 44], where: 'in Westmoreland Street, near the river', look: { top: 'coat', topCol: '#4a4238', hair: 'buzz', hairCol: '#c9c6be', skin: '#efc9ae', hat: 'cap', hatCol: '#5a4a38', beard: true },
    keep: [['Excuse me, can you tell me the way to …?', 'Entschuldigung, können Sie mir den Weg zu … sagen?'], ['Go straight on.', 'Gehen Sie geradeaus.'], ["It's on your left.", 'Es ist auf der linken Seite.'], ['How far is it?', 'Wie weit ist es?'], ['Could you say that again, please?', 'Könnten Sie das bitte noch einmal sagen?']],
    steps: [
      { say: 'Good evening! Terrible weather, isn\'t it?', task: 'Many Irish people like to talk about the weather. Say something friendly.', de: 'Viele Iren reden gern über das Wetter. Antworte freundlich.', opts: [
        { t: 'Yes, it is! Is it always so rainy here?', re: 'Ah, no. Sometimes we get wind as well!' },
        { t: 'It is, but Dublin looks lovely in the rain.', re: "That's a nice way to see it!" },
        { t: 'I know. Goodbye.', no: 'That ends the talk. But you still need his help!' }] },
      { say: 'Are you all right there? You look a bit lost.', task: 'Ask him the way to Trinity College.', de: 'Frage ihn nach dem Weg zum Trinity College.', build: 'Can you tell me the way to Trinity College, please?', wrong: ['Can you say me the way to Trinity College, please?', 'Where goes it to Trinity College, please?'], why: 'You tell somebody something: Can you tell me …?', re: 'Trinity? No bother!' },
      { say: "You're in Westmoreland Street now. Turn your back to the river and go straight on to the end of the street. Then you'll see the college on your left.", task: 'You are at the black dot. Where is Trinity College?', de: 'Du stehst am schwarzen Punkt. Wo ist das Trinity College?', map: 'B', no: { A: 'That is on the other side of the river. Turn your back to the river!', C: 'That is on your right. Which side did he say?' }, re: "That's it! You can't miss it." },
      { say: 'Do you have any other questions?', task: 'Ask how long the way is.', de: 'Frage, wie weit es ist.', build: 'How far is it from here?', wrong: ['How long is it to here?', 'How wide is it from here?'], why: 'Distance: How far …? (“Wide” means “breit”.)', re: "Only five minutes on foot. You don't need a bus." },
      { say: "So, tell me: where do you have to go?", task: 'Say it in your own words, so that he knows you understood.', de: 'Wiederhole den Weg, damit er weiß, dass du ihn verstanden hast.', opts: [
        { t: "I go straight on, and at the end it's on the left.", re: "Perfect! You'll find it." },
        { t: 'Could you say that again, please?', stay: 1, re: 'Of course! Straight on to the end of the street. Then it is on your left.' },
        { t: "I go over the bridge, and then it's on the right.", no: 'Oh no! Then you are in O\'Connell Street. Think of the map.' }] },
      { say: 'Off you go, then. Enjoy Trinity!', task: 'Thank him.', de: 'Bedanke dich.', opts: [
        { t: 'Thank you for your help. Goodbye!', re: 'Not at all! Bye now!' },
        { t: "Thanks a million. You've been very kind!", re: "You're welcome! Safe home!" },
        { t: 'Thank you for the help me.', no: 'After “thank you for” use a noun: your help. Or: helping me.' }] },
    ] },
];
const fill = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => k === 'sum' ? eur(v.a + v.b) : v[k] ?? '');
/** The way as a small drawing: north is up, the player looks away from the river. */
const MAP = `<svg viewBox="0 0 320 190" role="img" aria-label="Map: A is over the river, B is on the left at the end of the street, C is on the right"><rect width="320" height="190" rx="12" fill="#e9e2d0"/><rect y="38" width="320" height="26" fill="#8fb9cf"/><g stroke="#fff" stroke-linecap="butt"><path d="M160 0V148" stroke-width="26"/><path d="M0 154H320" stroke-width="28"/></g><g font-family="inherit" font-size="11" font-weight="800" fill="#4a554f"><text x="12" y="55">River Liffey</text><text x="180" y="106">Westmoreland Street</text></g><circle cx="160" cy="84" r="7" fill="#1d2421"/><path d="M160 96v22m-6-7 6 8 6-8" stroke="#1d2421" stroke-width="3" fill="none"/>${[['A', 205, 20], ['B', 214, 154], ['C', 90, 154]].map(([k, x, y]) => `<g data-m="${k}" class="mp3" tabindex="0" role="button" aria-label="${k}"><circle cx="${x}" cy="${y}" r="16"/><text x="${x}" y="${y + 6}" text-anchor="middle">${k}</text></g>`).join('')}</svg>`;

export class Chats {
  /** ui: the helpers of game.js; ui.S() = the saved game. */
  constructor(ui) { this.ui = ui; }
  done(id) { return !!this.ui.S().chats?.[id]; }
  start(c) { this.run = { c, i: 0, v: {}, first: 0, log: [] }; this.step(); }
  step(again = '') {
    const { S, openModal, head, esc, answers, canSpeak, say, sound } = this.ui, r = this.run, { c, i, v } = r, s = c.steps[i], easy = levelOf(S()) === 'easy', hear = canSpeak(), line = again || fill(s.say, v), veil = hear && !easy;
    const build = s.build && !easy, list = s.opts ? s.opts.map(o => fill(o.t, v)) : s.build ? [s.build, ...s.wrong] : s.sum ? [s.sum(v), ...s.off.map(d => s.sum(v) + d)].map(eur) : [], last = i + 1 === c.steps.length, before = r.log.slice(-2);
    openModal(`${head(c.icon, c.who, c.where)}<div class="body"><div class="prog"><i style="width:${i / c.steps.length * 100}%"></i></div><div class="duo"><div>
      ${before.map(([me, t]) => `<div class="was${me ? ' me' : ''}">${esc(t)}</div>`).join('')}
      <div class="tour"><div class="av">${c.face}</div><div class="bubble ${veil ? 'veil' : ''}"><span>“${esc(line)}”</span></div></div>
      ${hear ? `<div class="say"><button data-l="1">🔊 Listen again</button><button data-l="0">🐢 Slowly</button>${veil ? '<button id="show">👁 Show the text</button>' : ''}</div>` : ''}</div>
      <div class="q"><h3>${esc(s.task)}${easy ? `<br><span class="de">🇩🇪 ${esc(s.de)}</span>` : ''}</h3>${build ? '<div class="line" aria-live="polite"></div><div class="tiles"></div><p class="small" style="margin:6px 0 0">Tap the words in the right order. Tap a word again to take it back.</p>' : s.map ? `<div class="way">${MAP}</div>` : `<div class="ans">${answers(list, c.id + i)}</div>`}<div class="fb" aria-live="polite"></div>
      <div class="btnrow"><button class="btn hide" id="next">${last ? 'Finish ➜' : 'Go on ➜'}</button><button class="btn sec" data-close>Stop</button></div></div></div></div>`, m => {
      const fb = m.querySelector('.fb'), next = m.querySelector('#next'), show = () => m.querySelector('.bubble').classList.remove('veil'); let over = false, tries = 0;
      const talk = (t, slow) => say(t, { body: c.body, slow }); const again = slow => say(line, { body: c.body, slow, el: m.querySelector('.bubble span') }); if (hear) again();
      m.querySelectorAll('[data-l]').forEach(b => b.onclick = () => again(b.dataset.l === '0')); m.querySelector('#show')?.addEventListener('click', show);
      const good = (mine, re) => { over = true; show(); if (!tries) r.first++; sound.play('right', 0.6); r.log.push([0, line], [1, mine], [0, re]); fb.innerHTML = `✓ Good! ${esc(c.who)}: “${esc(re)}”`; if (hear) talk(re); m.querySelector('[data-close].sec').classList.add('hide'); next.classList.remove('hide'); next.focus(); };
      const bad = (el, why) => { tries++; sound.play('wrong', 0.6); el?.classList.add('no'); fb.textContent = '✗ ' + why; };
      m.querySelectorAll('.ans button').forEach(b => b.onclick = () => {
        if (over) return; const k = +b.dataset.i, o = s.opts?.[k]; if (!o) return k ? bad(b, s.why || 'Work it out again: ten euro minus the price.') : (b.classList.add('ok'), good(list[0], fill(s.re, v)));
        if (o.no) return bad(b, fill(o.no, v)); if (o.stay) { r.log.push([0, line], [1, list[k]]); return this.step(o.re); }
        Object.assign(v, o.set); b.classList.add('ok'); good(list[k], fill(o.re, v));
      });
      m.querySelectorAll('[data-m]').forEach(g => { g.onclick = () => { if (over) return; const k = g.dataset.m; if (k !== s.map) return bad(g, s.no[k]); g.classList.add('ok'); good('I think it is here.', s.re); }; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); g.onclick(); } }; });
      if (build) this.build(m, s, bad, () => good(s.build, fill(s.re, v)));
      next.onclick = () => { if (last) return this.end(); r.i++; this.step(); };
    });
  }
  /** Challenge: the words of a sentence, mixed; right words at the start stay, the others go back. */
  build(m, s, bad, good) {
    const want = s.build.split(' '), R = rng(want.join('').length * 97 + want.length), pool = want.map((w, i) => ({ w: i ? w : w[0] === 'I' ? w : w[0].toLowerCase() + w.slice(1), i })); for (let i = pool.length - 1; i > 0; i--) { const k = Math.floor(R() * (i + 1)); [pool[i], pool[k]] = [pool[k], pool[i]]; }
    const line = m.querySelector('.line'), box = m.querySelector('.tiles'); let put = [], over = false;
    const btn = (p, f) => { const b = document.createElement('button'); b.textContent = p.w.replace(/[?,.]$/, ''); b.onclick = f; return b; };
    const draw = () => { line.replaceChildren(...put.map(p => btn(p, () => { if (over) return; put = put.filter(x => x !== p); draw(); }))); box.replaceChildren(...pool.filter(p => !put.includes(p)).map(p => btn(p, () => { put.push(p); draw(); if (put.length === want.length) test(); }))); };
    const test = () => { let n = 0; while (n < want.length && put[n].w.toLowerCase() === want[n].toLowerCase()) n++; if (n === want.length) { over = true; line.textContent = s.build; line.classList.add('ok'); return good(); } bad(null, `${s.why} ${n ? 'The words that are right stay.' : 'Try another first word.'}`); put = put.slice(0, n); draw(); };
    draw();
  }
  end() {
    const { S, openModal, head, esc, addPoints, tune, save, sound, canSpeak, say } = this.ui, { c, first, log } = this.run, s = S(), n = c.steps.length, fresh = !s.chats?.[c.id];
    (s.chats = s.chats || {})[c.id] = Math.max(first, s.chats?.[c.id] || 1); if (s.target === 'chat:' + c.id) s.target = null; if (fresh) addPoints(tune.points_chat); this.ui.did('chat'); save(); sound.play('found', 0.6);
    const left = CHATS.filter(x => !this.done(x.id));
    openModal(`${head(c.icon, 'Well done!', c.title)}<div class="body">${fresh ? `<div class="stamp">✓ You did it in English! +${tune.points_chat} points</div>` : ''}<p>${first} of ${n} answers were right at once.</p><div class="facts"><b>💬 Useful sentences (in your notebook)</b><ul>${c.keep.map(([e, d]) => `<li>${esc(e)}<br><span class="de">${esc(d)}</span></li>`).join('')}</ul></div>
      <h3 style="margin:14px 0 6px">Your conversation</h3>${canSpeak() ? '<p class="small">Tap a line to hear it. Read it aloud with a partner!</p>' : '<p class="small">Read it aloud with a partner!</p>'}<div class="talk">${log.map(([me, t], i) => `<button class="was${me ? ' me' : ''}" data-t="${i}">${esc(t)}</button>`).join('')}</div>
      <div class="btnrow"><button class="btn" data-close>Back to the city</button><button class="btn sec" id="cR">Talk again</button>${left.length ? `<button class="btn sec" id="cN">${left[0].icon} Next: ${esc(left[0].title)}</button>` : ''}</div></div>`, m => {
      m.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const [me, t] = log[+b.dataset.t]; if (canSpeak()) say(t, { body: me ? (S().look.body || 'f') : c.body, el: b }); });
      m.querySelector('#cR').onclick = () => this.start(c); m.querySelector('#cN')?.addEventListener('click', () => this.ui.lead('chat:' + left[0].id));
    });
  }
  /** The box in the notebook. */
  note() {
    const { esc } = this.ui, n = CHATS.filter(c => this.done(c.id)).length; return `<div class="note"><h3>💬 Everyday English (${n}/${CHATS.length})</h3>${CHATS.map(c => this.done(c.id) ? `<p style="margin:8px 0 2px"><b>${c.icon} ${esc(c.title)} ✓</b></p><ul>${c.keep.map(([e, d]) => `<li>${esc(e)} <span class="de">= ${esc(d)}</span></li>`).join('')}</ul>` : `<p style="margin:8px 0">${c.icon} <b>${esc(c.title)}:</b> talk to ${esc(c.who)} ${esc(c.where)}. <button class="btn sec" data-go="${c.id}">Show me the way</button></p>`).join('')}</div>`;
  }
  bind(m) { m.querySelectorAll('[data-go]').forEach(b => b.onclick = () => this.ui.lead('chat:' + b.dataset.go)); }
}
