// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-28
// A game controller (Xbox, PlayStation and others that report the usual layout), for playing on the sofa with the picture
// on a television. In the city the sticks walk and look; on cards, in the shops and on the start page a golden frame goes
// from button to button. The first button pressed switches this on, a finger on the screen switches it off again.

const A = 0, B = 1, X = 2, Y = 3, LB = 4, RB = 5, LT = 6, RT = 7, VIEW = 8, MENU = 9, L3 = 10, R3 = 11, UP = 12, DOWN = 13, LEFT = 14, RIGHT = 15;
const WAYS = { [UP]: [0, -1, 'ArrowUp'], [DOWN]: [0, 1, 'ArrowDown'], [LEFT]: [-1, 0, 'ArrowLeft'], [RIGHT]: [1, 0, 'ArrowRight'] };
const CAN = 'button,a[href],input,textarea,select,summary,[tabindex]:not([tabindex="-1"]),#tTxt';
const FIRST = ['#mapCv', '.opts .chip', '.ans button', '[data-p]', '.menu15 button', '.tiles button', '.btn:not(.sec)', '.btn', 'button:not(.x):not(.aa):not(.gl):not(.hear)', 'textarea,input'];
const CSS = `#padRing{position:fixed;z-index:100;pointer-events:none;border:4px solid #ffbf3b;border-radius:16px;box-shadow:0 0 0 3px #0b2a1dcc,0 0 22px #ffbf3b99;transition:left .09s,top .09s,width .09s,height .09s}#padRing.aim{border-radius:50%}
#padRing::after{content:'A';position:absolute;right:-13px;bottom:-13px;width:26px;height:26px;border-radius:50%;background:#1d8a3c;color:#fff;font:900 15px/26px Nunito,sans-serif;text-align:center;box-shadow:0 2px 6px #0007}
#padMore{position:fixed;z-index:100;left:50%;bottom:26px;transform:translateX(-50%);pointer-events:none;background:#0c241ae6;color:#fff;border-radius:20px;padding:8px 18px;font:800 17px Nunito,sans-serif;box-shadow:0 0 0 3px #ffbf3b}#padMore b{display:inline-block;width:26px;height:26px;border-radius:50%;background:#1d8a3c;text-align:center;line-height:26px}
#padBar{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);background:#0c241ae6;color:#fff;border-radius:16px;padding:9px 18px;font-weight:800;font-size:17px;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis}#padBar b{display:inline-block;min-width:26px;padding:0 6px;margin:0 4px 0 12px;border-radius:13px;background:#ffffff2e;text-align:center}
.pad #joy,.pad #run,.pad #jump{display:none!important}.pad #act,.pad #goIn,.pad #ridePr{right:26px;font-size:22px}.pad #goIn{min-height:60px}.pad #offBike{left:26px;bottom:34px;font-size:20px}.pad #emo{left:26px}.pad #target{font-size:20px}.pad #toast{font-size:20px;top:146px}
.pad button:focus-visible,.pad summary:focus-visible{outline:none}.pad .card{width:min(900px,100%)}.pad [data-pad]::before,.pad .card header .x::after{content:attr(data-pad);display:inline-block;min-width:28px;height:28px;padding:0 6px;margin-right:9px;border-radius:14px;background:#0c241a;color:#fff;font:900 16px/28px Nunito,sans-serif;text-align:center;box-sizing:border-box}
.pad .card header .x{position:relative;overflow:visible}.pad .card header .x::after{content:'B';position:absolute;right:-9px;bottom:-9px;min-width:24px;height:24px;margin:0;padding:0;background:#b3262e;font-size:14px;line-height:24px}`;
/** The list of buttons, for the help and for the first card. */
export const PAD_HELP = '<ul><li><b>Left stick</b>: walk · <b>right stick</b>: look around, or scroll a card</li><li><b>RT</b>: run, keep running and you sprint (press the left stick to run without holding)</li><li><b>X</b>: jump · <b>A</b>: talk, read, go in, choose · <b>B</b>: close, get off</li><li><b>Y</b>: map · <b>☰</b>: menu · <b>View</b>: notes · <b>LB</b>: photo · <b>RB</b>: wave or dance</li><li><b>D-pad</b>: go from button to button</li></ul>';

