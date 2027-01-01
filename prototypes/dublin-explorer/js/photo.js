// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// Rose and Jack, the heart of the game. Rose stands in the rain when one arrives. When Sophie gets her backpack back, there is an
// old photo in it that only Jack can have had: he must be in Dublin. Rose sits by the fire in the lounge from now on and hands over
// her notebook of 1965: three places, in any order. Every piece answers one question and opens the next. Rose and Jack are invented.
// Real: Nelson's Pillar as a meeting place, blown up at about 1.32 a.m. on 8 March 1966, nobody was hurt; the crowds round the stump
// in the days after; the street photographer Arthur Fields on O'Connell Bridge. Sources: evidence/door.md, iteration 103.
// S.photo = { n: number of pieces, got: { id: 1 }, seen: { id: 1 }, news: {}, rain: 1 talked to her, cap: 1 met the old man who is looking for a photo, told: { id: 1 } she knows, dance: 1 the last scene was there, pic: the second photo }.
import { Builder, C } from './builder.js';
import { egg, rod } from './green.js';
import { L } from './textures.js';
import { kit } from './pubs.js';
import { P } from './layout.js';

const [X, Z] = P.spire;
/** How the two look, wherever they turn up. */
export const ROSE = { look: { top: 'coat', topCol: '#4a5570', bottomCol: '#3a3a44', hair: 'long', hairCol: '#b3ada2', skin: '#ecc4ae', hat: 'none', wear: { glasses: true }, extra: ['bigscarf'], scarfCol: ['#c0202e', '#8e1320'], prop: null } }, JACK = { look: { top: 'coat', topCol: '#4b4238', bottomCol: '#33323a', hair: 'buzz', hairCol: '#d8d5cd', skin: '#e8b896', hat: 'cap', hatCol: '#5a5346', beard: true, prop: null } };
const FRANK = { look: { top: 'jacket', topCol: '#6a4a2c', hair: 'parted', hairCol: '#8b857a', skin: '#f0cdb2', hat: 'none', prop: 'bag', propCol: '#3a3230' } };
const PITCH = [131, -385], RAIN = [-763.6, -37.5], BRIDGE = [-9, 24], BENCH = [37, 437.5], STREET = [-43, 314], FIRE = { chair: [4.7, 5.72], yaw: Math.PI - 0.3, talk: [4.5, 4.6], board: [5.05, 3.65], u: 4.4 };
const COACH = { look: { top: 'hoodie', topCol: '#1e5fb0', bottomCol: '#22304a', hair: 'buzz', hairCol: '#6d675e', skin: '#edc2a4', hat: 'cap', hatCol: '#1e5fb0', prop: null } };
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
    extra: sheet('J. Nolan', 'from the book of a fishing boat, March 1966', 'Mon 7: “Jack\'s last day. He takes the ship on Tuesday night.”<br>Wed 9: “Jack is here again! He did not take the ship. He says nothing. He only looks at the sea.”<br>Thu 10: “Jack left today. America.”'), ask: 'What do we know now?', a: ["Jack didn't leave on Tuesday night. He stayed in Dublin.", "Jack didn't stayed in Dublin. He left on Monday.", 'Jack left on Tuesday night with Rose.'], no: 'Read what the fisherman wrote on Wednesday. And after DIDN\'T the verb has no -ed.', key: 'Jack did not take the ship that Tuesday night. He left two days later.',
    on: { spot: 'fisher', ask1: '📸 Ask the fisherman about Jack', hint: 'Somebody at the harbour must know Jack Nolan. Ask the fisherman!', title: 'The book of the boat', sub: 'Christy, at the harbour', face: '👨', who: 'john', body: 'm', say: "Jack Nolan? He was standing right here yesterday! My father had him on his boat, you know. Look, this is my father's old book. Read what he wrote in March 1966!", then: "“I told him about the book, and he couldn't speak for a minute. Then he asked me for the bus to Glendalough.”", also: t => t.trace('card') ? "“So it was you who wrote this card! Everybody in the harbour has read it. That's how I remembered him.”" : '' } },
  { id: 'glen', auto: 1, after: ['howth'], open: 'He did not take the ship! So where was Jack at eight?', how: 'Rose says: “We often went to Glendalough together.” Look there!', bar: 'To Glendalough: look for Jack', trip: 'glendalough', icon: '💐', title: 'Fresh flowers', sub: 'Sophie shows you a picture from Glendalough', face: '👩', say: 'I found these flowers on a bench at the lake. They were quite fresh! And there was a card.',
    extra: sheet('For Rose', 'Glendalough, yesterday', '“We often sat here. I have lived in Boston for about sixty years, and I still don\'t know your answer. Now I want to see the sun go down at the cliffs. Then I will fly home.<br>Jack”'), ask: 'What do we know about Jack now?', a: ['He has never forgotten Rose, and he still wants to know her answer.', 'He has never forgot Rose, and he still wants to know her answer.', 'He has got an answer from Rose, and now he is happy.'], no: 'Read the second sentence again. And: forget – forgot – FORGOTTEN.', key: 'Jack lives in Boston now, but he has never forgotten Rose. He wants to see the cliffs before he flies home.',
    on: { spot: 'cocoa', ask1: '💐 Look at the flowers on the bench', hint: 'Jack took the bus to this valley. Rose and he often sat by the Upper Lake. Look for their bench!', title: 'Flowers on an empty bench', sub: 'By the Upper Lake', face: '💐', who: 'zoey', body: 'f', say: 'There are fresh flowers on this empty bench! Somebody has left them here, and there is a card.', then: '“There is only one place in Ireland where everybody goes to watch the sun go down: the Cliffs of Moher.” You take a photo of the card for Rose and leave the flowers where they are.' } },
  { id: 'moher', auto: 1, after: ['glen'], open: 'Jack will fly home soon! Can we still find him?', how: 'It was on the card: where does he want to see the sun go down?', bar: 'To the cliffs: find Jack', trip: 'moher', icon: '📖', title: 'A page from a guest book', sub: 'Sophie found it at the cliffs', face: '👩', say: 'You will never believe this! I looked into the guest book at the cliffs. He was there this morning!',
    extra: sheet('Jack Nolan, Boston', 'this morning', '“On 8 March 1966 I stood on the south side of the Pillar, from eight until ten. There were hundreds of people. Rose didn\'t come. Now I have even lost our photo. I fly home tomorrow. Tonight at eight I will go to that place one last time.”'), ask: 'Rose was there from eight until ten, too! Why didn\'t they see each other?', a: ['They were waiting on different sides, and there were too many people.', 'They were waiting on different days, and there were too many people.', 'They waited on the same side, but it was too dark.'], no: 'Jack stood on the SOUTH side. And Rose saw hundreds of people, but not him.', key: 'Jack was there! He stood on the other side, and the crowd was between them. Tonight at eight he will be there again.',
    on: { spot: 'tower', ask1: '📖 Look into the guest book', hint: 'Jack wanted to see the sun go down here. There is a guest book at the old tower!', title: 'The guest book', sub: "At O'Brien's Tower", face: '👩', who: 'shauna', body: 'f', say: 'The guest book? Go on, have a look! An old man with a cap wrote in it this morning. He wrote for a long time, and then he only looked at the sea.', then: '“He asked me when the next bus leaves for Dublin. He didn\'t want to be late, he said. Not again!”' } },
  { id: 'end', after: ['moher'], open: 'Tonight at eight! Can we bring them together in time?', how: "Rose is at the Spire. Run to O'Connell Street!", bar: 'To the Spire, quickly!', who: 'rose', icon: '🕗', title: 'Rose', sub: "O'Connell Street, eight o'clock", face: '👵', say: "I got your message, and I ran! Well, I walked fast. But there are so many people. It's just like then. Is it true? Was he really there?", ask: 'Tell her!', a: ['Yes! He was waiting for you on the other side all the time.', 'Yes! He is waited for you on the other side all the time.', 'Yes! He was wait for you on the other side all the time.'], no: 'It went on for two hours: he WAS WAITING.', key: 'Rose and Jack have found each other, about sixty years late.' },
];
/** The traces: places of the city that remember the two. Nobody has to follow them, but each one brings the next day trip closer,
 *  needs something from the one before, and comes back on the last evening. at = the room and who is asked there; door = the way. */
