// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// After closing time: for those who have done everything (or know a word), Mr. G lends his jacket. One plays as him; the own
// game waits untouched meanwhile, because everything here happens on a copy. Chase and cars: chase.js, small games: lategames.js.
import { HIS } from './mrg.js';
import { mrgLook } from './morning.js';
import { ROOMS } from './roomlore.js';
import { isPub } from './rooms.js';
import { rng } from './math.js';
import { WORDS } from './latewords.js';
import { Chase, CARNAMES } from './chase.js';
import { split, Brawl, sober, wall } from './lategames.js';
import * as vault from './vault.js';

const CSS = `.late .top .pill,.late #bPurse,.late #bMap,.late #bNote,.late #bQuiz,.late #bMenu,.late #emo,.late #emos,.late #hunt,.late #post,.late #cheer,.late #ridePr{display:none!important}.late .top{justify-content:flex-end}.late #bSound{display:flex}
#late{position:absolute;inset:0;pointer-events:none}#late button{pointer-events:auto}#lateP{position:absolute;left:12px;top:10px;background:#0a1712e8;border:1px solid #ffffff47;border-radius:18px;color:#fff;padding:8px 14px;text-align:left;font-weight:900;display:grid;gap:2px;font-size:17px}#lateP .w{letter-spacing:2px;font-size:20px}#lateP .w i{font-style:normal;filter:grayscale(1);opacity:.35}#lateP .w i.on{filter:none;opacity:1}#lateP small{opacity:.8;font-size:12px}
#lateX{position:absolute;right:120px;bottom:186px;min-height:50px;padding:0 18px;border-radius:25px;background:#b3262e;color:#fff;font-weight:900;font-size:16px;box-shadow:0 4px 14px #0005}#lateH{position:absolute;right:12px;top:70px;min-height:44px;padding:0 14px;border-radius:22px;background:#0a1712e8;color:#fff;font-weight:800;font-size:14px}
.late.fight #joy,.late.fight #run,.late.fight #jump,.late.fight #act,.late.fight #goIn,.late.fight #target,.late.fight #lateX,.late.drive #goIn{display:none!important}.late.chased #lateP{box-shadow:0 0 0 3px #2f6bd8;animation:lateB .7s infinite}@keyframes lateB{50%{box-shadow:0 0 0 3px #c62828}}
#lateF{position:absolute;inset:0;overflow:hidden}#lateF .cue{position:absolute;left:50%;top:15%;transform:translateX(-50%) rotate(-3deg);background:#ffd83a;color:#1b1206;border:4px solid #1b1206;border-radius:16px;padding:8px 22px;font:900 clamp(26px,5vw,46px)/1.1 inherit;white-space:nowrap;font-weight:900;font-size:clamp(26px,5vw,46px)}#lateF .bar{position:absolute;left:50%;top:calc(15% + 98px);width:260px;height:12px;margin-left:-130px;border-radius:6px;background:#0008;overflow:hidden}#lateF .bar i{display:block;height:100%;background:#ffd83a}#lateF .hits{position:absolute;left:50%;top:calc(15% + 116px);transform:translateX(-50%);color:#fff;font-weight:900;font-size:22px;text-shadow:0 2px 4px #000}
#lateF .moves{position:absolute;left:0;right:0;bottom:22px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;padding:0 10px}#lateF .moves button{min-height:70px;min-width:min(150px,42vw);border-radius:20px;background:#fff;color:#143e36;font-weight:900;font-size:20px;box-shadow:0 5px 0 #0005;touch-action:none}#lateF .pow{position:absolute;font-weight:900;font-size:clamp(34px,7vw,72px);color:#ffd83a;-webkit-text-stroke:3px #1b1206;paint-order:stroke fill;transform:rotate(var(--r));animation:lateP .8s forwards}#lateF .pow.me{color:#fff}@keyframes lateP{0%{scale:.2}25%{scale:1.25}100%{scale:1;opacity:0}}
@media (max-width:600px){#lateX{right:16px;bottom:338px}#lateH{top:64px}}@media (prefers-reduced-motion:reduce){.late.chased #lateP{animation:none}}`;
/** The dares: key, what to do, how often. */
export const DARES = [['split', '🍺 Split the G', 1], ['crawl', '🚪 Drink in three different pubs', 3], ['insult', '🗯️ Insult ten people', 10], ['brawl', '🥧 Win a brawl', 1], ['car', '🚗 Borrow a car', 1], ['bus', '🚌 Borrow a bus', 1], ['patrol', '🚓 Borrow the Garda car', 1], ['escape', '☘️ Get away with three shamrocks', 1], ['five', '🚨 Be wanted with five shamrocks', 1], ['cell', '😴 Pass the sober test', 1]];