const seen = e => { if (e.disabled || e.closest('#marks')) return false; const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false; const d = e.tagName === 'SUMMARY' ? e.parentElement.parentElement?.closest('details:not([open])') : e.closest('details:not([open])'); return !d && getComputedStyle(e).visibility !== 'hidden'; };
const up = e => e.parentElement || e.getRootNode().host || null;
/** The box in which this element scrolls. */
const scroller = e => { for (let q = e; q; q = up(q)) if (q.scrollHeight > q.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(q).overflowY)) return q; return null; };
const text = e => e.textContent.trim();

export class Pad {
  /** ui: { tune, joy, cam, mode(), late(), inside(), shots(), map(), act(), jump(), close(), menu(), sound, toast, shell } (game.js). */
  constructor(ui) {
    this.ui = ui; this.on = false; this.run = false; this.lock = false; this.looking = 0; this.cur = null; this.held = null; this.rep = 0; this.way = 0; this.hud = 0; this.bar = 0; this.last = 0; this.state = 'wait'; this.name = ''; this.now = []; this.hits = []; this.gone = 0; this.lost = 0; this.stale = null;
    document.addEventListener('pointerdown', e => { if (e.isTrusted && this.on) this.off(); }, true); document.addEventListener('visibilitychange', () => { if (!document.hidden && this.on) this.awake(); });
    setInterval(() => this.sample(), 8); addEventListener('blur', () => { const p = this.pad; if (this.on && p) this.stale = this.mark(p); }); // without the focus a browser may go on repeating the last thing it saw
    const loop = now => { requestAnimationFrame(loop); const dt = Math.min(0.1, (now - this.last) / 1000); this.last = now; this.tick(dt); }; requestAnimationFrame(loop);
  }
  /** The controller that somebody is holding, or null. */
  read() {
    let all; try { all = [...(navigator.getGamepads?.() || [])].filter(Boolean); this.state = all.length ? 'here' : document.permissionsPolicy?.allowsFeature?.('gamepad') === false || !navigator.getGamepads ? 'blocked' : 'wait'; } catch (e) { this.state = 'blocked'; return null; }
    const busy = all.find(p => p.connected !== false && (p.buttons.some(b => b.pressed) || p.axes.slice(0, 4).some(a => Math.abs(a) > 0.5))); if (busy) this.index = busy.index; return all.find(p => p.index === this.index) || null;
  }
  /** All values of the controller in one word. */
  mark(p) { return p.buttons.map(b => b.value).join() + p.axes.join(); }
  /** Looks at the buttons several times for each picture, so that a short press counts even when the pictures are slow. */
  sample() {
    const p = this.pad = this.read(); if (!p) { this.now = []; return null; }
    if (this.stale !== null) { if (this.mark(p) === this.stale) { this.now = []; return p; } this.stale = null; }
    const down = p.buttons.map((b, i) => b.pressed || (i === LT || i === RT) && b.value > 0.35); down.forEach((d, i) => { if (d && !this.now[i]) this.hits[i] = true; }); this.now = down; return p;
  }
  /** Nothing is pressed any more. */
  still() { this.run = this.lock = false; this.way = 0; this.hits = []; if (this.ui.joy.id === null) this.ui.joy.x = this.ui.joy.y = 0; if (this.held) { this.fire(this.held, 'pointerup'); this.held = null; } }
  tick(dt) {
    const p = this.sample(); this.tell(); if (!p) { if (!this.on) return; if (!this.gone) { this.lost++; this.still(); } this.gone += dt; if (this.gone > this.ui.tune.pad_wait) { this.ui.toast('🎮 The controller is gone. You can go on with your finger.', 3000); this.off(); } return; } // a short gap in the radio link only stops the player
    this.gone = 0; const asleep = this.stale !== null; if (asleep && this.on) this.still(); const down = this.now, hit = p.buttons.map((b, i) => !!this.hits[i]); this.hits = [];
    const dead = this.ui.tune.pad_dead, stick = i => { if (asleep) return [0, 0]; const x = p.axes[i] || 0, y = p.axes[i + 1] || 0, m = Math.hypot(x, y); if (m < dead) return [0, 0]; const k = Math.min(1, (m - dead) / (0.95 - dead)) / m; return [x * k, y * k]; }, l = stick(0), r = stick(2);
    if (!this.on) { if (!hit.some(Boolean) && Math.hypot(...l) < 0.5 && Math.hypot(...r) < 0.5) return; if (!this.met) hit.fill(false); this.start(p); } // the very first press only says hello
    if (this.held && !down[A] && !hit[A]) { this.fire(this.held, 'pointerup'); this.held = null; }
    const root = this.root(); if (!root) { this.game(dt, l, r, down, hit); return; } if (this.ui.joy.id === null) this.ui.joy.x = this.ui.joy.y = 0; this.run = this.lock = false; this.hud = 0; this.label(false); this.surface(root, dt, l, r, down, hit);
  }
  start(p) {
    const first = !this.met, { joy } = this.ui; this.on = this.met = true; this.gone = 0; joy.id = null; joy.x = joy.y = 0; const knob = document.getElementById('knob'); if (knob) knob.style.transform = ''; try { window.focus(); } catch (e) { } // a finger still on the joystick must not go on steering
    this.name = p.id; if (first) this.bar = 30; if (!this.css) { this.css = document.createElement('style'); this.css.textContent = CSS; document.head.appendChild(this.css); this.ring = document.createElement('div'); this.ring.id = 'padRing'; this.ring.className = 'hide'; document.body.appendChild(this.ring); this.more = document.createElement('div'); this.more.id = 'padMore'; this.more.className = 'hide'; this.more.innerHTML = '<b>A</b> ▼ read on'; document.body.appendChild(this.more); }
    document.body.classList.add('pad'); this.awake(); if (!this.help) { this.help = document.createElement('div'); this.help.id = 'padBar'; this.help.innerHTML = '<b>LS</b>walk<b>RT</b>run<b>X</b>jump<b>Y</b>map<b>☰</b>menu<b>✚</b>buttons'; document.getElementById('hud').appendChild(this.help); }
    if (!first) return; this.ui.toast('🎮 Controller connected', 2600); this.ui.sound.wake?.(); setTimeout(() => { if (this.on && !this.ui.shell.open && this.ui.sound.on && this.ui.sound.ctx?.state !== 'running') this.ui.toast('🔇 No sound yet: tap the screen of the tablet once.', 6000); }, 4000);
  }
  /** Back to finger and keyboard. */
  off() { this.still(); this.on = false; this.gone = 0; this.stale = null; this.cur = null; this.hud = 0; document.body.classList.remove('pad'); this.ring?.classList.add('hide'); this.more?.classList.add('hide'); this.label(false); this.wake?.release?.().catch(() => { }); this.wake = null; }
  /** Without a finger on it a tablet would soon switch its screen off. */
  async awake() { try { this.wake = await navigator.wakeLock?.request('screen'); } catch (e) { this.wake = null; } }
  /** The line in the help that says whether the controller has been found. */
  tell() { const e = document.getElementById('padNow'); if (!e) return; const t = this.on ? `✅ Found: ${this.name.replace(/\s*\(.*/, '') || 'controller'}${this.lost ? ` · signal lost ${this.lost} times` : ''}` : this.state === 'blocked' ? '❌ This page or browser does not let the game use a controller. Try another browser, for example Safari or Chrome.' : '⏳ No controller yet. Connect it and press any button.'; if (e.textContent !== t) e.textContent = t; }