export const TRACES = [
  { id: 'cafe', after: t => t.has('rose'), at: ['bewleys', 'order'], ask1: "☕ Ask about Rose Kelly", icon: '☕', bar: "Bewley's: who remembers Rose?", name: "Bewley's Café", place: "Bewley's Café", write: "Bewley's. I work here until six. Every Thursday J. sits at table seven.", title: 'The old order book', sub: "Bewley's Café", face: '👩', who: 'louise',
    say: 'Rose Kelly? My grandmother worked here with her! We still have their old order book. Look, this is from 1965. It says the same thing every Thursday!', extra: sheet('Table 7', 'Thursdays, 1965', '“J. N.: a pot of tea and two cherry buns. He eats one. He leaves the other one on the plate for Rose, every week!<br>At six o\'clock they go dancing at O\'Donoghue\'s, of course.”'),
    ask: 'Where could somebody still remember Jack?', a: ['In the pub where they used to dance.', 'In the pub where they used to danced.', 'In the pub where they use to dancing.'], no: 'Was man früher immer getan hat: USED TO + the simple form, “dance”.', then: '“O\'Donoghue\'s is still there, near St Stephen\'s Green. Say hello to Rose from us!”', key: 'Rose worked at Bewley\'s. Every Thursday Jack left a cherry bun on the plate for her. At six they went dancing at O\'Donoghue\'s.' },
  { id: 'dance', after: t => t.trace('cafe'), at: ['odon', 'order'], ask1: '🧢 Ask about Jack', icon: '💃', bar: "O'Donoghue's: who remembers Jack?", name: "O'Donoghue's", title: 'Dancing on Thursdays', sub: "O'Donoghue's pub", face: '👨', body: 'm',
    say: "An old man with a cap? He was here on Thursday. He told me that he used to dance here with a girl called Rose. But is that your Jack? Tell me: what did he always leave on the plate for her?", ask: 'You have read it somewhere. What do you say?', a: ['A cherry bun.', 'A red rose.', 'A love letter.'], no: 'It was in the old order book at Bewley\'s. You can look at your 📒 notes.', then: '“Then it\'s really him! He once wrote a song for her, in a green book. But he gave the book to a street musician many years ago. He would love to hear that song again.”', key: 'Jack was at O\'Donoghue\'s on Thursday. He once wrote a song for Rose in a green book, and gave the book to a street musician.' },
  { id: 'letter', after: t => t.has('rose') && t.n > 2, nora: 1, go: 'chat:nora', icon: '💌', bar: 'Nora has found a very old letter', name: '✉️ Nora', title: 'About sixty years late', sub: 'Nora, the postwoman', face: '👩‍🦰',
    say: "Wait a minute! Look what was behind an old cupboard at the post office. It's about sixty years late! There is no house number on it, and nobody knows who it is for.", extra: sheet('To Miss R. K.', 'at the café with the flowers in the windows, Dublin', 'From J. N., America, May 1966'),
    ask: 'Who is it for? What do you tell Nora?', a: ['It must be for Rose Kelly! I know her.', "It mustn't be for Rose Kelly! I know her.", "It can't be for Rose Kelly! I know her."], no: 'Es muss für sie sein = it MUST be. “Mustn\'t” = darf nicht, “can\'t be” = kann nicht sein.', then: '“Really? Then please bring it to her! That\'s why I love this job. Behind every letter there is somebody who is waiting. I\'ve got six more in my bag, by the way …”', key: 'Nora has found a letter from J. N. to Rose, from May 1966. It never arrived. Rose has to read it!' },
  { id: 'post', after: t => t.trace('letter') && t.S.told.letter, at: ['gpo', 'stamp'], ask1: '💌 Ask about Jack Nolan', icon: '📮', bar: 'The GPO: ask for Jack Nolan', name: 'The GPO', title: 'Every Christmas', sub: 'The General Post Office', face: '👩',
    say: "Jack Nolan from America? Of course I know him! He rings us every Christmas and asks: “Is there a letter from Rose Kelly?” And last week he stood right here. I had to say no again.", ask: 'You have got an idea. What do you say?', a: ['If Rose writes to him, could you give him the letter?', 'If Rose will write to him, could you give him the letter?', 'If Rose would write to him, could you give him the letter?'], no: 'No WILL and no WOULD after IF: if Rose WRITES.', then: '“Of course! I\'ll keep it right here beside me. And when he comes, I can say yes for the first time.”', key: 'Jack asks for a letter from Rose at the GPO every year. If she writes one now, he will get it there.' },
  { id: 'card', after: t => (t.has('bridge') || t.has('bench')) && !t.has('howth'), go: 'trace:card', ask1: '📮 Write to the harbour in Howth', icon: '📮', bar: 'Write a card to the harbour in Howth', name: 'The green post box', title: 'Who knows Jack Nolan?', sub: 'A card to the harbour in Howth', face: '👩', who: 'zoey',
    say: "Jack wants to see the old harbour again, so somebody in Howth must know him! Let's send them a card. They can hang it on the wall for everybody.", ask: 'What do you write?', a: ['Dear fishermen, do any of you know a man called Jack Nolan?', 'Dear fishermen, knows any of you a man called Jack Nolan?', 'Dear fishermen, do any of you knows a man called Jack Nolan?'], no: 'A question with DO, and then the simple form: DO any of you KNOW …?', then: '“Perfect! And now the address: The Harbour, Howth. The postwoman will know where that is.”', key: 'You sent a card to the harbour in Howth: “Do any of you know a man called Jack Nolan?”' },
  { id: 'glass', after: t => t.trace('dance'), at: ['brazen', 'order'], ask1: '🥤 Ask about the two glasses', icon: '🥤', bar: 'The Brazen Head: two glasses on one table', name: 'The Brazen Head', title: 'Two glasses, one guest', sub: 'The Brazen Head', face: '👩', who: 'robyn',
    say: 'An old man with a cap? He was here every evening this week! He always orders two red lemonades, but he only drinks one of them.', ask: 'How strange! What do you ask?', a: ['Who is the other one for?', 'For who the other one is?', 'Who does the other one for?'], no: 'A question with IS: WHO IS the other one FOR? “For” goes to the end.', then: '“I asked him the same thing. He said: it is for Rose. She is only a little late.”', key: 'In the Brazen Head Jack always ordered two red lemonades. One of them was for Rose.' },
  { id: 'team', after: t => t.trace('dance'), go: 'chat:photo-coach', icon: '🏑', bar: 'Croke Park: Coach Mick knows a J. Nolan', name: 'Croke Park', title: 'Number seven', sub: 'Coach Mick, Croke Park', face: '🧑‍🏫', body: 'm', who: 'patrick',
    say: "Jack Nolan? Come here and look at this! This is our team photo from 1965. He was the fastest man we ever had. But on Thursdays he always left training early, and nobody knew why!", extra: sheet('On the back of the photo', 'Croke Park, 1965', '“J. Nolan, number 7. We won by one point, and it was his! But he didn\'t come to the party. He left his medal on the bench.”'),
    ask: 'You know why! What do you tell him?', a: ['He had to be on time. At six he went dancing with Rose!', 'He must be on time. At six he went dancing with Rose!', 'He had to work in the café every Thursday at six!'], no: 'It was in the old order book at Bewley\'s: what did the two do at six? And: er musste = he HAD TO.', then: '“So that was it! About sixty years later, and now we know. Look, his medal was in our glass case all this time. Take it, and give it back to him!”', key: 'Jack played hurling and won a final with his team in 1965, but he forgot his medal: he was late for the dance with Rose. Now you have got the medal!' },
  { id: 'ship', after: t => t.has('howth'), go: 'trace:ship', tour: 't16', icon: '🚢', bar: 'The Famine Memorial: ask Emily about Jack', name: 'The Famine Memorial', title: 'The next ship', sub: 'Emily, at the Famine Memorial', face: '👩', who: 'sarah',
    say: "You helped me, so I want to tell you something. A few days ago an old man with a cap stood here beside me. He looked at the statues for a long time. Then he said: They had no choice. I had one, and I have thought about it every day.",
    ask: 'What did Jack mean?', a: ['If he had stayed, he would have met Rose again.', 'If he would have stayed, he had met Rose again.', 'If he had stayed, he will meet Rose again.'], no: 'It is too late to change it: IF + HAD stayed, he WOULD HAVE met …', then: '“Yes, I think so, too. Then he looked at the river and smiled. He said: The next ship goes without me. I hope you find him!”', key: 'Jack told Emily at the Famine Memorial that he has thought about his choice every day. And he said: “The next ship goes without me.”' },
];
/** Jack is in the city, too, and always one door ahead. door = where he goes in, said = what they say about him in there, clue = for the notebook. */
export const SEEN = [
  { door: 'eason', name: 'the bookshop', said: 'An old man with a cap? He bought some writing paper, and then he left by the other door.', clue: 'In the bookshop he bought writing paper.' },
  { door: 'bewleys', name: "Bewley's", said: 'An old man with a cap? He only looked at table seven, and then he left by the back door.', clue: "At Bewley's he only looked at table seven." },
  { door: 'auld', name: 'the Auld Dubliner', said: 'An old man with a cap? He listened to the music for a minute. Then he looked at his watch and ran out!', clue: 'In the Auld Dubliner he listened to the music.' },
];
/** Whoever takes one a part of the way has seen him, too, and sends one after him. Each of them only once. */
export const SPOTTED = {
  bike: { icon: '🚲', said: 'An old man with a cap? He has just walked past! He was in a hurry. Get on, and you might still catch him.', clue: 'The man at the bike station saw him. He was in a hurry.' },
  luas: { icon: '🚊', said: 'An old man with a cap? He took the tram before this one. He told me that there were real trams here when he was young.', clue: 'He took the Luas and talked about the old trams.' },
  pony: { icon: '🐴', said: 'An old man with a cap gave her an apple this morning. He said that his father had a pony just like her, in Howth.', clue: 'He gave Duchess an apple. His father had a pony like her, in Howth.' },
};
/** A bunch of flowers in paper, lying down, with a small card. */
function flowers(b) {
  const paper = C('#efe3c8', 0.2), green = C('#3f6b38'), red = C('#b3202c', 0.2), white = C('#f4efe6', 0.2), pink = C('#d98a9a', 0.2); for (let i = 0; i < 9; i++) { const t = i / 8; egg(b, [0, 0.05 + t * 0.045, -0.2 + t * 0.24], [0.022 + t * 0.07, 0.022 + t * 0.045, 0.03], paper, L.white, 12, 8); }
  for (let i = 0; i < 17; i++) { const a = i * 2.4, q = Math.sqrt(i / 17) * 0.105, x = Math.cos(a) * q, y = 0.1 + Math.sin(a) * q * 0.62, z = 0.12 + (i % 3) * 0.02, c = [red, white, red, pink][i % 4]; egg(b, [x, y, z], [0.031, 0.031, 0.027], c, L.white, 10, 7); egg(b, [x * 0.97, y, z + 0.02], [0.013, 0.013, 0.012], i % 4 === 1 ? C('#e0b040') : C('#7a1420'), L.white, 7, 5); if (i % 2) egg(b, [x * 1.25, y - 0.01, z - 0.05], [0.03, 0.012, 0.045], green, L.white, 8, 6); }
  for (let i = 0; i < 6; i++) rod(b, [(i - 2.5) * 0.008, 0.045, -0.2], [(i - 2.5) * 0.016, 0.04, -0.33 - (i % 2) * 0.03], 0.0045, green, 5); b.block(0.17, 0.02, 0.06, 0.04, 0.012, 0.02, 0.5, L.white, C('#fffaf0'));
}
/** An open book on a stand. */
function book(b) {
  const wood = C('#6d4a2c', 0.2), W = C('#fbf5e4'), ink = C('#3b4a78'); b.cyl(0, 0, 0, 0.98, 0.04, 0.05, 12, L.wood, wood); b.cyl(0, 0, 0, 0.05, 0.2, 0.22, 18, L.wood, wood);
  const at = (x, v, h) => [x, 1.03 + v * 0.45 + h * 0.9, -v * 0.9 + h * 0.45], face = (x0, x1, v0, v1, h, c, l = L.white, bow = 0) => b.quad(at(x0, v0, h), at(x1, v0, h + bow), at(x1, v1, h + bow), at(x0, v1, h), [[0, 1], [1, 1], [1, 0], [0, 0]], l, c);
  face(-0.33, 0.33, -0.23, 0.23, 0, wood, L.wood); face(-0.33, 0.33, 0.23, -0.23, -0.03, wood, L.wood); b.block(0, 0.24, 0.66, 0.05, 0.93, 0.975, 0, L.wood, wood); face(-0.29, 0.29, -0.2, 0.2, 0.01, C('#7a2f2f', 0.2)); face(-0.27, 0, -0.185, 0.185, 0.028, W, L.white, -0.012); face(0, 0.27, -0.185, 0.185, 0.016, W, L.white, 0.012);
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) face(s < 0 ? -0.245 : 0.03, (s < 0 ? -0.03 : 0.245) - (i % 3) * 0.03, 0.135 - i * 0.045, 0.142 - i * 0.045, 0.034, ink);
}
/** Rose and the big quiz: why she asks, and what she says afterwards (best first). Her own questions come when one knows the facts. */
export const ASKS = {
  why: "I was born in Dublin, but for years I've only seen my own street. And you have walked through the whole city! Sit down and tell me about it. I'll ask, and you answer.",
  end: ["You know my city better than I do! Jack would like you.", "Not bad at all! The rest you can learn by walking, just like me.", "Never mind, love. I've had eighty years to learn it. Have another look at your notebook!"],
  more: [['pillar', { q: "When was Nelson's Pillar blown up?", a: ['In May 1916', 'In June 1922', 'In March 1966', 'In July 1985'], c: 2 }], ['bridge', { q: "What did Arthur Fields do on O'Connell Bridge for about fifty years?", a: ['He took photos of people who walked past.', 'He sold flowers.', 'He played the fiddle.', 'He looked after the boats.'], c: 0 }]] };
