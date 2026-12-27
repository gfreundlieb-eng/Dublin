// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Four small things around the Cliffs of Moher: a cow that stands on the path until one asks her nicely, a flat stone from the
// shore of Doolin for the window sill, Carmel who hums on the way home, and a postcard from Hank some time later.
// S.trips = { ..., cow: 1, pebble: name, hummed: 1, mail: 1 on its way, 2 nearly there, 3 on the wall, 4 read }.
import { C } from './builder.js';
import { L } from './textures.js';

/** What is spoken; recordings have the same words. */
export const KEPT = {
  card: ['Dear friend!', 'I knocked on the door, and an old man opened it.', 'He looked at my photo for a long time.', 'Then he said: We have the same photo on our wall!', 'We are cousins!', 'We drank six cups of tea.', 'Your question worked. Thank you! Hank.'],
  tune: "It has no name, love. My mother hummed it when I couldn't sleep." };
/** Stones: colour, what one says, how it looks. */
const PEBBLES = { flat: ['#7d8288', 'as flat as a pancake', 'It is as flat as a pancake.'], white: ['#ece8dc', 'as white as snow', 'It is as white as snow.'], black: ['#2b2c31', 'as black as night', 'It is as black as night.'] };
const CARD = [1.62, 1.6]; // to the right of the window

export class Keepsakes {
  constructor(west) { this.W = west; this.T = west.T; this.ui = west.ui; this.hum = 0; }
  get st() { return this.T.st; }

  enter(m) {
    if (m.id === 'coach') { this.hum = this.W.home ? 7 : 0; if (this.W.home) { this.ui.sound.need?.('hum_west'); if (this.st.hank && !this.st.mail) { this.st.mail = 1; this.ui.save(); } } }
    if (m.id === 'hostel' && (this.st.mail === 1 || this.st.mail === 2)) { this.st.mail++; this.ui.save(); if (this.st.mail === 3) setTimeout(() => { if (this.T.inside.id === 'hostel') { this.ui.toast('💌 “There is post for you!” calls Sophie. “From Doolin!” It is hanging next to the window.', 6500); this.ui.sound.play('found', 0.4); } }, 2600); }
    if (m.id === 'moher' && m.herself) { this.walk = this.st.cow ? 1 : 0; this.seen = 0; m.cowAt(this.walk); m.cowCells(!!this.st.cow); }
  }
  update(dt, m) {
    if (m.id === 'moher' && !this.seen && !this.st.cow) { const p = this.ui.at(), c = m.herself; if (Math.hypot(p[0] - c.x, p[2] - c.z) < 5.5) { this.seen = 1; this.ui.sound.moo?.(); this.ui.toast('🐄 A cow is standing across the path. There is no room to get past her. Perhaps you can ask her?', 5500); } }
    if (m.id === 'moher' && this.walk > 0 && this.walk < 1) { this.walk = Math.min(1, this.walk + dt / this.ui.tune.cow_walk); m.cowAt(this.walk); if (this.walk === 1) { m.cowCells(true); const p = this.ui.at?.(), G = m.grid; if (p && !G.canStand(p[0], p[2], 0.3)) { const q = G.nearestWalkable(p[0], p[2], 4); p[0] = q[0]; p[2] = q[1]; } } }
    if (m.id === 'coach' && this.W.home && this.hum > 0 && (this.hum -= dt) <= 0) { const { sound, voice } = this.ui, busy = voice.run || !sound.play('hum_west', 0.3); this.hum = busy ? 1.5 : 34; if (!busy) this.T.inside.tell(m.driver, '♪ Hmm, hm-hmm …'); }
  }
  leave() { this.ui.sound.halt?.('hum_west'); }
  act(kind) { this[kind](); }