  // ------------------------------------------------------------------ in the city
  game(dt, l, r, down, hit) {
    const { ui } = this, { joy, cam, tune } = ui, late = ui.late(), shots = ui.shots(), $ = id => document.getElementById(id), shown = id => { const e = $(id); return e && seen(e) ? e : null; };
    if (ui.mode() !== 'game') { this.show(null); return; }
    if (this.bar > 0) this.bar -= dt; this.help.classList.toggle('hide', !(this.bar > 0) || !!shots.on || !!late.on || !!shown('act') || !!shown('goIn'));
    if (Math.hypot(...r) > 0) { cam.yaw -= r[0] * Math.abs(r[0]) ** 0.5 * tune.pad_look * dt; cam.pitch = Math.max(-0.05, Math.min(1.25, cam.pitch + r[1] * tune.pad_tilt * dt)); this.looking = 1.2; } else this.looking = Math.max(0, this.looking - dt);
    if (shots.on) { this.show(null); shots.box.querySelector('.hit').dataset.pad = 'A'; if (hit[A] || hit[X]) shots.tap(); if (hit[B]) shots.box.querySelector('.stop').click(); return; }
    const fight = document.getElementById('lateF'); if (fight) { const w = this.step(dt, l, down, hit, false); if (w) this.key(w[2]); return this.show(null); }
    if (joy.id === null) { joy.x = l[0]; joy.y = l[1]; if (late.on && late.chase?.car) joy.y = Math.max(-1, Math.min(1, joy.y + (down[LT] ? 1 : 0) - (down[RT] ? 1 : 0))); }
    if (hit[L3]) this.lock = !this.lock; if (!l[0] && !l[1]) this.lock = false; this.run = down[RT] || this.lock;
    // the cross goes through the buttons at the edge of the picture; walking on leaves them
    const w = this.step(dt, [0, 0], down, hit); if (w) { const list = this.list($('hud')); if (!(this.hud > 0) || !this.cur?.isConnected) this.cur = list.find(e => e.id === 'bMenu') || list[0]; else this.move(list, w, null); this.hud = 6; }
    if (this.hud > 0 && ((this.hud -= dt) <= 0 || Math.hypot(...l) > 0.4 || hit[B] || !this.cur?.isConnected || !seen(this.cur))) { this.hud = 0; hit[B] = false; } this.show(this.hud > 0 ? this.cur : null);
    const on = !!shown('offBike') && /off/i.test($('offBike').textContent), act = shown('act'), door = shown('goIn'), bike = shown('offBike'), words = shown('ridePr'), extra = shown('lateX');
    const keys = [[act, 'A'], [door, act ? 'B' : 'A'], [bike, on ? act && door ? 'LB' : 'B' : act || door ? 'LB' : 'A'], [words, act || door ? 'LB' : 'A'], [extra, act || door ? 'LB' : 'A']]; this.label(true, keys);
    const go = k => { const e = keys.find(q => q[0] && q[1] === k)?.[0]; if (e) e.click(); return !!e; };
    if (hit[A]) { if (this.hud > 0) { const e = this.cur; this.press(e); if (e.id === 'emo') this.cur = this.list($('emos'))[0] || e; else this.hud = 0; } else go('A'); }
    if (hit[B]) go('B'); if (hit[LB] && !go('LB')) shown('bPhoto')?.click(); if (hit[X]) ui.jump(); if (hit[Y] && shown('bMenu')) $('bMap').click(); if (hit[VIEW] && shown('bMenu')) $('bNote').click(); if (hit[MENU]) shown('bMenu')?.click();
    if (hit[RB] && shown('emo')) { $('emo').click(); const e = this.list($('emos'))[0]; if (e) { this.cur = e; this.hud = 6; } } if (hit[R3]) cam.dist = cam.dist < 4 ? 5.6 : cam.dist < 7 ? 9 : 3;
  }
  /** Which button does what is written on the buttons. */
  label(on, keys = []) { const old = this.marked || []; if (on) for (const [e, k] of keys) if (e && e.dataset.pad !== k) e.dataset.pad = k; this.marked = on ? keys.filter(q => q[0]).map(q => q[0]) : []; for (const e of old) if (!this.marked.includes(e)) delete e.dataset.pad; }
  /** A key for the small games that know the keyboard. */
  key(code) { for (const t of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(t, { code, key: code })); }

