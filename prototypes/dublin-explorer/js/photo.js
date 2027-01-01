// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// Rose and Jack, the heart of the game. Rose stands in the rain when one arrives. When Sophie gets her backpack back, there is an
// old photo in it that only Jack can have had: he must be in Dublin. Rose sits by the fire in the lounge from now on and hands over
// her notebook of 1965: three places, in any order. Every piece answers one question and opens the next. Rose and Jack are invented.
// Real: Nelson's Pillar as a meeting place, blown up at about 1.32 a.m. on 8 March 1966, nobody was hurt; the crowds round the stump
// in the days after; the street photographer Arthur Fields on O'Connell Bridge. Sources: evidence/door.md, iteration 103.
// S.photo = { n: number of pieces, got: { id: 1 }, seen: { id: 1 }, news: {}, rain: 1 talked to her, cap: 1 met the old man who is looking for a photo, told: { id: 1 } she knows }.
import { C } from './builder.js';
import { L } from './textures.js';
import { kit } from './pubs.js';
import { P } from './layout.js';

const [X, Z] = P.spire;
/** How the two look, wherever they turn up. */
export const ROSE = { look: { top: 'coat', topCol: '#4a5570', bottomCol: '#3a3a44', hair: 'long', hairCol: '#b3ada2', skin: '#ecc4ae', hat: 'none', wear: { glasses: true }, extra: ['bigscarf'], scarfCol: ['#c0202e', '#8e1320'], prop: null } }, JACK = { look: { top: 'coat', topCol: '#4b4238', bottomCol: '#33323a', hair: 'buzz', hairCol: '#d8d5cd', skin: '#e8b896', hat: 'cap', hatCol: '#5a5346', beard: true, prop: null } };
const FRANK = { look: { top: 'jacket', topCol: '#6a4a2c', hair: 'parted', hairCol: '#8b857a', skin: '#f0cdb2', hat: 'none', prop: 'bag', propCol: '#3a3230' } };
const RAIN = [-763.6, -37.5], BRIDGE = [-9, 24], BENCH = [37, 437.5], STREET = [-43, 314], FIRE = { chair: [4.7, 5.72], yaw: Math.PI - 0.3, talk: [4.5, 4.6], board: [5.05, 3.65], u: 4.4 };
/** Both sides of the photo. */
const FRONT = `<svg viewBox="0 0 300 200" role="img" aria-label="An old black and white photo: a young woman and a young man on a bridge. Behind them there is a very tall stone column with a statue on top." style="width:100%;max-width:340px;display:block;margin:12px auto 0;border:10px solid #f7f3e8;border-radius:3px;box-shadow:0 3px 12px #0005;background:#b9b6ae"><defs><linearGradient id="phS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f8c85"/><stop offset="1" stop-color="#dedacf"/></linearGradient><radialGradient id="phV" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1c1712" stop-opacity=".55"/></radialGradient></defs><rect width="300" height="200" fill="url(#phS)"/><g fill="#a5a29a"><path d="M0 92h34v-10h26v16h30v-22h22v70H0zM300 88h-30v-12h-34v18h-28v-10h-24v62h116z"/></g><g fill="#7d7a73"><path d="M141 146V44h14v102zM137 40h22v5h-22zM139 146h18v8h-18z"/><path d="M144 40l1-14h6l1 14z"/><circle cx="148" cy="23" r="3"/></g><path d="M0 150h300v50H0z" fill="#6b6862"/><path d="M0 146h300v7H0z" fill="#cbc7bc"/><g fill="#bdb9ae">${Array.from({ length: 25 }, (_, i) => `<path d="M${i * 12 + 3} 153h5v17h-5z"/>`).join('')}</g><path d="M0 170h300v6H0z" fill="#d5d1c6"/><path d="M252 170V92" stroke="#3b3935" stroke-width="4"/><circle cx="252" cy="88" r="8" fill="#ece8db"/><g><path d="M95 200l5-62q14-14 28 0l5 62z" fill="#e4e0d5"/><path d="M103 128q11 9 22 0l2 12q-13 8-26 0z" fill="#4a4741"/><circle cx="114" cy="113" r="13" fill="#d9d2c4"/><path d="M99 118q-3-24 15-25 18 1 15 25-3-14-9-15-10 4-15 2-4 4-6 13z" fill="#34312c"/><path d="M109 118q5 4 10 0" stroke="#5d574d" stroke-width="1.6" fill="none"/></g><g><path d="M138 200l4-70q17-14 34 0l5 70z" fill="#3a3732"/><path d="M154 123h10l-5 28z" fill="#e6e2d6"/><path d="M158 126h3l1 20-3 4-2-4z" fill="#504b43"/><circle cx="159" cy="104" r="13.500" fill="#d2cabb"/><path d="M144 101q0-14 15-14t15 14q-8-6-17-5-9 0-13 5z" fill="#2b2824"/><path d="M154 109q5 4 10 0" stroke="#5d574d" stroke-width="1.600" fill="none"/></g><rect width="300" height="200" fill="url(#phV)"/></svg>`;
const BACK = '<div style="max-width:340px;margin:0 auto;background:#efe6cf;border-radius:3px;box-shadow:0 3px 12px #0005;padding:16px 18px;color:#2c3a6a;font-family:Fraunces,Georgia,serif;font-size:19px;line-height:1.5;transform:rotate(-1deg)">Monday, 7 March 1966<br><br>Jack,<br>tomorrow at eight, at the Pillar.<br>I will give you my answer.<br><br>Rose</div>';
const sheet = (a, b, t) => `<div style="background:#f6efdd;border:2px solid #d8c9a4;border-radius:10px;padding:12px 16px;margin:12px 0;color:#2f2a22"><b>${a}</b>${b ? `<br><span class="small">${b}</span>` : ''}<p style="margin:8px 0 0;font-family:Fraunces,Georgia,serif">${t}</p></div>`;