const LAST = PIECES.length, ALL = PIECES.map(p => p.id), WAS = ['found', 'pillar', 'bridge', 'rose', 'howth', 'glen', 'moher', 'end'];
/** What Rose says by the fire when she hears about a piece. */
const REACT = {
  clover: 'A golden shamrock! My mother always said: they bring lost people home. Find some more, love! If Jack really comes back, we will hang them all up at the Pillar.',
  cafe: 'The cherry buns! One day I forgot to say thank you. The next Thursday there was a note on the plate: “This bun is not free. It costs one dance.” … And so it all began.',
  dance: 'He can\'t dance, you know. He stood on my feet all evening. But he wrote a song for me? He never told me that the book was gone …',
  glass: 'Two red lemonades! We could only pay for one then, so we had one glass and two straws. … Every evening? Oh, Jack!',
  letter: 'For me? After all these years? … “Dear Rose, America is big and loud. That evening at the Pillar …” Oh no, the ink has run. I can\'t read it! “… Please write to me. I will ask at the post office in O\'Connell Street, every year.” Every year! Please go to the GPO, love, and ask for him!',
  post: 'Every Christmas? … Give me a pen, love. No, don\'t look! Well, all right. It\'s only four words: “Ask me in person.” Nora can take it to the post office tonight.',
  wall: 'Oh no, you have seen that? That was Jack, with his knife! A guard caught us, and Jack had to bring him fresh fish for a month. … So it is still there. It is older than most of the pubs look!',
  card: 'To the harbour? Oh, that is clever! Everybody knew him there. He could never walk past the boats without a story.',
  team: 'The winning point? He never told me! He came to the dance with mud on his knees, and he said: I fell off my bike. … And I believed him!',
  ship: 'Every day? … So have I, love. Every single day. But the next ship goes without him? Then he doesn\'t want to go back!',
  song: 'He sang it to me on the bridge, in the rain. He sang it terribly! I laughed so much that I cried. … I thought nobody else in the world knew that song.',
  pillar: 'Nobody was hurt, thank God. But our meeting place was gone. There were hundreds of people that evening, and I was only looking for one.',
  bridge: 'He is looking for the photo? … So he kept it. All these years, he kept it.',
  bench: 'Jack always lost things, you know. Once he even lost a boat! … He still sits on our bench, then.',
  howth: 'He didn\'t take the ship? But then … I was angry with him for about sixty years. Sixty years! And he was still here.',
  glen: 'Flowers! We had one sandwich and one umbrella, and it was the best day of my life.',
};
/** Not a piece, but she wants to hear about it: the evening in the pub (js/friends.js). */
const TUNE = { id: 'song', key: 'Saoirse played an old song in a pub. J. N. from Howth wrote it in 1965 for R., and an old man with a cap had tears in his eyes.' };
const CLOVER = { id: 'clover', key: 'I have found a golden shamrock in the city.' };
const WALL = { id: 'wall', key: 'On an old wall in Temple Bar somebody has scratched: R. K. + J. N. 1965.' };
/** What one can read of the notebook before everything is found. */
const page = l => `<div style="background:#f3ead2;border-left:10px solid #7a2f2f;border-radius:4px;padding:14px 16px;margin:12px 0;color:#2c3a6a;font-family:Fraunces,Georgia,serif;line-height:1.5"><b>Rose Kelly, 1965</b><br><span style="font-size:14px">Our places</span>${l.map(([p, got]) => `<p style="margin:8px 0 0${got ? ';opacity:.55' : ''}">${got ? '✓' : '○'} ${p.write}</p>`).join('')}</div>`;

