// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Late in the evening: Con, the night porter, goes round the lounge and turns off lamp after lamp until only the fairy lights
// are left; Pangur sleeps on the mat of the wellies while somebody else is wearing them; a shelf of board games with Snap
// against Freya; and benches in the city where one waits for a shooting star.
// S.night = { off: the lights are off since that day, con: 1, cat: 1, snap: [won, lost], wish: what one wished for, stars: n }.
import { Builder, C } from './builder.js';
import { L } from './textures.js';
import { rng } from './math.js';
import { kit } from './pubs.js';
import { mul, at, ry } from './animals.js';
import { ways } from './comforts.js';
import { neon } from './rooms.js';
import { cat, catHead, catBody, catLeg, catTail, poseCat } from './quays.js';

/** What is spoken; recordings have the same words. */
const SAY = { round: 'Right so, lights out!', night: 'Good night. Sleep tight!', game: 'Do you fancy a game of Snap?', snap: 'Snap!', won: "Well played! You're too fast for me." };
const CON = [-2.55, 1.4], MAT = [3.55, 6.12], SHELF = [-4.16, 6.22], FAIRY = [1.0, 0.8, 0.52], GLOW = [[-5.6, -5.6], [5.6, -5.6], [-5.6, 5.4], [5.6, 5.4]], turn = a => Math.atan2(Math.sin(a), Math.cos(a));
/** The cards: picture, word, German. */
const CARDS = [['🧣', 'scarf', 'der Schal'], ['🧤', 'gloves', 'die Handschuhe'], ['☂️', 'umbrella', 'der Regenschirm'], ['🐑', 'sheep', 'das Schaf'], ['🕯️', 'candle', 'die Kerze'], ['🥄', 'spoon', 'der Löffel'], ['🔑', 'key', 'der Schlüssel'], ['🧦', 'socks', 'die Socken'], ['🦊', 'fox', 'der Fuchs'], ['🍄', 'mushroom', 'der Pilz'], ['🪁', 'kite', 'der Drachen'], ['🧹', 'broom', 'der Besen'], ['🌉', 'bridge', 'die Brücke'], ['🐌', 'snail', 'die Schnecke'], ['✂️', 'scissors', 'die Schere'], ['🎻', 'fiddle', 'die Geige']];

export class Night {
  /** ui: the helpers of inside.js, and evening(), sky() = the scene now, clear() = make it a clear night, benches(), meteor(). */
  constructor(ui, inside) { this.ui = ui; this.in = inside; this.R = rng(2323); this.t = 0; this.seat = null; this.dim = 0; this.off = []; this.mode = ''; this.idle = 0; this.gaze = 0; this.meteor = [0, 0, 0, 0]; this.trail = [0, 0, 0]; }
  get S() { return this.ui.S(); }
  get st() { return this.S.night ||= {}; }
  get day() { return this.ui.purse().day.n; }
  get late() { return this.ui.evening(); }
  say(t, who = 'paddy', body = 'm') { if (this.ui.canSpeak()) this.ui.voice.say(t, { body, who, only: true }); }
  gain(n = this.ui.tune.points_find) { this.ui.addPoints(n); this.ui.save(); return ` +${n} points`; }

