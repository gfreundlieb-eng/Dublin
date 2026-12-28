// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// What happens to somebody who has sat down in a bus or in the train: a picture drawn with a finger on the misty window (it stays
// there), a neighbour with sweets, and on the way home one's eyes close and somebody spreads a blanket. comforts.js looks after
// the seat itself. S.trips = { ..., pane: { id, x, z, s: [[x, y, x, y, ...], ...] in thousandths, girl: 1 }, meant: 1, girl: 1, sweet: 1, nap: 1 }.
import { Builder, C } from './builder.js';
import { L } from './textures.js';
import { at, mul, ry } from './animals.js';
import { rugOn } from './ride.js';

const W = 0.92, H = 0.72, Y0 = 1.02, EVEN = [[0.5, 0.3], [0.5, 0.3], [0.5, 0.3], [0.5, 0.3]]; // the part of the window one can reach
const HEART = [Array.from({ length: 33 }, (_, i) => { const t = i / 32 * 2 * Math.PI; return [500 + 17.5 * 16 * Math.sin(t) ** 3, 470 - 21 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))].map(Math.round); }).flat()];
/** What a girl of six draws: the sun, and two people who hold hands. */
const ring = (x, y, r, n = 14) => Array.from({ length: n + 1 }, (_, i) => [Math.round(x + Math.cos(i / n * 6.2832) * r), Math.round(y + Math.sin(i / n * 6.2832) * r * 1.25)]).flat();
const GIRL = [ring(840, 180, 75), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * 0.785, c = Math.cos(a), s = Math.sin(a) * 1.25; return [840 + c * 105, 180 + s * 105, 840 + c * 145, 180 + s * 145].map(Math.round); }), ...[[300, 330, 95], [610, 480, 80]].flatMap(([x, y, r]) => [ring(x, y, r), [x - 40, y + 30, x - 15, y + 58, x + 15, y + 58, x + 40, y + 30], [x - 32, y - 25, x - 32, y - 20], [x + 32, y - 25, x + 32, y - 20], [x, y + r * 1.25, x, 760], [x, 760, x - 65, 930], [x, 760, x + 65, 930]]), [170, 600, 300, 560, 455, 660, 610, 640, 730, 560], [150, 950, 860, 950]];
const OUT = { say: 'Would you like a sweet? They are lemon. And where are you off to?', ask: 'You take one. What do you answer?', a: ["I'm going on a day trip!", "I'm making a day trip!", "I'm going at a day trip!"], no: 'einen Ausflug machen = GO ON a trip.', key: 'sweetout', end: 'A day trip! Good for you.' };
const HOME = { say: 'Would you like a sweet? They are lemon. How was your day?', ask: 'You take one. What do you answer?', a: ['Lovely, thank you! How was yours?', 'Lovely, thank you! How was your?', 'Lovely, thank you! How was it by you?'], no: 'Und deiner? = And YOURS? (your day → yours)', key: 'sweethome', end: 'Mine was grand, thanks for asking.' };

export class Seatside {
  constructor(trips) { this.T = trips; this.ui = trips.ui; this.sat = 0; this.reset(); this.mesh = null; this.key = ''; this.t = 0; }
  get st() { return this.T.st; }
  get seat() { const s = this.T.comfort.seat; return s?.ride ? s : null; }
  /** Late, and on the way to bed? */
  get home() { return this.T.journey.home || this.T.inside.id === 'dart'; }
  reset() { this.wake(); this.sat = 0; this.friend = null; this.given = false; this.rug = 0; this.thanked = false; this.drawn = false; }
  enter(m) { this.reset(); const q = this.st.pane; if (q && q.id === m.id && this.st.meant && !q.girl) { q.girl = 1; this.ui.save(); } }
  /** Has the girl put something next to one's own picture? */
  get second() { const q = this.st.pane; return !this.st.girl && !!q?.girl && q.id === this.T.inside.id; }
  /** Something that should not be missed: it goes before the other things nearby. */
  get hot() { return !!this.seat && (this.rug === 2 && !this.thanked || !!this.friend && !this.given || this.second); }
  label() { return this.rug === 1 ? '😴 …' : this.rug === 2 && !this.thanked ? '🧣 Say thank you for the blanket' : this.friend && !this.given ? '🍬 Take a sweet' : this.second ? '👧 Look at the second picture' : !this.drawn && this.sat > 1.5 ? '👆 Draw on the misty window' : '🚶 Get up'; }
  /** true = the button did something else than getting up. */
  act() { if (!this.seat) return false; if (this.rug === 1) return true; if (this.rug === 2 && !this.thanked) return this.thank(), true; if (this.friend && !this.given) return this.sweet(), true; if (this.second) return this.girl(), true; if (!this.drawn && this.sat > 1.5) return this.draw2d(), true; return false; }