/** One dance: the last scene at the Spire. Who comes, when (P = OldPhoto, n = numbers of game.js), and what they say. */
const GUESTS = [
  { id: 'sophie', say: "If I hadn't lost my backpack, none of us would be here!", body: 'f' },
  { id: 'saoirse', body: 'f' },
  { id: 'byrne', say: 'For once, nobody has lost anything. What a quiet evening!', body: 'm' },
  { id: 'frank', body: 'm' },
  { id: 'nora', when: P => P.trace('letter') || (P.ui.S().post?.done || 0) > 0, say: 'Now that is what I call a special delivery!', body: 'f' },
  { id: 'coach', when: P => P.trace('team'), say: "Look at number seven! He's still the fastest man we ever had.", body: 'm' },
  { id: 'emily', when: P => P.trace('ship'), say: 'So the ship has left without him. Good!', body: 'f' },
  { id: 'waitress', when: P => P.trace('cafe'), say: 'Table seven is yours every Thursday now. And the cherry buns are free!', body: 'f', look: { top: 'cardigan', topCol: '#7a2430', bottom: 'trousers', bottomCol: '#26262c', hair: 'ponytail', hairCol: '#8a5a30', skin: '#efc9ad', hat: 'none', prop: null } },
  { id: 'clerk', when: P => P.trace('post'), say: 'Every year I had to say no to him. Now look at that smile!', body: 'f', look: { top: 'jacket', topCol: '#1f5a3a', bottom: 'trousers', bottomCol: '#2b2f3a', hair: 'long', hairCol: '#4a3424', skin: '#e6b998', hat: 'none', prop: null } },
  { id: 'tadhg', when: P => P.ui.S().friends?.tadhg?.n > 0, say: "I have known the sea for fifty years. But I've never seen two people as happy as these two.", body: 'm' },
  { id: 'jodie', when: P => !!P.ui.S().pony?.end, say: 'Duchess wanted to come, too. But she would have eaten all the flowers!', body: 'f', look: { top: 'jacket', topCol: '#3f5a3a', bottom: 'trousers', bottomCol: '#6d5a40', hair: 'pony', hairCol: '#8a4a24', skin: '#f3d1b8', hat: 'none' } },
  { id: 'zuzia', when: P => P.ui.S().friends?.zuzia?.n > 0, say: "I'm going to write a song about this. I already have the first line!", body: 'f' },
];
const SAY = {
  jack: 'One cherry bun, one dance. Those are the rules, Rose Kelly!', rose: 'All right, Jack Nolan. But mind my feet this time!', girl: 'Did somebody say dance? I know an old song about a girl called Rose!',
  look: 'Look around, love. You only wanted to help a girl with a backpack. And now look who is here. They have all come because of you.', join: "Then don't just stand there. Come and dance with us!", photo: "Don't move, everybody! This one is for my wall.", gift: "For us? You shouldn't have! It will stand in our first kitchen.",
};
const SPOT = [X + 2.2, Z + 7.5], RING = 3.5; // on the island in the middle of the street, away from the cars on both sides
/** The poles for the lights, and how the strings hang between them: [x, z] to [x, z]. */
const POLE = [3.1, 5.4], corner = ([a, b]) => { const c = Math.cos(0.29), s = Math.sin(0.29); return [a * POLE[0] * c + b * POLE[1] * s, b * POLE[1] * c - a * POLE[0] * s]; }, // turned like O'Connell Street
   STRINGS = [[[-1, -1], [1, 1]], [[-1, 1], [1, -1]], [[-1, -1], [1, -1]], [[-1, -1], [-1, 1]], [[1, -1], [1, 1]]], along = ([a, b], t) => { const [x, z] = corner([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); return [x, 4.4 - Math.sin(t * Math.PI) * 0.55, z]; };
/** on = the scene is running. ui.cast(id) = a figure of the game to copy the clothes from, ui.make(look) = a new figure. */
class Party {
  constructor(P) { this.P = P; this.on = null; }
  get ui() { return this.P.ui; }
  figures() { return this.on ? this.on.all : []; }
  /** Everybody takes their place round the two; the player stands in front of the Spire. */
  begin() {
    if (this.on) return; const { ui, P } = this; ui.S().target = null; ui.evening(); ui.dark(() => {
      const g = { all: [], t: 0, step: 0, wait: 1.2, turn: 0 }, one = (id, look, x, z) => { const c = ui.make(look); c.uid = 13900 + g.all.length; c.pos = [x, ui.ground(x, z), z]; c.id = id; c.yaw = c.pFace = Math.atan2(SPOT[0] - x, SPOT[1] - z); c.far = 9; c.play('idle', 0.01); g.all.push(c); return c; };
      g.jack = one('jack', { ...JACK.look, body: 'm' }, SPOT[0] - 0.45, SPOT[1]); g.rose = one('rose', { ...ROSE.look, body: 'f' }, SPOT[0] + 0.45, SPOT[1]);
      const list = GUESTS.filter(w => !w.when || w.when(P)), more = ui.helped().slice(0, Math.max(0, 12 - list.length)), all = [...list, ...more.map(c => ({ id: 'guest', look: { ...c.look, body: c.look.body || c.tour?.look } }))], n = all.length;
      all.forEach((w, i) => { const k = i % 2 ? (i + 1) / 2 : -i / 2, a = Math.PI + k * Math.min(0.52, 3.9 / n), c = one(w.id, w.look ? { body: w.body, ...w.look } : ui.cast(w.id), SPOT[0] + Math.sin(a) * (RING + (i % 3) * 0.2), SPOT[1] + Math.cos(a) * (RING + (i % 3) * 0.2)); c.say1 = w.say; c.body1 = w.body; if (w.id === 'saoirse') { c.look.prop = 'fiddle'; c.applyLook(); g.girl = c; } if (w.id === 'frank') g.frank = c; });
      g.talk = g.all.filter(c => c.say1); g.all.forEach((c, i) => c.pNext = 2 + i * 0.7); this.on = g; ui.stage(); ui.sound.still = true; ui.place(SPOT[0], SPOT[1] + 4.4, Math.PI); ui.toast(ui.luck().n ? `💃 Everybody you have helped is here. And look up: your ${ui.luck().n === 1 ? 'golden shamrock hangs' : `${ui.luck().n} golden shamrocks hang`} over the street!` : '💃 Everybody you have helped is here.', 5200);
    });
  }
  over() { if (!this.on) return; this.on = null; this.ui.sound.still = false; this.ui.stage(); }
  /** One after the other: the next one only speaks when the last one has finished. */
  tell(c, text, body) { const g = this.on; g.bubble = { ch: c, text }; g.wait = Math.max(2.6, text.length * 0.075); g.said = true; this.ui.say(text, { body, only: true }); }
  bubbles() { const b = this.on?.bubble; return b ? [b] : []; }
  /** In the bar of the sounds: their song, as long as they dance. */
  get tune() { const g = this.on; return g && g.music ? { name: 'parting', x: g.girl.pos[0], z: g.girl.pos[2] } : null; }
  update(dt, player, open) {
    const g = this.on; if (!g) return; const { ui } = this, p = player.pos; dt = Math.min(dt, 0.1); if (Math.hypot(p[0] - SPOT[0], p[2] - SPOT[1]) > 26) return this.over();
    g.t += dt; const [X0, Z0] = SPOT; if (g.still) ui.front(); if (g.music && !g.still) g.turn += dt * 0.55;
    for (const [c, s] of [[g.jack, -1], [g.rose, 1]]) { // arm in arm: hands meet in the middle, small steps round each other
      if (g.still) { c.pos[0] = X0 + s * 0.36; c.pos[2] = Z0; c.yaw = -s * 0.12; c.grip = null; c.play('idle', 0.3); } else { c.pos[0] = X0 + Math.cos(g.turn) * 0.43 * s; c.pos[2] = Z0 + Math.sin(g.turn) * 0.43 * s; c.yaw = Math.atan2(X0 - c.pos[0], Z0 - c.pos[2]); c.grip = g.music ? { r: [-0.2, 1.2, 0.4], l: [0.2, 1.2, 0.4] } : null; c.play(g.music ? 'walk' : 'idle', 0.3); c.speedMul = g.music ? 0.45 : 1; c.tilt = g.music ? [0, 0.05 * Math.sin(g.t * 2.6)] : null; } c.pos[1] = ui.ground(c.pos[0], c.pos[2]);
    }
    for (const c of g.all) {
      c.far = Math.hypot(c.pos[0] - p[0], c.pos[2] - p[2]); if (c !== g.jack && c !== g.rose) { if (c !== g.girl && !c.look.prop) { c.pNext -= dt; if (c.pNext < 0) { c.pNext = 5 + (c.uid % 4); c.pDeed = g.music && c.uid % 3 ? 'dance' : 'wave'; c.pLeft = c.pDeed === 'dance' ? 3.4 : 1.8; } c.pLeft = (c.pLeft || 0) - dt; } c.play(g.bubble?.ch === c ? 'talk' : c.pLeft > 0 && !g.still ? c.pDeed : 'idle', 0.3); const to = g.still ? Math.atan2(X0 - c.pos[0], Z0 + 6 - c.pos[2]) : c.pFace; c.yaw += Math.atan2(Math.sin(to - c.yaw), Math.cos(to - c.yaw)) * Math.min(1, dt * 4); } c.update(dt);
    }
    if (open) return; if (g.asked) { g.asked = false; g.wait = 0.4; } g.wait -= dt; if (g.wait > 0 || g.said && ui.talking() && g.wait > -9) return; g.bubble = null; g.said = false; const k = g.step++;
    if (k === 0) return this.tell(g.jack, SAY.jack, 'm'); if (k === 1) return this.tell(g.rose, SAY.rose, 'f'); if (k === 2) return this.tell(g.girl, SAY.girl, 'f');
    if (k === 3) { g.music = true; g.wait = 5; return ui.toast('🎻 Saoirse plays. About sixty years late, they dance.', 4600); }
    const c = g.talk[k - 4]; if (c) { this.tell(c, c.say1, c.body1); g.wait += 0.8; return; } const m = k - 4 - g.talk.length;
    if (m === 0) return this.ask(); if (m === 1 && !g.given) { g.given = true; if (this.present) { g.step--; return this.give(); } } if (m === 1) return this.tell(g.rose, SAY.join, 'f');
    if (m === 2) { g.wait = 6.5; ui.dance(); return; } if (m === 3) return this.tell(g.frank, SAY.photo, 'm');
    if (m === 4) { g.still = true; { const l = g.all.filter(c => c !== g.jack && c !== g.rose), half = (l.length - 1) / 2; l.sort((q, r) => q.pos[0] - r.pos[0]).forEach((c, i) => { c.pos[0] = X0 + 0.35 + (i - half) * 0.56; c.pos[2] = Z0 - 0.95 - (i % 2) * 0.75; c.pos[1] = ui.ground(c.pos[0], c.pos[2]); }); } // closer together for the picture
      g.wait = 1.4; ui.place(X0 + 1.25, Z0 + 0.35, 0, true); return; }
    if (m === 5) { g.wait = 1e9; ui.snap(src => this.done(src)); }
  }
  ask() { this.on.asked = true; this.ui.quiz({ icon: '💃', title: 'One dance', sub: 'Rose and Jack are smiling at you', face: '👵', mute: 1, key: 'photo-dance', say: SAY.look, ask: 'What do you say to the two?', a: ["I'm so happy for you both!", "I'm so lucky for you both!", 'I feel me so happy for you both!'], no: 'Ich freue mich für euch = I\'m HAPPY for you. “Lucky” means: Glück gehabt.' }, () => this.ui.closeModal()); }
  /** Something nice from a shop that is still in one's bag. */
  get present() { const l = this.ui.S().gifts; return !this.P.S.gift && l?.length ? l[l.length - 1] : null; }
  give() {
    const { ui, P } = this, [icon, name] = this.present; this.on.asked = true; ui.quiz({ icon: '🎁', title: 'Something in your bag', sub: `You have still got ${name}`, face: icon, mute: 1, key: 'photo-gift', say: `You bought ${name} in the city. What a good present for Rose and Jack!`, ask: 'What do you say when you give it to them?', a: ["This is for you both. I hope you'll like it!", 'This is for you both. I hope it likes you!', 'This is for you both. I hope you become it!'], no: 'Ich hoffe, es gefällt euch = I hope YOU\'LL LIKE IT. You like the present, it cannot like you.' }, () => { P.S.gift = this.present; ui.addPoints(ui.tune.points_trace); ui.save(); ui.closeModal(); this.tell(this.on.rose, SAY.gift, 'f'); });
  }
  /** Lights between four poles, and every golden shamrock one has found. */
  draw(r, clover) {
    if (!this.on) return; const M = this.lights ||= (() => { const b = new Builder(); b.at(0, 0); const pole = C('#1e3a2c', 0.4), warm = C('#ffd27a', 1); for (const a of [-1, 1]) for (const q of [-1, 1]) { const [x, z] = corner([a, q]); b.cyl(x, z, 0, 4.4, 0.035, 0.05, 10, L.white, pole); egg(b, [x, 4.45, z], [0.08, 0.08, 0.08], C('#d9a441', 0.8), L.white, 10, 7); } for (const s of STRINGS) for (let i = 0; i < 22; i++) { const p = along(s, i / 22), q = along(s, (i + 1) / 22); rod(b, p, q, 0.008, C('#22252a'), 4); if (i % 2) egg(b, [p[0], p[1] - 0.06, p[2]], [0.04, 0.055, 0.04], warm, L.white, 8, 6); } return b.finish(r)[0]; })(), y = this.ui.ground(...SPOT);
    const m = this.mat ||= new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), put = (x, h, z, c, s, k) => { m[0] = m[10] = c * k; m[2] = -s * k; m[8] = s * k; m[5] = k; m[12] = SPOT[0] + x; m[13] = y + h; m[14] = SPOT[1] + z; }; put(0, 0, 0, 1, 0, 1); r.drawMesh(M, m);
    const n = this.ui.luck().n; for (let i = 0; i < n; i++) { const s = STRINGS[i % STRINGS.length], k = Math.ceil(n / STRINGS.length), p = along(s, (Math.floor(i / STRINGS.length) + 0.7) / (k + 0.4)), a = Math.sin(this.on.t * 0.9 + i) * 0.5; put(p[0], p[1] - 0.52, p[2], Math.cos(a), Math.sin(a), 1.25); r.drawMesh(clover, m); }
  }
  /** The new photo beside the old one. */
  done(src) {
    const { ui, P } = this, first = !P.S.dance; P.S.dance = 1; if (src) P.S.pic = src; if (first) ui.addPoints(ui.tune.points_piece); ui.save(); ui.sound.play('cheer', 0.6); const bye = !!ui.S().bye, who = this.on ? this.on.all.length + 1 : 0;
    ui.openModal(`${ui.head('📷', 'The second photo', first ? `+${ui.tune.points_piece} points` : 'Rose and Jack')}<div class="body">${pair(P.S.pic)}<div class="tour"><div class="av">👴</div><div class="bubble"><span>${ui.esc(CLOSE)}</span></div></div>${who ? `<p><b>${who} people are in this picture, and one of them is you.</b></p>` : ''}<p class="small">You can find both photos in your 📒 notes.</p><div class="btnrow"><button class="btn" id="dnGo">${bye ? 'Good night, Rose and Jack' : '🌙 Tell Sophie in the lounge'}</button><button class="btn sec" data-close>Stay a little longer</button></div></div>`, c => c.querySelector('#dnGo').onclick = () => { ui.closeModal(); this.over(); if (!bye) ui.thread(); });
    if (this.on) { this.on.still = false; this.on.wait = 1e9; }
  }
}
const CLOSE = '“Two photos in sixty years. Now I have to take better care of them!”';
const pair = pic => `<div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center;align-items:flex-end;margin-bottom:12px"><div style="flex:1;min-width:150px;max-width:230px;text-align:center">${FRONT}<b>1966</b></div>${/^data:image\/jpeg;base64,[\w+/=]+$/.test(pic || '') ? `<div style="flex:2;min-width:220px;max-width:400px;text-align:center"><img src="${pic}" alt="A new photo: Rose, Jack, you and everybody you have helped in front of the Spire" style="width:100%;display:block;border:10px solid #f7f3e8;border-radius:3px;box-shadow:0 3px 12px #0005"><b>Today</b></div>` : ''}</div>`;

