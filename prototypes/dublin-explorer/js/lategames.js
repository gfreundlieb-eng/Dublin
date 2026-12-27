// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// Three small games after closing time: splitting the G, a brawl that is a mistake, and the sober test in the cell.
import { rng } from './math.js';
import { SCRAWLS, paintScrawls } from './scrawl.js';
const R = rng(1759), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(R() * a.length)];
export const TARGET = 0.62; // where the middle of the G is on the glass, 0 = bottom, 1 = brim

/** The glass; level = how full (0..1), sway = how much the picture swims. */
export function paintPint(g, w, h, level, sway, t) {
  g.save(); g.clearRect(0, 0, w, h); g.translate(w / 2, h); g.rotate(Math.sin(t * 1.7) * 0.02 * sway); g.translate(Math.sin(t * 1.1) * 5 * sway, 0); const H = h * 0.9, y = v => -h * 0.05 - v * H, half = v => w * (0.2 + 0.1 * v - 0.025 * Math.exp(-(((v - 0.72) / 0.12) ** 2)));
  const side = (a, b, s, grow = 0) => { for (let i = 0; i <= 24; i++) { const v = a + (b - a) * i / 24; g.lineTo(s * (half(v) + grow), y(v)); } }, body = (a, b, grow) => { g.beginPath(); side(a, b, -1, grow); side(b, a, 1, grow); g.closePath(); };
  body(-0.02, 1.02, 7); g.fillStyle = '#dfe8ea55'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#f4f8f8cc'; g.stroke(); const foam = Math.min(level, 0.085); body(0.03, Math.max(0.03, level - foam), 0); g.fillStyle = '#160b07'; g.fill();
  if (level > 0.03) { body(Math.max(0.03, level - foam), level, 0); g.fillStyle = '#f1e3c2'; g.fill(); } g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${Math.round(H * 0.2)}px Fraunces, Georgia, serif`; g.lineWidth = 7; g.strokeStyle = '#2b1608'; g.strokeText('G', 0, y(TARGET) + H * 0.012); g.fillStyle = '#e7bd55'; g.fillText('G', 0, y(TARGET) + H * 0.012);
  g.fillStyle = '#ffffff30'; g.beginPath(); side(0.08, 0.95, -1, -14); side(0.95, 0.08, -1, -26); g.closePath(); g.fill(); g.restore();
}
/** Which of the four results: 0 = split, 1 = close, 2 = a sip, 3 = too much. */
export const judge = (level, tune) => { const top = level, d = top - 0.04 - TARGET, k = tune.late_split; return Math.abs(d) <= k ? 0 : Math.abs(d) <= k * 2.6 ? 1 : d > 0 ? 2 : 3; };

/** One long gulp: hold the button, let go when the line between black and cream cuts the G. */
export function split(L, done) {
  const { openModal, head, sound, tune } = L.ui; openModal(`${head('🍺', 'Split the G', 'One gulp. No second chance.')}<div class="body" style="text-align:center"><p>Hold the button and drink. Let go when the line between <b>black and cream</b> is in the middle of the <b>G</b>.</p><canvas id="lCv" width="360" height="520" style="width:min(240px,34vh,60vw);display:block;margin:0 auto;touch-action:none"></canvas><div class="fb" id="lFb" aria-live="polite" style="font-size:20px;min-height:52px"></div><div class="btnrow" style="justify-content:center"><button class="btn" id="lGulp" style="touch-action:none;user-select:none;-webkit-user-select:none;min-width:220px;min-height:64px;font-size:20px">🍺 Hold to drink</button><button class="btn sec hide" data-close id="lOk">Sláinte!</button></div></div>`, k => {
    const cv = k.querySelector('#lCv'), g = cv.getContext('2d'), b = k.querySelector('#lGulp'), sway = L.pints; let level = 1, v = 0, held = false, over = false, last = performance.now(), run = 0; L.game = { get level() { return level; }, step };
    function end() { over = true; const i = judge(level, tune); b.classList.add('hide'); k.querySelector('#lOk').classList.remove('hide'); const [t, s] = L.words.split[i]; k.querySelector('#lFb').innerHTML = `<b>${t}</b><br>${s}`; sound.play(i === 0 ? 'cheer' : i === 3 ? 'groan' : 'right', 0.6); done(i); }
    function step(dt) { if (over) return; run += dt; if (held) v = Math.min(tune.late_gulp * (1.5 + 0.1 * sway), v + tune.late_gulp * dt * (1.6 + R() * 0.5)); else if (v > 0) { v -= dt * (3.2 / (1 + sway * 0.18)); if (v <= 0) { v = 0; end(); } } level = Math.max(0.02, level - v * dt); if (level <= 0.021 && held) { held = false; v = 0; end(); } }
    const down = e => { e.preventDefault(); if (!over && level === 1) { held = true; b.textContent = 'Let go!'; } }, up = () => { held = false; }; b.addEventListener('pointerdown', e => { b.setPointerCapture?.(e.pointerId); down(e); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, up); b.addEventListener('keydown', e => { if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) down(e); }); b.addEventListener('keyup', up); b.addEventListener('contextmenu', e => e.preventDefault());
    const loop = now => { if (!cv.isConnected) { L.game = null; return; } step(Math.min(0.05, (now - last) / 1000)); last = now; paintPint(g, cv.width, cv.height, level, sway, run); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  });
}

const MOVES = [['LEFT', '⬅️ Left', 'KeyA', 'ArrowLeft'], ['DUCK', '⬇️ Duck', 'KeyS', 'ArrowDown'], ['RIGHT', '➡️ Right', 'KeyD', 'ArrowRight'], ['THROW', '🥧 Throw', 'KeyW', 'ArrowUp']];
const CUE = { LEFT: ['Lean LEFT!', 'Go LEFT!', 'Not right: LEFT!'], RIGHT: ['Lean RIGHT!', 'Go RIGHT!', 'Not left: RIGHT!'], DUCK: ['DUCK!', 'Head DOWN!', 'Get LOW!'], THROW: ['THROW the pie!', 'NOW! The PIE!'] };
/** A brawl with cream pies: do what the pub shouts, quickly. */
export class Brawl {
  constructor(L, who, done) {
    this.L = L; this.who = who; this.done = done; this.hits = 0; this.score = 0; this.n = 0; this.rounds = L.ui.tune.late_rounds; this.t = 1.1; this.cue = null; this.lean = [0, 0]; this.foe = [0, 0]; this.bursts = 0;
    const e = this.el = document.createElement('div'); e.id = 'lateF'; e.innerHTML = `<div class="cue" role="status">Get ready!</div><div class="bar"><i></i></div><div class="hits"></div><div class="moves">${MOVES.map(m => `<button data-m="${m[0]}">${m[1]}</button>`).join('')}</div>`; L.box.appendChild(e); e.querySelectorAll('[data-m]').forEach(b => b.addEventListener('pointerdown', v => { v.preventDefault(); this.press(b.dataset.m); }));
    this.keys = v => { const m = MOVES.find(q => q[2] === v.code || q[3] === v.code); if (m && !v.repeat) { v.preventDefault(); this.press(m[0]); } }; addEventListener('keydown', this.keys); this.show();
  }
  show() { this.el.querySelector('.hits').textContent = '💫'.repeat(this.hits) + '⚪'.repeat(3 - this.hits) + '  🥧 ' + this.score; }
  burst(text, mine) { const b = document.createElement('div'); b.className = 'pow' + (mine ? ' me' : ''); b.textContent = text; b.style.left = (mine ? 34 : 60) + R() * 8 + '%'; b.style.top = 30 + R() * 14 + '%'; b.style.setProperty('--r', (R() - 0.5) * 30 + 'deg'); this.el.appendChild(b); setTimeout(() => b.remove(), 800); this.bursts++; }
  press(m) { if (!this.cue || this.over) return; m === this.cue ? this.good() : this.bad(); }
  good() { const m = this.cue; this.score++; this.lean = m === 'LEFT' ? [0, -0.5] : m === 'RIGHT' ? [0, 0.5] : m === 'DUCK' ? [0.55, 0] : [0.25, 0]; if (m === 'THROW') { this.foe = [-0.5, 0]; this.burst(pick(['SPLAT!', 'SPLOSH!', 'CREAM!']), false); this.L.ui.sound.play('splash', 0.5, { rate: 1.6 }); } else { this.foe = [0.4, 0]; this.burst(pick(['WHOOSH!', 'MISSED!', 'SWISH!']), true); } this.next(); }
  bad() { this.hits++; this.lean = [-0.45, 0.15]; this.foe = [0.35, 0]; this.burst(pick(['BONK!', 'SPLAT!', 'POOF!']), true); this.L.ui.sound.play('land', 0.8); this.show(); this.next(); }
  next() { this.cue = null; this.t = 0.75; this.show(); this.el.querySelector('.cue').textContent = '…'; if (this.hits >= 3 || this.n >= this.rounds) { this.over = true; this.t = 1.2; } }
  update(dt) {
    const p = this.L.ui.player(), k = Math.min(1, dt * 14), b = Math.min(1, dt * 3); this.lean = this.lean.map(v => v * (1 - b)); this.foe = this.foe.map(v => v * (1 - b)); const mix = (a, t) => (a ||= [0, 0]).map((v, i) => v + (t[i] - v) * k); p.tilt = mix(p.tilt, this.lean); this.who.tilt = mix(this.who.tilt, this.foe);
    this.t -= dt; const bar = this.el.querySelector('.bar i'); bar.style.width = this.cue ? clamp(this.t / this.time * 100, 0, 100) + '%' : '0'; if (this.t > 0) return;
    if (this.over) { this.end(); return this.done(this.hits < 3); } if (this.cue) return this.bad();
    const list = MOVES.map(m => m[0]).filter(m => m !== this.old); this.cue = this.old = this.n && R() < 0.25 && this.old !== 'THROW' ? 'THROW' : pick(list); this.n++; this.time = this.t = Math.max(0.75, this.L.ui.tune.late_quick - this.n * 0.09); this.el.querySelector('.cue').textContent = pick(CUE[this.cue]);
  }
  end() { removeEventListener('keydown', this.keys); this.el.remove(); this.L.ui.player().tilt = null; this.who.tilt = null; }
}

const TWISTERS = ['Red lorry yellow lorry', 'She sells seashells by the seashore', 'I saw a kitten eating chicken in the kitchen', 'Three free throws for three thirsty friends', 'Four fine fresh fish for you', 'I scream you scream we all scream for ice cream'];
/** Put a tongue twister together, one word after the other. */
export function sober(L, done) {
  const { openModal, head, esc, sound } = L.ui, line = L.next = TWISTERS[L.nth = ((L.nth ?? Math.floor(R() * TWISTERS.length)) + 1) % TWISTERS.length], words = line.split(' '), order = words.map((_, i) => i); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  openModal(`${head('👮', 'The sober test', 'Sergeant Murphy has seen it all')}<div class="body"><div class="tour"><div class="av">👮</div><div class="bubble"><span>“${esc(pick(L.words.sober))}”</span></div></div><p style="font-size:22px;text-align:center" id="lSay"><b>${esc(line)}</b></p><p class="small" id="lTip" style="text-align:center">Read it aloud. Then put it together from memory.</p><div class="btnrow" id="lW" style="justify-content:center"><button class="btn" id="lGo">I'm ready</button></div><div class="fb" aria-live="polite"></div></div>`, k => {
    const say = k.querySelector('#lSay'), row = k.querySelector('#lW'), fb = k.querySelector('.fb'); let at = 0; k.querySelector('#lGo').onclick = () => {
      const blank = () => { say.innerHTML = `<b>${esc(words.slice(0, at).join(' ')) || '…'}</b>`; }; blank(); k.querySelector('#lTip').textContent = 'Tap the words in the right order.'; row.innerHTML = order.map(i => `<button class="btn sec" data-w="${i}">${esc(words[i])}</button>`).join('');
      row.querySelectorAll('button').forEach(b => b.onclick = () => { if (words[+b.dataset.w].toLowerCase() !== words[at].toLowerCase()) { sound.play('wrong', 0.5); at = 0; blank(); row.querySelectorAll('button').forEach(q => { q.disabled = false; q.style.opacity = 1; }); fb.textContent = '✗ Hic! From the beginning, please.'; return; } b.disabled = true; b.style.opacity = 0.35; at++; blank(); if (at === words.length) { sound.play('right', 0.6); fb.textContent = '✓ “' + pick(L.words.free) + '”'; row.innerHTML = '<button class="btn" id="lOut">🌅 Out into the fresh air</button>'; row.querySelector('#lOut').onclick = done; } });
    };
  });
}