/** The pieces. after = what one has to know first; the three places of the notebook are open at the same time. open = the question that
 *  is still open before one has this piece; how = where the answer is; bar = the same for the bar at the top. A piece either comes by
 *  itself (auto, or near a place) or one goes to a person (who). trip = it is waiting behind a day trip. */
export const PIECES = [
  { id: 'found', auto: 1, after: [], ready: n => n.mission, icon: '📸', title: 'This is not mine!', sub: 'Something was in the front pocket', face: '👩', body: () => FRONT,
    say: 'Wait a minute. How did THIS get into my bag? It\'s an old photo, and I have never seen it before! Look, somebody wrote on the back.', extra: BACK, ask: 'Read the name on the back. What do you tell Sophie?', a: ["I've just met a Rose! She's waiting for a man called Jack.", "I've just meet a Rose! She's waiting for a man called Jack.", "I've just met a Jack! He's waiting for a woman called Rose."], no: 'Who was standing in the rain in front of our hostel? And: have + MET (meet – met – met).',
    plain: { ask: 'What did Rose want to do?', a: ['She wanted to meet Jack the next day and give him an answer.', 'She wanted to buy the Pillar the next day.', 'She wanted to meet Jack the day before.'], no: 'She wrote it on Monday, 7 March: “TOMORROW at eight, at the Pillar.”' }, then: '“There\'s an old woman with a red scarf in our hostel. Everybody calls her Rose! She\'s sitting by the fire in the lounge now. We have to show her this photo!”', met: '“What? An old man asked you about a photo with two young people on a bridge? This is it! And you don\'t know his name?”', key: 'In Sophie\'s backpack there was an old photo. Rose wrote on it: “Tomorrow at eight, at the Pillar. I will give you my answer.” (7 March 1966)' },
  { id: 'rose', after: ['found'], met: '“You have met an old man with a cap? And he was looking for this photo? That was him! That was my Jack!”', open: 'Is the old woman at our hostel the Rose from the photo?', how: 'Show her the photo! She is sitting by the fire in the lounge.', bar: 'Show Rose the photo', fire: 1, icon: '🧣', title: 'Rose', sub: 'She takes the photo with both hands', face: '👵', body: () => FRONT,
    say: 'Where did you get this? That\'s me! And that\'s Jack. I gave him this photo on the seventh of March 1966. There is only one. Only Jack had it!', ask: 'You start to think. What does that mean?', a: ['So Jack must be in Dublin!', 'So Jack must to be in Dublin!', 'So Jack must is in Dublin!'], no: 'After MUST comes the simple form, without “to”.',
    then: '“Here? In Dublin? … He was a fisherman from Howth. He wanted to go to America, and he asked me to come with him. The next evening I went to the Pillar with my answer. I waited from eight until ten. I didn\'t see him. So I thought: he has gone without me. What was my answer? I will only tell Jack. But in five days I\'m moving to Galway. Please, will you help me to find him? Take my old notebook. We had three places.”', key: 'Only Jack had the photo, so he must be in Dublin! In 1966 Rose waited for him from eight until ten, but she did not see him. She is moving to Galway in five days.' },
  { id: 'pillar', after: ['rose'], lead: 1, place: 'The Pillar', write: 'The Pillar, O\'Connell Street. Everybody meets here. J. is always late.', bar: 'O\'Connell Street: find the Pillar', go: 'photo:0', icon: '💥', title: 'There is no Pillar', sub: "O'Connell Street", face: '👩', say: 'It must be here, in the middle of the street. But I can only see the Spire! Listen to this, I have found it on my phone.',
    extra: sheet("Nelson's Pillar", '1809 – 1966', '“I\'ll meet you at the Pillar!” For many years, friends and lovers said this in Dublin. Then a bomb destroyed the tall column. It happened at about 1.32 in the night, on <b>8 March 1966</b>. Luckily nobody was hurt.'), ask: 'Now look at the date on the photo again! What does that mean?', a: ['The Pillar was destroyed only hours before they wanted to meet.', 'The Pillar was destroyed a year after they met.', 'The Pillar was destroyed while they were standing there.'], no: 'Rose wrote on 7 March: “tomorrow at EIGHT”. The bomb came in the night before that evening.', key: 'The Pillar was destroyed in the night of 8 March 1966. They wanted to meet there that evening!' },
  { id: 'bridge', after: ['rose'], lead: 1, place: "O'Connell Bridge", write: 'O\'Connell Bridge. A man with a camera took our photo. I laughed, J. didn\'t.', bar: 'O\'Connell Bridge: ask about the photo', who: 'frank', icon: '📷', title: 'Frank', sub: 'collects old street photos', face: '👨', body: 'm', say: "Oh, that's a real Arthur Fields! He stood on this bridge for about fifty years and took photos of people who walked past. But wait: you are the second person today who asks me about this photo! An old man with a cap was here about an hour ago. He has lost it, and he looked so sad.",
    ask: 'What do you want to know?', a: ['Do you know where he went?', 'Do you know where did he go?', 'Know you where he went?'], no: 'After “Do you know where …” the word order is normal: he WENT.', then: '“He said: I want to see the old harbour again. And he talked like an American. But he knew every street in Dublin!”', key: 'Jack was on the bridge, too. He has lost the photo, and he wants to see the old harbour again.' },
  { id: 'bench', after: ['rose'], lead: 1, place: 'Our bench', write: 'Our bench by the fountain, St Stephen\'s Green. J. gives his whole sandwich to the ducks.', bar: "St Stephen's Green: ask at the fountain", who: 'byrne', icon: '👮', title: 'Garda Byrne', sub: 'at the fountain', face: '👮', body: 'm', say: "The old man with the cap? Yes, he sat here, right beside Sophie's backpack. He took a photo out of his bag and looked at it for a long time. Then he put it back. Oh no! His own bag was dark blue, too!", ask: "So how did the photo get into Sophie's backpack?", a: ['He put it into the wrong bag by mistake.', 'He has put it in the wrong bag for mistake.', 'He gave it to Sophie because he knew her.'], no: 'aus Versehen = BY mistake. And it is over: he PUT it.', then: '“He told me his name: Jack Nolan. And he asked me if the fishing boats in Howth still go out every morning.”', key: 'Jack put the photo into the wrong bag by mistake, because his own bag is dark blue, too. He asked about the fishing boats in Howth.' },
  { id: 'howth', auto: 1, after: ['pillar', 'bridge', 'bench'], open: 'Jack wants to see the old harbour again. Is he in Howth?', how: 'Go to Howth with Sophie and ask about him!', bar: 'To Howth: look for Jack', trip: 'howth', icon: '⚓', title: 'An old book from the harbour', sub: 'Sophie has got news from Howth', face: '👩', say: "Jack was at the harbour yesterday, but he isn't there any more. An old fisherman knew him! He showed me his father's book, and I took a photo of this page.",
    extra: sheet('J. Nolan', 'from the book of a fishing boat, March 1966', 'Mon 7: “Jack\'s last day. He takes the ship on Tuesday night.”<br>Wed 9: “Jack is here again! He did not take the ship. He says nothing. He only looks at the sea.”<br>Thu 10: “Jack left today. America.”'), ask: 'What do we know now?', a: ["Jack didn't leave on Tuesday night. He stayed in Dublin.", "Jack didn't stayed in Dublin. He left on Monday.", 'Jack left on Tuesday night with Rose.'], no: 'Read what the fisherman wrote on Wednesday. And after DIDN\'T the verb has no -ed.', key: 'Jack did not take the ship that Tuesday night. He left two days later.' },
  { id: 'glen', auto: 1, after: ['howth'], open: 'He did not take the ship! So where was Jack at eight?', how: 'Rose says: “We often went to Glendalough together.” Look there!', bar: 'To Glendalough: look for Jack', trip: 'glendalough', icon: '💐', title: 'Fresh flowers', sub: 'Sophie shows you a picture from Glendalough', face: '👩', say: 'I found these flowers on a bench at the lake. They were quite fresh! And there was a card.',
    extra: sheet('For Rose', 'Glendalough, yesterday', '“We often sat here. I have lived in Boston for about sixty years, and I still don\'t know your answer. Now I want to see the sun go down at the cliffs. Then I will fly home.<br>Jack”'), ask: 'What do we know about Jack now?', a: ['He has never forgotten Rose, and he still wants to know her answer.', 'He has never forgot Rose, and he still wants to know her answer.', 'He has got an answer from Rose, and now he is happy.'], no: 'Read the second sentence again. And: forget – forgot – FORGOTTEN.', key: 'Jack lives in Boston now, but he has never forgotten Rose. He wants to see the cliffs before he flies home.' },
  { id: 'moher', auto: 1, after: ['glen'], open: 'Jack will fly home soon! Can we still find him?', how: 'It was on the card: where does he want to see the sun go down?', bar: 'To the cliffs: find Jack', trip: 'moher', icon: '📖', title: 'A page from a guest book', sub: 'Sophie found it at the cliffs', face: '👩', say: 'You will never believe this! I looked into the guest book at the cliffs. He was there this morning!',
    extra: sheet('Jack Nolan, Boston', 'this morning', '“On 8 March 1966 I stood on the south side of the Pillar, from eight until ten. There were hundreds of people. Rose didn\'t come. Now I have even lost our photo. I fly home tomorrow. Tonight at eight I will go to that place one last time.”'), ask: 'Rose was there from eight until ten, too! Why didn\'t they see each other?', a: ['They were waiting on different sides, and there were too many people.', 'They were waiting on different days, and there were too many people.', 'They waited on the same side, but it was too dark.'], no: 'Jack stood on the SOUTH side. And Rose saw hundreds of people, but not him.', key: 'Jack was there! He stood on the other side, and the crowd was between them. Tonight at eight he will be there again.' },
  { id: 'end', after: ['moher'], open: 'Tonight at eight! Can we bring them together in time?', how: "Rose is at the Spire. Run to O'Connell Street!", bar: 'To the Spire, quickly!', who: 'rose', icon: '🕗', title: 'Rose', sub: "O'Connell Street, eight o'clock", face: '👵', say: "I got your message, and I ran! Well, I walked fast. But there are so many people. It's just like then. Is it true? Was he really there?", ask: 'Tell her!', a: ['Yes! He was waiting for you on the other side all the time.', 'Yes! He is waited for you on the other side all the time.', 'Yes! He was wait for you on the other side all the time.'], no: 'It went on for two hours: he WAS WAITING.', key: 'Rose and Jack have found each other, about sixty years late.' },
];
const LAST = PIECES.length, ALL = PIECES.map(p => p.id), WAS = ['found', 'pillar', 'bridge', 'rose', 'howth', 'glen', 'moher', 'end'];
/** What Rose says by the fire when she hears about a piece. */
const REACT = {
  wall: 'Oh no, you have seen that? That was Jack, with his knife! A guard caught us, and Jack had to bring him fresh fish for a month. … So it is still there. It is older than most of the pubs look!',
  song: 'He sang it to me on the bridge, in the rain. He sang it terribly! I laughed so much that I cried. … I thought nobody else in the world knew that song.',
  pillar: 'Nobody was hurt, thank God. But our meeting place was gone. There were hundreds of people that evening, and I was only looking for one.',
  bridge: 'He is looking for the photo? … So he kept it. All these years, he kept it.',
  bench: 'Jack always lost things, you know. Once he even lost a boat! … He still sits on our bench, then.',
  howth: 'He didn\'t take the ship? But then … I was angry with him for about sixty years. Sixty years! And he was still here.',
  glen: 'Flowers! We had one sandwich and one umbrella, and it was the best day of my life.',
};
/** Not a piece, but she wants to hear about it: the evening in the pub (js/friends.js). */
const TUNE = { id: 'song', key: 'Saoirse played an old song in a pub. J. N. from Howth wrote it in 1965 for R., and an old man with a cap had tears in his eyes.' };
const WALL = { id: 'wall', key: 'On an old wall in Temple Bar somebody has scratched: R. K. + J. N. 1965.' };
/** What one can read of the notebook before everything is found. */
const page = l => `<div style="background:#f3ead2;border-left:10px solid #7a2f2f;border-radius:4px;padding:14px 16px;margin:12px 0;color:#2c3a6a;font-family:Fraunces,Georgia,serif;line-height:1.5"><b>Rose Kelly, 1965</b><br><span style="font-size:14px">Our places</span>${l.map(([p, got]) => `<p style="margin:8px 0 0${got ? ';opacity:.55' : ''}">${got ? '✓' : '○'} ${p.write}</p>`).join('')}</div>`;