export class OldPhoto {
  constructor() {
    const me = this, one = (id, who, icon, body, face, look, shown, place) => ({ id: 'photo-' + id, quay: 'photo', pack: 'way', who, icon, body, look, pos: [0, 60], info: 'Rose and Jack', open: () => me.meet(id), isDone: () => id === 'rose' && !me.S.rain && !me.has('found') || id === 'cap' && !me.S.cap || id === 'jack' && me.has('end') && !me.S.dance ? false : me.piece(id) === undefined, shown, place });
    this.t = 1; this.party = new Party(this); this.garda = one('byrne', 'Garda Byrne', '👮', 'm', '👮', {}, () => me.ui.numbers().mission, () => BENCH);
    this.list = [one('frank', 'Frank', '📷', 'm', '👨', FRANK.look, () => me.has('rose'), () => BRIDGE), one('rose', 'Rose', '🧣', 'f', '👵', ROSE.look, () => !me.party.on && (!me.has('found') || me.has('moher')), () => me.has('moher') ? [X - 1, Z - 8] : RAIN), one('jack', 'Jack Nolan', '👴', 'm', '👴', JACK.look, () => !me.party.on && me.has('moher'), () => me.has('end') ? [X + 0.2, Z - 8] : [X + 1, Z + 9]), one('coach', 'Coach Mick', '🏑', 'm', '🧑‍🏫', COACH.look, () => !!me.trace('team') || me.paths.some(p => p.id === 'team'), () => PITCH), { ...one('seen', 'An old man', '🧢', 'm', '👴', JACK.look, () => !!me.ahead, () => me.ahead?.from || [0, 60]), mate: 1, still: 1, isDone: () => true }, one('cap', 'An old man', '🧢', 'm', '👴', JACK.look, () => !me.has('found') && me.ui.S().mission === 3, () => STREET), this.garda];
  }
  cast() { return this.list; }
  /** Saved games from before the new beginning only know a number: what one had found then is still found. */
  get S() {
    const S = this.ui.S(), s = S.photo = S.photo || { n: 0, seen: {}, news: {} }; if (s.got) return s; const k = s.n >= WAS.length ? LAST : s.n; s.got = {}; s.told = {}; for (const id of WAS.slice(0, k)) s.got[id] = 1;
    if (s.n >= 5) for (const id of ['pillar', 'bridge', 'bench', 'rose']) s.got[id] = 1; if (s.n) s.rain = 1; Object.assign(s.told, s.got); s.n = Object.keys(s.got).length; return s;
  }
  /** What one has found out since the morning; clear = the day is over. */
  news(clear) { const l = [...PIECES, ...TRACES].filter(p => this.S.today?.includes(p.id)).map(p => p.key); if (clear) delete this.S.today; return l; }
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
  /** Has this trace been followed? */
  trace(id) { return !!this.S.tr?.[id]; }
  /** How many there are: the card to Howth only if it was written in time. */
  get allTraces() { return TRACES.length - (this.has('howth') && !this.trace('card') ? 1 : 0); }
  get traced() { return TRACES.filter(p => this.trace(p.id)).length; }
  /** The traces one can follow now. */
  get paths() { return this.has('end') ? [] : TRACES.filter(p => !this.trace(p.id) && p.after(this)); }
  /** Somebody in a room knows something: the trace that waits at this spot. */
  at(room, spot) { const p = this.out(room); return p?.on.spot === spot ? p.on.p ||= { ...p, ...p.on, trip: p.trip } : this.paths.find(p => p.at?.[0] === room && p.at[1] === spot); }
  /** The piece that is waiting on this day trip. Whoever goes home without it hears about it from Sophie. */
  out(room) { return this.now.find(p => p.on && p.trip === room); }
  /** What one is looking for here, for the moment of arriving. */
  hint(room) { return this.out(room)?.on.hint || ''; }
  /** Nora has something to show before she talks about her other letters. */
  nora() { const p = this.paths.find(p => p.nora); if (p) this.follow(p); return !!p; }
  follow(p) { if (p.on) return this.show(p); const { quiz, sound } = this.ui; sound.play('found', 0.5); quiz({ icon: p.icon, title: p.title, sub: p.sub, face: p.face, body: p.body, mute: 1, key: 'trace-' + p.id, say: p.say, show: p.extra, ask: p.ask, a: p.a, no: p.no }, () => this.followed(p)); }
  followed(p) {
    const { tune, addPoints, save, sound, stage, openModal, head, esc } = this.ui; if (this.trace(p.id)) return this.ui.closeModal(); (this.S.tr ||= {})[p.id] = 1; (this.S.today ||= []).push(p.id); addPoints(tune.points_trace); if (/^trace:|nora|coach/.test(this.ui.S().target || '')) this.ui.S().target = null; save(); stage(); sound.play('right', 0.6);
    const green = p.id === 'dance', w = this.ways(this.paths2());
    openModal(`${head(p.icon, 'A new trace', `Rose and Jack · +${tune.points_trace} points`)}<div class="body"><div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>${esc(p.then)}</span></div></div><div class="facts"><b>✓ What we know now</b><p style="margin:0">${esc(p.key)}</p></div><div class="note"><h3>${green ? '❓ Who has got the green book now?' : '🧣 Rose would love to hear this'}</h3><p style="margin:0">${green ? this.S.song ? 'You know it already: Saoirse! She played the song from her old green book.' : 'Do you know a street musician? A girl with a fiddle plays on Temple Bar Square.' : p.nora ? 'She is sitting by the fire in the lounge of the hostel. Bring her the letter!' : 'Tell her when you are back at the hostel. She is sitting by the fire.'}</p></div><div class="btnrow">${w}<button class="btn ${w ? 'sec' : ''}" data-close>Go on</button></div></div>`, c => this.bindWays(c, this.paths2()));
  }
  /** Something a tourist wants to tell, after one has helped her. */
  tourist(id) { return this.paths.find(p => p.tour === id); }

