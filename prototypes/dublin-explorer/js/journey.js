// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// The trip to Glendalough, what one does there: guess the song of the driver, share a sandwich, wait for sheep, stand still
// until a blackbird comes, skim a stone. S.trips = { hum, bread, flock, bird: 1, skim: best number of jumps }.
import { Road } from './bus.js';
import { rng } from './math.js';

/** What is spoken; the recordings have the same words. */
export const TOLD = {
  next: n => `Next stop: ${n}.`, end: { 'Glendalough': 'Here we are: Glendalough! Mind your step, and mind the sheep.', "St Stephen's Green": "Saint Stephen's Green, last stop. Safe home, everybody!" }, sheep: 'Ah, would you look at that. We might be here a while.',
  hum: "I'm always humming. Do you know this one?", yes: 'You have a good ear! My mother sang that to me.', food: 'Would you like a sandwich, pet? Ham and cheese.', again: 'Ah, go on. Go on, go on, go on!', eat: "There you are now. You can't climb a mountain on an empty stomach." };
const SONGS = { molly: ['Molly Malone', "That's “Molly Malone”"], deck: ['Deck the Halls', "That's “Deck the Halls”"] };

export class Journey {
  constructor(trips) { this.T = trips; this.ui = trips.ui; this.R = rng(1927); this.home = false; this.still = 0; }
  get st() { return this.T.st; }
  tell(t, who = 'patrick', body = 'm') { if (this.ui.canSpeak()) this.ui.voice.say(t, { body, who, only: true }); }
  enter(m) {
    if (m.id === 'bus') { if (!this.road) this.road = new Road(this.ui.ctx().r, this.ui.tune); m.ride = this.road; m.spare = () => { const l = [...m.meshes, ...this.road.all]; this.road = null; return l; }; this.road.begin(this.home); Object.assign(m.env, m.moods[this.home ? 1 : 0]); this.flock(m, false); this.hi = 1.4; }
    if (m.id === 'glendalough') { this.still = 0; m.bird.goal = null; }
  }
  /** The spot in front of the sheep is only there when they are. */
  flock(m, on) { m.spots = m.spots.filter(s => s.id !== 'flock'); if (on) m.spots.push(m.flock); }
  update(dt, m) {
    const { toast, sound } = this.ui; if (m.id === 'glendalough') return this.wait(dt, m); if (m.id !== 'bus' || !this.road) return; const R = this.road, free = document.getElementById('modal')?.classList.contains('hide') && !this.ui.voice.run;
    if (this.hi > 0 && (this.hi -= dt) <= 0) toast(this.home ? '🚌 The bus home. Everybody is asleep. Only Breda is still awake: click, click, click …' : "🚌 The bus is waiting at St Stephen's Green. The driver is humming a song …", 5200); const e = R.update(dt), was = this.on; if ((this.on = R.stuck) !== was) this.flock(m, this.on); m.driver.gaze = null;
    if (e === 'go') { const n = R.name(R.at + 1); toast(`🔊 Next stop: ${n}.`, 3200); if (free) this.tell(TOLD.next(n)); }
    if (e === 'sheep') { toast('🐑 The bus stops. There are six sheep on the road, and they are in no hurry.', 6000); sound.play('baa', 0.6); if (free) this.tell(TOLD.sheep); this.T.inside.tell(m.driver, 'Would you look at that!'); }
    if (this.on && (this.baa = (this.baa ?? 4) - dt) <= 0) { this.baa = 3 + this.R() * 5; sound.play('baa', 0.45, { rate: 0.85 + this.R() * 0.35 }); }
    if (e === 'stop' && R.last) { toast(this.home ? "🚌 St Stephen's Green, the last stop. Time to get off!" : '⛰️ Glendalough! Time to get off.', 6500); if (free) this.tell(TOLD.end[R.name(R.at)]); }
  }
  draw(r, m) { if (m.id === 'bus') this.road?.draw(r); }
  done(id, k, n) { return this.T.harbour.done(id, k, n); }
  act(kind) { return this[{ hum: 'song', food: 'bread', flock: 'please', still: 'hush', skim: 'skim' }[kind]](); }

