// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// Two jobs in the Phoenix Park: count the deer for the ranger (stand at a yellow post, keep still, look, report) and light the
// six dark lamps with the lamplighter. Each begins when one has met the person. Places: phoenix.js, texts to read: phoenixlore.js.
// What is done stands in S.rooms.phoenix, like everything one finds: deerA to deerC, lamp0 to lamp5.
import { ROOMS, finds } from './roomlore.js';

/** What one tells the ranger: right first. The numbers belong to WATCH in phoenix.js. */
const REPORT = {
  deerA: [['There are six deer, and one of them is white.', 'There is six deer, and one of them is white.', 'There are eight deer, and one of them is white.'], 'Count again! And more than one: there ARE.', "Six, and the white one is with them! She's called Snowball."],
  deerB: [['There are nine deer, and two of them have antlers.', 'There are nine deers, and two of them have antlers.', 'There are six deer, and all of them have antlers.'], 'One deer, two deer: no “s” at the end. And look at their heads!', 'Two big ones, great! Only the males have antlers.'],
  deerC: [['There are seven deer, and three of them are lying down.', 'There are seven deer, and three of them is lying down.', 'There are four deer, and three of them are lying down.'], 'Three of them ARE. And do not forget the ones that are lying in the grass.', 'Three are having a rest? Then they feel safe. Good news!'],
};
/** What is wrong with a lamp, what one says to Frank: right first; why; what he answers. */
const LAMPS = [
  ['The gas is off. What do we have to do?', ['We have to turn on the tap.', 'We have to turn in the tap.', 'We have to make on the tap.'], 'anmachen, aufdrehen = turn ON', 'Listen: it is singing already!'],
  ['Hm. There is a flame, but it is as small as a mouse.', ["Let's turn it up!", "Let's turn it high!", "Let's make it louder!"], 'höher, heller, lauter stellen = turn it UP', 'Look at that, now it is a lion!'],
  ['It is burning, but nobody can see it. The glass is all black.', ["I'll clean the glass with this cloth.", 'I clean the glass with this cloth.', 'I become the glass with this cloth.'], "You offer it just now: I'LL …", 'You could be a window cleaner!'],
  ['Every lamp has a clock. This one is still on summer time: it says five, but it is four.', ['We must put it back one hour.', 'We must put it out one hour.', 'We must put back it one hour.'], 'zurückstellen = PUT it BACK, with “it” in the middle', "That's it. In spring we put them forward again."],
  ['The wind has blown out the flame. What do you ask me?', ['Could you light it again, please?', 'Could you lit it again, please?', 'Could you to light it again, please?'], 'After “could” the verb never changes: could + light', 'For you? Any time. There you go.'],
  ["The last one! Somebody has to go up the ladder, and my knee says no.", ["I'll do it, if you hold the ladder.", 'I do it, if you will hold the ladder.', "I'll do it, if you become the ladder."], "I'LL do it, IF you HOLD … (no “will” after “if”)", 'My grandfather did this, and his father, too. They would like you.'],
];
const HERDS = Object.keys(REPORT), ALL = [...HERDS, ...LAMPS.map((_, i) => 'lamp' + i)];