export class OldPhoto {
  constructor() {
    const me = this, one = (id, who, icon, body, face, look, shown, place) => ({ id: 'photo-' + id, quay: 'photo', pack: 'way', who, icon, body, look, pos: [0, 60], info: 'Rose and Jack', open: () => me.meet(id), isDone: () => id === 'rose' && !me.S.rain && !me.has('found') || id === 'cap' && !me.S.cap ? false : me.piece(id) === undefined, shown, place });
    this.t = 1; this.garda = one('byrne', 'Garda Byrne', '👮', 'm', '👮', {}, () => me.ui.numbers().mission, () => BENCH);
    this.list = [one('frank', 'Frank', '📷', 'm', '👨', FRANK.look, () => me.has('rose'), () => BRIDGE), one('rose', 'Rose', '🧣', 'f', '👵', ROSE.look, () => !me.has('found') || me.has('moher'), () => me.has('moher') ? [X - 1, Z - 8] : RAIN), one('jack', 'Jack Nolan', '👴', 'm', '👴', JACK.look, () => me.has('moher'), () => me.has('end') ? [X + 0.2, Z - 8] : [X + 1, Z + 9]), one('cap', 'An old man', '🧢', 'm', '👴', JACK.look, () => !me.has('found') && me.ui.S().mission === 3, () => STREET), this.garda];
  }
  cast() { return this.list; }
  /** Saved games from before the new beginning only know a number: what one had found then is still found. */
  get S() {
    const S = this.ui.S(), s = S.photo = S.photo || { n: 0, seen: {}, news: {} }; if (s.got) return s; const k = s.n >= WAS.length ? LAST : s.n; s.got = {}; s.told = {}; for (const id of WAS.slice(0, k)) s.got[id] = 1;
    if (s.n >= 5) for (const id of ['pillar', 'bridge', 'bench', 'rose']) s.got[id] = 1; if (s.n) s.rain = 1; Object.assign(s.told, s.got); s.n = Object.keys(s.got).length; return s;
  }
  /** What one has found out since the morning; clear = the day is over. */
  news(clear) { const l = PIECES.filter(p => this.S.today?.includes(p.id)).map(p => p.key); if (clear) delete this.S.today; return l; }
  /** How long Rose is still here. Nobody is ever too late: then she stays a little longer. */
  left() {
    if (!this.has('rose') || this.has('end')) return ''; const s = this.S, k = this.ui.tune.rose_days - (this.ui.day() - (s.day ??= this.ui.day())); return k > 1 ? `Rose is leaving in ${k} days.` : k === 1 ? 'Rose is leaving tomorrow!' : 'Rose wanted to leave, but she has changed her ticket: “I can\'t go now. Not before I know where he is!”';
  }
  has(id) { return !!this.S.got[id]; }
  get n() { return this.S.n; }
  count() { return this.n; }
  get all() { return LAST; }
  /** The pieces one can look for now: one, or the places of the notebook that are left. */
  get now() { return PIECES.filter(p => !this.has(p.id) && p.after.every(id => this.has(id))); }
  /** The piece a person has got, if it is time. */
  piece(who) { return this.now.find(p => p.who === who); }
  ready(p) { const n = this.ui.numbers(); return p.trip ? n.went(p.trip) : !p.ready || !!p.ready(n); }
  trip(p) { return this.ui.trips().find(t => t.id === p.trip); }
  /** The question that keeps the story going, and where to look; null before the photo is found and when all is answered. */
  question() {
    const l = this.now, p = l[0]; if (!p || !this.n) return null; if (p.lead) return { q: 'Where is Jack now?', how: `${l.length > 1 ? 'Follow the places' : 'Follow the last place'} in Rose's notebook: ${l.map(q => q.place).join(', ')}.` };
    const t = p.trip && this.trip(p); return { q: p.open, how: p.how + (t && !t.open ? ` The trip starts when you have read ${t.left} more green board${t.left > 1 ? 's' : ''}.` : '') };
  }
  /** Where a piece is waiting, if one can go there now. */
  to(p) { return p.fire ? 'home:0' : p.who ? 'chat:photo-' + p.who : p.go || (p.trip && !this.ready(p) && this.trip(p)?.open ? 'home:0' : null); }
  goal(l = this.now) { return this.n && l[0] ? this.to(l[0]) : null; }
  /** Every place of the story one could go to now, for the bar at the top; or a page that one has closed too early. */
  options() {
    if (!this.n && !this.now[0]?.auto) return []; return this.now.map(p => {
      if (p.auto && this.ready(p)) return this.S.seen[p.id] ? { key: 'photo' + p.id, icon: '📸', text: 'Look at the old photo again', act: () => this.show(p) } : null; const go = this.n && this.to(p); if (!go) return null;
      const far = this.ui.far(go), o = { key: 'photo' + p.id, icon: p.fire ? '🧣' : '📸', text: p.bar, far }; if (go === 'home:0' && far > this.ui.tune.lift_from) o.act = () => this.ui.lift(p); else o.go = go; return o;
    }).filter(Boolean).sort((a, b) => (a.far || 0) - (b.far || 0));
  }
  /** Twice a second, when nothing else is going on. True = a page has been opened. */
  tick(at) {
    for (const p of this.now) if (this.ready(p) && !this.S.seen[p.id] && (p.auto || p.go === 'photo:0' && at && Math.hypot(at[0] - X, at[1] - Z) < 17)) { this.S.seen[p.id] = 1; this.ui.save(); this.show(p); return true; }
    return false;
  }
  meet(id) {
    const p = this.piece(id), { toast } = this.ui; if (id === 'cap') return this.S.cap ? toast('🧢 He looks at the ground, step by step. He doesn\'t hear you.', 4600) : this.cap(); if (id === 'rose' && !this.has('found')) return this.S.rain ? toast('🧣 “I\'m all right, love. Go and help your friend. I\'ll wait a little longer.”', 5200) : this.rain(); if (p) return this.show(p);
    toast(this.has('end') ? { frank: '📷 “They came past here arm in arm. I took a photo, of course!”', rose: '🧣 “Galway can wait. We have so much to tell each other!”', jack: '👴 “She said yes! It only took about sixty years.”', byrne: '👮 “I saw two old people on the bench today. They gave their whole sandwich to the ducks!”' }[id] : { frank: '📷 “Any news about the two in the photo?”', rose: '🧣 “I have to know if he was there.”', jack: '👴 “Excuse me, I am waiting for somebody. Well, I was.”', byrne: '👮 “All quiet in the park. And don\'t forget: 112 or 999!”' }[id], 5200);
  }
  /** On the way to the park somebody asks for help. One only learns later who that was. */
  early(at) { if (!at || this.S.cap || this.has('found') || this.ui.S().mission !== 3) return false; const c = this.ui.who('cap'); if (!c || c.away || Math.hypot(at[0] - c.pos[0], at[1] - c.pos[2]) > 7) return false; this.cap(); return true; }
  cap() {
    const { quiz, openModal, head, closeModal, sound, tune, addPoints, save } = this.ui; if (!this.S.cap) { this.S.cap = 1; addPoints(tune.points_piece); save(); } sound.play('found', 0.4);
    quiz({ icon: '🧢', title: 'An old man with a cap', sub: 'He is looking for something on the ground', face: '👴', body: 'm', mute: 1, key: 'photo-cap', say: "Excuse me. Have you seen a photo? It's black and white. Two young people on a bridge. I had it in my bag this afternoon, and now it's gone!", ask: 'You want to be polite. What do you say?', a: ["I'm sorry, I haven't. But I'll keep my eyes open.", "I'm sorry, I don't have. But I'll hold my eyes open.", "I'm sorry, I didn't. But I'll let my eyes open."], no: '“HAVE you seen …?” – “I HAVEN\'T.” And: die Augen offen halten = KEEP my eyes open.' }, () =>
      openModal(`${head('🧢', 'An old man with a cap', 'He talks like an American, but not quite')}<div class="body"><div class="tour"><div class="av">👴</div><div class="bubble"><span>“Thank you. You're very kind. Oh, is it eight o'clock already? Then I'm late.” He smiles, but his eyes are sad. “About sixty years late.”</span></div></div>${this.S.rain ? '<div class="note"><h3>💭 Wait …</h3><p style="margin:0">Didn\'t somebody else say that today?</p></div>' : ''}<div class="btnrow"><button class="btn" id="cpGo">Go on to the park ➜</button></div></div>`, c => c.querySelector('#cpGo').onclick = () => closeModal()));
  }
  /** The very first talk: an old woman alone in the rain. */
  rain() {
    const { quiz, openModal, head, lead, closeModal, sound, tune, addPoints, save, numbers } = this.ui;
    quiz({ icon: '🌧️', title: 'An old woman in the rain', sub: 'She looks at her watch again and again', face: '👵', mute: 1, key: 'photo-rain', say: "Eight o'clock. He's late. … About sixty years late.", ask: 'She is all alone, and she looks sad. What do you say?', a: ['Are you all right? Can I help you?', 'Are you right? Can I help you?', 'Is all right with you? Can I help you?'], no: 'Geht es Ihnen gut? = Are you ALL RIGHT? “You are right” means: Du hast recht.' }, () => {
      const first = !this.S.rain; this.S.rain = 1; if (first) addPoints(tune.points_piece); if (/photo/.test(this.ui.S().target || '')) this.ui.S().target = null; save(); this.ui.stage(); sound.play('found', 0.5); const on = !numbers().mission;
      openModal(`${head('🧣', 'Rose', `She smiles for the first time · +${tune.points_piece} points`)}<div class="body"><div class="tour"><div class="av">👵</div><div class="bubble"><span>“That's very kind of you, love. I'm Rose. No, nobody can help me. Not if you don't know a man called Jack! I'm staying at this hostel, like you. But only for five more days. Then I'm moving to my daughter's house in Galway.”</span></div></div>${on ? '<div class="tour"><div class="av">👵</div><div class="bubble"><span>“But look at that girl with the yellow jacket! She is crying. I think she needs you more than I do.”</span></div></div>' : ''}<div class="note"><h3>❓ Who is Jack?</h3><p style="margin:0">Rose doesn't say more. But she keeps looking down the street.</p></div><div class="btnrow"><button class="btn" id="rnGo">${on ? '🎒 Go to the girl ➜' : 'Go on ➜'}</button></div></div>`, c => c.querySelector('#rnGo').onclick = () => on ? lead('mission') : closeModal());
    });
  }
  show(p = this.now[0]) {
    const { quiz, sound } = this.ui; if (!p) return; sound.play('found', 0.5); const q = p.plain && !this.S.rain ? p.plain : p;
    quiz({ icon: p.icon, title: p.title, sub: p.sub, face: p.face, mute: 1, key: 'photo-' + p.id, say: p.say, show: (p.body instanceof Function ? p.body() + '<div style="height:12px"></div>' : '') + (p.extra || ''), ask: q.ask, a: q.a, no: q.no }, () => this.got(p));
  }
  /** The places that are open now, as buttons. */
  ways(l = this.options().filter(o => !/again/.test(o.text))) { return l.map((o, i) => `<button class="btn ${i ? 'sec' : ''}" data-way="${i}">${o.icon} ${this.ui.esc(o.text)}${o.far === undefined ? '' : ` · ${Math.round(o.far)} m`}</button>`).join(''); }
  bindWays(c) { const l = this.options().filter(o => !/again/.test(o.text)); c.querySelectorAll('[data-way]').forEach(b => b.onclick = () => { const o = l[+b.dataset.way]; this.ui.closeModal(); if (o) o.act ? o.act() : this.ui.lead(o.go); }); }
  places() { return page(PIECES.filter(p => p.lead).map(p => [p, this.has(p.id)])); }
  got(p) {
    const { tune, addPoints, save, sound, stage, openModal, head, esc } = this.ui; if (this.has(p.id)) return this.ui.closeModal(); this.S.got[p.id] = 1; this.S.n++; (this.S.today ||= []).push(p.id); if (p.id === 'rose') this.S.day = this.ui.day(); if (p.id === 'moher') this.ui.evening(); addPoints(tune.points_piece); const S = this.ui.S(); if (/photo/.test(S.target || '')) S.target = null; if (p.fire) this.S.told[p.id] = 1; stage(); save(); sound.play('right', 0.6);
    if (this.n >= LAST) return this.end(); const q = this.question(), w = this.ways(), lead = this.now[0]?.lead;
    openModal(`${head('📸', p.fire ? "Rose's notebook" : 'Rose and Jack', `Piece ${this.n} of ${LAST} · +${tune.points_piece} points`)}<div class="body">${(p.met && this.S.cap ? [p.met] : []).map(t => `<div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>${esc(t)}</span></div></div>`).join('')}${p.then ? `<div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>${esc(p.then)}</span></div></div>` : ''}<div class="facts"><b>✓ What we know now</b><p style="margin:0">${esc(p.key)}</p></div>${lead ? this.places() : ''}<div class="note"><h3>❓ ${esc(q.q)}</h3><p style="margin:0">${esc(q.how)}</p></div>${lead && w ? `<p><b>${this.now.length > 1 ? 'Where do you want to go first?' : 'One place is left.'}</b></p>` : ''}<div class="btnrow"${lead ? ' style="flex-direction:column;align-items:stretch"' : ''}>${w}<button class="btn ${w ? 'sec' : ''}" data-close>${w ? 'Later' : 'Go on ➜'}</button></div></div>`, c => this.bindWays(c));
  }
  end() {
    const { openModal, head, sound, thread, closeModal, S } = this.ui, bye = !!S().bye; sound.play('cheer', 0.6);
    const say = (f, t) => `<div class="tour"><div class="av">${f}</div><div class="bubble"><span>${t}</span></div></div>`;
    openModal(`${head('🕗', 'At the Pillar', 'About sixty years late')}<div class="body">${say('👵', '“All the time? On the other side?” She walks round the Spire. An old man with a cap turns round.')}${say('👴', '“Rose Kelly! You are late.”')}${say('👵', '“So are you, Jack Nolan. The answer was yes.”')}<div style="height:6px"></div>${FRONT}<div class="stamp" style="margin-top:14px">📸 The old photo · all ${LAST} pieces</div><p><b>If Sophie had not lost her backpack, they would never have met again.</b></p><p class="small">Rose and Jack are invented. But the Pillar, the night of 8 March 1966, the crowds after it and the photographer on the bridge are real.</p><div class="btnrow"><button class="btn" id="phEnd">${bye ? 'Leave them alone' : '🌙 Tell Sophie in the lounge'}</button></div></div>`, c => { c.querySelector('#phEnd').onclick = () => { closeModal(); if (!bye) thread(); }; });
  }
  /** The page in the notebook: everything one knows, and what is still open. */
  note() {
    if (!this.n) return ''; const { esc } = this.ui, q = this.question(); return `<div class="note"><h3>📸 Rose and Jack (${this.n}/${LAST})</h3><ul>${PIECES.filter(p => this.has(p.id)).map(p => `<li>${esc(p.key)}</li>`).join('')}</ul>${this.now[0]?.lead ? this.places() : ''}${q ? `<p><b>❓ ${esc(q.q)}</b><br>${esc(q.how)}</p>` : ''}${this.goal() ? '<p><button class="gl" data-photo="1">Show me the way</button></p>' : ''}</div>`;
  }
  bind(c) { c.querySelector('[data-photo]')?.addEventListener('click', () => { const o = this.options()[0]; this.ui.closeModal(); if (o) o.act ? o.act() : this.ui.lead(o.go); }); }