  // ---------------------------------------------------------------- Con goes round
  /** The lamps of the lounge: [x, y, z, index in m.lights, full light, size of the bulb]. */
  lamps(m) { return m.lamps0 ||= [[-2.4, -1.6], [1.6, -1.6], [3.2, 1.6], [-4.2, 3.4], null].map(q => { const i = q ? m.lights.findIndex(l => Math.hypot(l[0] - q[0], l[2] - q[1]) < 0.05) : m.lights.findIndex(l => l[2] > m.d / 2 - 0.6); const l = m.lights[i]; return { i, full: l[3], x: l[0], y: q ? l[1] + 0.13 : l[1], z: l[2], wall: !q, on: 1 }; }); }
  con(m) { return m.porter; }
  begin(first) {
    const m = this.in.room, c = this.con(m); if (!c || this.mode) return; this.ui.closeModal(); this.mode = 'round'; this.k = 0; this.wait = 1.1; c.play('wave', 0.2); this.in.tell(c, SAY.round); this.say(SAY.round); this.route = [];
    this.ui.toast(first ? '🌙 Con goes from lamp to lamp. Go with him if you like!' : '🌙 It is late. Con starts his round through the lounge.', 4600);
  }
  /** One talks to him in the evening. */
  porter() {
    const { closeModal } = this.ui, st = this.st; if (this.dark) return this.light(); if (st.con) return this.begin(true);
    this.ui.purse().quiz({ mute: 1, icon: '🌙', title: 'Con, the night porter', sub: 'He looks at the clock above the door', face: '👨‍🦳', body: 'm', say: "It's nearly eleven. Time for my round. All the lights have to go off!", ask: 'All of them? What do you ask him?', a: ['Could you leave the fairy lights on?', 'Could you let the fairy lights on?', 'Could you stay the fairy lights on?'], no: 'das Licht anlassen = LEAVE the light ON. “Let” means “erlauben”.', key: 'fairy' }, () => { closeModal(); st.con = 1; this.gain(); this.begin(true); });
  }
  /** Is the lounge dark? Until the next day, or until one asks for light. */
  get dark() { return this.st.off === this.day && this.late; }
  light() {
    const m = this.in.room, c = this.con(m); this.st.off = -1; this.ui.save(); for (const q of this.lamps(m)) q.on = 1; this.mode = 'rest'; this.ui.sound.play('step0', 0.5, { rate: 1.7 }); this.in.tell(c, 'Ah, go on. Five more minutes!'); this.ui.toast('💡 Con turns the lamps on again. “Five more minutes” can be very long in Ireland.', 4400); setTimeout(() => { if (this.mode === 'rest') this.mode = ''; }, 1500);
  }
  round(dt, m) {
    const c = this.con(m), Q = this.lamps(m), { sound } = this.ui; if (!c) return; if (this.mode !== 'round') return; if ((this.wait -= dt) > 0) return;
    if (!this.route) { if (this.k > Q.length) return; }
    if (!this.route.length && !this.going) { const q = Q[this.k], [x, z] = q ? this.foot(m, q) : CON, all = ways(m.grid, c.pos[0], c.pos[2]); let best = null, b = 1e9; for (const w of all) { const d = Math.hypot(w.p[0] - x, w.p[1] - z); if (d < b) { b = d; best = w; } } for (let w = best; w; w = w.from) this.route.unshift(w.p); if (!q) this.route.push(CON); this.going = 1; }
    if (this.route.length) { const p = this.ui.at(), [x, z] = this.route[0], dx = x - c.pos[0], dz = z - c.pos[2], l = Math.hypot(dx, dz), near = Math.hypot(p[0] - c.pos[0], p[2] - c.pos[2]), ahead = near < 0.75 && dx * (p[0] - c.pos[0]) + dz * (p[2] - c.pos[2]) > 0; if (ahead) { c.play('idle', 0.2); if (!(this.sorry > this.t)) { this.sorry = this.t + 6; this.in.tell(c, 'Excuse me, please!'); } this.stuck = (this.stuck || 0) + dt; if (this.stuck < 3) return; } else this.stuck = 0; if (l < 0.06) { this.route.shift(); return; } const s = Math.min(l, this.ui.tune.porter_pace * dt); c.pos[0] += dx / l * s; c.pos[2] += dz / l * s; c.yaw += turn(Math.atan2(dx, dz) - c.yaw) * Math.min(1, dt * 8); c.play('walk', 0.2); return; }
    this.going = 0; const q = Q[this.k]; if (q) { // his hand goes up, and it clicks
      c.yaw += turn(Math.atan2(q.x - c.pos[0], q.z - c.pos[2]) - c.yaw); c.play('wave', 0.15); c.cheer = 0.9; q.on = 0; sound.play('step0', 0.6, { rate: 1.9 }); this.k++; this.wait = 1.2; if (this.k === 2) this.yawn(m, ['Is it that late already?', 'Good night, Con!']); if (this.k === 4) this.yawn(m, ["I'm so tired …", 'See you at breakfast!']); return;
    }
    this.mode = ''; c.yaw = c.baseYaw; c.play('idle', 0.2); this.st.off = this.day; this.ui.save(); this.in.tell(c, SAY.night); this.say(SAY.night); this.ui.toast('✨ Only the fairy lights are left. How quiet it is! “Sleep tight” = Schlaf schön.', 5600);
  }
  yawn(m, lines) { const l = m.people.filter(c => c !== m.porter && c.far < 9).sort((a, b) => a.far - b.far); lines.forEach((t, i) => l[i * 2] && this.in.tell(l[i * 2], t)); }
  /** Where he can stand to reach the lamp. */
  foot(m, q) { const [x, z] = m.grid.nearestWalkable(q.x, q.wall ? q.z - 0.9 : q.z, 3); return [x, z]; }