  update(dt, m) {
    this.t += dt; if (!m.seats) return; const s = this.seat, { tune, toast } = this.ui; if (!s) { if (this.rug || this.sat) { const had = this.rug === 2; this.wake(); this.sat = 0; this.rug = 0; this.friend = null; if (had) toast('🧣 You fold the blanket and put it on the seat.', 2600); } return; }
    if (!document.getElementById('modal')?.classList.contains('hide')) return; this.sat += dt;
    if (!this.friend && !this.given && this.sat > tune.sweet_wait) { const c = m.people.filter(c => c !== m.driver && !(c.own?.lid > 0.5) && !c.nap && !c.asleep).map(c => [Math.hypot(c.pos[0] - s.pos[0], c.pos[2] - s.pos[2]), c]).filter(q => q[0] < 3.2).sort((a, b) => a[0] - b[0])[0]; if (c) { this.friend = c[1]; this.T.inside.tell(c[1], 'Would you like a sweet?'); this.ui.sound.play('step1', 0.2); } else this.given = true; }
    if (this.home && !this.rug && this.sat > tune.nap_wait && (this.given || !this.friend)) this.nod();
    if (this.rug === 1) { const me = this.ui.me(); this.nap += dt; const k = this.nap / tune.nap_time, d = k < 0.45 ? k / 0.45 : k < 0.75 ? 1 : (1 - k) / 0.25; this.veil.style.opacity = Math.max(0, d) * 0.96; me.own = { ...me.own, lid: 1 }; if (k >= 1) { this.wake(); this.rug = 2; toast('😴 You must have nodded off. And somebody has put a blanket over you …', 5600); } }
  }
  nod() { this.rug = 1; this.nap = 0; this.lid = this.ui.me().own?.lid || 0; const v = this.veil = document.createElement('div'); v.id = 'nap'; v.setAttribute('aria-hidden', 'true'); v.style.cssText = 'position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;background:radial-gradient(ellipse at 50% 50%,#1a0d06cc,#0b0604 70%)'; document.body.append(v); this.ui.toast('😴 Your eyes are getting heavy …', 3000); }
  /** Eyes open again. */
  wake() { if (!this.veil) return; this.veil.remove(); this.veil = null; const me = this.ui.me(); me.own = { ...me.own, lid: this.lid || 0 }; }
  thank() {
    this.ui.purse().quiz({ icon: '🧣', title: 'A tartan blanket', sub: 'The woman across the aisle smiles', face: '👩‍🦳', mute: 1, say: 'You looked so peaceful, pet.', ask: 'What do you say?', a: ['Thank you! I was fast asleep.', 'Thank you! I was quick asleep.', 'Thank you! I was hard asleep.'], no: 'tief und fest schlafen = be FAST asleep.', key: 'fast' }, () => { this.ui.closeModal(); this.thanked = true; const p = this.st.nap ? '' : this.T.gain(); this.st.nap = 1; this.ui.save(); this.ui.toast(`🧣 “Keep it until we are home.”${p}`, 4600); });
  }
  sweet() {
    const q = this.home ? HOME : OUT, c = this.friend; this.ui.purse().quiz({ icon: '🍬', title: 'A bag of sweets', sub: 'Your neighbour holds it out to you', face: '🧑', mute: 1, ...q }, () => { this.ui.closeModal(); this.given = true; const p = this.st.sweet ? '' : this.T.gain(); this.st.sweet = 1; this.ui.save(); this.T.inside.tell(c, q.end); this.ui.toast(`🍬 Lemon, and a little sour. It lasts exactly until the next stop.${p}`, 4800); });
  }

