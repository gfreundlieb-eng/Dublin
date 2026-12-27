// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Things one can buy with points in the shops and wear in the city. The points of the rank stay as they are:
// S.spent counts what has been paid, S.own = { id: 1 } what one has. One asks for each thing in English.
import { tillOf } from './purse.js';
export const ITEMS = [
  { id: 'aran', shop: 'gifts', icon: '🧶', name: 'Aran jumper', say: 'an Aran jumper', price: 60, info: 'A warm, white jumper from the Aran Islands.', set: { top: 'long', topCol: '#e9e1cc', pattern: 5 } },
  { id: 'shirt', shop: 'gifts', icon: '👕', name: 'Shamrock T-shirt', say: 'a T-shirt with a shamrock', price: 30, info: 'Green, with a white shamrock.', set: { top: 'tee', topCol: '#0f7a43', pattern: 6 } },
  { id: 'jersey', shop: 'gifts', icon: '🏐', name: 'Dublin jersey', say: 'a Dublin jersey', price: 50, info: 'Sky blue and navy, the colours of the Dublin team.', set: { top: 'tee', topCol: '#5aa7dc', pattern: 4 } },
  { id: 'tophat', shop: 'gifts', icon: '🎩', name: 'Green top hat', say: 'a green hat', price: 40, info: "For St Patrick's Day, and for people with humour.", set: { hat: 'tophat' } },
  { id: 'scarf', shop: 'gifts', icon: '🧣', name: 'Woolly scarf', say: 'a woolly scarf', price: 25, info: 'You see it over long sleeves, a jacket or a coat.', wear: { scarf: '#1f8a4c' } },
  { id: 'flag', shop: 'gifts', icon: '🇮🇪', name: 'Irish flag', say: 'an Irish flag', price: 20, info: 'Green, white and orange. You carry it in your hand.', set: { prop: 'tricolor' } },
  { id: 'hurley', shop: 'gifts', icon: '🏑', name: 'Hurley', say: 'a hurley', price: 35, info: 'The stick for hurling, made of wood.', set: { prop: 'hurley' } },
  { id: 'umbrella', shop: 'corner', icon: '☂️', name: 'Red umbrella', say: 'an umbrella', price: 15, info: 'Very useful in Dublin.', set: { prop: 'umbrella', propCol: '#b3262e' } },
  { id: 'beanie', shop: 'corner', icon: '🧢', name: 'Green beanie', say: 'a warm hat', price: 15, info: 'Green wool for cold evenings.', set: { hat: 'beanie', hatCol: '#1f7a45' } },
  { id: 'glasses', shop: 'eason', icon: '👓', name: 'Reading glasses', say: 'some reading glasses', price: 20, info: 'You look like a famous writer.', wear: { glasses: true } },
  { id: 'bag', shop: 'eason', icon: '🛍️', name: 'Bag of books', say: 'a bag', price: 10, info: 'For all the stories of Dublin.', set: { prop: 'bag', propCol: '#13202f' } },
  { id: 'gloves', shop: 'friend', icon: '🧤', name: "Breda's gloves", say: '', price: 0, info: '', wear: { glove: '#b3262e' } }, // in the colour one has chosen
  { id: 'fiddle', shop: 'friend', icon: '🎻', name: "Saoirse's fiddle", say: '', price: 0, info: '', set: { prop: 'fiddle' } }, // presents of friends (js/friends.js)
  { id: 'guitar', shop: 'friend', icon: '🎸', name: "Zuzia's guitar", say: '', price: 0, info: '', set: { prop: 'guitar' } },
];
/** Ways to ask; the first one is right. X = the thing. */
const ASK = [
  { a: ['Could I have X, please?', 'I become X, please.', 'Give me X. Now!'], no: '“Become” means “werden”. Ask politely with “Could I have …?”' },
  { a: ["I'd like to buy X, please.", 'I like to buying X, please.', 'I will X, please.'], no: '“Ich will” is not “I will”. Say: “I\'d like …”' },
  { a: ['Do you have X, please?', 'Have you X here lying?', 'You have X?'], no: 'A question with have needs “do”: “Do you have …?”' },
  { a: ["I'm looking for X.", 'I search X.', 'I look X.'], no: 'In a shop you are “looking for” something.' },
];
const OFF = { top: 'long', topCol: '#0b5d3b', pattern: 0, hat: 'none', prop: null };