  // ---------------------------------------------------------------- by the fire in the lounge of the hostel
  /** Rose sits here from the day the photo is found until she runs to the Spire. */
  get fire() { return this.has('found') && !this.has('moher'); }
  enter(m) {
    if (this.fire && !m.rose) { const r = m.rose = m.sitter(...FIRE.chair, FIRE.yaw, { body: 'f', beard: false, pattern: 0, ...ROSE.look, top: 'jumper', topCol: '#4d5f80', bottom: 'trousers' }); m.rosy = r; }
    else if (!this.fire && m.rose) { m.people = m.people.filter(c => c !== m.rose); m.rose = null; }
  }
  /** What Rose has not heard yet. */
  get fresh() { return [...PIECES.filter(p => this.has(p.id)), ...(this.S.song ? [TUNE] : []), ...(this.S.wall ? [WALL] : [])].filter(p => REACT[p.id] && !this.S.told[p.id]); }
  spots() { const o = []; if (this.fire) o.push({ id: 'lRose', pos: FIRE.talk, at: [FIRE.chair[0], 1.62, FIRE.chair[1]], icon: '🧣', done: this.has('rose') && !this.fresh.length }); if (this.n) o.push({ id: 'lBoard', pos: FIRE.board, at: [6, 2.75, FIRE.u], icon: '📌', done: 1 }); return o; }
  what(id) { return { lRose: this.has('rose') ? this.fresh.length ? '🧣 Tell Rose the news' : '🧣 Talk to Rose' : '🧣 Show Rose the photo', lBoard: '📌 Look at the pinboard' }[id] || ''; }
  act(id) { id === 'lBoard' ? this.board() : this.has('rose') ? this.talk() : this.show(PIECES.find(p => p.id === 'rose')); }
  /** A quiet moment: she hears what one has found. */
  talk() {
    const { openModal, head, esc, save, sound } = this.ui, l = this.fresh, q = this.question(), w = this.ways(); for (const p of l) this.S.told[p.id] = 1; if (l.length) { save(); sound.play('found', 0.4); }
    openModal(`${head('🧣', 'Rose', l.length ? 'She puts down her tea and listens' : 'The fire crackles')}<div class="body">${(l.length ? l.map(p => `<p class="small" style="margin:10px 0 2px">You tell her: ${esc(p.key)}</p><div class="tour"><div class="av">👵</div><div class="bubble"><span>“${esc(REACT[p.id])}”</span></div></div>`) : ['<div class="tour"><div class="av">👵</div><div class="bubble"><span>“Sit down with me for a minute, love. I\'ve waited for about sixty years. I can wait until you have finished your tea.”</span></div></div>']).join('')}${q ? `<div class="note"><h3>❓ ${esc(q.q)}</h3><p style="margin:0">${esc(q.how)}</p></div>` : ''}<div class="btnrow">${w}<button class="btn sec" data-close>Stay by the fire</button></div></div>`, c => this.bindWays(c));
  }
  /** Everything that has been found, pinned over the fire. */
  board() {
    const { openModal, head, esc } = this.ui, q = this.question(), l = PIECES.filter(p => this.has(p.id));
    openModal(`${head('📌', 'The pinboard', `Rose and Jack · ${this.n} of ${LAST} pieces`)}<div class="body">${FRONT}<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px;margin:16px 0">${l.map((p, i) => `<div style="background:${['#fff7c9', '#e4f0fb', '#fbe3e0', '#e6f4e2'][i % 4]};color:#2f2a22;border-radius:3px;box-shadow:0 2px 7px #0003;padding:14px 12px 10px;transform:rotate(${(i % 3 - 1) * 0.9}deg);font-size:15px"><b>${p.icon} ${esc(p.lead ? p.place : p.title)}</b><p style="margin:6px 0 0">${esc(p.key)}</p></div>`).join('')}</div>${this.now[0]?.lead ? this.places() : ''}${q ? `<div class="note"><h3>❓ ${esc(q.q)}</h3><p style="margin:0">${esc(q.how)}</p></div>` : ''}<div class="btnrow"><button class="btn" data-close>Close</button></div></div>`);
  }
  /** What hangs on the board in the room: the photo, a sheet for every piece and the red thread between them. */
  pins(b, m) {
    if (!this.n) return; const k = kit(b, m.w / 2, 0, -Math.PI / 2), v = 0.235, red = C('#c0202e'), at = [[0, 2.14], [-0.44, 2.36], [0.44, 2.36], [0.46, 1.98], [-0.46, 1.98], [-0.22, 1.76], [0.22, 1.76], [0.02, 2.48]], u0 = FIRE.u; let i = 0;
    const note = (u, y, w, h, c, lines) => { k.box(u0 + u - w, u0 + u + w, y - h, y + h, v, v + 0.006, L.white, C(c)); for (let j = 0; j < lines; j++) k.box(u0 + u - w * 0.75, u0 + u + w * (j % 2 ? 0.35 : 0.7), y + h * 0.45 - j * h * 0.42 - 0.004, y + h * 0.45 - j * h * 0.42 + 0.004, v + 0.006, v + 0.008, L.white, C('#5a5a70')); k.box(u0 + u - 0.012, u0 + u + 0.012, y + h - 0.03, y + h - 0.006, v + 0.006, v + 0.022, L.white, red); };
    for (const p of PIECES) { if (!this.has(p.id) || !at[i]) continue; const [u, y] = at[i]; if (i) { const [a, c] = at[0], n = 14; for (let j = 0; j < n; j++) { const t = j / n, e = (j + 1) / n, U = a + (u - a) * t, U2 = a + (u - a) * e, Y = c + (y - c) * (t + e) / 2; k.box(u0 + Math.min(U, U2) - 0.003, u0 + Math.max(U, U2) + 0.003, Y - 0.004 - Math.abs(y - c) / n / 2, Y + 0.004 + Math.abs(y - c) / n / 2, v + 0.01, v + 0.014, L.white, red); } }
      if (!i) { const w = 0.19, h = 0.13; k.box(u0 - w, u0 + w, y - h, y + h, v + 0.014, v + 0.022, L.white, C('#f7f3e8')); k.box(u0 - w + 0.02, u0 + w - 0.02, y - h + 0.02, y + h - 0.02, v + 0.022, v + 0.024, L.white, C('#aaa79e')); k.box(u0 - 0.012, u0 + 0.012, y - 0.03, y + 0.1, v + 0.024, v + 0.026, L.white, C('#7d7a73')); for (const [q, c, d] of [[-0.06, '#e4e0d5', '#34312c'], [0.07, '#3a3732', '#2b2824']]) { k.box(u0 + q - 0.035, u0 + q + 0.035, y - 0.11, y - 0.01, v + 0.026, v + 0.028, L.white, C(c)); k.box(u0 + q - 0.022, u0 + q + 0.022, y - 0.01, y + 0.035, v + 0.026, v + 0.028, L.white, C('#d9d2c4')); k.box(u0 + q - 0.026, u0 + q + 0.026, y + 0.03, y + 0.05, v + 0.026, v + 0.029, L.white, C(d)); } }
      else note(u, y, 0.12, 0.085, ['#fff3b0', '#cfe3f5', '#f6cfc9', '#d3ebcb'][i % 4], 4); i++; }
  }
}