  // ---------------------------------------------------------------- Jack, always one door ahead
  /** Where one could see him next. Only as long as he is in Dublin. */
  get ahead() { const s = this.S.seenAt || {}; if (!this.has('rose') || this.has('howth')) return null; const d = SEEN.find(d => !s[d.door]), at = d && this.ui.door(d.door); return at ? { ...d, at: at.pos, from: [at.pos[0] + Math.sin(at.yaw) * 1.6 + Math.cos(at.yaw) * 5, at.pos[1] + Math.cos(at.yaw) * 1.6 - Math.sin(at.yaw) * 5] } : null; }
  get met() { return [...SEEN.filter(d => this.S.seenAt?.[d.door] === 2), ...Object.keys(SPOTTED).filter(k => this.S.way?.[k]).map(k => SPOTTED[k])]; }
  /** One has just got on a bike, a pony, or off a tram. */
  spotted(how) {
    const d = SPOTTED[how], a = this.ahead; if (!d || !a || this.S.way?.[how]) return; (this.S.way ||= {})[how] = 1; const { S, save, toast, sound } = this.ui; save();
    setTimeout(() => { sound.play('found', 0.4); toast(`${d.icon} “${d.said}”`, 7500); if (!S().target) { S().target = 'chat:photo-seen'; save(); } }, 3600);
  }
  /** He goes in as soon as one comes near; one only learns inside what he wanted there. */
  chase(dt, player, room) {
    const s = this.S.seenAt ||= {}, { toast, save, sound, stage } = this.ui; if (room) { const d = SEEN.find(d => d.door === room); if (d && s[room] === 1) { s[room] = 2; save(); stage(); setTimeout(() => toast(`🧢 “${d.said}”`, 6500), 900); } return; }
    const c = this.ui.who('seen'), a = this.ahead; if (!c || c.away || !a) { if (this.off) this.off = null; return; }
    const d = Math.hypot(c.pos[0] - player.pos[0], c.pos[2] - player.pos[2]); if (!this.off && d < 20) { this.off = a.door; } if (!this.off) return;
    const x = a.at[0] - c.pos[0], z = a.at[1] - c.pos[2], l = Math.hypot(x, z), k = Math.min(l, dt * 2); c.walks = true; c.yaw = Math.atan2(x, z); if (l > 0.5) { c.pos[0] += x / l * k; c.pos[2] += z / l * k; return; }
    c.walks = false; this.off = null; s[a.door] = 1; if (this.ui.S().target === 'chat:photo-seen') this.ui.S().target = null; save(); stage(); sound.play('door', 0.5); toast(`🧢 Wait! Was that an old man with a cap? He has just gone into ${a.name}!`, 5600);
  }
  /** What a trace leads to at once: the letter to Rose, the order book to the pub. */
  paths2() { const l = this.options(); return l.filter(o => o.key === 'photoread' || o.key === 'photodance').slice(0, 1); }
  /** The piece a person has got, if it is time. */
  piece(who) { return this.now.find(p => p.who === who); }
  ready(p) { const n = this.ui.numbers(); return p.trip ? n.went(p.trip) : !p.ready || !!p.ready(n); }
  trip(p) { return this.ui.trips().find(t => t.id === p.trip); }
  /** What he has left on his way: flowers on the bench, and the guest book at the tower. */
  draw(r, room) {
    const id = room.id, p = PIECES.find(p => p.on && p.trip === id); if (!p || id === 'howth' || !(this.has(p.id) || this.out(id))) return; const s = room.spots.find(s => s.id === p.on.spot); if (!s) return;
    const M = (this.props ||= {})[id] ||= (() => { const b = new Builder(); b.at(0, 0); id === 'moher' ? book(b) : flowers(b); return b.finish(r)[0]; })(), m = this.mat ||= new Float32Array(16), [x, z, up, yaw] = id === 'moher' ? [s.at[0] + 0.1, s.at[2] + 1.1, 0, Math.PI] : [-124.95, 3.35, 0.5, 1.2], c = Math.cos(yaw), n = Math.sin(yaw);
    m.set([c, 0, -n, 0, 0, 1, 0, 0, n, 0, c, 0, x, room.ground(x, z) + up, z, 1]); r.drawMesh(M, m);
  }
  /** The question that keeps the story going, and where to look; null before the photo is found and when all is answered. */
  question() {
    const l = this.now, p = l[0]; if (!p || !this.n) return null; if (p.lead) return { q: 'Where is Jack now?', how: `${l.length > 1 ? 'Follow the places' : 'Follow the last place'} in Rose's notebook: ${l.map(q => q.place).join(', ')}.` };
    const t = p.trip && this.trip(p); return { q: p.open, how: p.how + (t && !t.open ? ` Every green board and every trace of the two brings the trip closer: ${t.left} more!${this.paths.length ? ` A good place to ask: ${this.paths.map(q => q.name.replace('✉️ ', '')).join(', ')}.` : ''}` : '') };
  }
  /** Where a piece is waiting, if one can go there now. */
  to(p) { return p.fire ? 'home:0' : p.who ? 'chat:photo-' + p.who : p.go || (p.trip && !this.ready(p) && this.trip(p)?.open ? 'home:0' : null); }
  goal(l = this.now) { return this.n && l[0] ? this.to(l[0]) : null; }
  /** Every place of the story one could go to now, for the bar at the top; or a page that one has closed too early. */
  options() {
    if (!this.n && !this.now[0]?.auto) return []; if (this.has('end')) return this.S.dance ? [] : [{ key: 'photoball', icon: '💃', text: 'One dance at the Spire', go: 'chat:photo-jack', far: this.ui.far('chat:photo-jack') }]; const extra = this.paths.map(p => { const go = p.go || 'trace:' + p.id; return { key: 'photo' + p.id, icon: p.icon, text: p.bar, go, far: this.ui.far(go) }; }).sort((a, b) => a.far - b.far); if (this.trace('letter') && !this.S.told.letter && this.fire) extra.unshift({ key: 'photoread', icon: '💌', text: 'Bring Rose the letter', go: 'home:0', far: this.ui.far('home:0') }); return this.now.map(p => {
      if (p.auto && this.ready(p)) return this.S.seen[p.id] ? { key: 'photo' + p.id, icon: '📸', text: 'Look at the old photo again', act: () => this.show(p) } : null; const go = this.n && this.to(p); if (!go) return null;
      const far = this.ui.far(go), o = { key: 'photo' + p.id, icon: p.fire ? '🧣' : '📸', text: p.bar, far }; if (go === 'home:0' && far > this.ui.tune.lift_from) o.act = () => this.ui.lift(p); else o.go = go; return o;
    }).filter(Boolean).sort((a, b) => (a.far || 0) - (b.far || 0)).concat(extra);
  }
  /** Twice a second, when nothing else is going on. True = a page has been opened. */
  tick(at) {
    for (const p of this.now) if (this.ready(p) && !this.S.seen[p.id] && (p.auto || p.go === 'photo:0' && at && Math.hypot(at[0] - X, at[1] - Z) < 17)) { this.S.seen[p.id] = 1; this.ui.save(); this.show(p); return true; }
    return false;
  }
  meet(id) {
    if (this.has('end') && (id === 'rose' || id === 'jack')) return this.again();
    const p = this.piece(id), { toast } = this.ui; if (id === 'cap') return this.S.cap ? toast('🧢 He looks at the ground, step by step. He doesn\'t hear you.', 4600) : this.cap(); if (id === 'rose' && !this.has('found')) return this.S.rain ? toast('🧣 “I\'m all right, love. Go and help your friend. I\'ll wait a little longer.”', 5200) : this.rain(); if (p) return this.show(p);
    if (id === 'coach') { const t = this.paths.find(t => t.id === 'team'); return t ? this.follow(t) : toast(this.has('end') ? '🧑‍🏫 Coach Mick shows you the glass case. There is a new photo in it: Rose and Jack, with the medal.' : '🧑‍🏫 Coach Mick waves. “Number seven” is his favourite story now.', 4800); }
    toast(this.has('end') ? { frank: '📷 “They came past here arm in arm. I took a photo, of course!”', byrne: '👮 “I saw two old people on the bench today. They gave their whole sandwich to the ducks!”' }[id] : { frank: '📷 “Any news about the two in the photo?”', rose: '🧣 “I have to know if he was there.”', jack: '👴 “Excuse me, I am waiting for somebody. Well, I was.”', byrne: '👮 “All quiet in the park. And don\'t forget: 112 or 999!”' }[id], 5200);
  }
  /** They are still at the Spire: one more dance, whenever one likes. */
  again() { const { openModal, head, closeModal } = this.ui; openModal(`${head('💃', 'Rose and Jack', 'At the Spire')}<div class="body"><div class="tour"><div class="av">👵</div><div class="bubble"><span>“Galway can wait. We have so much to tell each other!”</span></div></div>${this.S.pic ? pair(this.S.pic) : ''}<div class="btnrow"><button class="btn" id="dnOn">${this.S.dance ? '💃 One more dance' : '💃 Stay for one dance'}</button><button class="btn sec" id="rAsk">❓ Tell Rose about Dublin</button><button class="btn sec" data-close>Leave them alone</button></div></div>`, c => { c.querySelector('#rAsk').onclick = () => this.ask(); c.querySelector('#dnOn').onclick = () => { closeModal(); this.party.begin(); }; }); }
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
    quiz({ icon: p.icon, title: p.title, sub: p.sub, face: p.face, who: p.who, body: p.who && p.body, mute: 1, key: 'photo-' + p.id, say: p.say, show: (p.body instanceof Function && !p.hint ? p.body() + '<div style="height:12px"></div>' : '') + (p.extra || ''), ask: q.ask, a: q.a, no: q.no }, () => this.got(p));
  }
  /** The places that are open now, as buttons. */
  ways(l = this.near()) { return l.map((o, i) => `<button class="btn ${i ? 'sec' : ''}" data-way="${i}">${o.icon} ${this.ui.esc(o.text)}${o.far === undefined ? '' : ` · ${Math.round(o.far)} m`}</button>`).join(''); }
  near() { return this.options().filter(o => !/again/.test(o.text)).slice(0, 3); }
  bindWays(c, l = this.near()) { c.querySelectorAll('[data-way]').forEach(b => b.onclick = () => { const o = l[+b.dataset.way]; this.ui.closeModal(); if (o) o.act ? o.act() : this.ui.lead(o.go); }); }
  places() { return page([...PIECES.filter(p => p.lead).map(p => [p, this.has(p.id)]), [TRACES[0], this.trace('cafe')]]); }
  got(p) {
    const { tune, addPoints, save, sound, stage, openModal, head, esc } = this.ui; if (this.has(p.id)) return this.ui.closeModal(); this.S.got[p.id] = 1; this.S.n++; (this.S.today ||= []).push(p.id); if (p.id === 'rose') this.S.day = this.ui.day(); if (p.id === 'moher') this.ui.evening(); addPoints(tune.points_piece); const S = this.ui.S(); if (/photo/.test(S.target || '')) S.target = null; if (p.fire) this.S.told[p.id] = 1; stage(); save(); sound.play('right', 0.6);
    if (this.n >= LAST) return this.end(); const q = this.question(), w = this.ui.away() ? '' : this.ways(), lead = this.now[0]?.lead;
    openModal(`${head('📸', p.fire ? "Rose's notebook" : 'Rose and Jack', `Piece ${this.n} of ${LAST} · +${tune.points_piece} points`)}<div class="body">${[this.S.cap && p.met, p.also?.(this)].filter(Boolean).map(t => `<div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>${esc(t)}</span></div></div>`).join('')}${p.then ? `<div class="tour"><div class="av">${p.face}</div><div class="bubble"><span>${esc(p.then)}</span></div></div>` : ''}<div class="facts"><b>✓ What we know now</b><p style="margin:0">${esc(p.key)}</p></div>${lead ? this.places() : ''}<div class="note"><h3>❓ ${esc(q.q)}</h3><p style="margin:0">${esc(q.how)}</p></div>${lead && w ? `<p><b>${this.now.length > 1 ? 'Where do you want to go first?' : 'One place is left.'}</b></p>` : ''}<div class="btnrow"${lead ? ' style="flex-direction:column;align-items:stretch"' : ''}>${w}<button class="btn ${w ? 'sec' : ''}" data-close>${w ? 'Later' : 'Go on ➜'}</button></div></div>`, c => this.bindWays(c));
  }
  end() {
    const { openModal, head, sound, thread, closeModal, S } = this.ui, bye = !!S().bye; sound.play('cheer', 0.6);
    const say = (f, t) => `<div class="tour"><div class="av">${f}</div><div class="bubble"><span>${t}</span></div></div>`;
    openModal(`${head('🕗', 'At the Pillar', 'About sixty years late')}<div class="body">${say('👵', '“All the time? On the other side?” She walks round the Spire. An old man with a cap turns round.')}${say('👴', '“Rose Kelly! You are late.”')}${this.trace('post') ? say('👴', '“And look! Today the lady at the post office said yes for the first time. Only four words: Ask me in person.” He takes her hand. “So, Rose. I\'m asking.”') : ''}${say('👵', this.trace('post') ? '“The answer was yes. It was always yes, Jack Nolan!”' : '“So are you, Jack Nolan. The answer was yes.”')}${this.trace('team') ? say('👴', 'You give him the medal. “My medal! I have lost so many things in my life, Rose. But I won\'t lose you again.”') : ''}${this.trace('ship') ? say('👴', 'He takes his plane ticket out of his pocket and tears it up. “The next ship goes without me.”') : ''}${this.trace('cafe') ? say('👴', 'He takes a small paper bag out of his coat. “One cherry bun. It costs one dance.”') : ''}${this.S.song ? '<p>🎻 Somewhere behind you a fiddle begins to play. It is Saoirse, and it is their song.</p>' : ''}<div style="height:6px"></div>${FRONT}<div class="stamp" style="margin-top:14px">📸 The old photo · all ${LAST} pieces</div><p><b>If Sophie had not lost her backpack, they would never have met again.</b></p><p class="small">Rose and Jack are invented. But the Pillar, the night of 8 March 1966, the crowds after it and the photographer on the bridge are real.</p><div class="btnrow"><button class="btn" id="phEnd">💃 Stay for one dance</button><button class="btn sec" id="phBye">${bye ? 'Leave them alone' : '🌙 Tell Sophie in the lounge'}</button></div></div>`, c => { c.querySelector('#phEnd').onclick = () => { closeModal(); this.party.begin(); }; c.querySelector('#phBye').onclick = () => { closeModal(); if (!bye) thread(); }; });
  }
  /** The page in the notebook: everything one knows, and what is still open. */
  note() {
    if (!this.n) return ''; const { esc } = this.ui, q = this.question(); return `<div class="note"><h3>📸 Rose and Jack (${this.n}/${LAST})</h3><ul>${PIECES.filter(p => this.has(p.id)).map(p => `<li>${esc(p.key)}</li>`).join('')}</ul>${this.traced ? `<p><b>Traces in the city (${this.traced}/${this.allTraces})</b></p><ul>${TRACES.filter(p => this.trace(p.id)).map(p => `<li>${esc(p.key)}</li>`).join('')}</ul>` : ''}${this.met.length ? `<p><b>🧢 Always one door ahead</b></p><ul>${this.met.map(d => `<li>${esc(d.clue)}</li>`).join('')}</ul>` : ''}${this.now[0]?.lead ? this.places() : ''}${this.S.pic ? pair(this.S.pic) : ''}${q ? `<p><b>❓ ${esc(q.q)}</b><br>${esc(q.how)}</p>` : ''}${this.goal() ? '<p><button class="gl" data-photo="1">Show me the way</button></p>' : ''}</div>`;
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
  get fresh() { return [...PIECES.filter(p => this.has(p.id)), ...TRACES.filter(p => this.trace(p.id)), ...(this.S.song ? [TUNE] : []), ...(this.S.wall ? [WALL] : []), ...(this.ui.luck().n ? [CLOVER] : [])].filter(p => REACT[p.id] && !this.S.told[p.id]); }
  spots() { const o = []; if (this.fire) o.push({ id: 'lRose', pos: FIRE.talk, at: [FIRE.chair[0], 1.62, FIRE.chair[1]], icon: '🧣', done: this.has('rose') && !this.fresh.length }); if (this.n) o.push({ id: 'lBoard', pos: FIRE.board, at: [6, 2.75, FIRE.u], icon: '📌', done: 1 }); return o; }
  what(id) { return { lRose: this.has('rose') ? this.fresh.length ? '🧣 Tell Rose the news' : '🧣 Talk to Rose' : '🧣 Show Rose the photo', lBoard: '📌 Look at the pinboard' }[id] || ''; }
  act(id) { id === 'lBoard' ? this.board() : this.has('rose') ? this.talk() : this.show(PIECES.find(p => p.id === 'rose')); }
  /** A quiet moment: she hears what one has found. */
  talk() {
    const { openModal, head, esc, save, sound } = this.ui, l = this.fresh, q = this.question(), w = this.ways(); for (const p of l) this.S.told[p.id] = 1; if (l.length) { save(); sound.play('found', 0.4); }
    openModal(`${head('🧣', 'Rose', l.length ? 'She puts down her tea and listens' : 'The fire crackles')}<div class="body">${(l.length ? l.map(p => `<p class="small" style="margin:10px 0 2px">You tell her: ${esc(p.key)}</p><div class="tour"><div class="av">👵</div><div class="bubble"><span>“${esc(REACT[p.id])}”</span></div></div>`) : ['<div class="tour"><div class="av">👵</div><div class="bubble"><span>“Sit down with me for a minute, love. I\'ve waited for about sixty years. I can wait until you have finished your tea.”</span></div></div>']).join('')}${q ? `<div class="note"><h3>❓ ${esc(q.q)}</h3><p style="margin:0">${esc(q.how)}</p></div>` : ''}<div class="btnrow">${w}<button class="btn sec" id="rAsk">❓ Tell her about Dublin</button><button class="btn sec" data-close>Stay by the fire</button></div></div>`, c => { this.bindWays(c); c.querySelector('#rAsk').onclick = () => this.ask(); });
  }
  /** The big quiz, and somebody who really wants to know. */
  ask() { const { openModal, head, esc } = this.ui; openModal(`${head('❓', 'Tell Rose about Dublin', 'The big quiz')}<div class="body"><div class="tour"><div class="av">👵</div><div class="bubble"><span>“${esc(ASKS.why)}”</span></div></div><div class="btnrow"><button class="btn" id="rGo">I'm ready! ➜</button><button class="btn sec" data-close>Later</button></div></div>`, c => c.querySelector('#rGo').onclick = () => this.ui.test()); }
  get more() { return ASKS.more.filter(([id]) => this.has(id)).map(([, q]) => q); }
  /** What she says about the result: part = 0 to 1. */
  verdict(part) { return ASKS.end[part >= 0.8 ? 0 : part >= 0.55 ? 1 : 2]; }
  /** Everything that has been found, pinned over the fire. */
  board() {
    const { openModal, head, esc } = this.ui, q = this.question(), l = [...PIECES.filter(p => this.has(p.id)), ...TRACES.filter(p => this.trace(p.id))];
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