  // ---------------------------------------------------------------- the misty window
  /** The middles of all windows on one side. */
  row(m) { return m.id === 'dart' ? [-3, -2, -1, 1, 2, 3].map(i => i * 2.2) : Array.from({ length: 7 }, (_, i) => -m.d / 2 + (i + 0.5) * m.d / 7); }
  /** Which window one sits at: { x, z } in the room, x on the glass. */
  window() { const m = this.T.inside.room, s = this.seat, side = s.pos[0] > 0 ? 1 : -1, w = this.row(m), want = s.pos[2] + Math.cos(s.yaw) * 0.45; return { x: side * (m.w / 2 - 0.035), z: w.sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0] }; }
  draw2d() {
    const { openModal, closeModal, head, toast, sound } = this.ui, w = this.window(), id = this.T.inside.id, old = this.st.pane, S = old && old.id === id && old.x === w.x && old.z === w.z ? old.s.map(l => [...l]) : [], night = this.home;
    openModal(`${head('👆', 'The misty window', 'You breathe on the glass. What will you draw?')}<div class="body"><canvas id="wPane" width="920" height="720" role="img" aria-label="A misty window to draw on" style="display:block;width:100%;max-width:min(460px,62vh);margin:0 auto;border-radius:14px;touch-action:none;cursor:crosshair;box-shadow:inset 0 0 0 6px #6a4a30"></canvas><div class="btnrow" style="justify-content:center"><button class="btn" id="wOk">Leave it there</button><button class="btn sec" id="wHeart">💚 Draw a heart</button><button class="btn sec" id="wNew">😮‍💨 Breathe again</button></div></div>`, c => {
      const cv = c.querySelector('#wPane'), g = cv.getContext('2d'); let line = null; const paint = () => {
        const scene = g.createLinearGradient(0, 0, 0, 720); for (const [k, q] of night ? [[0, '#141a33'], [0.55, '#4a3550'], [0.62, '#1b2420'], [1, '#101512']] : [[0, '#8fb2c9'], [0.5, '#e6d6b8'], [0.56, '#5f7d4a'], [1, '#3f5c33']]) scene.addColorStop(k, q);
        g.globalCompositeOperation = 'source-over'; g.fillStyle = night ? '#8d97a6' : '#dfe7ea'; g.fillRect(0, 0, 920, 720); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = scene;
        for (const l of S) { g.beginPath(); g.moveTo(l[0] * 0.92, l[1] * 0.72); if (l.length < 4) g.lineTo(l[0] * 0.92 + 0.1, l[1] * 0.72); for (let i = 2; i < l.length; i += 2) g.lineTo(l[i] * 0.92, l[i + 1] * 0.72); g.stroke(); } };
      const p = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map(v => Math.round(Math.max(0, Math.min(1, v)) * 1000)); }, size = () => S.reduce((a, l) => a + l.length, 0);
      cv.onpointerdown = e => { if (size() > 1600) return; try { cv.setPointerCapture(e.pointerId); } catch (x) { } line = p(e); S.push(line); paint(); }; cv.onpointermove = e => { if (!line || size() > 1600) return; const [x, y] = p(e), n = line.length; if (Math.hypot(x - line[n - 2], y - line[n - 1]) < 12) return; line.push(x, y); paint(); }; cv.onpointerup = cv.onpointercancel = () => { line = null; };
      c.querySelector('#wHeart').onclick = () => { S.splice(0, S.length, ...HEART.map(l => [...l])); paint(); }; c.querySelector('#wNew').onclick = () => { S.length = 0; paint(); };
      c.querySelector('#wOk').onclick = () => { closeModal(); this.drawn = true; if (!S.length) return; this.st.pane = { id, ...w, s: S }; this.ui.save(); sound.play('right', 0.3); if (this.st.meant) return toast('👆 It stays on the glass, and the lights shine through it.', 3600);
        this.ui.purse().quiz({ icon: '👆', title: 'A small critic', sub: 'A girl looks at your picture for a long time', face: '👧', mute: 1, say: "Hmm. What's that supposed to be?", ask: 'How do you begin your answer?', a: ["It's meant to be …", 'It means to be …', "It's meaning to be …"], no: 'Es soll … sein = It is MEANT TO be …', key: 'meant' }, () => { closeModal(); const k = this.st.meant ? '' : this.T.gain(); this.st.meant = 1; this.ui.save(); toast(`👧 “Oh! Now I can see it.” It stays on the glass.${k}`, 4600); }); };
      paint(); });
  }
  /** The lines on the glass as a thin band of light. */
  build(q) {
    const b = new Builder(), side = q.x > 0 ? 1 : -1, w = 0.0085, P = (x, y) => [q.x, Y0 + H * (1 - y / 1000), q.z + side * W * (x / 1000 - 0.5)]; b.at(0, q.z);
    const col = C('#f2f7f4', 0.9), put = (a, c) => { const dy = c[1] - a[1], dz = c[2] - a[2], l = Math.hypot(dy, dz) || 1, ey = dy / l * w * 0.8, ez = dz / l * w * 0.8, ny = -dz / l * w, nz = dy / l * w, V = [[a, -1, 1], [c, 1, 1], [c, 1, -1], [a, -1, -1]].map(([p, e, n]) => [p[0], p[1] + ey * e + ny * n, p[2] + ez * e + nz * n]); b.quad(...V, EVEN, L.white, col); b.quad(...V.reverse(), EVEN, L.white, col); };
    for (const l of q.s) for (let i = 0; i < Math.max(2, l.length - 2); i += 2) { const a = P(l[i], l[i + 1]); put(a, l.length > 3 ? P(l[i + 2], l[i + 3]) : [a[0], a[1] + 0.001, a[2]]); }
    return b.finish(this.ui.ctx().r);
  }
  girl() {
    const pic = s => `<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" role="img" aria-label="A picture on a misty window" style="flex:1;min-width:0;aspect-ratio:1.28;background:#8d97a6;border-radius:12px">${s.map(l => `<polyline points="${l.join(' ')}" fill="none" stroke="#26304a" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`;
    this.ui.purse().quiz({ icon: '👧', title: 'Two pictures', sub: 'Somebody has drawn on the window next to yours', face: '👧', mute: 1, say: "That's you, and that's me, and that's the sun. I did it all by myself!", extra: `<div style="display:flex;gap:10px;max-width:460px;margin:0 auto 8px">${pic(this.st.pane.s)}${pic(GIRL)}</div>`, ask: 'The girl from last time looks over the seat. What do you say?', a: ['It looks just like me!', 'It looks just as me!', 'It looks out just like me!'], no: 'aussehen wie … = LOOK LIKE …', key: 'like' }, () => { this.ui.closeModal(); this.st.girl = 1; const p = this.T.gain(); this.ui.save(); this.ui.sound.play('found', 0.4); this.ui.toast(`👧 She turns red and disappears behind the seat. Then a small hand comes up and waves.${p}`, 5600); });
  }
  draw(r, m) {
    if (!m.seats) return; const q = this.st.pane; if (q && q.id === m.id) { const key = JSON.stringify(q); if (key !== this.key) { if (this.mesh) this.ui.drop(this.mesh); this.key = key; this.mesh = this.build(q); if (q.girl) { const w = this.row(m), i = w.findIndex(z => Math.abs(z - q.z) < 0.01), z = w[i > 0 ? i - 1 : i + 1]; this.mesh.push(...this.build({ x: q.x, z, s: GIRL })); } } for (const x of this.mesh) r.drawMesh(x, at(0, 0, 0)); }
    if (this.seat && this.rug === 2 || this.rug === 1 && this.nap > this.ui.tune.nap_time * 0.5) { this.blanket ||= (() => { const b = new Builder(); b.at(0, 0); rugOn(b); return b.finish(this.ui.ctx().r); })(); const me = this.ui.me(); for (const x of this.blanket) r.drawMesh(x, mul(at(...me.pos), ry(me.yaw))); }
  }
  small() { const t = this.st; return [t.pane && '👆 There is a picture of mine on a bus window.', t.sweet && '🍬 Lemon sweets taste best on a journey.', t.girl && '👧 A girl has drawn the two of us, and the sun.', t.nap && '🧣 I was fast asleep, and somebody gave me a blanket.', t.breda === 3 && '🫖 Breda and Mrs Kinsella knit together again. Every Tuesday!'].filter(Boolean); }
}
