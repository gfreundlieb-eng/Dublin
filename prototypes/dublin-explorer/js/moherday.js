// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// The day at the Cliffs of Moher, what one does there: say what goes by outside the bus, fetch tea in the break, help Hank with
// his old photo, look for birds through a telescope, fly a kite, repeat a tune on a tin whistle, and sit on a bench until the
// sun is in the sea and everybody one has met has come to watch it. Texts for reading: moherlore.js; the places: moher.js.
import { rng } from './math.js';
import { Road } from './bus.js';
import { ROOMS } from './roomlore.js';
import { Keepsakes } from './moherhome.js';

/** What is spoken; recordings have the same words. */
export const WESTERN = {
  next: n => `Next stop: ${n}.`, end: { Doolin: 'Here we are: Doolin! Mind your step, and mind the wind.', "St Stephen's Green": "Saint Stephen's Green, last stop. Safe home, everybody!" },
  rest: 'We have a little break here. Would you get me a cup of tea, love?', tea: "You're a star. Now I can drive to the end of the world.", ask: 'That was some day! What was the best part?', nice: "Ah, that's lovely. I'll tell the next bus.",
  hank: "This is my great-grandmother's house. It's somewhere near Doolin. How do I ask people?", luck: 'Thank you! Wish me luck.', found: 'I found it! The house is still there, and there was a light in the window.',
  birds: 'No puffins today, but have a look. There is always somebody at home!', kite: 'Do you want to hold it? But don\'t let go!', song: 'Listen first. Then you play it.', bravo: 'Micho would be proud of you!',
  sit: 'Sit down, there is room for one more.', last: 'Look, there it goes. Next stop: America.' };
/** What one can see from the bus: letter of the piece of country -> the thing, wrong ones, why. */
const SIGHTS = { c: ['🏰', 'I can see a castle!', ['I can see a caste!', 'I can to see a castle!'], 'CAN + see, without “to”. And a castle has a silent t.'], h: ['🌬️', "There are three wind turbines over there!", ['There is three wind turbines over there!', 'It gives three wind turbines over there!'], 'es gibt = THERE ARE (more than one).'], r: ['🌉', "We're crossing a river!", ['We cross a river now!', "We're crossing a rival!"], 'It is happening right now: WE\'RE crossING.'] };
/** Birds in the telescope: a picture, what the ranger says about it, right name first. */
const BIRDS = [
  ['It is grey and white, and it does not move its wings. It just sails on the wind.', ['The fulmar', 'The robin', 'The chough'], 'It looks like a gull, but it flies like a paper plane.', '<path d="M8 62Q52 38 92 60Q100 52 108 60Q148 38 192 62Q150 54 116 70Q112 92 100 94Q88 92 84 70Q50 54 8 62Z" fill="#a9b2ba"/><path d="M86 66Q100 54 114 66Q112 90 100 92Q88 90 86 66Z" fill="#f7f6f0"/><circle cx="100" cy="58" r="10" fill="#f7f6f0"/><path d="M96 51L100 40L104 51Z" fill="#d9b04a"/><circle cx="95" cy="57" r="1.8" fill="#16181c"/><circle cx="105" cy="57" r="1.8" fill="#16181c"/>'],
  ['It is black, but its beak and its legs are red.', ['The chough', 'The raven', 'The puffin'], 'Two black birds live here. Only one has a red beak.', '<path d="M52 96Q54 60 92 54Q132 52 150 84L190 104L146 104Q118 116 84 110Q62 108 52 96Z" fill="#17181f"/><circle cx="66" cy="60" r="19" fill="#17181f"/><path d="M50 56Q24 60 14 82Q30 70 52 68Z" fill="#d2341f"/><circle cx="60" cy="56" r="2.6" fill="#f4f1e8"/><path d="M92 110V130M108 110V130" stroke="#d2341f" stroke-width="4"/>'],
  ['It is black, too, and it is the biggest one of its family. It says “kronk”.', ['The raven', 'The fulmar', 'The chough'], 'It is as big as a buzzard, with a strong black beak.', '<path d="M44 98Q44 56 90 50Q136 48 156 84L194 112L146 108Q116 122 78 114Q54 110 44 98Z" fill="#101116"/><circle cx="62" cy="54" r="23" fill="#101116"/><path d="M46 44Q20 46 8 60Q26 64 48 64Z" fill="#23252c"/><circle cx="56" cy="49" r="2.8" fill="#f4f1e8"/><path d="M90 114V131M108 114V131" stroke="#23252c" stroke-width="5"/>']];