export class Late {
  /** ui: what this needs from the game (game.js). */
  constructor(ui) { this.ui = ui; this.on = false; this.pints = 0; this.t = 0; this.R = rng(1987); this.words = WORDS; this.chase = null; this.seat = null; this.fight = null; this.swayX = 0; }
  // ------------------------------------------------------------------ the way in
  /** Everything there is to do has been done. */
  get earned() { return this.ui.all(); }
  /** Several times a second in the normal game: tell once that something is waiting. */
  watch(dt) { this.look = (this.look || 0) - dt; if (this.look > 0) return; this.look = 4; const S = this.ui.S(); if (S.late?.ok || !this.earned) return; S.late = { ...S.late, ok: 1 }; this.ui.save(); this.ui.sound.play('found', 0.6); this.ui.toast('🤫 Psst … somebody at a bar has a key for you.', 7000); }
  get open() { return !!this.ui.S().late?.ok; }
  /** Five quick taps on his face: he asks for a word. */
  knock(el) { let n = 0, t = 0; el.addEventListener('click', () => { const now = Date.now(); n = now - t < 900 ? n + 1 : 1; t = now; if (n === 5) this.ask(); }); }
  ask() {
    const { openModal, head, closeModal, sound } = this.ui; openModal(`${head('🥸', '…', '')}<div class="body"><form id="lF"><input id="lC" type="password" autocomplete="off" aria-label="…" style="width:100%;min-height:56px;font-size:22px;padding:0 16px;border-radius:14px;border:2px solid #0003"><div class="fb" aria-live="polite"></div><div class="btnrow"><button class="btn">…</button></div></form></div>`, k => {
      const i = k.querySelector('#lC'), fb = k.querySelector('.fb'); i.focus(); k.querySelector('#lF').onsubmit = async e => { e.preventDefault(); fb.textContent = '…'; const w = await this.unlock(i.value); if (!i.isConnected) return; if (!w) { sound.play('wrong', 0.5); fb.textContent = '“Never heard of it.”'; i.value = ''; return; } closeModal(); this.start(w); }; });
  }
  unlock(code) { return vault.open(code); }
  // ------------------------------------------------------------------ on and off
  start(words = null) {
    if (this.on) return; const u = this.ui; u.dark(() => {
      if (this.on) return;
      u.calm(); this.kept = JSON.stringify(u.S()); u.store(this.kept); { const K = u.S(); this.ghost = [K.name, K.look, { pos: [...(K.pos || [0, 0, 0])], yaw: 0, a: { clip: 'idle' }, speedMul: 1 }]; } this.best = { ...(u.S().late || {}) }; this.on = true; this.round = (this.round || 0) + 1; this.busy = false; this.words = words ? { ...WORDS, ...words } : WORDS; this.rough = !!words; this.clips = null; words?.more?.().then(c => this.clips = c); this.pints = 0; this.craic = 0; this.did = {}; this.pubs = {}; this.t = 0; this.said = 0;
      const { manner, prop, ...look } = mrgLook(u.S()); u.setS({ ...JSON.parse(this.kept), look: { ...u.S().look, wear: null, pack: null, freckles: false, rings: false, cuffs: false, girth: '', ...look, prop: null }, target: null }); Object.defineProperty(ROOMS, 'cell', { value: { title: 'Garda station', icon: '👮', at: 'none', spots: {} }, configurable: true, enumerable: false });
      this.chase = new Chase(this); document.body.classList.add('late'); if (!this.css) { this.css = document.createElement('style'); this.css.textContent = CSS; document.head.appendChild(this.css); } this.build(); u.wear(); this.refresh(); const id = u.inside.id; if (id) { this.clear(); u.enter(id, u.inside.from); }
      setTimeout(() => this.on && this.welcome(), 700);
    });
  }
  welcome() { const { openModal, head } = this.ui; openModal(`${head('🔑', 'The lock-in', 'After closing time')}<div class="body"><p>${this.words.intro}</p>${this.list()}<p class="small">This is a cartoon. Nobody gets hurt, and the cars are made of cardboard. In real life: never drink and drive.</p><div class="btnrow"><button class="btn" data-close>Sláinte!</button></div></div>`); }
  /** Back into the own game, exactly as it was. */
  stop() {
    if (!this.on) return; const u = this.ui; u.dark(() => { u.calm(); this.stand(true); this.fight?.end(); this.fight = null; this.chase.end(); const room = u.inside.id; if (room) u.leaveRoom(); this.clear(); const S = JSON.parse(this.kept); S.late = this.best = { ...this.best, tea: 1, note: this.best.note || 1 }; this.on = false; u.setS(S); delete ROOMS.cell; this.box.remove(); document.body.classList.remove('late', 'chased', 'fight', 'drive'); this.blur(0); u.wear(); const p = S.pos || [u.player().pos[0], 0, u.player().pos[2]]; u.place(p[0], p[1], p[2], S.yaw || 0); u.save(); u.refresh(); u.toast(S.late.note === 1 ? '🌅 Good morning! That was only a dream. Was it? Somebody has left something in the lounge of the hostel …' : '🌅 Good morning! That was only a dream. Was it?', 7000); });
  }
  /** Rooms are built again, with or without the regular at the bar. */
  clear() { const i = this.ui.inside; if (i.room) i.leave(); for (const k of Object.keys(i.kept)) { this.ui.drop(i.kept[k].meshes); delete i.kept[k]; } }
  /** Remember what was reached, without touching the rest of the saved game. */
  keep() { this.best = { ...this.best, craic: Math.max(this.best.craic || 0, this.craic), dares: { ...this.best.dares, ...Object.fromEntries(DARES.filter(d => this.has(d)).map(d => [d[0], 1])) } }; const o = JSON.parse(this.kept); o.late = this.best; this.ui.store(JSON.stringify(o)); }
  has([k, , n]) { return !!this.best.dares?.[k] || (this.did[k] || 0) >= n; }
  list() { const n = DARES.filter(d => this.has(d)).length; return `<div class="note"><h3>Dares (${n}/${DARES.length})</h3><ul>${DARES.map(d => `<li>${this.has(d) ? '✓ ' : ''}${d[1]}${d[2] > 1 && !this.has(d) ? ` (${this.did[d[0]] || 0}/${d[2]})` : ''}</li>`).join('')}</ul></div>`; }
  dare(k) { const d = DARES.find(q => q[0] === k), had = this.has(d); this.did[k] = (this.did[k] || 0) + 1; if (!had && this.has(d)) { this.add(15); const all = DARES.every(q => this.has(q)); setTimeout(() => { if (!this.on) return; this.ui.toast(all ? '👑 All dares done. You are the King of the Lock-in!' : `✅ ${d[1]}`, all ? 8000 : 3500); }, 1600); this.ui.sound.play('found', 0.5); } this.keep(); this.refresh(); }
  add(n) { this.craic = Math.max(0, this.craic + n); this.refresh(); }
  // ------------------------------------------------------------------ what is on the screen
  build() {
    const b = this.box = document.createElement('div'); b.id = 'late'; b.innerHTML = '<button id="lateP" aria-label="My dares"></button><button id="lateX" class="hide"></button><button id="lateH">🌅 Go home</button>'; this.ui.hud.appendChild(b); const q = s => b.querySelector(s); this.panel = q('#lateP'); this.second = q('#lateX');
    this.panel.onclick = () => this.ui.openModal(`${this.ui.head('🍺', 'Mr. G', `${this.craic} craic · best ${Math.max(this.craic, this.best.craic || 0)}`)}<div class="body">${this.list()}<div class="btnrow"><button class="btn" data-close>Go on</button></div></div>`); this.second.onclick = () => this.other?.(); q('#lateH').onclick = () => this.stop();
  }
  refresh() { if (!this.panel) return; const n = this.chase.stars, h = `<span class="w" aria-label="Wanted: ${n} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}">☘️</i>`).join('')}</span><span>🍺 ${Math.round(this.pints)} · 🎉 ${this.craic}<small> craic</small></span>`; if (this.panel._h !== h) { this.panel._h = h; this.panel.innerHTML = h; } document.body.classList.toggle('chased', n > 0); }
  /** The more he has had, the more the picture swims. */
  blur(n) { const s = this.ui.canvas.style; if (n < 0.4) { s.filter = s.transform = ''; return; } const t = this.t, k = this.ui.tune.late_blur, a = Math.min(9, n) * k; s.filter = `blur(${(a * (0.42 + 0.22 * Math.sin(t * 0.9))).toFixed(2)}px) saturate(${(1 + a * 0.05).toFixed(2)})`; s.transform = matchMedia('(prefers-reduced-motion:reduce)').matches ? '' : `rotate(${(Math.sin(t * 0.6) * a * 0.32).toFixed(3)}deg) scale(${(1.012 + a * 0.012 + Math.sin(t * 0.8) * a * 0.002).toFixed(4)})`; }
  siren() { const c = this.ui.sound.ctx; if (!this.ui.sound.on || !c || c.state !== 'running') return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; for (let i = 0; i < 6; i++) o.frequency.setValueAtTime(i % 2 ? 480 : 640, t + i * 0.32); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.13, t + 0.05); g.gain.setValueAtTime(0.13, t + 1.8); g.gain.exponentialRampToValueAtTime(0.0008, t + 2.1); o.connect(g); g.connect(this.ui.sound.out); o.start(t); o.stop(t + 2.2); o.onended = () => g.disconnect(); }
  pick(k) { const a = this.words[k]; let i = Math.floor(this.R() * a.length); if (a.length > 1 && i === this['_' + k]) i = (i + 1) % a.length; this['_' + k] = i; return a[i]; }
  /** With his voice; the words behind the code bring recordings of their own. */
  speak(t) {
    const { sound, voice, tune } = this.ui, c = this.clips?.[t], x = sound.ctx; if (!sound.on || !x) return; if (!c) { if (voice.knows([t])) voice.say(t, HIS); return; }
    x.decodeAudioData(c.slice().buffer).then(b => { const s = x.createBufferSource(), g = x.createGain(); g.gain.value = tune.voice_volume; s.buffer = b; s.connect(g); g.connect(sound.out); s.onended = () => g.disconnect(); s.start(); }).catch(() => { });
  }
  /** A bubble over somebody, in a room or outside. */
  tell(ch, text) { const u = this.ui; if (u.inside.room) u.inside.tell(ch, text); else u.crowd().sayText(ch, text, 3); }
  get me() { const p = this.ui.player(); p.uid = 9999; if (p.far === undefined || p.far > 0 && !this.seat) p.far = 0; return p; }
  scare(q) { this.tell(q, this.pick(q.look.hat === 'garda' ? 'guard' : 'jump')); }
  bump() { this.ui.sound.play('land', 0.9, { rate: 0.7 }); }
  away() { if ((this.top || 0) >= 3) this.dare('escape'); this.top = 0; this.add(10); this.ui.toast('😮‍💨 They have lost you. +10 craic', 3500); }
  // ------------------------------------------------------------------ at the bar
  /** The stool of the regular in this pub: he does not sit there tonight. */
  settle(room, id) { this.stool = null; this.brew = 22 + this.R() * 25; const c = room.people.find(q => q.look.manner === 'mrg'); if (!c) return; room.people.splice(room.people.indexOf(c), 1); for (const g of room.groups) if (g.members.includes(c)) g.members = g.members.filter(q => q !== c); room.groups = room.groups.filter(g => g.members.length); this.stool = { pos: [...c.pos], yaw: c.yaw, bar: c.bar, id }; }
  sit() { const p = this.ui.player(), s = this.stool; this.seat = { from: [...p.pos] }; p.pos = [...s.pos]; p.yaw = s.yaw; p.look = { ...p.look, manner: 'mrg', prop: 'pint' }; p.applyLook(); p.bar = s.bar; p.uid = 3; p.far = 99; p.sip = null; p.tilt = null; p.play('sit', 0.2); p.speedMul = 1; }
  stand() { if (!this.seat) return; const p = this.ui.player(); p.pos = [...this.seat.from]; p.pos[1] = 0; this.seat = null; this.ui.wear(); }
  order() { split(this, i => { this.pints = Math.min(10, this.pints + 1); this.add([12, 6, 2, 1][i]); if (i === 0) this.dare('split'); const id = this.ui.inside.id; if (!this.pubs[id]) { this.pubs[id] = 1; this.dare('crawl'); } this.keep(); this.refresh(); if (this.pints >= 9.5) setTimeout(() => { if (this.on && !this.fight) { this.ui.closeModal(); this.sleep('😴 One too many. Everything goes dark …'); } }, 1800); }); }
  // ------------------------------------------------------------------ words, and what follows from them
  /** Who would hear it? */
  victim() { const u = this.ui, p = u.player(), room = u.inside.room, l = (room ? room.people.filter(c => !c.bronze && !room.players?.includes(c) && !room.dancers.includes(c)) : [...u.crowd().near.filter(c => !c.ride), ...this.chase.guards]); let best = null, b = room && this.seat ? 2.9 : 2.5; for (const c of l) { const d = Math.hypot(c.pos[0] - p.pos[0], c.pos[2] - p.pos[2]); if (d < b && !c.static) { b = d; best = c; } } return best; }
  insult(c) {
    if (this.said > 0) return; this.said = 1.9; const u = this.ui, room = u.inside.room, cop = c.look.hat === 'garda', again = c.cross > this.t; if (!this.seat) { const p = u.player(); p.yaw = Math.atan2(c.pos[0] - p.pos[0], c.pos[2] - p.pos[2]); p.play('talk', 0.15); this.talk = 1.3; } { const t = this.pick('insult'); this.tell(this.me, t); this.speak(t); } c.cross = this.t + 40; this.add(3); this.dare('insult');
    setTimeout(() => { if (!this.on || this.fight || u.inside.room !== room) return; const r = this.R(); if (cop) { this.tell(c, this.pick('guard')); this.chase.crime(1.3); return; } if (again || r < 0.24) { this.tell(c, this.pick('angry')); if (c.kind === 'sitter' || c.clip === 'sit' || this.seat && !room) return; setTimeout(() => this.on && !this.fight && u.inside.room === room && u.quiet() && this.brawl(c), 1100); } else this.tell(c, this.pick(r < 0.62 ? 'laugh' : 'back')); }, 1500);
  }
  /** Somebody takes him for somebody else, or him at his word. */
  brawl(c) {
    const u = this.ui; if (this.fight || this.chase.car) return; this.stand(); const p = u.player(), g = u.grid(), room = u.inside.room; let q = null; for (let i = 0; i < 16 && !q; i++) { const a = p.yaw + i * 0.4 * (i % 2 ? 1 : -1), x = p.pos[0] + Math.sin(a) * 1.35, z = p.pos[2] + Math.cos(a) * 1.35; if (g.canStand(x, z, 0.25)) q = [x, z]; } if (!q) q = [c.pos[0], c.pos[2]];
    const old = { pos: [...c.pos], yaw: c.yaw, clip: c.clip, say: c.lines }; c.pos[0] = q[0]; c.pos[2] = q[1]; c.pause = 99; p.yaw = Math.atan2(q[0] - p.pos[0], q[1] - p.pos[2]); c.yaw = c.yawT = p.yaw + Math.PI; c.lines = null; u.cam.yaw = this.view(p); u.cam.pitch = 0.18; u.cam.curDist = 0; p.play('talk', 0.2); c.play('talk', 0.2); document.body.classList.add('fight'); u.still(); this.foe = c; this.spotF = [q[0], q[1], c.yaw];
    this.fight = new Brawl(this, c, won => { this.fight = null; this.foe = null; document.body.classList.remove('fight'); c.pause = 0; if (room) { c.pos = old.pos; c.yaw = old.yaw; c.play(old.clip || 'idle', 0.3); } c.lines = old.say; c.cross = 0; this.brew = 60 + this.R() * 40; if (won) { this.add(10); this.dare('brawl'); u.sound.play('cheer', 0.6); u.toast(this.pick('won'), 4500); if (!room) this.chase.crime(1); } else { this.add(-5); u.sound.play('groan', 0.6); u.toast('💫 ' + this.pick('lost'), 4500); if (room) u.dark(() => u.leaveRoom()); } });
  }
  /** From where one sees both best: from the side, as far away as walls and furniture allow. */
  view(p) { const u = this.ui, g = u.grid(), at = [p.pos[0], 1.58, p.pos[2]]; let best = p.yaw + 1.9, far = -1; for (const a of [1.9, -1.9, 1.5, -1.5, 2.3, -2.3, 2.7, -2.7, 1.1, -1.1]) { const y = p.yaw + a, d = [Math.sin(y) * 0.98, 0.18, Math.cos(y) * 0.98]; let l; if (u.inside.room) l = u.inside.sight(at, d, 4.2); else for (l = 0.6; l < 4.2 && g.walkable(at[0] + d[0] * l, at[2] + d[2] * l); l += 0.35); if (l > far + 0.3) { far = l; best = y; } } return best; }
  // ------------------------------------------------------------------ the cell
  caught() { if (this.busy) return; const c = this.chase.guards[0]; if (c) this.tell(c, this.pick('nicked')); this.sleep('🚨 ' + this.pick('nicked')); }
  sleep(text) { if (this.busy) return; this.busy = true; const u = this.ui; u.still(); this.siren(); u.toast(text, 3500); const round = this.round; setTimeout(() => { if (this.round !== round) return; if (!this.on) { this.busy = false; return; } u.dark(() => { this.stand(true); this.fight?.end(); this.fight = null; document.body.classList.remove('fight', 'drive'); this.chase.end(); this.top = 0; if (u.inside.room) u.leaveRoom(); const [x, z] = u.city().nearestWalkable(...u.station, 14); u.enter('cell', { id: 'cell', pos: [x, z], yaw: 0.2, name: 'Garda station' }); this.busy = false; this.refresh(); }); }, 1400); }
  release() { const u = this.ui; u.closeModal(); this.pints = Math.min(this.pints, 1); this.dare('cell'); u.dark(() => { u.leaveRoom(); u.toast('🌤️ Free again. The night is still young.', 3500); }); }
  // ------------------------------------------------------------------ every moment
  update(dt, reading) {
    this.t += dt; if (this.said > 0) this.said -= dt; const u = this.ui, room = u.inside.room; if (room !== this.room) { this.room = room; if (room && isPub(u.inside.id)) this.settle(room, u.inside.id); else this.stool = null; }
    this.pints = Math.max(0, this.pints - dt / u.tune.late_sober); this.show = (this.show ?? 0) + (this.pints - (this.show ?? 0)) * Math.min(1, dt * 0.8); this.blur(this.show); if (reading) return;
    if (this.foe) { const f = this.foe; f.pos[0] = this.spotF[0]; f.pos[2] = this.spotF[1]; f.yaw = f.yawT = this.spotF[2]; } if (this.fight) return this.fight.update(dt); if (!room && !this.busy) this.chase.update(dt); else if (room && u.inside.id !== 'cell' && this.chase.level > 0) { this.chase.level = Math.max(0, this.chase.level - dt * 0.14); if (this.chase.level <= 0) this.away(); }
    const n = this.chase.stars; this.top = Math.max(this.top || 0, n); if (n >= 5) { if (!this.did.five) this.dare('five'); }
    if (n && !room) { this.shout = (this.shout ?? 2) - dt; if (this.shout <= 0) { this.shout = 4 + this.R() * 4; const c = this.chase.guards.filter(q => q.far < 22).sort((a, b) => a.far - b.far)[0]; if (c) this.tell(c, this.pick('garda')); } }
    if (room && isPub(u.inside.id) && this.pints >= 0.5) { this.brew -= dt; if (this.brew <= 0) { this.brew = 80; const c = room.people.filter(q => q.clip === 'idle' && !q.bronze && !room.staff?.includes(q) && !room.players?.includes(q) && q.far < 9).sort((a, b) => a.far - b.far)[0]; if (c) { this.tell(c, this.pick('mistake')); setTimeout(() => this.on && !this.fight && u.inside.room === room && u.quiet() && this.brawl(c), 1700); } } }
    this.refresh();
  }
  /** Instead of walking: sitting, driving, a brawl. ix, iy = the stick. True = done here. */
  steer(dt, ix, iy, m, run) {
    const u = this.ui, p = u.player(), c = this.chase.car; if (this.busy || this.fight) { if (!this.fight) p.play('idle', 0.2); return true; } if (this.seat) { if (m > 0.35 && this.seatT > 0.5) { this.stand(); return true; } this.seatT = (this.seatT || 0) + dt; p.play('sit', 0.2); return true; } this.seatT = 0;
    if (this.talk > 0) { this.talk -= dt; if (m < 0.12) return true; this.talk = 0; }
    if (c) { const fx = -Math.sin(u.cam.yaw), fz = -Math.cos(u.cam.yaw), sway = Math.sin(this.t * 0.9) * this.pints * 0.045; this.chase.drive(dt, Math.atan2(fx * -iy - fz * ix, fz * -iy + fx * ix) + sway, m, run); p.pos[0] = c.pos[0]; p.pos[1] = c.pos[1]; p.pos[2] = c.pos[2]; p.yaw = c.yaw; p.play('idle', 0.1); return true; }
    return false;
  }
  /** Feet that go their own way. */
  get sway() { return Math.sin(this.t * 1.1) * Math.min(0.75, this.pints * 0.08) + Math.sin(this.t * 2.7) * Math.min(0.3, this.pints * 0.03); }
  /** The buttons: [text, what happens] for the big one, and the red one. */
  acts() {
    const u = this.ui, p = u.player(), c = this.chase; if (this.busy || this.fight) return [null, null]; if (u.inside.id === 'cell') return [Math.hypot(p.pos[0], p.pos[2] + 0.6) < 3 ? ['👮 Talk to the sergeant', () => sober(this, () => this.release())] : null, ['👀 Read the wall', () => wall(this)]];
    if (c.car) return [['🚪 Get out', () => { c.getOut(); document.body.classList.remove('drive'); u.driving(false); }], null]; if (this.seat) { const v = this.victim(); return [[`🍺 Order ${this.words.drink}`, () => this.order()], v ? ['🗯️ Insult the neighbour', () => this.insult(v)] : ['🚶 Get up', () => this.stand()]]; }
    let a = null; const s = this.stool; if (s && Math.hypot(s.pos[0] - p.pos[0], s.pos[2] - p.pos[2]) < 1.75) a = ['🍺 Sit down at the bar', () => this.sit()]; if (!u.inside.room) { const q = c.near(p.pos); if (q) a = ['🚗 Borrow ' + (CARNAMES[q.kind] || 'the car'), () => this.steal(q)]; }
    const v = this.victim(); return [a, v ? [v.look.hat === 'garda' ? '🗯️ Insult the Garda' : '🗯️ Insult', () => this.insult(v)] : null];
  }
  steal(q) { const u = this.ui, at = [...q.pos], fresh = this.chase.take(q); document.body.classList.add('drive'); u.driving(true, q); if (fresh) { this.add(q.kind === 'bus' || q.kind === 'garda' ? 20 : 10); this.dare('car'); if (q.kind === 'bus') this.dare('bus'); if (q.kind === 'garda') this.dare('patrol'); const c = u.crowd().near.filter(k => !k.ride).sort((a, b) => Math.hypot(a.pos[0] - at[0], a.pos[2] - at[2]) - Math.hypot(b.pos[0] - at[0], b.pos[2] - at[2]))[0]; if (c) this.tell(c, this.pick('owner')); } }
  marks() { const u = this.ui, out = [], p = u.player().pos; if (u.inside.room) { if (this.stool && !this.seat) out.push({ key: 'lS', x: this.stool.pos[0], y: 1.55, z: this.stool.pos[2], cls: 'mk go', icon: '🍺', label: '', d: 3 }); return out; } for (const c of this.chase.guards) if (this.chase.level > 0) out.push({ key: 'l' + c.uid, x: c.pos[0], y: c.pos[1] + 2.2, z: c.pos[2], cls: 'mk go', icon: '👮', label: '', d: c.far }); const o = this.chase.patrol; if (o) out.push({ key: 'lP', x: o.pos[0], y: o.pos[1] + 2.1, z: o.pos[2], cls: 'mk go', icon: '🚓', label: '', d: 20 }); return out; }
  /** The nearest pub, for the arrow. */
  goal() { const p = this.ui.player().pos; return this.ui.inside.doors.filter(d => isPub(d.id)).map(d => ({ d, far: Math.hypot(d.pos[0] - p[0], d.pos[1] - p[2]) })).filter(q => q.far > 6).sort((a, b) => a.far - b.far)[0]; }
}