export class ParkDay {
  constructor(trips) { this.T = trips; this.ui = trips.ui; }
  get S() { const S = this.ui.S(); return (S.rooms = S.rooms || {}).phoenix = S.rooms.phoenix || {}; }
  has(k) { return this.T.inside.has('phoenix', k); }
  lamps() { return LAMPS.filter((_, i) => this.has('lamp' + i)).length; }
  herds() { return HERDS.filter(k => this.has(k)).length; }
  /** [done, all] of everything in the park. */
  score() { const l = finds('phoenix'); return [l.filter(k => this.has(k)).length + ALL.filter(k => this.has(k)).length, l.length + ALL.length]; }
  enter(m) {
    if (m.id !== 'phoenix') return; m.places ||= m.spots; this.show(m); LAMPS.forEach((_, i) => this.has('lamp' + i) && m.kindle(i));
    m.onFled = h => { if (this.told && m.t - this.told < 9) return; this.told = m.t; this.ui.sound.play('land', 0.5, { rate: 0.8 }); this.ui.toast(this.has('ranger') ? '🦌 Too close! They will come back when you keep away for a moment.' : '🦌 Off they go! They do not like it when people come so close.', 4200); };
  }
  /** Posts and dark lamps are only marked when one knows what they are for. */
  show(m) { m.spots = m.places.filter(s => { const k = ROOMS.phoenix.spots[s.id].kind; return k === 'deer' ? this.has('ranger') : k === 'lamp' ? this.has('frank') : true; }); }
  label() { const [n, all] = this.score(), a = this.has('ranger') && this.herds() < 3 ? ` · 🦌 ${this.herds()}/3` : '', b = this.has('frank') && this.lamps() < 6 ? ` · 🪔 ${this.lamps()}/6` : ''; return `🌳 Phoenix Park · ${n}/${all}${a}${b}`; }
  what(k) { const s = ROOMS.phoenix.spots[k]; return s?.kind === 'deer' ? this.has(k) ? '🦌 Look at the deer' : '🦌 Count the deer' : s?.kind === 'lamp' ? this.has(k) ? '🪔 This lamp is burning' : '🪔 Help Frank with this lamp' : null; }
  act(k) {
    const s = ROOMS.phoenix.spots[k]; if (s?.kind === 'deer') this.count(k); else if (s?.kind === 'lamp') this.light(k); else return false; return true;
  }
  /** Just found something: the ranger and the lamplighter give one a job. */
  found(k) { if (k !== 'ranger' && k !== 'frank') return; this.show(this.T.inside.room); setTimeout(() => this.ui.toast(k === 'ranger' ? '🦌 Three yellow posts with an eye on them: stand there and count the deer.' : '🪔 Six dark lamps along the avenue. Help Frank to light them!', 5200), 2600); }
  got(k) { this.S[k] = 1; const p = this.T.gain(), [n, all] = this.score(); if (n === all) setTimeout(() => this.ui.toast('🌳 You have found everything in the Phoenix Park! 🎉', 5000), 5200); return p; }
  count(k) {
    const { toast, closeModal, sound } = this.ui, m = this.T.inside.room, [a, no, then] = REPORT[k]; if (this.has(k)) return toast('🦌 They are still here. One of them is looking at you.', 3200); if (!m.herds.calm(k)) return toast('🦌 They have run away. Stay here at the post and keep still: they will come back.', 4200);
    this.ui.purse().quiz({ icon: '🦌', title: 'The deer count', sub: "Look first, then answer. They don't mind if you take your time.", face: '👩‍🌾', body: 'f', who: 'shauna', mute: 1, say: 'Can you see them? How many are there? And tell me something about them!', ask: 'What do you tell Niamh?', a, no, key: k, other: '👀 Let me count again' }, () => { closeModal(); const p = this.got(k), n = this.herds(); sound.play(n === 3 ? 'found' : 'right', 0.6); if (n === 3) this.ui.cheer('🦌', 'Deer counter', `“Twenty-two deer, and nobody was disturbed. You would be a good ranger!”${p}`); else toast(`🦌 “${then}” ${n} of 3 herds.${p}`, 5400); });
  }
  light(k) {
    const { toast, closeModal, sound } = this.ui, i = +k.slice(4), m = this.T.inside.room, n = this.lamps(), [say, a, no, then] = LAMPS[n]; if (this.has(k)) return toast('🪔 It hums very quietly, like a sleeping bee.', 3000); // the tasks come in their order, whichever lamp one starts with
    this.ui.purse().quiz({ icon: '🪔', title: `Dark lamp ${n + 1} of 6`, sub: 'Frank looks up', face: '👴', body: 'm', who: 'seamus', mute: 1, say, ask: 'What do you say?', a, no, key: 'gas' + n }, () => { closeModal(); m.kindle(i); const p = this.got(k), all = n === 5; sound.play(all ? 'found' : 'right', 0.6); if (all) this.ui.cheer('🪔', 'Lamplighter', `All six are burning again, and the whole avenue shines. “${then}”${p}`); else toast(`🪔 “${then}” ${n + 1} of 6 lamps.${p}`, 5000); });
  }
  arrived() { const [n] = this.score(); this.ui.toast(n ? '🌳 The Phoenix Park again! The gas lamps are on.' : '🌳 The Phoenix Park: four o\'clock, and the gas lamps are going on. It is a big park, so take a bike! Niamh the ranger is waiting at the gate.', 6200); }
  page() { const [n, all] = this.score(); if (!n) return ''; const { esc } = this.ui, list = ['ranger', 'frank', 'guard', 'runner'].filter(k => this.has(k)).map(k => ROOMS.phoenix.spots[k]); return `<div class="note"><h3>🌳 Phoenix Park (${n}/${all})</h3><p>🦌 Herds counted: ${this.herds()} of 3<br>🪔 Lamps lit: ${this.lamps()} of 6</p><p class="mine"><b>Dublin English</b><br>${list.map(s => `${esc(s.phrase)} = ${esc(s.means)}`).join('<br>') || 'Talk to the people in the park.'}</p></div>`; }
}