/** Notes of the whistle and the tunes to repeat, one note longer each time. */
const NOTES = [['D', 587.3, '#c9402e'], ['E', 659.3, '#d9862e'], ['F♯', 740, '#d9b52e'], ['A', 880, '#2f8a5a'], ['B', 987.8, '#2f6fa8']], TUNE = [0, 3, 4, 3, 2, 0];
const BEST = [['🌅', 'The sunset was the most beautiful thing I have ever seen.'], ['🎶', 'The music in Doolin was better than any concert.'], ['🐦', 'I have never been so high above the birds!'], ['👋', 'The nicest thing was that everybody came to the bench.']];
/** The light when the sun has gone. */
const LOW = { sunCol: [0.62, 0.22, 0.12], sky: [0.4, 0.34, 0.5], ground: [0.27, 0.23, 0.27], fogCol: [0.3, 0.18, 0.27], skyTop: [0.055, 0.06, 0.19], skyHor: [0.95, 0.36, 0.16] }, BLUE = { sunCol: [0.13, 0.13, 0.22], sky: [0.27, 0.27, 0.42], ground: [0.17, 0.17, 0.22], fogCol: [0.11, 0.09, 0.19], skyTop: [0.02, 0.028, 0.09], skyHor: [0.42, 0.2, 0.26] };
const mix = (a, b, t) => a + (b - a) * t, sat = v => Math.max(0, Math.min(1, v)), ease = t => t * t * (3 - 2 * t);

export class Westward {
  constructor(trips) { this.T = trips; this.ui = trips.ui; this.R = rng(1835); this.t = 0; this.sun = 0; this.kept = new Keepsakes(this); }
  get st() { return this.T.st; }
  get home() { return this.T.journey.home; }
  done(id, k, n) { return this.T.harbour.done(id, k, n); }
  tell(t, who, body) { if (this.ui.canSpeak()) this.ui.voice.say(t, { body, who, only: true }); }
  quiz(q, then) { this.ui.purse().quiz({ mute: 1, ...q }, then); if (q.voice) this.tell(q.say, q.who, q.body); }

  enter(m) {
    this.kept.leave();
    if (m.id === 'coach') {
      if (!this.road) this.road = new Road(this.ui.ctx().r, this.ui.tune, 'coach'); m.ride = this.road; m.spare = () => { const l = [...m.meshes, ...this.road.all]; this.road = null; return l; }; this.road.begin(this.home); Object.assign(m.env, m.moods[this.home ? 1 : 0]); this.hi = 1.4; this.seen = new Set(); this.pause = false; this.away = 0;
      const on = this.home; m.allSpots ||= m.spots; m.awake ||= { groups: m.groups, murmur: m.murmur }; m.groups = on ? [] : m.awake.groups; m.murmur = on ? 0.008 : m.awake.murmur; let i = 0;
      for (const c of m.people) { if (c === m.driver) continue; c.awake ||= { lines: c.lines, lid: c.own?.lid || 0, update: c.update.bind(c) }; const side = c.pos[0] < 0 ? 1 : -1, k = 0.055 + (i++ % 3) * 0.03; c.own = { ...c.own, lid: on ? 1 : c.awake.lid }; c.lines = on ? i % 2 ? ['Zzz …'] : null : c.awake.lines; c.look2at = null; c.update = dt => { if (on) { c.gaze = null; c.tilt = [0.035 + 0.012 * Math.sin(this.t * 1.3 + k * 90), side * k]; } else c.tilt = null; c.awake.update(dt); }; }
      this.spots(m);
    }
    if (m.id === 'moher') { this.sun = 0; this.lift = 0; m.eve ||= JSON.parse(JSON.stringify(m.env)); this.shade(m); m.flyer = null; this.part(m); }
    this.kept.enter(m);
  }
  /** Everybody goes back to where they were in the afternoon. */
  part(m) { this.came = m.calm = false; this.queue = null; for (const c of Object.values(m.friends)) { c.pos.splice(0, 3, ...c.homeAt.pos); c.yaw = c.homeAt.yaw; c.lines = c.homeAt.lines ||= c.lines; c.play('idle', 0.01); } }
  /** Which things there are to do in the bus just now. */
  spots(m) { m.spots = m.allSpots.filter(s => s.id === 'line' || (this.home ? s.id === 'best' || s.id === 'along' : s.id === 'hank' || s.id === 'spy' && this.view || s.id === 'break' && this.pause)); }
  update(dt, m) { this.t += dt; if (m.id === 'coach' && this.road) this.drive(dt, m); if (m.id === 'moher') this.cliffs(dt, m); this.kept.update(dt, m); }
  draw(r, m) { if (m.id === 'coach') this.road?.draw(r); }
  act(kind) { if (['cow', 'pebble', 'along'].includes(kind)) return this.kept.act(kind); this[{ scope: 'birds', kite: 'fly', sunset: 'bench', whistle: 'whistle', hank: 'photo', spy: 'spy', break: 'tea', best: 'best' }[kind]](); }