  // ---------------------------------------------------------------- on the bus
  song() {
    const { openModal, closeModal, head, esc, answers, sound, toast } = this.ui, P = this.ui.purse(), k = this.R() < 0.5 ? 'molly' : 'deck', play = () => { const id = 'hum_' + k; sound.need(id); let n = 0; const go = () => { if (!document.getElementById('hAgain')) return; if (!sound.play(id, 0.9) && n++ < 40) setTimeout(go, 150); }; go(); }; let said = false;
    openModal(`${head('🎵', 'The driver is humming', 'Mossy, at the wheel')}<div class="body"><div class="tour"><div class="av">👨‍✈️</div><div class="bubble"><span>“${esc(TOLD.hum)}”</span></div></div><div class="btnrow"><button class="btn sec" id="hAgain">🎵 Listen again</button></div><div class="q"><h3>Which song is it?</h3><div class="ans">${answers([SONGS[k][0], SONGS[k === 'molly' ? 'deck' : 'molly'][0], 'Happy Birthday'], 'hum' + k)}</div><div class="fb" aria-live="polite"></div></div><div class="btnrow"><button class="btn sec" data-close>Later</button></div></div>`, c => {
      if (!said) { said = true; this.tell(TOLD.hum); setTimeout(play, 3400); } c.querySelector('#hAgain').onclick = () => { sound.halt?.('hum_' + k); play(); }; const fb = c.querySelector('.fb'); let over = false;
      c.querySelectorAll('.ans button').forEach(b => b.onclick = () => { if (over) return; if (+b.dataset.i) { sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = '✗ No, listen again.'; return; } over = true; b.classList.add('ok'); sound.play('right', 0.6); fb.textContent = '✓ You know it! Now tell him.'; setTimeout(() => { if (!b.isConnected) return; sound.halt?.('hum_' + k); P.quiz({ icon: '🎵', title: 'Tell the driver', sub: 'He looks at you in the mirror', face: '👨‍✈️', say: 'So, what is it called?', mute: 1, ask: 'You are quite sure. What do you say?', a: [`${SONGS[k][1]}, isn't it?`, `${SONGS[k][1]}, or?`, `${SONGS[k][1]}, not true?`], no: 'German “…, oder?” is a question tag in English: That IS …, ISN\'T it?', key: 'tag' + k }, () => { closeModal(); this.tell(TOLD.yes); this.T.inside.tell(this.T.inside.room.driver, 'You have a good ear!'); if (this.st.hum) return; this.st.hum = 1; toast(`🎵 He hums the next verse, a little louder, and the whole bus hums with him.${this.done('bus', 'hum')}`, 5600); }); }, 900); });
    });
  }
  bread() {
    const { closeModal, toast, sound } = this.ui, P = this.ui.purse(), L = this.T.inside.room.lady, by = { icon: '🥪', title: 'Breda, on her way to her sister', face: '👵', body: 'f', who: 'lorraine' }; if (this.st.bread) { this.tell(TOLD.eat, 'lorraine', 'f'); return this.T.inside.tell(L, 'There is always one left for you.'); }
    P.quiz({ ...by, sub: 'She opens a basket', say: TOLD.food, ask: 'In Ireland it is polite to say no the first time. How?', a: ["Ah no, I'm grand, thank you.", 'Ah no, I am grandmother, thank you.', "Ah no, I don't become one, thank you."], no: '“I\'m grand” means “I\'m fine, I don\'t need anything”.', key: 'bread1' }, () => P.quiz({ ...by, sub: 'She does not give up', say: TOLD.again, ask: 'Now you may say yes!', a: ['Oh, go on then. Thanks a million!', 'Oh, go on then. Thanks for million!', 'Oh, go away then. Thank a million!'], no: 'THANKS A MILLION = tausend Dank. “Go away” would be very rude!', key: 'bread2' }, () => { closeModal(); this.st.bread = 1; const p = this.done('bus', 'food'); this.tell(TOLD.eat, 'lorraine', 'f'); sound.play('step0', 0.3); this.T.inside.tell(L, 'There you are now.'); P.pay({ id: 'packed', cents: 0, kind: 'meal', say: 'a sandwich from Breda' }); toast(`🥪 Ham, cheese, and a lot of butter. The best sandwich on wheels.${p}`, 5600); }));
  }
  please() {
    const { closeModal, toast, sound } = this.ui; this.ui.purse().quiz({ icon: '🐑', title: 'Six sheep on the road', sub: 'The driver opens the door for you', face: '🐑', say: 'Baa.', mute: 1, ask: 'Irish sheep are polite. What do you say?', a: ['Would you mind moving, please?', 'Would you mind to move, please?', 'Would you mind move, please?'], no: 'WOULD YOU MIND + -ING.', key: 'flock' }, () => { closeModal(); this.road.shoo(); sound.play('baa', 0.7); if (this.st.flock) return toast('🐑 They remember you, and off they go.', 4000); this.st.flock = 1; toast(`🐑 They look at you, think about it, and walk away one after the other. The whole bus claps!${this.done('bus', 'flock')}`, 6000); this.T.inside.applause(); });
  }