export class Wardrobe {
  /** ui: the helpers of game.js; ui.dress() shows the new look. */
  constructor(ui) { this.ui = ui; }
  wallet() { const S = this.ui.S(); return Math.max(0, S.points - (S.spent || 0)); }
  has(id) { return !!this.ui.S().own?.[id]; }
  count() { return ITEMS.filter(i => this.has(i.id)).length; }
  on(i) { const L = this.ui.S().look; return i.wear ? !!L.wear?.[Object.keys(i.wear)[0]] : i.set.pattern ? L.pattern === i.set.pattern : i.set.hat ? L.hat === i.set.hat && (!i.set.hatCol || L.hatCol === i.set.hatCol) : L.prop === i.set.prop; }
  /** Put on or take off. */
  toggle(id) {
    const i = ITEMS.find(x => x.id === id), L = this.ui.S().look, on = this.on(i); if (i.wear) { const k = Object.keys(i.wear)[0]; L.wear = { ...L.wear }; if (on) delete L.wear[k]; else Object.assign(L.wear, id === 'gloves' ? { glove: this.ui.S().trips?.wool || i.wear.glove } : i.wear); if (!on && k === 'scarf' && (L.top === 'tee' || L.top === 'hoodie')) Object.assign(L, { top: 'long', pattern: L.pattern > 3 ? 0 : L.pattern }); }
    else if (on) { if (i.set.pattern) { const b = L.before || OFF; Object.assign(L, { top: b.top, topCol: b.topCol, pattern: b.pattern }); } else for (const k of Object.keys(i.set)) if (k in OFF) L[k] = OFF[k]; }
    else { if (i.set.pattern && !(L.pattern > 3)) L.before = { top: L.top, topCol: L.topCol, pattern: L.pattern }; Object.assign(L, i.set); }
    this.ui.save(); this.ui.dress();
  }
  /** Chips for what one has, for the character screen. */
  chips() { const own = ITEMS.filter(i => this.has(i.id)); return own.length ? `<div class="row"><b>My things</b><div class="chips">${own.map(i => `<button class="chip" data-own="${i.id}" aria-pressed="${this.on(i)}">${i.icon} ${i.name}</button>`).join('')}</div></div>` : ''; }
  open(shop) {
    const { openModal, head, esc } = this.ui, l = ITEMS.filter(i => i.shop === shop), w = this.wallet(); this.ui.warm('till');
    openModal(`${head('🛍️', 'Would you like to buy something?', `You can spend ${w} points. Your rank stays the same.`)}<div class="body"><div class="wares">${l.map(i => { const own = this.has(i.id), on = own && this.on(i); return `<div class="${own ? 'own' : ''}"><b>${i.icon}</b><strong>${esc(i.name)}</strong><span>${esc(i.info)}</span><button class="btn ${own ? 'sec' : ''}" data-i="${i.id}" ${!own && i.price > w ? 'disabled' : ''}>${own ? on ? 'Take off' : 'Put on' : i.price > w ? `🔒 ${i.price} points` : `${i.price} points`}</button></div>`; }).join('')}</div>
      <div class="btnrow"><button class="btn sec" data-close>Bye! Thanks!</button></div></div>`, c => c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { if (this.has(b.dataset.i)) { this.toggle(b.dataset.i); this.open(shop); } else this.ask(shop, b.dataset.i); }));
  }
  ask(shop, id) {
    const { openModal, head, esc, answers, sound, canSpeak, say, S, save } = this.ui, i = ITEMS.find(x => x.id === id), q = ASK[ITEMS.indexOf(i) % ASK.length], a = q.a.map(t => t.replace('X', i.say));
    openModal(`${head(i.icon, i.name, 'At the counter')}<div class="body"><div class="tour"><div class="av">🧑‍💼</div><div class="bubble"><span>“Hiya! Can I help you?”</span></div></div><div class="q"><h3>What do you say?</h3><div class="ans">${answers(a, id)}</div><div class="fb" aria-live="polite"></div></div><div class="btnrow"><button class="btn hide" id="wOk">Put it on ➜</button><button class="btn sec" id="wNo">Back</button></div></div>`, c => {
      const fb = c.querySelector('.fb'); let over = false; if (canSpeak()) say('Hiya! Can I help you?', tillOf(shop)); c.querySelector('#wNo').onclick = () => this.open(shop);
      c.querySelectorAll('.ans button').forEach(b => b.onclick = () => { if (over) return; if (+b.dataset.i) { sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = '✗ ' + q.no; return; } over = true; b.classList.add('ok'); const s = S(); s.spent = (s.spent || 0) + i.price; (s.own = s.own || {})[id] = 1; save(); sound.play('found', 0.6); this.ui.did('order');
        const re = `Of course! That's ${i.price} points, please. Here you are!`; fb.textContent = `✓ “${re}”`; if (canSpeak()) say(re, tillOf(shop)); const ok = c.querySelector('#wOk'); ok.classList.remove('hide'); ok.focus(); ok.onclick = () => { this.toggle(id); this.open(shop); }; });
    });
  }
}