  // ------------------------------------------------------------------ cards, start page, character
  /** What lies on top: only its buttons can be reached. null = the city itself. */
  root() { const { ui } = this, $ = id => document.getElementById(id), lost = document.querySelector('body>[role=alertdialog]'); if (lost) return lost; if (ui.shell.open) return $('shell').shadowRoot; if (!$('load').classList.contains('hide')) return null; if (!$('modal').classList.contains('hide')) return $('card'); return $('creator').classList.contains('hide') ? null : $('creator'); }
  list(root) { return [...root.querySelectorAll(CAN)].filter(seen); }
  /** One step of the cross or of the left stick, again and again while it is held. */
  step(dt, l, down, hit, repeat = true) {
    let w = 0; for (const k of [UP, DOWN, LEFT, RIGHT]) if (down[k] || hit[k]) w = k; if (!w && Math.hypot(...l) > 0.55) w = Math.abs(l[0]) > Math.abs(l[1]) ? l[0] > 0 ? RIGHT : LEFT : l[1] > 0 ? DOWN : UP;
    if (w !== this.way || hit[w]) { this.way = w; this.rep = 0.38; return w ? WAYS[w] : null; } if (!w || !repeat || (this.rep -= dt) > 0) return null; this.rep = 0.13; return WAYS[w];
  }
  /** The nearest button in that direction, first of all in the same scrolling part. */
  move(list, [dx, dy], box) {
    const c = this.cur?.isConnected ? this.cur.getBoundingClientRect() : null, home = c && scroller(this.cur); let best = null, bd = 1e9;
    if (!c) return false; for (const e of list) { if (e === this.cur) continue; const r = e.getBoundingClientRect(), far = dx ? (dx > 0 ? r.left - c.right : c.left - r.right) : dy > 0 ? r.top - c.bottom : c.top - r.bottom; if (far < -Math.min(dx ? r.width : r.height, dx ? c.width : c.height) * 0.45) continue;
      const mid = dx ? (r.left + r.right - c.left - c.right) / 2 * dx : (r.top + r.bottom - c.top - c.bottom) / 2 * dy; if (mid < 4) continue; const gap = dx ? Math.max(0, r.top - c.bottom, c.top - r.bottom) : Math.max(0, r.left - c.right, c.left - r.right), off = dx ? Math.abs(r.top + r.bottom - c.top - c.bottom) / 2 : Math.abs(r.left + r.right - c.left - c.right) / 2;
      if (dx && gap > 0) continue; const d = Math.max(0, far) + gap * 2 + off * 0.15 + (scroller(e) !== home ? 3000 : 0); if (d < bd) { bd = d; best = e; } }
    if (!best) return false; if (box && dy && bd < 3000 && bd > box.clientHeight * 0.8) { box.scrollTop += dy * box.clientHeight * 0.6; this.cur = null; return true; } // a long text in between: read first
    this.cur = best; return true;
  }
  /** Is it in the visible part of the box that scrolls? */
  inView(e) { const r = e.getBoundingClientRect(), s = scroller(e), b = s && s !== document.documentElement ? s.getBoundingClientRect() : { top: 0, bottom: innerHeight }; return r.bottom > b.top + 10 && r.top < Math.min(b.bottom, innerHeight) - 10; }
  bring(e) { const s = scroller(e); if (!s) return; const r = e.getBoundingClientRect(), b = s.getBoundingClientRect(), top = b.top + (s.id === 'card' && !e.closest('header') ? (s.querySelector('header')?.offsetHeight || 0) + 14 : 16), end = Math.min(innerHeight, b.bottom) - 22; if (r.top < top) s.scrollTop += r.top - top; else if (r.bottom > end) s.scrollTop += Math.min(r.bottom - end, r.top - top); }
  /** Where the frame begins: the main thing to do. While there is more to read below, buttons that only read aloud do not count. */
  first(root, list) { const s = scroller(list.find(e => !e.closest('header')) || root.firstElementChild || root), rest = s && s.scrollHeight - s.clientHeight - s.scrollTop > 12; for (const q of FIRST) { const e = list.find(e => e.matches(q) && this.inView(e) && !(rest && /^(🔊|🐢)/u.test(text(e)))); if (e) return e; } return null; }
  surface(root, dt, l, r, down, hit) {
    const list = () => this.list(root), title = root.querySelector('h2,h1')?.textContent || '', sign = root.id === 'card' ? root.firstElementChild : root.getElementById?.('app')?.firstElementChild || root;
    if (sign !== this.sign) { const same = title === this.title && this.id && list().find(e => e.id === this.id); this.sign = sign; this.title = title; this.look = 0; this.cur = same || null; this.fresh = same ? 0 : 0.12; this.seenFocus = null; if (root.id === 'card') root.classList.add('big'); }
    else if (this.cur && (!this.cur.isConnected || !seen(this.cur))) { const o = this.at, all = list().filter(e => this.inView(e) && !e.matches('.x,.aa')); this.cur = all.find(e => this.sig(e) === this.mine) || (o ? all.sort((a, b) => this.dist(a, o) - this.dist(b, o))[0] : null) || null; }
    if (this.fresh > 0 && (this.fresh -= dt) <= 0) this.cur = this.cur || this.first(root, list());
    const f = (root.activeElement !== undefined ? root : document).activeElement; if (f && f !== this.seenFocus) { this.seenFocus = f; if (f !== this.cur && root.contains(f) && !f.matches('.x,.aa') && f.matches(CAN) && seen(f)) { this.cur = f; this.fresh = 0; this.bring(f); } } // the game itself has moved on to the next button
    const drum = root.id === 'card' && root.querySelector('[data-p]'); if (drum) { const w = this.step(dt, l, down, hit, false); for (const [b, n] of [['1', 'LB'], ['0', 'RB']]) root.querySelector(`[data-p="${b}"]`).dataset.pad = n; if (hit[LB] || w?.[0] < 0) this.key('KeyF'); if (hit[RB] || w?.[0] > 0) this.key('KeyJ'); if (hit[B]) this.ui.close(); return this.show(null); }
    const map = this.cur?.id === 'mapCv' && this.ui.map(), s = scroller(this.cur || root.querySelector('.opts,.body,main') || root.host || root);
    if (map) { const v = this.ui.tune.pad_map / map.sc * dt, [mx, my] = Math.hypot(...l) > Math.hypot(...r) ? l : r; if (mx || my) { map.cx += mx * v; map.cz += my * v; map.hold(); map.later(); } if (down[RT] || down[LT]) map.zoom(Math.exp((down[RT] ? 1 : -1) * dt * 1.6)); }
    else if (root.id === 'creator' && Math.abs(r[0]) > Math.abs(r[1])) this.ui.turn(r[0] * dt * 3); else if (r[1] && s) { s.scrollTop += r[1] * this.ui.tune.pad_scroll * dt; }
    const w = this.step(dt, map ? [0, 0] : l, down, hit); if (w) { const all = list(); if (!this.cur || !map && !this.inView(this.cur)) { const v = all.filter(e => this.inView(e) && !e.matches('.x,.aa')), y = e => e.getBoundingClientRect().top; v.sort((a, b) => y(a) - y(b)); const n = w[1] < 0 ? v[v.length - 1] : v[0]; if (n) this.cur = n; else if (s) s.scrollTop += w[1] * s.clientHeight * 0.6; } else if (!this.move(all, w, s) && s) s.scrollTop += w[1] * 120; if (this.cur) { this.bring(this.cur); if (!this.cur.matches('input,textarea')) this.cur.focus?.({ preventScroll: true }); this.seenFocus = this.cur; } }
    if (hit[A]) { if (map) map.tap(map.w / 2, map.h / 2); else if (this.cur) { this.old = [...root.querySelectorAll('.btn')].filter(seen); this.look = 0.12; this.press(this.cur); } else if (s) s.scrollTop += s.clientHeight * 0.7; if (map) { const b = root.querySelector('.mi:not(.hide) .btn'); if (b) this.cur = b; } }
    if (this.look > 0 && (this.look -= dt) <= 0) { const now = [...root.querySelectorAll('.btn')].filter(seen), next = now.find(e => !this.old.includes(e)) || this.cur?.matches('.ok') && now[0]; if (next && !this.cur?.matches('.btn') && next !== this.cur) { this.cur = next; this.bring(next); } } // answered: on to the button that has just appeared
    if (hit[B]) this.back(root); if (hit[MENU]) { if (root.id === 'card') this.ui.close(); else if (root.id === 'creator') document.getElementById('startBtn').click(); } if (hit[Y] && root.id === 'card' && root.querySelector('#mapCv')) this.ui.close();
    if (root.id === 'creator') { if (hit[LB]) this.ui.turn(0.6); if (hit[RB]) this.ui.turn(-0.6); }
    if (this.cur?.isConnected) { this.mine = this.sig(this.cur); this.id = this.cur.id; const q = this.cur.getBoundingClientRect(); this.at = [(q.left + q.right) / 2, (q.top + q.bottom) / 2]; } this.show(this.cur && this.inView(this.cur) ? this.cur : null);
    if (!this.cur && !(this.fresh > 0)) { this.cur = this.first(root, list()); this.more.classList.toggle('hide', !!this.cur || !s || s.scrollHeight - s.clientHeight - s.scrollTop < 12); }
  }
  sig(e) { return e.tagName + e.id + JSON.stringify(e.dataset) + (e.dataset.k ? '' : text(e)); }
  dist(e, o) { const r = e.getBoundingClientRect(); return Math.hypot((r.left + r.right) / 2 - o[0], (r.top + r.bottom) / 2 - o[1]); }
  back(root) {
    if (root.id === 'card') { const map = this.ui.map(); if (root.querySelector('.mi:not(.hide)') && map && this.cur?.id !== 'mapCv') { map.select(null); this.cur = root.querySelector('#mapCv'); return; } return this.ui.close(); }
    if (root === document.getElementById('shell').shadowRoot) root.querySelector('.back,[data-a="home"],[data-a="back"]')?.click();
  }
  fire(e, type) { e.setPointerCapture = () => { }; const go = e.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 77, pointerType: 'gamepad', isPrimary: true })); delete e.setPointerCapture; return go; } // there is no real finger that could be held
  /** Like a finger: buttons that react to the touch itself get that, all others a click. */
  press(e) {
    if (e.matches('textarea,input:not([type=checkbox])')) { e.focus(); return this.ui.toast('⌨️ Tap this field on the tablet to write.', 3000); }
    this.held = e; if (this.fire(e, 'pointerdown')) { if (e.click) e.click(); else e.onclick?.(); }
  }
  show(e) {
    const q = this.ring; if (!q) return; if (e || !this.root()) this.more.classList.add('hide'); q.classList.toggle('hide', !e); if (!e) return; const r = e.getBoundingClientRect(), aim = e.id === 'mapCv', x = aim ? (r.left + r.right) / 2 - 22 : r.left - 6, y = aim ? (r.top + r.bottom) / 2 - 22 : r.top - 6; q.classList.toggle('aim', aim); if (e.id !== 'tTxt' && !aim) q.style.borderRadius = `calc(${getComputedStyle(e).borderTopLeftRadius} + 5px)`; else q.style.borderRadius = '';
    q.style.left = x + 'px'; q.style.top = y + 'px'; q.style.width = (aim ? 44 : r.width + 12) + 'px'; q.style.height = (aim ? 44 : r.height + 12) + 'px'; q.style.boxSizing = 'border-box';
  }
}