  // ---------------------------------------------------------------- Pangur on the mat
  make(r) { if (this.M) return this.M; const one = f => { const b = new Builder(); b.at(0, 0); f(b); return b.finish(r)[0]; }; return this.M = { curl: one(cat), body: one(catBody), head: one(catHead), leg: one(catLeg), tail: one(catTail), bulb: one(b => b.ball(0, 0, 0, 0.096, L.white, C('#8a8272', 0.3))), glass: one(b => b.cyl(0, 0, -0.142, 0.142, 0.074, 0.104, 14, L.white, C('#8a8272', 0.3))), neon: one(b => { for (const [x, y] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) neon(kit(b, x * 0.004, 0, 0), 'HELLO', -1.9, 2.1 + y * 0.004, 0.5, 0.8, C('#6d6558', 0.3), 0.054); }) }; }
  /** She comes in when the wellies have gone, and lies down on the warm place. */
  puss(dt, m) {
    const on = this.in.lounge.worn, c = this.cat, { sound, toast } = this.ui; if (!on) { if (c && !c.away) this.cat = null; else if (!c?.away) return; }
    if (on && !c) { const from = m.grid.nearestWalkable(m.exit[0], m.exit[1] - 0.6, 3); this.cat = { pos: [from[0], 0, from[1]], yaw: Math.PI / 2, v: 0, step: 0, sit: 0, nod: 0, t: 0, act: 'come' }; if (this.fresh) { this.cat.act = 'come'; } else Object.assign(this.cat, { pos: [MAT[0], 0.02, MAT[1]], act: 'sleep' }); return; }
    if (!c) return; if (on && c.away) Object.assign(c, { away: 0, act: 'come', t: 0, sit: 0, nod: 0 }); c.t += dt; let goal = null;
    if (c.act === 'come' && c.t > 1.4) goal = MAT; if (c.act === 'aside') goal = [MAT[0] - 0.75, MAT[1] - 0.1];
    let want = goal ? 1.1 : 0; c.v += (want - c.v) * Math.min(1, dt * 6); if (goal) { const x = goal[0] - c.pos[0], z = goal[1] - c.pos[2], l = Math.hypot(x, z); if (l < 0.05) { if (c.act === 'come') { c.act = 'turn'; c.t = 0; } else { c.act = 'sit'; c.t = 0; } c.v = 0; } else { const s = Math.min(l, c.v * dt); c.pos[0] += x / l * s; c.pos[2] += z / l * s; c.yaw += turn(Math.atan2(x, z) - c.yaw) * Math.min(1, dt * 9); c.step += dt * (3 + c.v * 3.4); } }
    if (c.act === 'turn') { c.yaw += dt * 3.6; c.step += dt * 6; c.v = 0.5; if (c.t > 1.8) { c.act = 'settle'; c.t = 0; c.v = 0; } } // once round, as cats do
    if (c.act === 'settle') { c.sit = Math.min(1, c.sit + dt * 3); if (c.t > 1.1) { c.act = 'sleep'; sound.play('purr', 0.7); if (this.fresh) toast('🐈 The mat is still warm. Pangur has found a new bed!', 4200); this.fresh = false; } }
    if (c.act === 'sit') { c.sit = Math.min(1, c.sit + dt * 4); c.nod = 0.7 * Math.max(0, Math.sin(c.t * 5)) * (c.t < 5 ? 1 : 0); }
  }
  /** One wants to put the wellies back. True when she has made room (or is not there). */
  shoo(next) {
    const c = this.cat; if (!c || c.act !== 'sleep') return next(); const { closeModal, toast, sound } = this.ui; sound.play('purr', 0.9); if (this.st.cat) return this.up(next);
    this.ui.purse().quiz({ mute: 1, icon: '🐈', title: 'Pangur', sub: 'She sleeps on the mat, right where the wellies belong', face: '🐈', say: 'Rrrrrr …', ask: 'One has to be very polite with a cat. What do you say?', a: ['Would you mind moving a little?', 'Would you mind to move a little?', 'Would you mind move a little?'], no: 'Would you mind + -ING: Would you mind MOVING? = Würde es dir etwas ausmachen, …?', key: 'pangur' }, () => { closeModal(); this.st.cat = 1; this.gain(); this.up(next); });
  }
  up(next) { this.ui.closeModal(); next(); this.cat = { ...this.cat, act: 'aside', sit: 0.6, t: 0, away: 1 }; this.ui.sound.play('meow', 0.7); this.ui.toast('🐈 Pangur opens one eye, stands up very slowly and sits down right beside the mat.', 4600); }

