// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// Three small games: free shots at Croke Park (do what the coach says), an hour behind the counter of Bewley's (listen to
// the orders) and playing the bodhrán with the band (say "rashers and sausages"). S.games = { name: best score }.
import { CROKE } from './layout.js';
import { TUNES } from './synth.js';
import { rng } from './math.js';
import { launch, step } from './flight.js';

const el = (tag, cls, html = '') => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; return e; };
export const GAMES = { hurl: ['🏑', 'Free shots at Croke Park'], cafe: ['☕', "A busy hour at Bewley's"], drum: ['🥁', 'Play the bodhrán'] };

// ------------------------------------------------------------------ free shots
/** say = the coach; ok(x, y, scored) = did the player do it? x: -1 left to 1 right between the posts, bar = height of the bar. */
const COACH = [
  { say: 'Easy start! Hit the ball over the bar.', de: 'Schlage den Ball über die Latte.', ok: (x, y, s) => s === 1 },
  { say: 'Now a goal! Keep the ball low, under the bar.', de: 'Halte den Ball niedrig, unter der Latte.', ok: (x, y, s) => s === 3 },
  { say: 'Over the bar again, but on the left side.', de: 'Wieder über die Latte, aber links.', ok: (x, y, s) => s === 1 && x < -0.15 },
  { say: 'The goalkeeper is waiting on the left. So hit it low and to the right!', de: 'Niedrig und nach rechts!', keeper: -0.55, ok: (x, y, s) => s === 3 && x > 0.1 },
  { say: 'Last one! As high as you can, right between the posts.', de: 'So hoch wie möglich, genau in die Mitte.', ok: (x, y, s) => s === 1 && Math.abs(x) < 0.45 && y > 4.4 },
];
export class Shots {
  constructor(ui) { this.ui = ui; }
  start(player, match, cam) {
    const [cx, cz] = CROKE.c, z = cz - (CROKE.pz - 1); Object.assign(this, { on: true, player, match, cam, back: [...player.pos, player.yaw, cam.yaw], goalZ: z, n: 0, score: 0, hits: 0, phase: 'wait', t: 0 });
    player.pos[0] = cx; player.pos[2] = z + 18; player.pos[1] = 0.1; player.yaw = Math.PI; player.tilt = null; cam.yaw = 0; cam.pitch = 0.1; cam.ty = null; cam.curDist = 0; this.look = player.look; player.look = { ...player.look, hat: 'helmet', hatCol: '#1b2a55', prop: 'hurley' }; player.applyLook(); player.play('idle', 0.1); match.shots = this;
    this.box = el('div', 'shots', '<div class="coach"><b>🧑‍🏫</b><div><span></span><small></small></div></div><button class="hit">TAP to aim</button><button class="stop" aria-label="Stop the game">✕</button><i class="ring"></i><div class="tally"></div>'); this.ui.hud.appendChild(this.box); document.body.classList.add('ride', 'shooting');
    this.box.querySelector('.hit').onpointerdown = e => { e.preventDefault(); this.tap(); }; this.box.querySelector('.stop').onclick = () => this.end(); this.next();
  }
  next() { const c = COACH[this.n]; this.phase = 'aim'; this.t = 0; this.box.querySelector('.coach span').textContent = `“${c.say}”`; this.box.querySelector('.coach small').textContent = this.ui.easy() ? c.de : ''; this.tally(); this.box.querySelector('.hit').textContent = 'TAP: left or right?'; if (this.ui.hear()) this.ui.say(c.say, { body: 'm' }); this.match.ball.p = [0.5, 0.12, this.goalZ + 17.2 - CROKE.c[1]]; this.match.ball.by = null; this.match.ball.held = false; this.match.ball.v = [0, 0, 0]; }
  tally() { this.box.querySelector('.tally').textContent = `Shot ${Math.min(this.n + 1, 5)} of 5 · ${this.score} points`; }
  tap() {
    if (this.phase === 'aim') { this.x = this.aim; this.phase = 'power'; this.t = 0; this.box.querySelector('.hit').textContent = 'TAP: how high?'; }
    else if (this.phase === 'power') { this.y = this.high; this.phase = 'fly'; this.t = 0; this.player.play('talk', 0.1); this.box.querySelector('.hit').textContent = '…'; const b = this.match.ball.p; this.match.ball.v = launch(b, [this.x * CROKE.post, this.y, this.goalZ - CROKE.c[1]], 1); this.match.ball.rang = false; this.ui.sound.play('clack', 0.9); this.ui.sound.play('swish', 0.5); }
  }
  /** Called instead of the normal steps of the player. */
  update(dt) {
    this.t += dt; const P = CROKE.post, ring = this.box.querySelector('.ring'), c = COACH[Math.min(this.n, 4)], pace = this.ui.easy() ? 0.75 : 1.1; const k = this.match.men.find(m => m.keeper && m.home[1] < 0);
    this.aim = Math.sin(this.t * 1.9 * pace) * 1.5; this.high = 3.3 - Math.cos(this.t * 2 * pace) * 3; const kx = c.keeper !== undefined ? c.keeper * P : Math.sin((this.clock = (this.clock || 0) + dt) * 0.8) * 1.6; if (this.phase !== 'fly' || this.t < 0.25) this.kx = kx; if (k) { k.pos[0] += (CROKE.c[0] + this.kx - k.pos[0]) * Math.min(1, dt * 5); k.pos[2] = this.goalZ + 0.5; k.pos[1] = 0.1; k.yaw = 0; }
    const x = this.phase === 'aim' ? this.aim : this.x, y = this.phase === 'power' ? this.high : this.phase === 'aim' ? 1.6 : this.y, q = this.ui.project(CROKE.c[0] + x * P, y + 0.1, this.goalZ); ring.style.display = q && this.phase !== 'result' ? '' : 'none'; if (q) { ring.style.left = q[0] + 'px'; ring.style.top = q[1] + 'px'; } ring.classList.toggle('up', this.phase === 'power');
    if (this.phase === 'fly' || this.phase === 'result') { const b = this.match.ball, line = this.goalZ - CROKE.c[1], saved = y < CROKE.bar && Math.abs(x) < 1 && Math.abs(x * P - this.kx) < 0.75; // the ball really flies: flight.js
      if (this.phase === 'fly' && saved && b.p[2] < line + 0.6 && !b.held) { b.held = true; b.p = [this.kx, 1, line + 0.6]; b.v = [0, 0.4, 1.2]; } step(b, dt, this.match.goalposts); if (this.phase === 'fly' && this.t > 1.2) this.judge(x, y, saved); }
    if (this.phase === 'result' && this.t > 2.6) { this.n++; if (this.n < 5) this.next(); else this.end(true); }
  }
  judge(x, y, saved) {
    const inside = Math.abs(x) < 0.97, s = saved || !inside ? 0 : y > CROKE.bar + 0.1 ? 1 : y < CROKE.bar - 0.1 ? 3 : 0, good = COACH[this.n].ok(x, y, s); this.phase = 'result'; this.t = 0; this.score += s + (good ? 3 : 0); if (good) this.hits++; this.player.play('idle', 0.2);
    const what = saved ? 'The goalkeeper has got it!' : !inside ? 'Wide!' : s === 3 ? 'GOAL! +3' : s === 1 ? 'Over the bar! +1' : 'It hit the bar!'; this.box.querySelector('.coach span').textContent = what + (good ? ' And that is just what I wanted: +3. Well done!' : s ? ' But that was not what I said. Listen carefully!' : ' Never mind!'); this.box.querySelector('.coach small').textContent = ''; this.box.querySelector('.hit').textContent = s ? '🎉' : '😅'; this.tally(); if (s) { this.match.cheer = [0, 3]; this.ui.sound.play('cheer', 0.6); this.player.play('wave', 0.2); }
  }
  end(done = false) {
    this.on = false; this.match.shots = null; this.box.remove(); document.body.classList.remove('ride', 'shooting'); const p = this.player, b = this.back; p.look = this.look; p.applyLook(); p.pos = [b[0], b[1], b[2]]; p.yaw = b[3]; p.play('idle', 0.1); this.cam.yaw = b[4]; this.cam.ty = null; this.cam.curDist = 0; for (const m of this.match.men) m.v = 0;
    if (done) this.ui.done('hurl', this.score, `You did what the coach said ${this.hits} times out of 5.`);
  }
}