/** What former guests have scratched into the wall of the cell, and the joke behind the first one. */
export function wall(L) {
  const { openModal, head, esc, answers, sound } = L.ui; openModal(`${head('👀', 'The wall', 'Written by people with a lot of time')}<div class="body"><canvas id="wCv" width="1024" height="512" style="display:block;width:100%;border-radius:10px;background:#c9d2c4" role="img" aria-label="${esc(SCRAWLS.map(w => w[0]).join('. '))}"></canvas><ul class="wall">${SCRAWLS.map(w => `<li><b>${esc(w[0])}</b> <span class="small">${esc(w[1])}</span></li>`).join('')}</ul><div class="q"><h3>“I was framed!” Why is that funny?</h3><div class="ans">${answers(['“Framed” has two meanings: a false trap, and a picture in a frame.', 'The man was a painter.', 'The wall is made of wood.'], 'wall')}</div><div class="fb" aria-live="polite"></div></div><div class="btnrow"><button class="btn" data-close>Good to know</button></div></div>`, k => {
    paintScrawls(k.querySelector('#wCv').getContext('2d'), 512); const fb = k.querySelector('.fb'); let over = false; k.querySelectorAll('.ans button').forEach(b => b.onclick = () => {
      if (over) return; if (+b.dataset.i) { sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = '✗ Think of a photo on a wall. What is around it?'; return; } over = true; b.classList.add('ok'); sound.play('found', 0.6); const first = !L.best.wall; if (first) { L.best = { ...L.best, wall: 1 }; L.add(10); L.keep(); } fb.textContent = `✓ TO FRAME somebody = to make people believe that they did it.${first ? ' +10 craic' : ''}`;
    });
  });
}