  // ---------------------------------------------------------------- Snap
  /** The game shelf: a word about Snap, then the cards. */
  games() {
    const { openModal, head, easy } = this.ui, [w, l] = this.st.snap || [0, 0]; this.say(SAY.game, 'anne', 'f');
    openModal(`${head('🃏', 'Snap!', 'Freya from Denmark has already taken the box off the shelf')}<div class="body"><div class="tour"><div class="av">👱‍♀️</div><div class="bubble"><span>“${SAY.game}”</span></div></div><p>You turn over the cards one after the other. When a <b>picture</b> and its <b>word</b> lie on top of each other, shout <b>SNAP!</b> before Freya does. The first one with five pairs wins.</p>${easy() ? '<p class="small">🔤 to fancy something = Lust haben auf etwas · a pair = ein Paar</p>' : ''}${w + l ? `<p class="small">You ${w} : ${l} Freya</p>` : ''}<div class="btnrow"><button class="btn" id="nGo">🃏 Yes, I'd love to!</button><button class="btn sec" data-close>Maybe later</button></div></div>`, c => { c.querySelector('#nGo').onclick = () => this.deal(); });
  }
  /** The next card: with a pair about every third time, never the same card twice. */
  card(g) { const last = g.pile[0], pair = last && !g.pair && (g.dry >= 4 || this.R() < 0.36); if (pair) { g.dry = 0; return [last[0], 1 - last[1]]; } g.dry++; let i; do i = Math.floor(this.R() * CARDS.length); while (last && i === last[0]); return [i, this.R() < 0.5 ? 0 : 1]; }
  deal() {
    const { openModal, head, sound, esc, tune, easy } = this.ui, slow = easy() ? 1.35 : 1, g = this.game = { me: 0, her: 0, pile: [], dry: 0, pair: false, t: 1, over: false, missed: new Set(), next: 0 }, face = ([i, w]) => w ? `<b style="font-size:clamp(20px,6vw,30px)">${esc(CARDS[i][1])}</b>` : `<span style="font-size:64px;line-height:1">${CARDS[i][0]}</span>`;
    openModal(`${head('🃏', 'Snap!', 'Picture + word = SNAP!')}<div class="body" style="text-align:center"><p style="display:flex;justify-content:space-between;font-weight:900;margin:0 0 6px"><span>You <b id="nMe">0</b></span><span><b id="nHer">0</b> Freya 👱‍♀️</span></p><div id="nPile" style="position:relative;height:190px;margin:0 auto;max-width:300px" aria-live="polite"></div><div class="fb" id="nFb" style="min-height:48px" aria-live="polite">Get ready …</div><div class="btnrow" style="justify-content:center"><button class="btn" id="nSnap" style="min-height:72px;min-width:min(260px,70vw);font-size:26px">SNAP!</button></div><p class="small" style="margin:8px 0 0">or press the space bar</p></div>`, c => {
      const $ = q => c.querySelector(q), pile = $('#nPile'), fb = $('#nFb'), show = () => { $('#nMe').textContent = g.me; $('#nHer').textContent = g.her; };
      const lay = k => { g.pile.unshift(k); g.pile.length = Math.min(3, g.pile.length); const [a, b] = g.pile; g.pair = !!b && a[0] === b[0] && a[1] !== b[1]; g.at = 0; pile.innerHTML = g.pile.map((q, i) => { const n = g.next - i; return `<div style="position:absolute;left:50%;top:${8 + (n % 3) * 3}px;width:128px;height:168px;margin-left:${[8, -134, -152][i]}px;transform:rotate(${(n * 37 % 9) - 4}deg);background:#fffdf6;color:#2a2a2a;border:1px solid #cdbf9e;border-radius:14px;box-shadow:0 4px 12px #0004;display:grid;place-items:center;z-index:${9 - i};${i ? '' : 'outline:3px solid #0f6b4f'}">${face(q)}</div>`; }).reverse().join(''); g.next++; sound.play('step0', 0.25, { rate: 2 }); };
      const point = (mine, text) => { const i = g.pile[0][0]; g.pair = false; g[mine ? 'me' : 'her']++; if (!mine) g.missed.add(i); fb.innerHTML = `${text} ${CARDS[i][0]} <b>${esc(CARDS[i][1])}</b> = ${esc(CARDS[i][2])}`; g.pile = []; g.pause = 2 * slow; show(); if (g.me > 4 || g.her > 4) { g.over = true; setTimeout(() => { if (pile.isConnected) this.end(g); }, 1500); } };
      const snap = () => { if (g.over || g.pause > 0) return; if (g.pair) { sound.play('right', 0.6); return point(true, '✓ SNAP! Your pair:'); } sound.play('wrong', 0.5); g.me = Math.max(0, g.me - 1); show(); fb.textContent = '✗ Oops! That was not a pair. One point less.'; g.pause = 1.2; };
      $('#nSnap').onpointerdown = e => { e.preventDefault(); snap(); }; $('#nSnap').onclick = e => { if (!e.detail) snap(); };
      g.key = e => { if (e.code === 'Space' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (!e.repeat) snap(); } }; $('#nSnap').onkeydown = g.key; $('#nSnap').focus?.();
      g.step = dt => { if (g.over) return; if (g.pause > 0) { g.pause -= dt; if (g.pause <= 0) { g.t = 0.4; if (!g.pile.length) pile.innerHTML = ''; } return; } g.at = (g.at || 0) + dt; if (g.pair && g.at > g.her0) { this.say(SAY.snap, 'anne', 'f'); return point(false, '👱‍♀️ “Snap!” Freya was faster.'); } if ((g.t -= dt) <= 0 && !g.pair) { lay(this.card(g)); g.her0 = tune.snap_wait * slow * (0.85 + this.R() * 0.4); g.t = tune.snap_pace * slow; if (g.next === 1) fb.textContent = 'Look at the last two cards …'; } };
      let last = performance.now(); const run = now => { if (!pile.isConnected || this.game !== g) return; g.step(Math.min(0.1, (now - last) / 1000)); last = now; if (!g.over) requestAnimationFrame(run); }; requestAnimationFrame(run);
    });
  }
  end(g) {
    const { openModal, head, esc, sound } = this.ui, won = g.me > g.her, s = this.st.snap ||= [0, 0], first = won && !s[0]; s[won ? 0 : 1]++; const p = first ? this.gain() : (this.ui.save(), ''); sound.play(won ? 'found' : 'groan', 0.5); if (won) this.say(SAY.won, 'anne', 'f');
    const l = [...g.missed].map(i => `<li>${CARDS[i][0]} <b style="display:inline">${esc(CARDS[i][1])}</b> = ${esc(CARDS[i][2])}</li>`).join('');
    openModal(`${head('🃏', won ? 'You win!' : 'Freya wins!', `${g.me} : ${g.her}`)}<div class="body"><div class="tour"><div class="av">👱‍♀️</div><div class="bubble"><span>“${esc(won ? SAY.won : 'Ha! I play this with my little brother every day. Another one?')}”</span></div></div>${p ? `<p>🏅 ${p}</p>` : ''}${l ? `<p>These were too fast for you:</p><ul>${l}</ul>` : ''}<div class="btnrow"><button class="btn" id="nGo">Another game!</button><button class="btn sec" data-close>That was fun. Good night!</button></div></div>`, c => { c.querySelector('#nGo').onclick = () => this.deal(); });
  }