// ------------------------------------------------------------------ behind the counter
const DRINKS = [['🍵', 'a cup of tea'], ['☕', 'a coffee'], ['🍫', 'a hot chocolate'], ['🧃', 'an apple juice'], ['💧', 'a glass of water']], FOOD = [['🧁', 'a cherry bun'], ['🥪', 'a cheese sandwich'], ['🍞', 'some toast'], ['🍰', 'a piece of apple cake'], ['🍲', 'a bowl of soup']], EXTRA = [['🥛', 'milk'], ['🍬', 'sugar'], ['🍋', 'lemon'], ['🧈', 'butter'], ['🍓', 'jam']];
const TO_DRINK = [[0, 1, 2], [0, 1], [0, 1], [2, 1], [2, 1]], TO_EAT = [[3, 4], [3, 3], [3, 4], [4, 0], [3, 3]]; // what goes with what: places in EXTRA
const WHO = ['👩‍🦰', '👨', '👩‍🎓', '👴'], VOICE = ['sinead', 'brian', 'shauna', 'seamus'];
/** One order: what stands on the tray (indices 0-14) and how the guest says it. */
export function orderFor(R, n) {
  const pick = a => Math.floor(R() * a.length), d = pick(DRINKS), f = pick(FOOD), eat = n === 3 || n >= 6, list = (eat ? TO_EAT : TO_DRINK)[eat ? f : d], q0 = list[pick(list)], e = !eat && d > 2 ? 2 : q0, e2 = list.find(q => q !== e) ?? 4; const D = DRINKS[d][1], F = FOOD[f][1], E = EXTRA[e][1], G = EXTRA[e2][1];
  const kinds = [() => [[d], `Could I have ${D}, please?`], () => [[d, 5 + f], `I'd like ${D} and ${F}, please.`], () => [[d, 10 + e], `${D[0].toUpperCase() + D.slice(1)} with ${E}, please. Nothing to eat, thanks.`], () => [[5 + f, 10 + e], `Can I get ${F} with ${E}, please? I don't need a drink.`],
    () => [[d, 5 + f, 10 + e], `${F[0].toUpperCase() + F.slice(1)}, please, and ${D} with ${E}, but no ${G}.`], () => [[d, 5 + f], `I'd love ${F}. And ${D}, but without ${E}, please.`], () => [[5 + f, d, 10 + e], `Do you have ${F}? Great! Then I'll take that, and ${D}. Oh, and some ${E}, please!`]];
  const [need, say] = kinds[Math.min(kinds.length - 1, n)](); return { need, say };
}
/** The guests of the café: four for each of the six places in the queue. Their sentences are recorded, so nobody speaks with the voice of the tablet. */
export function guestOf(n, k) { const R = rng(4242 + n * 7919 + k * 104729); for (let i = 0; i < 7; i++) R(); const w = (n + k) % 4; return { ...orderFor(R, n), who: WHO[w], voice: VOICE[w], body: w % 2 ? 'm' : 'f' }; }
export class Games {
  /** ui: the helpers of game.js; ui.shoot() puts the player on the pitch. */
  constructor(ui) { this.ui = ui; this.shots = new Shots({ ...ui, done: (...a) => this.done(...a) }); }
  best(n) { return this.ui.S().games?.[n] || 0; }
  count() { return Object.keys(this.ui.S().games || {}).length; }
  /** The end of a game: only what is better than before brings points. */
  done(name, score, text) {
    const { S, tune, addPoints, save, openModal, head, esc, sound } = this.ui, s = S(), old = this.best(name), gain = Math.max(0, score - old) * tune.points_game, [icon, title] = GAMES[name]; (s.games = s.games || {})[name] = Math.max(old, score); if (gain) addPoints(gain); this.ui.did('game', name); save(); sound.play('found', 0.7);
    openModal(`${head(icon, `${score} points!`, title)}<div class="body"><p>${esc(text)}</p>${gain ? `<div class="stamp">+${gain} points${old ? ' for a new best score' : ''}</div>` : `<p class="small">Your best score is ${old}. Beat it to win more points!</p>`}<div class="btnrow"><button class="btn" id="gAgain">Play again</button><button class="btn sec" data-close>That was fun!</button></div></div>`, c => c.querySelector('#gAgain').onclick = () => { this.ui.closeModal(); this.open(name); });
  }
  intro(name, text, go) { const { openModal, head, esc } = this.ui, [icon, title] = GAMES[name], b = this.best(name); openModal(`${head(icon, title, b ? `Your best score: ${b}` : 'A small game')}<div class="body">${text.map(t => `<p>${esc(t)}</p>`).join('')}<div class="btnrow"><button class="btn" id="gGo">Start!</button><button class="btn sec" data-close>Not now</button></div></div>`, c => c.querySelector('#gGo').onclick = go); }
  open(name) { this[name](); }
  hurl() { this.intro('hurl', ['The coach of the Dublin team needs you! You have five shots.', 'Listen to the coach. Tap once to choose left or right, and tap again to choose how high.', 'Under the bar is a goal: 3 points. Over the bar is 1 point. If you do what the coach says, you get 3 points more.'], () => { this.ui.closeModal(); this.ui.shoot(this.shots); }); }
  cafe() { this.intro('cafe', ['It is very busy today. Can you help behind the counter?', 'Listen to the guests or read what they say. Put the right things on the tray. Careful: “no sugar” means that you must not take sugar!', 'Six guests are waiting. If you are quick, they give you a tip.'], () => this.serve()); }
  serve() {
    this.ui.warm('till');
    const { openModal, head, esc, sound, canSpeak, say, S, easy } = this.ui, all = [...DRINKS, ...FOOD, ...EXTRA], R = rng(77 + (S().points || 0) * 13 + (this.round = (this.round || 0) + 1) * 101); for (let i = 0; i < 5; i++) R(); let n = 0, score = 0, right = 0;
    const guest = () => {
      const o = guestOf(n, Math.floor(R() * 4)), tray = new Set(), long = easy() ? 40 : 24; let t = 0, over = false, last = performance.now();
      openModal(`${head('☕', `Guest ${n + 1} of 6`, `${score} points`)}<div class="body"><div class="tour"><div class="av">${o.who}</div><div class="bubble"><span>“${esc(o.say)}”</span></div></div><div class="prog late"><i style="width:100%"></i></div><div class="menu15">${all.map(([i, w], k) => `<button data-k="${k}" aria-pressed="false"><b>${i}</b>${esc(w.replace(/^(a cup of|a glass of|a bowl of|a piece of|some|an|a) /, ''))}</button>`).join('')}</div><div class="fb" aria-live="polite"></div><div class="btnrow" style="margin-top:6px"><button class="btn" id="gServe">Here you are! ➜</button>${canSpeak() ? '<button class="btn sec" id="gSay">🔊 Again, please</button>' : ''}</div></div>`, c => {
        const talk = () => canSpeak() && say(o.say, { body: o.body, who: o.voice }), bar = c.querySelector('.late i'), fb = c.querySelector('.fb'); talk(); c.querySelector('#gSay')?.addEventListener('click', talk);
        const run = now => { if (!bar.isConnected || over) return; t += Math.min(0.2, (now - last) / 1000); last = now; bar.style.width = Math.max(0, 1 - t / long) * 100 + '%'; requestAnimationFrame(run); }; requestAnimationFrame(run);
        c.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (over) return; const k = +b.dataset.k; if (tray.has(k)) tray.delete(k); else tray.add(k); b.setAttribute('aria-pressed', tray.has(k)); });
        c.querySelector('#gServe').onclick = e => { if (over) { n++; return n < 6 ? guest() : this.done('cafe', score, `${right} of 6 guests got the right things at once.`); } if (!tray.size) { fb.textContent = 'The tray is still empty.'; return; } over = true; const ok = tray.size === o.need.length && o.need.every(k => tray.has(k)), tip = ok ? Math.ceil(Math.max(0, 1 - t / long) * 2) : 0; if (ok) { right++; score += 2 + tip; } sound.play(ok ? 'right' : 'wrong', 0.6);
          c.querySelectorAll('[data-k]').forEach(b => { const k = +b.dataset.k; if (o.need.includes(k)) b.classList.add('ok'); else if (tray.has(k)) b.classList.add('no'); }); const re = ok ? tip ? 'Lovely, and so quick! Keep the change.' : 'Thanks a million!' : 'Sorry, that is not what I ordered.'; fb.textContent = `${ok ? '✓' : '✗'} “${re}”${ok ? ` +${2 + tip}` : ' The green things were right.'}`; if (canSpeak()) say(re, { body: o.body, who: o.voice }); e.target.textContent = n < 5 ? 'Next guest ➜' : 'Finish ➜'; };
      }); };
    guest();
  }
  drum() { this.intro('drum', ['The bodhrán is the Irish drum. You say it like “bow-rawn”.', 'Musicians have a trick for the rhythm. They say: “RASHERS and SAUSAGES, RASHERS and SAUSAGES …” Rashers are slices of bacon.', 'Tap DUM (left) and TAK (right) when a note reaches the line. On a keyboard use F and J.'], () => this.beat()); }
  beat() {
    const { openModal, head, sound, band, easy } = this.ui, T = TUNES.garryowen, bar = T.bar * T.beat, first = 0.05 + T.up * T.beat, notes = [], R = rng(1601), words = ['RASH', 'ers', 'and', 'SAUS', 'a', 'ges'];
    for (let b = 2; b < 24; b++) for (const q of easy() || b < 8 ? [0, 3] : b < 16 ? [0, 2, 3] : R() < 0.5 ? [0, 2, 3, 5] : [0, 2, 3]) notes.push({ t: first + b * bar + q * T.beat, low: q === 0 || q === 3, w: words[q] }); const end = first + 24.6 * bar; let score = 0, combo = 0, most = 0, good = 0;
    band(false); sound.need('jig');
    openModal(`${head('🥁', 'Rashers and sausages!', 'Tap when the note reaches the line')}<div class="body drum"><canvas></canvas><div class="fb" aria-live="off" style="text-align:center;font-size:20px">Listen first …</div><div class="pads"><button data-p="1">DUM</button><button data-p="0">TAK</button></div></div>`, c => {
      const cv = c.querySelector('canvas'), fb = c.querySelector('.fb'), g = cv.getContext('2d'), W = cv.width = Math.min(1400, cv.clientWidth * 2 || 1200), H = cv.height = 260, X = W * 0.16, speed = W / 2.6; let t0 = null, waited = performance.now(), flash = 0, done = false;
      const hit = low => { if (t0 === null || done) return; sound.beat(low); const t = performance.now() / 1000 - t0; let n = null; for (const q of notes) if (!q.hit && Math.abs(q.t - t) < 0.17 && (!n || Math.abs(q.t - t) < Math.abs(n.t - t))) n = q; flash = 1; if (!n) { combo = 0; fb.textContent = 'Too early or too late!'; return; } n.hit = 1; if (n.low !== low) { combo = 0; fb.textContent = low ? 'That one was a TAK!' : 'That one was a DUM!'; return; } const d = Math.abs(n.t - t); n.ok = 1; good++; combo++; most = Math.max(most, combo); score += d < 0.07 ? 2 : 1; fb.textContent = (d < 0.07 ? 'Perfect! ' : 'Good! ') + (combo > 3 ? `🔥 ${combo}` : ''); };
      c.querySelectorAll('[data-p]').forEach(b => b.onpointerdown = e => { e.preventDefault(); hit(b.dataset.p === '1'); }); const key = e => { if (e.repeat) return; if (e.code === 'KeyF' || e.code === 'ArrowLeft') hit(true); if (e.code === 'KeyJ' || e.code === 'ArrowRight') hit(false); }; addEventListener('keydown', key);
      const stop = () => { removeEventListener('keydown', key); sound.halt('jig'); band(true); };
      const draw = now => { if (!cv.isConnected) return done || stop(); if (t0 === null) { const ready = !sound.ctx || !sound.on || sound.bufs.jig || now - waited > 9000; if (!ready) { sound.work(12); return requestAnimationFrame(draw); } t0 = now / 1000 + 0.15; setTimeout(() => sound.play('jig', 0.7), 150); } const t = now / 1000 - t0; flash *= 0.85; this.playing = { t, notes, hit };
        g.fillStyle = '#143a29'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff14'; for (let b = Math.floor(t / bar); b < t / bar + 4; b++) g.fillRect(X + (first + b * bar - t) * speed - 1, 0, 3, H); g.fillStyle = `rgba(255,224,138,${0.35 + flash * 0.5})`; g.fillRect(X - 6, 0, 12, H); g.textAlign = 'center';
        for (const n of notes) { const x = X + (n.t - t) * speed; if (x < -60 || x > W + 60) continue; if (!n.hit && t - n.t > 0.17) { n.hit = 1; combo = 0; } const y = n.low ? 96 : 168, r = n.low ? 46 : 32; g.globalAlpha = n.hit && !n.ok ? 0.25 : n.ok ? Math.max(0, 1 - (t - n.t) * 3) : 1; g.beginPath(); g.arc(x, y, r * (n.ok ? 1.25 : 1), 0, 7); g.fillStyle = n.low ? '#e3b23c' : '#f4efe2'; g.fill(); g.fillStyle = '#2a2005'; g.font = `900 ${n.low ? 26 : 20}px Nunito,sans-serif`; g.fillText(n.w, x, y + 8); g.globalAlpha = 1; }
        g.fillStyle = '#fff'; g.font = '900 34px Nunito,sans-serif'; g.textAlign = 'right'; g.fillText(`${score}`, W - 20, 44); if (t > end) { done = true; stop(); return this.done('drum', Math.round(score / 2), `You hit ${good} of ${notes.length} notes. Your longest row: ${most}.`); } requestAnimationFrame(draw); }; requestAnimationFrame(draw);
    });
  }
}