  // ---------------------------------------------------------------- the bus
  drive(dt, m) {
    const { toast, tune } = this.ui, R = this.road, free = document.getElementById('modal')?.classList.contains('hide') && !this.ui.voice.run; if (this.hi > 0 && (this.hi -= dt) <= 0) toast(this.home ? '🚌 The bus home. Three hours, and everybody is asleep before the first corner. Only Carmel hums.' : "🚌 Seven o'clock in the morning, St Stephen's Green. Carmel, the driver, has a flask, a map and a very good mood.", 6000);
    const e = R.update(dt), n = R.name(R.at); m.driver.gaze = null;
    if (e === 'go') { this.pause = false; const q = R.name(R.at + 1); toast(`🔊 Next stop: ${q}.`, 3200); if (free) this.tell(WESTERN.next(q), 'sinead', 'f'); this.spots(m); }
    if (e === 'stop' && !R.last && n === 'Moneygall' && !this.home) { this.pause = true; R.wait = this.st.tea ? tune.ride_stop * 2 : tune.break_wait; toast('☕ Moneygall. Half-time! Carmel would love a cup of tea.', 5600); if (free) this.tell(WESTERN.rest, 'sinead', 'f'); this.T.inside.tell(m.driver, 'Would you get me a tea, love?'); this.spots(m); }
    if (e === 'stop' && R.last) { toast(this.home ? "🚌 St Stephen's Green, the last stop. Time to get off!" : '🌅 Doolin! You can smell the sea. Time to get off.', 6500); if (free) this.tell(WESTERN.end[n], 'sinead', 'f'); }
    const v = !this.home && !this.pause ? R.near(Object.keys(SIGHTS).filter(k => !this.seen.has(k))) : null; if (v !== this.view) { this.view = v; this.spots(m); if (v) toast('👀 Look out of the window, there is something!', 2600); } { const s = m.allSpots.find(s => s.id === 'spy'), p = this.ui.at(); s.pos = [p[0], p[2]]; s.at = [p[0] > 0 ? 1.55 : -1.55, 1.55, p[2] - 0.7]; }
  }
  spy() {
    const k = this.view, S = SIGHTS[k]; if (!S) return; if (!this.looked) { this.looked = 1; this.ui.look(Math.PI / 2 + 0.15, 0.03); this.ui.sound.play('step0', 0.2); return void setTimeout(() => { if (this.T.inside.id === 'coach') { this.view = k; this.spy(); } this.looked = 0; }, 2400); } const [icon, right, wrong, no] = S, { closeModal, toast } = this.ui; this.quiz({ icon, title: 'I spy with my little eye', sub: 'The children behind you are playing, too', face: '👧', say: 'What can you see? Quick, before it is gone!', ask: 'What do you say?', a: [right, ...wrong], no, key: 'spy' + k }, () => { closeModal(); this.seen.add(k); this.view = null; this.spots(this.T.inside.room); const n = this.st.spy = Math.max(this.st.spy || 0, this.seen.size), all = Object.keys(SIGHTS).length; if (this.T.inside.has('coach', 'spy')) return toast(`${icon} “I saw it first!” says the girl.`, 3000); toast(this.seen.size === all ? `${icon} All three! The girl gives you half of her biscuit.${this.done('coach', 'spy')}` : `${icon} Well spotted! ${n} of ${all}.`, 4200); });
  }
  tea() {
    const { closeModal, toast, sound } = this.ui, R = this.road; if (this.st.tea) { this.tell(WESTERN.tea, 'sinead', 'f'); return toast('☕ Carmel has got her tea already. She is stirring and stirring.', 3200); }
    this.quiz({ icon: '☕', title: 'The counter of the rest stop', sub: 'A long queue, and it smells of bacon', face: '👩‍🍳', say: 'Next, please!', ask: 'One tea for you, one for Carmel. What do you say?', a: ['Two teas to take away, please.', 'Two teas to take with, please.', 'Two teas for going, please.'], no: 'zum Mitnehmen = TO TAKE AWAY.', key: 'tea1' }, () => this.quiz({ icon: '🥛', title: 'Two paper cups', sub: 'Carmel drinks her tea with milk', face: '👩‍🍳', say: 'Milk and sugar?', ask: 'What do you answer?', a: ['A drop of milk in one, please, but no sugar.', 'A drop milk in one, please, but none sugar.', 'A drop from milk in one, please, but not sugar.'], no: 'a drop OF milk; NO sugar.', key: 'tea2' }, () => { closeModal(); this.st.tea = 1; const p = this.done('coach', 'break'); this.ui.hold('cup'); sound.play('step0', 0.3); R.wait = 5; this.tell(WESTERN.tea, 'sinead', 'f'); this.T.inside.tell(this.T.inside.room.driver, "You're a star!"); toast(`☕ “You're a star.” Carmel pays for both.${p}`, 5200); }));
  }
  photo() {
    const { closeModal, toast } = this.ui, m = this.T.inside.room; if (this.home) return; if (this.st.hank) { this.tell(WESTERN.luck, 'wallace', 'm'); return this.T.inside.tell(m.hank, 'I am so nervous!'); }
    this.quiz({ icon: '📷', title: 'Hank from Ohio', sub: 'He is holding a very old photo of a small house', face: '👴', body: 'm', who: 'wallace', voice: 1, say: WESTERN.hank, ask: 'How can he ask politely?', a: ['Excuse me, do you know where this house is?', 'Excuse me, do you know where is this house?', 'Excuse me, know you where this house is?'], no: 'After “do you know where …” the order is normal: this house IS.', key: 'hank' }, () => { closeModal(); this.st.hank = 1; this.tell(WESTERN.luck, 'wallace', 'm'); this.T.inside.tell(m.hank, 'Wish me luck!'); toast(`📷 He writes your sentence on the back of the photo.${this.done('coach', 'hank')}`, 5200); });
  }
  best() {
    const { openModal, closeModal, head, esc, toast } = this.ui; openModal(`${head('💬', 'Carmel, at the wheel', 'She speaks quietly, because everybody is asleep')}<div class="body"><div class="tour"><div class="av">👩‍✈️</div><div class="bubble"><span>“${esc(WESTERN.ask)}”</span></div></div><div class="btnrow" style="flex-direction:column;align-items:stretch">${BEST.map(([i, t], k) => `<button class="btn sec" data-b="${k}" style="text-align:left">${i} ${esc(t)}</button>`).join('')}</div><p class="small">There is no wrong answer. Your sentence goes into your notebook.</p></div>`, c => { this.tell(WESTERN.ask, 'sinead', 'f'); c.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { this.st.best = +b.dataset.b; closeModal(); this.tell(WESTERN.nice, 'sinead', 'f'); const p = this.T.inside.has('coach', 'best') ? '' : this.done('coach', 'best'); this.ui.save(); toast(`💬 She smiles in the mirror and turns the lights down a little.${p}`, 5200); const m = this.T.inside.room; m.glow = Math.min(m.glow, 0.55); }); });
  }

  // ---------------------------------------------------------------- on the cliffs
  birds(i = 0) {
    const { openModal, closeModal, head, esc, answers, sound, toast } = this.ui; if (i === 0) this.tell(WESTERN.birds, 'shauna', 'f'); if (i === BIRDS.length) { closeModal(); const old = this.st.birds; this.st.birds = 1; const p = old ? '' : this.done('moher', 'scope'); return toast(`🔭 A fulmar, a chough and a raven. Nuala writes them into her book, with your name next to them.${p}`, 6000); } const [text, a, no, art] = BIRDS[i];
    openModal(`${head('🔭', "Nuala's telescope", `Bird ${i + 1} of ${BIRDS.length}`)}<div class="body"><svg viewBox="0 0 200 150" role="img" aria-label="A bird in the telescope" style="display:block;width:100%;max-width:270px;margin:0 auto 8px"><defs><clipPath id="oEye"><circle cx="100" cy="75" r="72"/></clipPath><linearGradient id="oSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa6cc"/><stop offset="1" stop-color="#f6c99a"/></linearGradient></defs><g clip-path="url(#oEye)"><rect width="200" height="150" fill="url(#oSky)"/><path d="M0 128Q40 116 90 126T200 120V150H0Z" fill="${i ? '#7f9048' : '#4d7f96'}"/>${art}</g><circle cx="100" cy="75" r="72" fill="none" stroke="#1c1f24" stroke-width="7"/></svg><p>“${esc(text)}”</p><div class="q"><h3>Which bird is it?</h3><div class="ans">${answers(a, 'bird' + i)}</div><div class="fb" aria-live="polite"></div></div><div class="btnrow"><button class="btn hide" id="oNext">Go on ➜</button><button class="btn sec" data-close>Later</button></div></div>`, c => { const fb = c.querySelector('.fb'), go = c.querySelector('#oNext'); let over = false; go.onclick = () => this.birds(i + 1); c.querySelectorAll('.ans button').forEach(b => b.onclick = () => { if (over) return; if (+b.dataset.i) { sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = '✗ ' + no; return; } over = true; b.classList.add('ok'); sound.play('right', 0.6); fb.textContent = '✓ Correct! ' + no; go.classList.remove('hide'); go.focus(); }); });
  }
  fly() {
    const { closeModal, toast, sound } = this.ui, m = this.T.inside.room, f = m.friends.finn; if (m.flyer) { m.flyer = null; if (this.T.inside.lounge.present()) return; this.T.inside.tell(f, 'You can have it again!'); return toast('🪁 You give the kite back to Finn.', 3000); }
    const take = () => { closeModal(); m.flyer = this.ui.at(); sound.play('wing', 0.4); this.T.inside.tell(f, "Don't let go!"); this.tell(WESTERN.kite, '', 'm'); };
    if (this.st.kite) { take(); return toast('🪁 The kite pulls at your hand. Walk a little!', 4000); }
    this.quiz({ icon: '🪁', title: 'Finn, nine years old', sub: 'His kite is higher than the tower', face: '👦', body: 'm', say: WESTERN.kite, ask: 'You would like to try. What do you say?', a: ["Yes, please! I'll be careful.", "Yes, please! I'll be carefully.", "Yes, please! I'll become careful."], no: 'How will you BE? CareFUL. And “become” means “werden”.', key: 'kite' }, () => { take(); this.st.kite = 1; toast(`🪁 You feel the wind in the string. It wants to go to America!${this.done('moher', 'kite')}`, 6000); });
  }
  whistle() {
    const { openModal, closeModal, head, esc, sound, toast } = this.ui, first = !this.st.whistle; let n = 3, at = 0, busy = true, alive = true; openModal(`${head('🎶', 'The tin whistle', first ? 'It lies on the table, and everybody looks at you' : 'Once more!')}<div class="body"><p>“${esc(WESTERN.song)}”</p><p id="wT" aria-live="polite"><b>Listen …</b></p><div style="display:grid;grid-template-columns:repeat(${NOTES.length},1fr);gap:8px">${NOTES.map(([a, , c], i) => `<button data-n="${i}" aria-label="Note ${a}" style="min-height:76px;border:0;border-radius:14px;background:${c};color:#fff;font:800 22px var(--ui,inherit);transition:transform .08s,filter .08s">${a}</button>`).join('')}</div><div class="btnrow"><button class="btn sec" id="wA">🔁 Listen again</button><button class="btn sec" data-close>Later</button></div></div>`, c => {
      const T = c.querySelector('#wT'), B = [...c.querySelectorAll('[data-n]')], flash = i => { B[i].style.transform = 'scale(1.09)'; B[i].style.filter = 'brightness(1.45)'; setTimeout(() => { B[i].style.transform = B[i].style.filter = ''; }, 260); }, note = i => { flash(i); sound.whistle?.(NOTES[i][1]); }, run = () => { busy = true; at = 0; T.innerHTML = '<b>Listen …</b>'; TUNE.slice(0, n).forEach((q, i) => setTimeout(() => { if (alive && T.isConnected) note(q); }, 500 + i * 480)); setTimeout(() => { if (!T.isConnected) return; busy = false; T.innerHTML = `<b>Your turn!</b> ${n} notes.`; }, 560 + n * 480); };
      this.tell(WESTERN.song, 'stephen', 'm'); run(); c.querySelector('#wA').onclick = () => { if (!busy) run(); };
      B.forEach((b, i) => b.onclick = () => { if (busy || !alive) return; note(i); if (i !== TUNE[at]) { busy = true; T.innerHTML = '<b>Nearly!</b> Listen again.'; return setTimeout(() => T.isConnected && run(), 900); } if (++at < n) return; busy = true; if (n < TUNE.length) { n = n === 3 ? 4 : TUNE.length; T.innerHTML = '<b>Yes! And a little longer:</b>'; return setTimeout(() => T.isConnected && run(), 900); } alive = false; setTimeout(() => { closeModal(); this.st.whistle = 1; this.T.inside.applause(); this.tell(WESTERN.bravo, 'stephen', 'm'); toast(`🎶 “Micho would be proud of you!” The whole pub claps.${first ? this.done('fisher', 'whistle') : ''}`, 5600); }, 600); });
    });
  }

  // ---------------------------------------------------------------- the bench where the day ends
  bench() {
    const { toast, hold, look } = this.ui, m = this.T.inside.room, C = this.T.comfort, [x, z, yaw] = m.seat; if (C.seat) return this.sun > 0.86 ? this.goodbye() : toast('🌅 Wait a little. The sun is still above the water.', 2600); m.flyer = null;
    const u = 0.42; C.seat = { pos: [x + Math.sin(yaw) * 0.28 + Math.cos(yaw) * u, m.ground(x, z) + 0.03, z + Math.cos(yaw) * 0.28 - Math.sin(yaw) * u], yaw, from: [...this.ui.at()] }; hold('cup'); look(yaw + Math.PI + 0.2, 0.0); this.lift = 0; if (!this.came) this.gather(m); toast(this.sun > 0.86 ? '🌅 You sit down again. The sky is still red.' : '🌅 There is a flask and a rug. You pour yourself a cup of tea and look at the sun.', 5200);
  }
  /** The people one has met today come to the bench, one after the other. */
  gather(m) {
    this.came = m.calm = true; for (const c of Object.values(m.friends)) c.lines = null; const F = m.friends, [x, z, yaw] = m.seat, c = Math.cos(yaw), s = Math.sin(yaw), S = [[F.nuala, -2.1, 0.5, 3, WESTERN.sit], [F.donal, 2.5, 0.6, 7, 'Forty years, and it is new every time.'], [F.finn, -1.35, 1.9, 10, 'Is the sun hot when it falls into the sea?'], [F.hank, 1.7, 2.0, 14, this.st.hank ? WESTERN.found : 'I have never seen anything like it.'], [F.carmel, 3.3, 1.5, 18, 'The bus can wait. This cannot.'], [F.saoirse, -3.1, 1.4, 22, 'This one is for the sun.']]; this.queue = S.map(([ch, u, v, t, text]) => { const X = x + c * u + s * v, Z = z - s * u + c * v; return { ch, to: [X, Z], from: [X - s * 9 - c * 4, Z - c * 9 + s * 4], t, text, yaw }; });
  }
  cliffs(dt, m) {
    const C = this.T.comfort, { tune, look, toast } = this.ui; const p = this.ui.at(); if (m.flyer) m.flyer = p; if (this.came && !C.seat && Math.hypot(p[0] - m.seat[0], p[2] - m.seat[1]) > 16) this.part(m);
    if (C.seat) { const was = this.sun; this.sun = Math.min(1, this.sun + dt / tune.sunset_wait); this.lift += dt; if (this.lift < 5) look(null, -0.07, dt * 0.5);
      for (const q of this.queue || []) { q.t -= dt; if (q.t > 0) continue; const c = q.ch; if (!q.on) { q.on = true; c.pos.splice(0, 3, q.from[0], m.ground(...q.from), q.from[1]); c.play('walk', 0.1); } if (q.there) { c.yaw = q.yaw; continue; } const dx = q.to[0] - c.pos[0], dz = q.to[1] - c.pos[2], l = Math.hypot(dx, dz), d = Math.min(l, 1.5 * dt); if (l > 0.05) { c.pos[0] += dx / l * d; c.pos[2] += dz / l * d; c.pos[1] = m.ground(c.pos[0], c.pos[2]); c.yaw = Math.atan2(dx, dz); } else { q.there = true; c.play('idle', 0.3); c.yaw = q.yaw; this.T.inside.tell(c, q.text); if (c === m.friends.nuala) this.tell(WESTERN.sit, 'shauna', 'f'); if (c === m.friends.hank && this.st.hank) this.tell(WESTERN.found, 'wallace', 'm'); } }
      if (was < 0.62 && this.sun >= 0.62) { this.tell(WESTERN.last, 'seamus', 'm'); this.T.inside.tell(m.friends.donal, WESTERN.last); toast('🌅 The sun touches the water. Nobody says a word.', 5200); } if (was < 1 && this.sun >= 1) toast('🌅 The sun has gone, and the whole sky is glowing.', 5200); }
    this.shade(m);
  }
  /** The light for this moment: first red, then blue. The sun goes down into the sea. */
  shade(m) { const n = this.sun, a = ease(sat((n - 0.12) / 0.68)), b = ease(sat((n - 0.8) / 0.2)), E = m.env, V = m.eve; for (const q in LOW) for (let i = 0; i < 3; i++) E[q][i] = mix(mix(V[q][i], LOW[q][i], a), BLUE[q][i], b * 0.42); E.sun[1] = mix(V.sun[1], -0.035, sat(n / 0.8)); m.night = b * 0.24; }
  goodbye() {
    const { closeModal, toast, sound } = this.ui, m = this.T.inside.room, F = m.friends; if (this.T.inside.has('moher', 'sunset')) return this.T.inside.tell(F.nuala, 'Mind yourself on the way down!');
    this.quiz({ icon: '🌅', title: 'Everybody is here', sub: 'Nuala, Donal, Finn, Hank, Carmel and Saoirse', face: '👩‍🌾', say: 'Well? Was it worth the long way?', ask: 'What do you say?', a: ["It's the most beautiful sunset I've ever seen.", "It's the most beautiful sunset I ever have seen.", "It's the beautifulest sunset I've ever seen."], no: 'the MOST beautiful … I\'VE EVER SEEN.', key: 'sunset' }, () => { closeModal(); sound.play('found', 0.5); this.st.sunset = 1; for (const c of Object.values(F)) if (c !== F.saoirse) { c.play('wave', 0.2); c.cheer = 2.4; } this.T.inside.tell(F.donal, 'Fair play to you!'); toast(`🌅 For a while nobody says anything. Then Saoirse plays, and Finn yawns.${this.done('moher', 'sunset')}`, 7000); });
  }

  // ---------------------------------------------------------------- what is said about it, and the notebook
  what(id, room) {
    const k = this.kept.what(id); if (k) return k;
    if (room === 'moher') { if (id === 'sunset') return !this.T.comfort.seat ? '🌅 Sit down and watch the sunset' : this.sun > 0.86 ? '💬 Talk to the others' : '☕ Drink your tea'; if (id === 'kite') return this.T.inside.room.flyer ? '🪁 Give the kite back' : this.st.kite ? '🪁 Fly the kite again' : "🪁 Look at Finn's kite"; }
    if (room === 'coach') { if (id === 'spy') return '👀 Say what you can see!'; if (id === 'break') return this.st.tea ? '☕ Look at Carmel' : '☕ Get two teas'; } return '';
  }
  page(esc, rows) { const t = this.st, I = this.T.inside; if (!t.went_moher) return ''; const small = [t.tea && '☕ Carmel says that I am a star.', t.hank && '📷 I helped Hank to ask for the house.', t.birds && '🔭 A fulmar, a chough and a raven.', t.kite && '🪁 I flew a kite above the Atlantic.', t.whistle && '🎶 I can play six notes on the tin whistle.', t.sunset && '🌅 I saw the sun go down, with friends.', ...this.kept.small()].filter(Boolean); return `<div class="note"><h3>🌅 Cliffs of Moher (${rows})</h3>${small.length ? `<p>${small.join('<br>')}</p>` : ''}${t.best !== undefined ? `<p class="mine">“${esc(BEST[t.best][1])}”</p>` : ''}<p class="mine"><b>Dublin English</b><br>${['farmer', 'ranger', 'singer'].filter(k => I.has('moher', k)).map(k => ROOMS.moher.spots[k]).map(s => `${esc(s.phrase)} = ${esc(s.means)}`).join('<br>') || 'Talk to the people on the cliffs.'}</p></div>`; }
}