  // ---------------------------------------------------------------- a bench and a shooting star
  /** The free end of a bench: [x, z, yaw, along]; null if two people sit there. */
  free([x, z, yaw]) { const c = Math.cos(yaw), s = Math.sin(yaw), who = this.ui.crowd().all.filter(q => q.pos && Math.hypot(q.pos[0] - x, q.pos[2] - z) < 1.1 && /^sit/.test(q.cur?.clip || q.clip || '')); if (who.length > 1) return null; if (!who.length) return 0; const u = (who[0].pos[0] - x) * c - (who[0].pos[2] - z) * s; return u > 0 ? Math.min(-0.45, u - 0.75) : Math.max(0.45, u + 0.75); }
  bench(p) { if (this.seat) return this.seat.b; let best = null, d0 = 2; for (const b of this.ui.benches()) { const d = Math.hypot(b[0] - p[0], b[1] - p[2]); if (d < d0) { d0 = d; best = b; } } return best && this.free(best) !== null ? best : null; }
  label() { return this.seat ? this.wishing ? '🌠 Make a wish!' : '🚶 Get up' : '🪑 Sit down for a while'; }
  sit() {
    if (this.seat) return this.wishing ? this.wish() : (this.stand = true); const b = this.bench(this.ui.at()); if (!b) return; const [x, z, yaw] = b, u = this.free(b), { toast, look } = this.ui;
    this.seat = { b, pos: [x + Math.sin(yaw) * 0.28 + Math.cos(yaw) * u, this.ui.ground(x, z) + 0.03, z + Math.cos(yaw) * 0.28 - Math.sin(yaw) * u], yaw, from: [...this.ui.at()] }; this.sat = 0; this.next = this.ui.tune.meteor_wait; look(yaw + Math.PI, 0.02); this.told = 0; this.wishing = false;
    toast(this.ui.sky() === 'day' || this.ui.sky() === 'mist' ? '🪑 You sit down and watch the people. Nobody is in a hurry.' : '🪑 You sit down. If you stay for a while, the clouds might go away …', 4600);
  }
  /** How high the roofs stand in front of the bench, as an angle. */
  skyline(yaw) { const p = this.ui.at(); let h = 0; for (const a of [-0.3, -0.15, 0, 0.15, 0.3]) for (let s = 3; s < 80; s += 1.5) h = Math.max(h, Math.atan2(this.ui.tall(p[0] + Math.sin(yaw + a) * s, p[2] + Math.cos(yaw + a) * s) - p[1] - 1.2, s)); return h; }
  rise(p) { const s = this.seat; if (!s) return; this.seat = null; this.stand = false; this.wishing = false; p.pos.splice(0, 3, ...s.from); p.play('idle', 0.25); }
  /** Outdoors, every frame. */
  outside(dt, p) {
    this.shine(dt); { const want = this.seat && this.ui.sky() === 'night' ? this.seat.up ??= Math.max(0.3, Math.min(1, this.skyline(this.seat.yaw) + 0.1)) : 0; this.gaze += (want - this.gaze) * Math.min(1, dt * 0.9); if (this.gaze < 0.002) this.gaze = 0; } if (!this.seat) return; if (this.stand) return this.rise(p); this.sat += dt; const { toast, sky, clear, look, tune } = this.ui, now = sky();
    if (now === 'day' || now === 'mist') return; if (now !== 'night') { if (this.sat > tune.meteor_wait * 0.35 && !this.told) { this.told = 1; toast(clear() ? '🌙 The clouds are moving away. Look up!' : '🌧️ No stars tonight: you have chosen this weather in the menu.', 4600); } return; }
    if (this.sat < tune.meteor_wait) look(null, 0.02, dt * 0.6); if ((this.next -= dt) <= 0 && !(this.meteor[3] > 0)) { this.next = tune.meteor_wait * (1.1 + this.R() * 0.6); this.fall(); }
  }
  /** A shooting star crosses the part of the sky one is looking at. */
  fall() {
    const c = this.ui.view(), v = [0, 1, 2].map(i => c.tgt[i] - c.pos[i]), yaw = Math.atan2(v[0], v[2]), s = this.R() < 0.5 ? -1 : 1, D = (a, h) => { const y = yaw + a; return [Math.sin(y) * Math.cos(h), Math.sin(h), Math.cos(y) * Math.cos(h)]; }, h = Math.min(1.25, Math.max(Math.atan2(v[1], Math.hypot(v[0], v[2])) + 0.1, this.skyline(yaw) + 0.14)) + this.R() * 0.04; this.arc = { t: 0, a: D(s * 0.34 / Math.cos(h), h + 0.05), b: D(-s * 0.26 / Math.cos(h), h - 0.07) }; this.st.stars = (this.st.stars || 0) + 1; this.wishing = true; this.ui.sound.play('found', 0.25, { rate: 1.6 });
  }
  shine(dt) { const q = this.arc; if (!q) { this.meteor[3] = 0; return; } q.t += dt / this.ui.tune.meteor_time; if (q.t >= 1.35) { this.arc = null; this.meteor[3] = 0; this.ui.toast(this.st.wish ? '🌠 Another one! Did you see it?' : '🌠 A shooting star! Quick, make a wish!', 5200); return; } const at = k => { const v = [0, 1, 2].map(i => q.a[i] + (q.b[i] - q.a[i]) * k), l = Math.hypot(...v); return v.map(e => e / l); }, h = at(Math.min(1, q.t)), t = at(Math.max(0, q.t - 0.75)); this.trail = t; this.meteor = [...h, Math.min(1, q.t * 6) * Math.min(1, (1.35 - q.t) * 3)]; }
  wish() {
    const { closeModal, openModal, head, esc, toast, easy } = this.ui, own = () => openModal(`${head('🌠', 'Make a wish', 'Close your eyes for a second')}<div class="body"><h3>Write down your wish. Nobody else will read it.</h3><textarea id="nTxt" rows="3" maxlength="160" style="width:100%" aria-label="Your wish">I wish I could </textarea><p class="small">${easy() ? '🔤 I wish I could fly. = Ich wünschte, ich könnte fliegen.' : 'I wish I could … / I wish I had … / I wish it was …'}</p><p class="fb" aria-live="polite"></p><div class="btnrow"><button class="btn" id="nWish">🌠 That is my wish</button><button class="btn sec" data-close>I keep it in my head</button></div></div>`, c => {
      c.querySelector('#nWish').onclick = () => { const t = c.querySelector('#nTxt').value.trim().replace(/\s+/g, ' '); if (t.length < 16 || t === 'I wish I could') { c.querySelector('.fb').textContent = 'A few more words, please. The star is still listening.'; return; } const first = !this.st.wish; this.st.wish = t; this.wishing = false; closeModal(); toast(`🤫 Don't tell anyone, or it won't come true!${first ? this.gain() : (this.ui.save(), '')}`, 5600); }; });
    if (this.st.wish) return own(); this.ui.purse().quiz({ mute: 1, icon: '🌠', title: 'A shooting star!', sub: 'You have to be quick', face: '🌠', say: '…', ask: 'How do you begin a wish?', a: ['I wish I could …', 'I wish I can …', 'I wish me that I could …'], no: 'Ich wünschte, ich könnte … = I wish I COULD … (past form, no “me”)', key: 'wish' }, own);
  }

