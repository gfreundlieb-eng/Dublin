// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-27
// What a long evening leaves behind: a note in the hostel lounge, a cup of tea that nobody has ordered, a scarf for a
// friend, and a photo over the fireplace of every pub. S.late = { note: 1 there, 2 read; tea: 1 waiting; scarf: 1 };
// S.wall = { img, name }: the photo.
import { Builder, C, WHITE } from './builder.js';
import { L } from './textures.js';
import { kit } from './pubs.js';
import { MATS } from './mats.js';
import { HIS, MRG } from './mrg.js';
import { NOTE, NOTE_UV, PHOTO_UV, paintLayer, paintNote, paintPrint } from './scrawl.js';

const TEA = 'You look like you need a cup of tea. It\'s on the house.', THANKS = "“For me? You're a legend! I'll never take it off.”", CHEESE = 'Come here to me, we need a photo! Everybody say: crisps!', LOOK = '“Great photo! I look nearly as good as my shirt.”';
/** Mr. G as he looks now. */
export const mrgLook = S => S.late?.scarf ? { ...MRG, extra: [...MRG.extra, 'bigscarf'] } : MRG;
export class Morning {
  /** ui: the helpers of inside.js. */
  constructor(ui, mrg) { this.ui = ui; this.mrg = mrg; this.key = ''; this.meshes = []; this.shown = undefined; }
  get st() { return !this.ui.late().on && this.ui.S().late || {}; }
  set(o) { const S = this.ui.S(); S.late = { ...S.late, ...o }; this.ui.save(); }
  /** Is it time for a photo? All ten beer mats, and nobody has taken one yet. */
  get photoDue() { const S = this.ui.S(); return !S.wall && Object.keys(MATS).every(k => S.mats?.[k]); }
  tea(room) { return this.st.tea && room.brew; }
  update(dt, room, p, tell) {
    const S = this.ui.S(), man = this.mrg.man(room); if (S.late?.scarf && man && !man.look.extra.includes('bigscarf')) { man.look = { ...man.look, extra: mrgLook(S).extra }; man.applyLook(); }
    if ((S.wall?.img || null) !== this.shown) this.print(S.wall);
    if (this.room !== room) { this.room = room; this.said = false; } if (this.tea(room) && !this.said && Math.hypot(room.brew.at[0] - p[0], room.brew.at[2] - p[2]) < 4.5) { this.said = true; const c = room.brew.at, who = [...room.staff].sort((a, b) => Math.hypot(a.pos[0] - c[0], a.pos[2] - c[2]) - Math.hypot(b.pos[0] - c[0], b.pos[2] - c[2]))[0]; if (who) tell(who, TEA); this.ui.sound.play('right', 0.25); }
  }
  /** The photo comes into the texture that all walls share. */
  print(w) { this.shown = w?.img || null; const put = img => { const r = this.ui.ctx().r; r.paintLayer(L.photo, paintLayer(() => { const c = document.createElement('canvas'); c.width = c.height = 512; return c; }, img, w?.name)); }; if (!w) return put(null); const i = new Image(), src = w.img; i.onload = () => { if (this.shown === src) put(i); }; i.src = src; }
  // ------------------------------------------------------------------ what stands in the rooms
  build(room) {
    const b = new Builder(); b.at(0, 0); const S = this.ui.S(); let n = 0;
    if (room.id === 'hostel' && this.st.note) { n++; const [x, y, z] = room.noteAt, a = 0.35, c = Math.cos(a) * 0.115, s = Math.sin(a) * 0.115, P = (u, v, h = 0) => [x + u * c + v * s, y + h, z - u * s + v * c]; b.quad(P(-1, 1, 0.004), P(1, 1, 0.004), P(1, -1, 0.016), P(-1, -1, 0.016), NOTE_UV, L.photo, WHITE, [0, 1, 0]); }
    if (this.tea(room)) { n++; const [x, y, z] = room.brew.at, W = C('#f2ede0', 0.3), G = C('#1f5a3a', 0.3); b.cyl(x, z, y, y + 0.012, 0.085, 0.09, 16, L.white, W); b.cyl(x, z, y + 0.012, y + 0.082, 0.032, 0.05, 16, L.white, W); b.cyl(x, z, y + 0.06, y + 0.07, 0.0475, 0.0495, 16, L.white, G); b.cyl(x, z, y + 0.078, y + 0.083, 0.043, 0.043, 16, L.white, C('#a8683a')); b.cyl(x + 0.065, z, y + 0.012, y + 0.024, 0.02, 0.02, 10, L.white, C('#c78a3c')); }
    if (S.wall && room.honour) { n++; const { at, u, y0, y1 } = room.honour, k = kit(b, ...at), q = (y1 - y0) / 2, W = C('#8a6428', 0.5); k.box(u - q - 0.05, u + q + 0.05, y0 - 0.05, y1 + 0.05, 0.19, 0.235, L.wood, W); k.quad(u - q, u + q, y0, y1, 0.24, L.photo, WHITE, PHOTO_UV); }
    return n ? b.finish(this.ui.ctx().r) : [];
  }
  draw(r, room) { const key = `${room.id} ${this.st.note ? 1 : 0} ${this.tea(room) ? 1 : 0} ${this.ui.S().wall ? 1 : 0}`; if (key !== this.key || this.for !== room) { if (this.meshes.length) this.ui.drop(this.meshes); this.key = key; this.for = room; this.meshes = this.build(room); } for (const m of this.meshes) r.drawMesh(m); }
  // ------------------------------------------------------------------ what one can do
  /** first: what goes before everything else in the room; otherwise the photo, which only counts where nothing else is. */
  spot(room, p, first) {
    const d = (x, z) => Math.hypot(x - p[0], z - p[2]); if (first) return this.tea(room) && d(...room.brew.pos) < 1.5 ? { id: 'mTea' } : room.id === 'hostel' && this.st.note === 1 && d(room.noteAt[0], room.noteAt[2]) < 2 ? { id: 'mNote' } : null;
    if (room.id === 'hostel' && this.st.note && d(room.noteAt[0], room.noteAt[2]) < 1.8) return { id: 'mNote' }; return this.ui.S().wall && room.honour && d(...room.honour.pos) < 1.9 ? { id: 'mPhoto' } : null;
  }
  what(id) { return { mTea: '🫖 A cup of tea?', mNote: '💌 Read the note', mPhoto: '📸 Look at the photo' }[id]; }
  marks(room, p) { const out = [], add = (key, icon, x, y, z, done) => out.push({ key, x, y, z, cls: done ? 'mk done' : 'mk', icon, label: '', d: Math.hypot(x - p[0], z - p[2]) }); if (this.tea(room)) { const a = room.brew.at; add('mTea', '🫖', a[0], a[1] + 0.35, a[2]); } if (room.id === 'hostel' && this.st.note === 1) { const a = room.noteAt; add('mNote', '💌', a[0], a[1] + 0.35, a[2]); } return out; }
  /** One question with three answers; then(card, line under it) comes after the right one. */
  ask(k, no, then) { const { sound } = this.ui, fb = k.querySelector('.fb'); let over = false; k.querySelectorAll('.ans button').forEach(b => b.onclick = () => { if (over) return; if (+b.dataset.i) { sound.play('wrong', 0.6); b.classList.add('no'); fb.textContent = '✗ ' + no; return; } over = true; b.classList.add('ok'); sound.play('found', 0.6); then(fb); }); }
  q(text, l, key) { const { esc, answers } = this.ui; return `<div class="q"><h3>${esc(text)}</h3><div class="ans">${answers(l, key)}</div><div class="fb" aria-live="polite"></div></div>`; }
  act(id) {
    const { openModal, head, esc, addPoints, tune, save } = this.ui; if (id === 'mPhoto') return this.show();
    if (id === 'mNote') { const first = this.st.note === 1; this.mrg.speak(NOTE.join(' ')); return openModal(`${head('💌', 'A note', 'On the table in the lounge')}<div class="body"><canvas id="mCv" width="512" height="512" style="display:block;width:min(270px,68vw);margin:0 auto 6px;transform:rotate(-2deg);box-shadow:0 6px 18px #0004" role="img" aria-label="${esc(NOTE.join(' '))} Mr. G"></canvas>${this.ui.sayRow(true)}<span class="hide" id="mSay">${esc(NOTE.join(' '))}</span>${first ? this.q('“You owe me a scarf.” What does he want?', ['He should get a scarf from you.', 'He wants to give you a scarf.', 'He has found your scarf.'], 'mNote') : ''}<div class="btnrow"><button class="btn" data-close>So it was not a dream …</button></div></div>`, k => { paintNote(k.querySelector('#mCv').getContext('2d'), 512); this.ui.bindSay(k, '#mSay', 'm', HIS); if (first) this.ask(k, 'OWE = you still have to give something back.', fb => { this.set({ note: 2 }); addPoints(tune.points_find); save(); fb.textContent = `✓ Correct! Find him at the bar of any pub. +${tune.points_find} points`; }); }); }
    const room = this.room; openModal(`${head('🫖', 'A cup of tea', 'You did not order anything')}<div class="body"><div class="tour"><div class="av">👨</div><div class="bubble"><span>${esc(`“${TEA}”`)}</span></div></div>${this.q('“It\'s on the house” means:', ['You do not have to pay.', 'The tea is on the roof.', 'You must drink it at home.'], 'mTea')}<div class="btnrow"><button class="btn" data-close>Thank you!</button></div></div>`, k => this.ask(k, 'The pub (= the house) pays for it.', fb => { this.set({ tea: 0 }); addPoints(tune.points_find); save(); this.ui.hold('cup'); fb.textContent = `✓ Strong, with a drop of milk and a biscuit. Ahh, that helps! +${tune.points_find} points`; }));
  }
  /** What Mr. G's card offers because of all this. */
  row() { return `${this.photoDue ? '<button class="btn" id="gPic">📸 “We need a photo!”</button>' : ''}${this.st.note === 2 && !this.st.scarf ? '<button class="btn" id="gScarf">🧣 Give him a scarf</button>' : ''}`; }
  extras(k) { const { closeModal } = this.ui; k.querySelector('#gPic')?.addEventListener('click', () => { closeModal(); this.shoot(); }); k.querySelector('#gScarf')?.addEventListener('click', () => this.scarf()); }
  scarf() {
    const { openModal, head, esc, addPoints, tune, save } = this.ui; openModal(`${head('🧣', 'A scarf for Mr. G', 'Yellow, warm and very long')}<div class="body">${this.q('You give it to him. What do you say?', ['Here you are. This is for you.', 'Please. This is for you.', 'Here, please. That is to you.'], 'mScarf')}<div class="tour hide" id="mT"><div class="av">🥸</div><div class="bubble"><span>${esc(THANKS)}</span></div></div><div class="btnrow"><button class="btn" data-close>Go on</button></div></div>`, k => this.ask(k, 'When you GIVE something, you say: “Here you are.” (Not “please”.)', fb => { this.set({ scarf: 1 }); addPoints(tune.points_find); save(); k.querySelector('#mT').classList.remove('hide'); this.mrg.speak(THANKS); fb.textContent = `✓ He puts it on at once. +${tune.points_find} points`; }));
  }
  /** The barman gets his camera out. */
  shoot() {
    const room = this.room, man = this.mrg.man(room), { sound, toast } = this.ui; if (!man || !room.snap || this.busy) return; this.busy = true; this.ui.inside().tell(man, CHEESE); this.mrg.speak(CHEESE); man.talks = true;
    setTimeout(() => { this.busy = man.talks = false; const S = this.ui.S(); if (this.ui.inside().room !== room || !this.photoDue) return; const img = this.ui.portrait(room, man); if (!img) return toast('Sorry, the photo did not work on this device.'); sound.play('shutter', 0.7); S.wall = { img, name: S.name || '' }; this.ui.save(); setTimeout(() => this.ui.inside().room === room && this.show(true), 900); }, 3800);
  }
  show(fresh) {
    const { openModal, head, esc, addPoints, tune, save } = this.ui, w = this.ui.S().wall; if (fresh) this.mrg.speak(LOOK); openModal(`${head('📸', 'The regulars', 'Over the fireplace')}<div class="body"><canvas id="mCv" width="512" height="512" style="display:block;width:min(300px,72vw);margin:0 auto 6px;transform:rotate(1.5deg);box-shadow:0 6px 18px #0004" role="img" aria-label="A photo of you and Mr. G at the bar"></canvas>${fresh ? `<div class="tour"><div class="av">🥸</div><div class="bubble"><span>${esc(LOOK)}</span></div></div>${this.q('The barman writes “The regulars” on the back. A regular is …', ['somebody who comes to a place very often.', 'somebody who is always on time.', 'somebody who pays for everybody.'], 'mReg')}` : '<p style="text-align:center">You and Mr. G. The same photo hangs in every pub in the city now. Nobody knows how he did that.</p>'}<div class="btnrow"><button class="btn" data-close>${fresh ? 'Hang it up!' : 'Close'}</button></div></div>`, k => {
      const g = k.querySelector('#mCv').getContext('2d'), i = new Image(); paintPrint(g, 512, null, w.name); i.onload = () => { g.setTransform(1, 0, 0, 1, 0, 0); paintPrint(g, 512, i, w.name); }; i.src = w.img; if (fresh) this.ask(k, 'Think of Mr. G: he is here every evening.', fb => { addPoints(tune.points_find); save(); fb.textContent = `✓ That's you two! The photo hangs over the fireplace in every pub now. +${tune.points_find} points`; }); });
  }
}