  // ---------------------------------------------------------------- the cow
  cow() {
    const { closeModal, toast, sound } = this.ui, m = this.T.inside.room, by = { icon: '🐄', title: 'Bridie, a cow', face: '🐄', mute: 1 }; sound.moo?.();
    if (this.st.cow) return toast('🐄 Bridie knows you. She looks up, chews, and looks down again. That is a big compliment.', 4200);
    this.W.quiz({ ...by, sub: 'She is standing right across the path and has all the time in the world', say: 'Moo.', ask: 'You have to get past her. What do you say?', a: ['Excuse me, could you let me through, please?', 'Excuse me, could you leave me through, please?', 'Excuse me, could you let me to go through, please?'], no: 'lassen = LET (erlauben), LEAVE (zurücklassen). And no “to” after let me.', key: 'cow1' }, () => {
      sound.moo?.(); this.W.quiz({ ...by, sub: 'She looks at you. She chews. Nothing happens', say: 'Moo?', ask: 'Perhaps she does not know what the problem is.', a: ["I'm sorry, but you're standing in my way.", "I'm sorry, but you're standing on my way.", "I'm sorry, but you're standing me in the way."], no: 'im Weg = IN my way. “On my way” means “unterwegs”.', key: 'cow2' }, () => { closeModal(); this.st.cow = 1; this.walk = 0.001; sound.moo?.(); toast(`🐄 “Mooo.” She thinks about it, and then she makes room. Slowly, of course.${this.W.done('moher', 'cow')}`, 6500); });
    });
  }