  // ---------------------------------------------------------------- in the lounge
  enter(m) {
    if (m.id !== 'hostel') return; this.mode = ''; this.route = []; this.going = 0; this.idle = 0; if (this.cat?.away) this.cat = null; this.fresh = false; for (const q of this.lamps(m)) { q.on = this.dark ? 0 : 1; } this.dim = this.dark ? 1 : 0; if (!m.env0) for (const [x, z] of GLOW) { const l = m.lights[m.light(x, m.h - 0.45, z, 0)]; l.full = 0; l.fairy = 1; } m.env0 ||= { sky: [...m.env.sky], ground: [...m.env.ground], sunCol: [...m.env.sunCol] }; if (this.late) this.in.lounge.porter(m); const c = m.porter; if (c) { c.pos = [CON[0], 0, CON[1]]; c.yaw = c.baseYaw; c.play('idle', 0.01); }
  }
  update(dt, m, p) {
    this.t += dt; if (m.id !== 'hostel') return; this.round(dt, m); this.puss(dt, m); const Q = this.lamps(m), off = Q.filter(q => !q.on).length / Q.length; this.dim += (off - this.dim) * Math.min(1, dt * 2.5);
    for (const q of Q) { const l = m.lights[q.i]; l[3] += ((q.on ? q.full : 0) - l[3]) * Math.min(1, dt * 14); } for (const l of m.lights) if (!Q.some(q => m.lights[q.i] === l)) { l.full ??= l[3]; l[3] = l.fairy ? this.ui.tune.fairy_glow * this.dim * (1 + 0.06 * Math.sin(this.t * 1.3 + l[0])) : l.full * (1 - 0.6 * this.dim); }
    for (const k in m.env0) for (let i = 0; i < 3; i++) m.env[k][i] = m.env0[k][i] * (1 - (1 - FAIRY[i] * 0.78) * this.dim);
    if (this.late && !this.dark && !this.mode && m.porter && this.st.con && this.st.off !== -1) { this.idle += dt; if (this.idle > this.ui.tune.porter_wait) { this.idle = 0; this.begin(false); } }
  }
  places(m) {
    if (m.id !== 'hostel') return []; const o = [{ id: 'nSnap', pos: [SHELF[0], SHELF[1] - 0.85], at: [SHELF[0], 1.35, SHELF[1]], icon: '🃏', done: !!this.st.snap?.[0] }]; const c = m.porter; if (c && this.late && !this.mode) o.push({ id: 'nCon', pos: [c.pos[0] - 0.75, c.pos[2] - 0.1], at: [c.pos[0], 2.05, c.pos[2]], icon: this.dark ? '💡' : '🌙', done: this.dark }); return o;
  }
  spot(m, p, reach) { let best = null, b = Math.min(1.4, reach); for (const s of this.places(m)) { const d = Math.hypot(s.pos[0] - p[0], s.pos[1] - p[2]); if (d < b) { b = d; best = { id: s.id }; } } return best; }
  what(id) { return { nSnap: '🃏 Play Snap with Freya', nCon: this.dark ? '💡 Ask for a little more light' : '🌙 Talk to Con, the night porter' }[id] || ''; }
  marks(m, p) { return this.places(m).map(s => ({ key: s.id, x: s.at[0], y: s.at[1], z: s.at[2], cls: s.done ? 'mk done' : 'mk', icon: s.icon, label: '', d: Math.hypot(s.pos[0] - p[0], s.pos[1] - p[2]) })); }
  act(id) { return id === 'nSnap' ? this.games() : this.porter(); }
  note() { const t = this.S.night || {}, l = [t.con && '🌙 Con leaves the fairy lights on for me.', t.cat && '🐈 Pangur moved for me. She never does that!', t.snap && `🃏 Snap: me ${t.snap[0]}, Freya ${t.snap[1]}.`, t.wish && "🌠 I have made a wish. It's a secret!"].filter(Boolean); return l.length ? `<div class="note"><h3>🌙 Late in the evening</h3><p>${l.join('<br>')}</p></div>` : ''; }