  // ---------------------------------------------------------------- the blackbird
  hush() { const { toast } = this.ui, m = this.T.inside.room; if (this.still) return; this.still = 0.01; this.from = [...this.ui.at()]; m.bird.goal = null; toast(this.st.bird ? "🐦 Stand quite still. Perhaps she'll come again." : '🐦 People say that a blackbird once built its nest in Saint Kevin\'s hand while he was praying. He stood still until the young birds could fly. Now you: DON\'T MOVE!', 7000); }
  wait(dt, m) {
    const B = m.bird, p = this.ui.at(), T = this.ui.tune, { toast, sound } = this.ui, top = [p[0], p[1] + T.bird_seat * (this.ui.size?.() || 1), p[2]]; if (this.still) { this.still += dt; if (Math.hypot(p[0] - this.from[0], p[2] - this.from[2]) > 0.12) { const sat = this.still > T.bird_wait; this.still = 0; if (!sat) toast('🐦 You moved! She is a shy one. Try again.', 3000); } else if (this.still > T.bird_wait && !this.landed) { this.landed = true; if (!this.st.bird) { this.st.bird = 1; toast(`🐦 She sits on your head and sings. Nobody will ever believe you! Quick, take a photo!${this.done('glendalough', 'still')}`, 6500); } else toast('🐦 There she is again. She likes your hair.', 4200); } }
    if (!this.still) this.landed = false; const goal = this.still > T.bird_wait * 0.55 ? top : m.perch, d = goal.map((v, i) => v - B.pos[i]), l = Math.hypot(...d); if (l > 0.03) { const s = Math.min(l, dt * (1.2 + Math.min(5, l * 2.2))); for (let i = 0; i < 3; i++) B.pos[i] += d[i] / l * s; if (l > 0.3) { B.pos[1] += Math.min(0.5, l * 0.3) * dt * 2; B.yaw = Math.atan2(d[0], d[2]); } } B.fly = l > 0.06 ? 1 : 0;
    if ((this.tune = (this.tune ?? 3) - dt) <= 0) { this.tune = 2.5 + this.R() * 4; sound.chirp([B.pos[0], B.pos[2]], 4 + Math.floor(this.R() * 5)); }
  }

  // ---------------------------------------------------------------- skimming stones
  skim() {
    const { openModal, closeModal, head, sound, toast, tune } = this.ui, P = this.ui.purse(), m = this.T.inside.room, best = this.st.skim || 0; if (m.stone) return; if (!this.flat) { this.flat = 1; if (!best) return P.quiz({ icon: '🪨', title: 'Look for the right stone', sub: 'The beach of the Upper Lake', face: '🧒', say: 'Mine always sink. What am I doing wrong?', mute: 1, ask: 'A boy looks at you. What do you tell him?', a: ['The flatter the stone, the better it jumps.', 'The flatter the stone, the gooder it jumps.', 'As flatter the stone, as better it jumps.'], no: 'je …, desto …: THE flattER, THE better.', key: 'flat' }, () => this.skim()); }
    let at = 0, over = false, t0 = null; openModal(`${head('🪨', 'Skim a stone', best ? `Your best: ${best} jumps` : 'How often will it jump?')}<div class="body"><p>Throw when the stone is in the green part!</p><div id="sBar" style="position:relative;height:34px;border-radius:17px;overflow:hidden;background:linear-gradient(90deg,#c9604a,#e0b040 32%,#3a9a5a 46%,#3a9a5a 54%,#e0b040 68%,#c9604a)"><i id="sDot" style="position:absolute;top:4px;left:0;width:38px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#b9bec4,#5d6268);box-shadow:0 2px 5px #0006"></i></div><div class="btnrow"><button class="btn" id="sGo">🪨 Throw!</button><button class="btn sec" data-close>Later</button></div></div>`, c => {
      const bar = c.querySelector('#sBar'), dot = c.querySelector('#sDot'), run = t => { if (!dot.isConnected || over) return; t0 ??= t; at = 0.5 - 0.5 * Math.cos((t - t0) / 1000 * tune.skim_pace); dot.style.transform = `translateX(${at * (bar.clientWidth - 38)}px)`; requestAnimationFrame(run); }; requestAnimationFrame(run);
      c.querySelector('#sGo').onclick = () => { if (over) return; over = true; const q = 1 - Math.abs(at - 0.5) * 2, n = Math.max(1, Math.min(tune.skim_most, Math.round(q ** 1.7 * tune.skim_most - this.R() * 1.2))); closeModal(); sound.play('step0', 0.3); this.count = 0; m.skim(this.ui.at(), n, k => { this.count = k; }, () => { const first = !best, up = n > best; if (up) this.st.skim = n; const p = first ? this.done('glendalough', 'skim') : ''; this.ui.save(); toast(n < 2 ? `🪨 Plop. One jump. The boy nods: “Mine do that, too.”${p}` : `🪨 ${n} jumps! ${first ? 'Not bad at all.' : up ? `Better than ever: your best was ${best}.` : n === best ? 'As good as your best.' : `Not as good as your best: ${best}.`}${p}`, 5200); }); };
    });
  }
}