  // ---------------------------------------------------------------- a stone from the shore
  pebble() {
    const { openModal, closeModal, head, esc, toast, sound } = this.ui, mine = PEBBLES[this.st.pebble];
    if (mine) return toast('🪨 Your stone is already in your pocket. The others belong to the sea.', 3600);
    openModal(`${head('🪨', 'Flat stones', 'The grey shore of Doolin')}<div class="body"><p>The Atlantic has been working on these for a very long time. One of them would look nice on your window sill in the hostel.</p><div class="btnrow" style="flex-direction:column;align-items:stretch">${Object.entries(PEBBLES).map(([k, [c, , t]]) => `<button class="btn sec" data-p="${k}" style="display:flex;align-items:center;gap:12px;text-align:left"><i style="flex:none;width:50px;height:${k === 'flat' ? 16 : 28}px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fffa,${c} 60%);box-shadow:0 0 0 1px #0004"></i><b>${esc(t)}</b></button>`).join('')}</div></div>`, c => c.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      const k = b.dataset.p, [, as] = PEBBLES[k]; this.W.quiz({ icon: '🪨', title: 'In your hand', sub: 'It is cold and a little salty', face: '🧒', say: 'What have you got there?', mute: 1, ask: 'A small boy wants to know. What do you tell him?', a: [`A stone. Look, it's ${as}!`, `A stone. Look, it's so ${as.slice(3)}!`, `A stone. Look, it's ${as.replace(' as ', ' than ')}!`], no: 'so … wie = AS … AS.', key: 'pebble' + k }, () => { this.st.pebble = k; closeModal(); sound.play('step0', 0.4); toast(`🪨 “Wow”, he says, and starts to look for one, too.${this.W.done('moher', 'pebble')}`, 5200); });
    }));
  }

  // ---------------------------------------------------------------- Carmel hums
  along() {
    const { closeModal, toast, sound } = this.ui, m = this.T.inside.room; if (this.st.hummed) { this.W.tell(KEPT.tune, 'sinead', 'f'); this.hum = 5; return this.T.inside.tell(m.driver, 'You again, love? Sit down and close your eyes.'); }
    sound.halt?.('hum_west'); this.W.quiz({ icon: '🎵', title: 'Carmel is humming', sub: this.st.whistle ? 'You know these notes. You have played them in Doolin!' : 'Very softly, because everybody is asleep', face: '👩‍✈️', mute: 1, say: 'Hmm, hm-hmm, hm …', ask: 'You would like to know the name of the song. What do you whisper?', a: ["What's that song called?", 'How is that song called?', "How's the name of that song?"], no: 'Wie heißt …? = WHAT is … called?', key: 'along' }, () => { closeModal(); this.st.hummed = 1; this.hum = 6.5; m.glow = Math.min(m.glow, 0.7); this.W.tell(KEPT.tune, 'sinead', 'f'); this.T.inside.tell(m.driver, KEPT.tune); toast(`🎵 “My mother hummed it when I couldn't sleep.” Then she hums it once more, only for you.${this.W.done('coach', 'along')}`, 6500); });
  }

  // ---------------------------------------------------------------- the postcard from Hank
  picture() { return `<svg viewBox="0 0 300 200" role="img" aria-label="A white cottage with a light in the window and two men in front of it" style="display:block;width:100%;max-width:380px;margin:0 auto 10px;border:8px solid #fbf8ee;box-shadow:0 2px 8px #0005;transform:rotate(-1deg)"><defs><linearGradient id="kSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d6fa6"/><stop offset="1" stop-color="#f7b98a"/></linearGradient></defs><rect width="300" height="200" fill="url(#kSky)"/><path d="M0 118Q70 84 150 104T300 92V200H0Z" fill="#6f8f4a"/><path d="M0 150Q120 130 300 152V200H0Z" fill="#557a3c"/><path d="M196 158Q180 176 150 200H214Q212 178 208 158Z" fill="#cbbd9c"/><path d="M96 88H246V158H96Z" fill="#f4f0e4"/><path d="M86 92L108 54H234L256 92Z" fill="#c4a05a"/><path d="M212 58V38H228V60Z" fill="#e6dfcf"/><path d="M220 34Q212 22 224 14T220 -4" stroke="#fff8" stroke-width="5" fill="none"/><path d="M192 112H214V158H192Z" fill="#b3372c"/><path d="M118 110H146V136H118ZM158 110H180V136H158Z" fill="#ffd873" stroke="#5a4634" stroke-width="3"/><path d="M132 110V136M118 123H146M169 110V136M158 123H180" stroke="#5a4634" stroke-width="2"/><g transform="translate(236 128)"><path d="M-7 48V22Q-9 2 0 2T7 22V48Z" fill="#efe6d0"/><circle cy="-6" r="7" fill="#e9b893"/><path d="M-7 -8Q0 -18 7 -8Z" fill="#c9c6be"/><path d="M-6 48H-1V64H-6ZM1 48H6V64H1Z" fill="#6a5a44"/></g><g transform="translate(258 130)"><path d="M-7 48V22Q-9 2 0 2T7 22V48Z" fill="#35506a"/><circle cy="-6" r="7" fill="#e3ab86"/><path d="M-9 -8Q0 -17 9 -8L10 -6H-9Z" fill="#4a443c"/><path d="M-6 48H-1V62H-6ZM1 48H6V62H1Z" fill="#2c2a2a"/></g></svg>`; }
  card() {
    const { openModal, closeModal, head, esc, toast } = this.ui, name = this.ui.S().name, lines = KEPT.card, tell = () => { this.ui.warm('moher'); if (this.ui.canSpeak()) this.ui.voice.say(lines, { body: 'm', who: 'wallace', only: true }); };
    openModal(`${head('💌', 'A postcard from Hank', 'With a stamp from Doolin')}<div class="body">${this.picture()}<div style="background:#fbf6ea;color:#2b2a33;border-radius:12px;padding:14px 16px;font:600 17px/1.55 Georgia,serif">${name ? `<p style="margin:0 0 6px;opacity:.75">To ${esc(name)}, The Hostel, Smithfield, Dublin 7</p>` : ''}<p style="margin:0">${lines.map(esc).join(' ').replace('said: We have the same photo on our wall!', 'said: “We have the same photo on our wall!”')}</p></div><div class="btnrow"><button class="btn" id="kGo">${this.st.mail === 4 ? 'What a story!' : 'Go on ➜'}</button><button class="btn sec" id="kHear">🔊 Listen</button></div></div>`, c => {
      c.querySelector('#kHear').onclick = tell; c.querySelector('#kGo').onclick = () => { if (this.st.mail === 4) return closeModal(); this.W.quiz({ icon: '💌', title: 'Sophie is curious', sub: 'She looks over your shoulder', face: '👩', mute: 1, say: "Come on, tell me! What happened?", ask: 'What did Hank find out?', a: ['The old man is his cousin.', 'The old man has sold the photo.', 'Nobody lives in the house.'], no: 'Read what the old man said about the photo.', key: 'hankcard' }, () => { closeModal(); this.st.mail = 4; toast(`💌 “Cousins!” Sophie has to sit down. “And all because of one good question.”${this.T.gain()}`, 6500); }); };
    });
  }
  /** Where the card hangs: on the free wall beside the window; x, z = the middle of the window. */
  place(x, z) { return this.st.mail >= 3 ? [{ id: 'tHank', pos: [x - CARD[0], z - 1], at: [x - CARD[0], 2.15, z - 0.1], icon: this.st.mail === 3 ? '💌' : '🏡' }] : []; }
  get key() { return `${this.st.pebble} ${this.st.mail >= 3 ? 1 : 0}`; }
  /** The card and the stone in the lounge: k = tools for the wall, w = the middle of the window, e = an egg of any shape. */
  build(b, k, w, e) {
    const n = PEBBLES[this.st.pebble]; if (n) e(b, k.P(w - 0.6, 0.92 + (this.st.pebble === 'flat' ? 0.018 : 0.04), 0.14), [0.1, this.st.pebble === 'flat' ? 0.018 : 0.04, 0.072], C(n[0], 0.4), 22, 14);
    if (!(this.st.mail >= 3)) return; const x = w + CARD[0], y = CARD[1], q = (a, c, d, f, z, col, glow = 0) => k.quad(x + a, x + c, y + d, y + f, z, L.white, C(col, glow));
    k.box(x - 0.215, x + 0.215, y - 0.15, y + 0.15, 0, 0.012, L.white, C('#fbf8ee')); q(-0.2, 0.2, -0.02, 0.135, 0.014, '#e9a98c'); q(-0.2, 0.2, 0.06, 0.135, 0.015, '#8a86b0'); q(-0.2, 0.2, -0.135, 0.0, 0.016, '#5f8542'); q(-0.09, 0.11, -0.07, 0.035, 0.018, '#f4f0e4'); q(-0.105, 0.125, 0.03, 0.085, 0.019, '#c4a05a'); q(0.05, 0.08, -0.07, -0.005, 0.02, '#b3372c'); for (const s of [-0.065, -0.01]) q(s, s + 0.038, -0.035, 0.002, 0.02, '#ffd873', 0.6); for (const [s, c] of [[0.13, '#efe6d0'], [0.16, '#35506a']]) { q(s - 0.01, s + 0.01, -0.095, -0.03, 0.021, c); q(s - 0.008, s + 0.008, -0.03, -0.013, 0.021, '#e3ab86'); }
    e(b, k.P(x, y + 0.135, 0.022), [0.014, 0.014, 0.012], C('#2f6fa8', 0.5), 9, 7);
  }

  what(id) {
    return { cow: this.st.cow ? '🐄 Say hello to Bridie' : '🐄 Ask the cow to move', pebble: this.st.pebble ? '🪨 Look at the stones' : '🪨 Choose a flat stone', along: this.st.hummed ? '🎵 Listen to Carmel' : '🎵 Ask about the song', tHank: this.st.mail === 3 ? '💌 Read the postcard from Doolin' : "🏡 Read Hank's postcard" }[id] || '';
  }
  small() { const t = this.st; return [t.cow && '🐄 Bridie the cow let me through.', t.pebble && `🪨 My stone from Doolin is ${PEBBLES[t.pebble][1]}.`, t.hummed && "🎵 Carmel's song has no name.", t.mail === 4 && '💌 Hank has found a cousin!']; }
}