  // ---------------------------------------------------------------- the things themselves
  /** A low shelf with games under the window. Built once, and its place in the room is closed. */
  shelf(r, m) {
    if (this.box?.m === m) return this.box.l; const b = new Builder(), k = kit(b, SHELF[0], SHELF[1], Math.PI), W = C('#8a6440', 0.15), D = C('#6d4c2e', 0.1); b.at(0, 0);
    k.box(-0.75, 0.75, 0.8, 0.84, -0.2, 0.2, L.wood, W); k.box(-0.73, 0.73, 0.04, 0.08, -0.18, 0.18, L.wood, W); k.box(-0.73, 0.73, 0.42, 0.45, -0.18, 0.18, L.wood, W); k.box(-0.73, 0.73, 0.0, 0.8, -0.2, -0.18, L.wood, D); for (const u of [-0.75, -0.02, 0.71]) k.box(u, u + 0.04, 0, 0.8, -0.19, 0.19, L.wood, W);
    const box = (u, y, w, h, d, c, lid) => { k.box(u, u + w, y, y + h, -d / 2 + 0.02, d / 2 + 0.02, L.white, C(c)); k.box(u - 0.004, u + w + 0.004, y + h * 0.35, y + h, -d / 2 + 0.016, d / 2 + 0.024, L.white, C(lid)); k.box(u + w * 0.2, u + w * 0.8, y + h * 0.5, y + h * 0.85, d / 2 + 0.024, d / 2 + 0.027, L.white, C('#f6eeda')); };
    [[-0.66, 0.08, 0.5, 0.07, 0.3, '#1f4f7a', '#2f6fa8'], [-0.63, 0.15, 0.46, 0.06, 0.28, '#7a1f24', '#b3372c'], [-0.6, 0.21, 0.4, 0.08, 0.27, '#2f5d3a', '#4b8a58'], [0.08, 0.08, 0.52, 0.08, 0.3, '#8a5a14', '#d99a2b'], [0.12, 0.16, 0.42, 0.06, 0.28, '#4d2f66', '#7a52a0'], [-0.67, 0.45, 0.48, 0.07, 0.3, '#a34a1c', '#d9702c'], [-0.62, 0.52, 0.4, 0.09, 0.28, '#24565a', '#3a8c8c'], [0.1, 0.45, 0.46, 0.06, 0.3, '#7a1f24', '#c2454a']].forEach(q => box(...q));
    for (let i = 0; i < 5; i++) k.box(0.16 + i * 0.05, 0.2 + i * 0.05, 0.51, 0.72 + (i % 3) * 0.02, -0.12, 0.12, L.white, C(['#f0c23c', '#2f6fa8', '#c2454a', '#4b8a58', '#ede3cc'][i]));
    // on top: the box of Snap, open, with some cards beside it
    k.box(-0.55, -0.33, 0.84, 0.885, -0.12, 0.04, L.white, C('#b3372c')); k.box(-0.52, -0.36, 0.885, 0.888, -0.09, 0.01, L.white, C('#f6eeda')); const Y = 0.842; for (let i = 0; i < 4; i++) { const a = [-0.35, 0.1, 0.5, -0.1][i], x = -0.14 + i * 0.11, z = [0.03, -0.02, 0.05, 0][i], c = Math.cos(a), s = Math.sin(a), P = (u, v) => k.P(x + u * c + v * s, Y + i * 0.0015, z - u * s + v * c); b.quad(P(-0.035, 0.05), P(0.035, 0.05), P(0.035, -0.05), P(-0.035, -0.05), [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, C(i % 2 ? '#fffdf6' : '#3c78a8'), [0, 1, 0]); if (i % 2) b.quad(P(-0.016, 0.018), P(0.016, 0.018), P(0.016, -0.018), P(-0.016, -0.018), [[0, 0], [1, 0], [1, 1], [0, 1]], L.white, C(['', '#c2333a', '', '#2f7d46'][i]), [0, 1, 0]); }
    this.box = { m, l: b.finish(r) }; return this.box.l;
  }
  draw(r, m) {
    if (m.id !== 'hostel') return; for (const q of this.shelf(r, m)) r.drawMesh(q); const M = this.make(r); for (const q of this.lamps(m)) if (!q.on) r.drawMesh(q.wall ? M.glass : M.bulb, at(q.x, q.y, q.z));
    if (!this.lamps(m)[1].on) r.drawMesh(M.neon, at(0, 0, -m.d / 2));
    const c = this.cat; if (!c) return; if (c.act === 'sleep') { const s = 1 + Math.sin(this.t * 1.9) * 0.012, B = mul(at(MAT[0] - 0.02, 0.022, MAT[1] - 0.02), ry(0.5 + Math.PI)); B[5] *= s; r.drawMesh(M.curl, B); r.drawMesh(M.head, mul(B, mul(at(-0.17, 0.08, 0.07), ry(0)))); } else poseCat(r, M, c, this.t);
  }
}
