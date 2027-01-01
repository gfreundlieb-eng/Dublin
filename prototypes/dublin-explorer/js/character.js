// Skinned characters built from preprocessed Quaternius assets (CC0)
import { coarse } from './coarse.js';
import { m4, q4 } from './math.js';
import { fetchPacked } from './assets.js';
import { runPose, cadence } from './run.js';
import { buildOutfits, slim, traits, HOLD, PAINT } from './outfits.js';
import { skullOf, fitHair } from './hats.js';
import { buildFigures, swing, BONES, FIGPAINT, NEWHAIR } from './figures.js';
import { GPAINT } from './mrg.js';
import { loosen, hail } from './move.js';
import { CASTPAINT, GIRTH, manner } from './cast.js';

export const REG = ['HEAD', 'TORSO', 'UARM_P', 'UARM_D', 'LARM', 'HAND', 'HIPS', 'THIGH_P', 'THIGH_D', 'CALF', 'FOOT'];
const R = Object.fromEntries(REG.map((r, i) => [r, i]));
export const TOPS = { tee: ['TORSO', 'UARM_P'], jacket: ['TORSO', 'UARM_P', 'UARM_D', 'LARM'], hoodie: ['TORSO', 'UARM_P', 'UARM_D', 'LARM'], coat: ['TORSO', 'UARM_P', 'UARM_D', 'LARM'], hivis: ['TORSO', 'UARM_P', 'UARM_D', 'LARM'], robe: ['TORSO', 'UARM_P', 'UARM_D', 'LARM'], jumper: ['TORSO', 'UARM_P', 'UARM_D', 'LARM'], pullover: ['TORSO', 'UARM_P', 'UARM_D', 'LARM'], peacoat: ['TORSO', 'UARM_P', 'UARM_D', 'LARM'], parka: ['TORSO', 'UARM_P', 'UARM_D', 'LARM'], openhood: ['TORSO', 'UARM_P', 'UARM_D', 'LARM'], long: ['TORSO', 'UARM_P', 'UARM_D', 'LARM'] };
export const BOTTOMS = { trousers: ['HIPS', 'THIGH_P', 'THIGH_D', 'CALF'], shorts: ['HIPS', 'THIGH_P'], wide: ['HIPS', 'THIGH_P', 'THIGH_D', 'CALF'] };
// how each jacket is painted (number in the shader) and which meshes it adds
/** What nobody can see on a person a street away. */
const SMALL = new Set(['brows', 'laces', 'cuffs', 'earrings', 'brass', 'glasses', 'roundglasses', 'collar', 'lapels', 'trims']), FLAT = new Set(['eyes', 'brows', 'laces', 'brass', 'earrings', 'cuffs']); // FLAT: lies on something that has an outline itself
const COAT = { jacket: [1, 'tail', 'collar'], hoodie: [2, 'tail', 'hood'], coat: [4, 'coat', 'collar'], hivis: [3, 'tail', 'collar'], robe: [5, 'robe', 'hood'], parka: [6, 'parkatail', 'parkahood'], jumper: [7, 'tail'], pullover: [7, 'tail', 'parkahood'], peacoat: [8, 'parkatail'], openhood: [9, 'tail', 'parkahood'] };
export const HAIRS = { m: ['parted', 'buzz', 'long', 'buns', 'buzzf', 'none', ...NEWHAIR], f: ['long', 'buns', 'buzzf', 'parted', 'buzz', 'none', ...NEWHAIR] };

function loadImage(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('image ' + src)); i.src = src; }); }

export class CharModel {
  static async load(r, base, kind, onBytes) {
    const [meta, bin] = await Promise.all([
      fetch(`${base}/char_${kind}.json`).then(x => x.json()),
      fetchPacked(`${base}/char_${kind}.bin.json`, onBytes)]);
    const [tex, hair1, hair2, eye] = await Promise.all([loadImage(`${base}/skin_${kind}.jpg`), loadImage(`${base}/hair1.jpg`), loadImage(`${base}/hair2.jpg`), loadImage(`${base}/eye.jpg`)]);
    return new CharModel(r, meta, bin, { skin: r.texture2D(tex), hair1: r.texture2D(hair1), hair2: r.texture2D(hair2), eye: r.texture2D(eye) }, kind);
  }
  constructor(r, meta, bin, tex, kind) {
    this.meta = meta; this.tex = tex; this.kind = kind;
    const view = (off, T) => new T(bin, off[0], off[1] / T.BYTES_PER_ELEMENT);
    this.prims = {}; const raw = {};
    for (const [name, p] of Object.entries(meta.prims)) {
      this.prims[name] = r.skinMesh(raw[name] = { P: view(p.P, Float32Array), N: view(p.N, Int8Array), UV: view(p.UV, Float32Array), R: view(p.R, Uint8Array),
        J: view(p.J, Uint8Array), W: view(p.W, Uint8Array), I: view(p.I, p.i32 ? Uint32Array : Uint16Array) });
    }
    for (const n of ['body', 'body_lo']) if (raw[n]) this.prims[n] = r.skinMesh({ ...raw[n], P: slim(raw[n], kind) });
    { const P = Float32Array.from(raw.brows.P), o = kind === 'm' ? 0 : -0.041; for (let i = 0; i < P.length; i += 3) { const a = Math.min(1, Math.abs(P[i]) / 0.062), c = 1.709 + 0.005 * a + o; P[i + 1] = c + (P[i + 1] - c) * (kind === 'm' ? 0.7 : 0.68) + 0.0028 * (1 - a) + 0.002; } this.prims.brows = r.skinMesh({ ...raw.brows, P }); } // calm brows instead of a frown
    const wear = buildOutfits(raw, kind, meta.bones); for (const [name, p] of Object.entries(wear)) this.prims[name] = r.skinMesh(p);
    { const dy = kind === 'm' ? 0 : -0.045, far = skullOf(raw.body, dy); for (const h of HAIRS.m) { const o = raw['hair_' + h]; if (!o) continue; this.prims['hair_' + h] = r.skinMesh(fitHair(o, far, dy, false)); if (h !== 'buns') this.prims['hair_' + h + '_hat'] = r.skinMesh(fitHair(o, far, dy, true)); }
      for (const [name, p] of Object.entries(buildFigures(kind, meta.bones, far, dy, wear.jacket, raw))) this.prims[name] = r.skinMesh(p); } // hair that fits, also under a hat
    for (const [name, p] of Object.entries(this.prims)) { if (p.count > 900 && !(name + '_lo' in this.prims) && !['cloth', 'eyes', 'brows'].includes(name)) p.far = r.skinMesh(coarse(p.raw, name.endsWith('_lo') ? 0.052 : 0.034)); if (p.count > 900 && !(name + '_lo' in this.prims) && !['cloth', 'eyes', 'brows'].includes(name)) p.tiny = r.skinMesh(coarse(p.raw, name.endsWith('_lo') ? 0.085 : 0.06)); if (p.count > 900 && name !== 'eyes' && name !== 'brows') { p.mid = r.skinMesh(coarse(p.raw, MID, true)); if (p.mid.count > p.count * 0.8) p.mid = null; } } for (const p of Object.values(this.prims)) { p.raw = null; if (p.mid) p.mid.raw = null; if (p.far) p.far.raw = null; if (p.tiny) p.tiny.raw = null; }
    { const E = raw.eyes.P, c = [0, 0, 0]; let n = 0; for (let i = 0; i < E.length; i += 3) if (E[i] > 0) { n++; for (let a = 0; a < 3; a++) c[a] += E[i + a]; } this.eyeAt = c.map(v => v / n); } // middle of the left eye
    this.bone = n => meta.bones.indexOf(n); this.arms = { r: ['upperarm_r', 'lowerarm_r', 'hand_r'].map(this.bone), l: ['upperarm_l', 'lowerarm_l', 'hand_l'].map(this.bone) };
    this.nb = meta.bones.length; this.parents = meta.parents;
    this.ibm = view(meta.ibm, Float32Array);
    this.restT = meta.restT; this.restQ = meta.restQ;
    this.clips = {};
    for (const [k, c] of Object.entries(meta.clips)) {
      const q16 = view(c.q, Int16Array); const q = new Float32Array(q16.length); for (let i = 0; i < q.length; i++) q[i] = q16[i] / 32767;
      this.clips[k] = { n: c.n, q, t: view(c.t, Float32Array), dur: c.n / meta.fps };
    }
    this.clips.offer = this.clips.wave; this.clips.wave = this.clips.idle; // the clip of that name reaches for something; waving is made in move.js
    this.build = meta.bones.map(n => BUILD[n] || 1); this.narrow = meta.bones.map(n => n.startsWith('upperarm') ? (kind === 'm' ? 0.78 : 0.94) : 1); this.legs = { r: ['thigh_r', 'calf_r', 'foot_r'].map(this.bone), l: ['thigh_l', 'calf_l', 'foot_l'].map(this.bone) };
    { const M = this.ibm.subarray(meta.bones.indexOf('pelvis') * 16, meta.bones.indexOf('pelvis') * 16 + 16); this.tall = -(M[4] * M[12] + M[5] * M[13] + M[6] * M[14]) - 0.012; } // height of the hips when standing straight
    this.fps = meta.fps; this.pelvis = meta.bones.indexOf('pelvis');
  }
}

const STILL = new Float32Array(BONES * 16); for (let i = 0; i < BONES; i++) for (let k = 0; k < 4; k++) STILL[i * 16 + k * 5] = 1; // things that stand still in front of the body
const MID = 0.014; // coarse.js, metres: size of the cells of the middle form
const NOFACE = [0, 0, 0, 0], GLOVE = c => { const o = new Float32Array(33); for (let i = 0; i < 11; i++) o.set(c.subarray(0, 3), i * 3); return o; };
const HAIRBAND = new Float32Array(33); HAIRBAND.set([0.8, 0.38, 0.12], 3);
const TMP4 = new Float32Array(4), PEL = [0, 0, 0], ONES = new Float32Array(11).fill(1);
const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

// ordinary people instead of heroes: how much each bone's part of the body shrinks or grows
const BUILD = { Head: 1.09, neck_01: 0.86, hand_l: 0.88, hand_r: 0.88 };
const UPRIGHT = { idle: 1, talk: 1, wave: 1, walk: 0.8, walkFormal: 0.8 }; // how far bent knees are stretched
const CHIN = { idle: 0.16, wave: 0.12, talk: 0.1, walk: 0.08 }; // how far the head is lifted, in radians
const CALM = { idle: 1, wave: 1, talk: 0.45 }; // how far the wide, tense poses are brought to a relaxed one
const ONE = [1, 1], TURN = m4.create(), TURNED = m4.create();
export class Character {
  static ink = 1; static eyes = 0; static sway = 1; static breeze = null; static loose = [1, 1]; // set by game.js from config.js
  constructor(model, look) {
    this.m = model; this.look = { ...look };
    this.pos = [0, 0, 0]; this.yaw = 0; this.scale = 1;
    this.a = { clip: 'idle', t: Math.random() * 2 }; this.b = null; this.fade = 0; this.fadeDur = 0.25;
    this.speedMul = 1;
    const nb = model.nb;
    this.local = new Float32Array(nb * 16); this.world = new Float32Array(nb * 16); this.bones = new Float32Array(BONES * 16);
    this.qa = new Float32Array(4); this.qb = new Float32Array(4); this.qt = new Float32Array(4);
    this.model = m4.create(); this.highlight = 0; this.own = traits(this.look);
    this.applyLook();
  }
  applyLook() {
    const L = this.look; const show = new Float32Array(11).fill(1), cshow = new Float32Array(11).fill(0), col = new Float32Array(33);
    const cover = (regs, c) => regs.forEach(r => { show[R[r]] = 0; cshow[R[r]] = 1; col.set(hex(c), R[r] * 3); });
    cover(TOPS[L.top] || TOPS.tee, L.topCol); cover(BOTTOMS[L.bottom] || BOTTOMS.trousers, L.bottomCol); cover(['FOOT'], L.shoeCol);
    this.showLo = Float32Array.from(show); if (!L.fine) show[R.HAND] = 0; // hands are meshes of their own
    this.show = show; this.cshow = cshow; this.regCol = col;
    this.skinCol = hex(L.skin); this.hairCol = hex(L.hairCol); this.patCol = hex(L.patCol || '#ffffff');
    this.pattern = L.pattern | 0; this.shirtCol = hex(L.shirt || L.shirtCol || '#c9c4b6');
    if (L.top === 'parka' && this.own) this.own = { ...this.own, cloth: [0, this.own.cloth[1]] };
    // jacket parts, hat and the thing in the hand: [mesh, colours, still]
    const c = COAT[L.top]; this.coat = c ? c[0] : 0; this.tshow = new Float32Array(11); for (const g of TOPS.long) this.tshow[R[g]] = 1; this.lshow = cshow.map((v, i) => c && this.tshow[i] ? 0 : v);
    this.skirt = new Float32Array(33); for (let i = 0; i < 11; i++) this.skirt.set(hex(L.topCol), i * 3); // the tail of a jacket hides the hips
    const paint = (name, first) => { const o = new Float32Array(33); (PAINT[name] || []).forEach((h, i) => o.set(hex(i === 0 && first ? first : h), i * 3)); return o; };
    this.extras = []; if (!L.fine && L.shoeCol !== L.skin) { this.lshow[R.FOOT] = 0; const o = paint('shoe', L.shoeCol), c = hex(L.shoeCol); if (c[0] + c[1] + c[2] < 0.75) o.set([0.09, 0.08, 0.075], 3); this.extras.push(['shoe', o, false]); } // shoes; dark ones get a dark sole
    if (L.welly && L.shoeCol !== L.skin) this.extras.push(['welly', paint('welly', L.shoeCol), false]);
    if (L.wear) this.own = { ...this.own, scarf: L.wear.scarf || null, glasses: !!L.wear.glasses, glove: L.wear.glove || null };
    if (!L.fine && this.own) { const c = h => { const o = new Float32Array(33); o.set(hex(h)); return o; }; this.glove = this.own.glove ? c(this.own.glove) : null; if (this.own.scarf && L.top !== 'robe' && L.top !== 'tee' && L.top !== 'hoodie') this.extras.push(['scarf', c(this.own.scarf), false]); if (this.own.glasses && L.hat !== 'helmet') this.extras.push(['glasses', c('#1c1a1a'), false]); }
    this.swings = !L.fine && (!!L.pack || L.top === 'parka' || NEWHAIR.includes(L.hair));
    if (!L.fine) { const put = (name, first) => { const l = FIGPAINT[name], o = new Float32Array(33); l.forEach((h, i) => o.set(hex(i === 0 && first ? first : h), i * 3)); this.extras.push([name, o, false]); }, shade = (h, k, w = 0) => '#' + hex(h).map(v => Math.round(Math.min(1, v * k + w) * 255).toString(16).padStart(2, '0')).join(''); // things of js/figures.js
      if (L.pack && L.top !== 'robe' && L.bottom !== undefined && FIGPAINT['pack_' + L.pack]) put('pack_' + L.pack); if (L.top === 'parka') put('trims', shade(L.topCol, 0.72)); if (L.cuffs && (L.bottom || 'trousers') === 'trousers') put('cuffs', shade(L.bottomCol, 0.8, 0.2)); if (L.cuffs && L.shoeCol !== L.skin) put('laces', L.shoeCol === '#f2f2f2' ? '#c9b68f' : null); if (L.rings) put('earrings'); }
    const dyed = { lapels: L.topCol, wideleg: L.bottomCol }, more = L.fine ? [] : [...(L.extra || []), ...(L.bottom === 'wide' ? ['wideleg'] : []), ...(L.prop === 'fiddlelow' ? ['fiddlelow'] : [])]; for (const name of more) { const o = new Float32Array(33); (name === 'bigscarf' && L.scarfCol || CASTPAINT[name] || GPAINT[name]).forEach((h, i) => o.set(hex(i === 0 && dyed[name] ? dyed[name] : h), i * 3)); this.extras.push([name, o, false]); } if (L.prop === 'journal') { const o = new Float32Array(33); CASTPAINT.journal.forEach((h, i) => o.set(hex(h), i * 3)); this.extras.push(['journal', o, true]); }
    if (L.bottom === 'wide') { this.lshow[R.THIGH_D] = this.lshow[R.CALF] = this.lshow[R.THIGH_P] = 0; this.own = { ...this.own, cloth: [this.own.cloth[0], 6] }; } if (L.self) this.own = { ...this.own, scarf: null, glasses: false, face: L.self.face, mood: L.self.mood, eye: L.self.eye, lid: L.self.lid, cloth: [L.top === 'peacoat' ? 3 : 0, L.bottom === 'wide' ? 6 : this.own.cloth[1]] };
    if (L.denim) this.own = { ...this.own, cloth: [this.own.cloth[0], 2] }; if (L.prop === 'pint') { const o = new Float32Array(33); GPAINT.pint.forEach((h, i) => o.set(hex(h), i * 3)); this.extras.push(['pint', o, true]); }
    this.girth = L.girth && GIRTH[L.girth] && !L.fine ? this.m.meta.bones.map((b, i) => { const v = GIRTH[L.girth][b] || 1, [w, d] = Array.isArray(v) ? v : [v, v]; return Math.abs(this.m.ibm[i * 16 + 8]) > 0.7 ? [d, w] : [w, d]; }) : null; this.apart = this.girth ? GIRTH[L.girth] : null; this.front = this.apart?.front ? this.m.meta.bones.map((b, i) => { const v = this.apart.front[b], q = this.m.ibm; return v ? [q[i * 16 + 8] * v, q[i * 16 + 9] * v, q[i * 16 + 10] * v] : null; }) : null; if (L.tall) this.scale = L.tall;
    if (L.hat && L.hat !== 'none' && PAINT[L.hat]) this.extras.push([L.hat, paint(L.hat, L.hat === 'cap' || L.hat === 'beanie' || L.hat === 'helmet' ? L.hatCol : null), false]);
    if (L.prop && PAINT[L.prop]) this.extras.push([L.prop, paint(L.prop, L.prop === 'bag' || L.prop === 'flag' || L.prop === 'umbrella' ? L.propCol : null), !['bag', 'hurley', 'flag', 'tricolor'].includes(L.prop)]);
  }
  // once: clip stops on its last frame (jumps); at: start time in seconds
  play(clip, fade = 0.25, once = false, at = 0) {
    if (this.a.clip === clip && !this.b) return;
    if (this.b && this.b.clip === clip) return;
    if (this.b) { this.a = this.b; }
    this.b = { clip, t: at, once }; this.fade = 0; this.fadeDur = fade;
  }
  /** Run at v metres per second, with the pose and the steps that belong to that speed. */
  run(v, fade = 0.25) { this.play('jog', fade); v /= this.scale; this.runAt = v; this.speedMul = cadence(v); }
  get cur() { return this.b || this.a; }
  // seconds left in a once-clip that is playing (0 if finished or looping)
  left() { const s = this.cur; if (!s.once) return 0; return Math.max(0, this.m.clips[s.clip].dur - s.t); }
  sample(st) {
    const c = this.m.clips[st.clip]; let f = st.t * this.m.fps;
    if (st.once) { f = Math.min(f, c.n - 1.001); const i0 = Math.floor(f); return { c, i0, i1: i0 + 1, w: f - i0 }; }
    f %= c.n; const i0 = Math.floor(f), i1 = (i0 + 1) % c.n, w = f - i0;
    return { c, i0, i1, w };
  }
  update(dt) {
    const m = this.m, nb = m.nb;
    this.a.t += dt * this.speedMul; if (this.b) { this.b.t += dt * this.speedMul; this.fade += dt / this.fadeDur; if (this.fade >= 1) { this.a = this.b; this.b = null; this.fade = 0; } }
    const sa = this.sample(this.a), sb = this.b ? this.sample(this.b) : null;
    const qa = this.qa, qb = this.qb, qt = this.qt, tmp = TMP4;
    const pelT = PEL;
    for (let b = 0; b < nb; b++) {
      const A0 = sa.c.q.subarray((sa.i0 * nb + b) * 4, (sa.i0 * nb + b) * 4 + 4), A1 = sa.c.q.subarray((sa.i1 * nb + b) * 4, (sa.i1 * nb + b) * 4 + 4);
      q4.slerp(qa, A0, A1, sa.w);
      if (sb) {
        const B0 = sb.c.q.subarray((sb.i0 * nb + b) * 4, (sb.i0 * nb + b) * 4 + 4), B1 = sb.c.q.subarray((sb.i1 * nb + b) * 4, (sb.i1 * nb + b) * 4 + 4);
        q4.slerp(qb, B0, B1, sb.w); q4.slerp(qt, qa, qb, this.fade); tmp.set(qt);
      } else tmp.set(qa);
      let t = m.restT[b]; if (m.narrow[b] !== 1 && !this.look.fine) t = t.map(v => v * m.narrow[b]); if (this.apart?.reach && (b === m.arms.r[0] || b === m.arms.l[0])) t = t.map(v => v * this.apart.reach);
      if (b === m.pelvis) {
        const ta = sa.c.t, i0 = sa.i0 * 3, i1 = sa.i1 * 3;
        for (let k = 0; k < 3; k++) pelT[k] = ta[i0 + k] + (ta[i1 + k] - ta[i0 + k]) * sa.w;
        if (sb) { const tb = sb.c.t, j0 = sb.i0 * 3, j1 = sb.i1 * 3; for (let k = 0; k < 3; k++) { const v = tb[j0 + k] + (tb[j1 + k] - tb[j0 + k]) * sb.w; pelT[k] += (v - pelT[k]) * this.fade; } }
        t = pelT;
      }
      const L = this.local.subarray(b * 16, b * 16 + 16); m4.fromRT(L, tmp, t);
      const W = this.world.subarray(b * 16, b * 16 + 16); const p = m.parents[b];
      if (p < 0) W.set(L); else m4.mul(W, this.world.subarray(p * 16, p * 16 + 16), L);
      this.skin(b);
    }
    if (!this.look.fine) this.relax(dt);
    if (this.runAt) { const on = this.cur.clip === 'jog'; this.inRun = Math.max(0, Math.min(1, (this.inRun || 0) + (on ? dt : -dt) * 5)); if (this.inRun > 0) runPose(this, this.runAt, this.inRun * this.inRun * (3 - 2 * this.inRun)); else if (!on) this.runAt = 0; }
    if (!this.look.fine && !(this.far > 20) && Character.loose[0] + Character.loose[1] > 0) loosen(this, dt, ...Character.loose);
    if (this.ride) this.cycle(); if (this.grip) { this.reach(m.arms.r, this.grip.r, [-0.5, -1, -0.3]); if (this.grip.l) this.reach(m.arms.l, this.grip.l, [0.5, -1, -0.3]); } // holds something of its own (quays.js)
    const H = HOLD[this.look.prop]; if (H && this.carries(this.look.prop)) { const s = H.strum ? Math.sin(this.cur.t * 9) * 0.045 : 0, w = H.sway ? Math.sin(this.cur.t * 5) * (this.sway || 0) : 0; for (const a of ['r', 'l']) if (H[a]) this.reach(m.arms[a], a === 'r' ? [H[a][0] + w, H[a][1] + s, H[a][2]] : H[a], a === 'r' && H.poleR || H.pole); }
    if (this.swing > 0) { const t = this.swing, a = t < 0.4 ? t / 0.4 : 1, c = t < 0.4 ? 0 : Math.min(1, (t - 0.4) / 0.35), p = [-0.42 * a + 0.8 * c, 1.0 + 0.45 * a - 0.55 * Math.sin(c * 2.4), 0.3 - 0.2 * a + 0.35 * Math.sin(c * 3.1)]; this.reach(m.arms.r, p, [-0.5, -0.5, -0.5]); this.reach(m.arms.l, [p[0] + 0.12, p[1] - 0.06, p[2] + 0.04], [0.5, -0.5, -0.5]); } // striking the ball
    if (this.hi > 0 || this.cur.clip === 'wave') hail(this, dt); if (this.footing) this.stand(dt); if (!this.look.fine && !this.ride && !(this.inRun > 0) && CHIN[this.cur.clip]) this.chin(CHIN[this.cur.clip]); if (this.look.manner && !this.ride) manner(this, dt); this.look2(dt); swing(this, dt, this.swings && !this.ride, Character.sway); this.wink(dt);
    m4.yRot(this.model, this.yaw, this.pos[0], this.pos[1], this.pos[2], this.scale);
    if (this.tilt && (Math.abs(this.tilt[0]) > 0.004 || Math.abs(this.tilt[1]) > 0.004)) { const [p, r] = this.tilt; m4.fromRT(TURN, [Math.sin(p / 2), 0, Math.sin(r / 2), Math.sqrt(Math.max(0, 1 - Math.sin(p / 2) ** 2 - Math.sin(r / 2) ** 2))], [0, 0, 0]); m4.mul(TURNED, this.model, TURN); this.model.set(TURNED); }
  }
  /** Everybody blinks now and then. */
  wink(dt) { const next = () => (this.blinks = ((this.blinks ?? this.a.t * 0.37) + 0.618) % 1) * 4; this.lid = (this.lid ?? next()) - dt; if (this.lid < 0) this.lid = 2 + next(); this.shut = this.lid < 0.16 ? Math.sin(this.lid / 0.16 * Math.PI) : 0; if (this.own.lid) this.shut = Math.max(this.shut, this.own.lid); }
  /** Feet meet the ground where it is: on a bridge or a kerb one foot stands higher than the other. */
  stand(dt) {
    const clip = this.cur.clip; if (clip === 'sit' || clip === 'sitTalk') return; const m = this.m, W = this.world, c = Math.cos(this.yaw) * this.scale, s = Math.sin(this.yaw) * this.scale, F = this.steps ||= { r: 0, l: 0 }, { lift = 0.16, quick = 12 } = this.footing, k = Math.min(1, dt * quick);
    for (const e of ['r', 'l']) { const f = m.legs[e][2] * 16, x = W[f + 12], z = W[f + 14], d = (this.footing.smooth(this.pos[0] + x * c + z * s, this.pos[2] - x * s + z * c) - this.pos[1]) / this.scale; F[e] += (Math.max(-0.16, Math.min(lift, d)) - F[e]) * k; }
    if (Math.abs(F.r) < 0.012 && Math.abs(F.l) < 0.012) return; const drop = Math.min(0, F.r, F.l) * 0.85; if (drop) for (let b = 1; b < m.nb; b++) { W[b * 16 + 13] += drop; this.skin(b); }
    for (const e of ['r', 'l']) { const f = m.legs[e][2] * 16; this.reach(m.legs[e], [W[f + 12], W[f + 13] - drop + F[e], W[f + 14]], [e === 'r' ? -0.12 : 0.12, 0, 1]); }
  }
  /** People look at the world and not at their feet: the head is lifted a little. */
  chin(a, roll = 0) {
    const m = this.m, W = this.world, h = m.bone('Head') * 16, at = [W[h + 12], W[h + 13], W[h + 14]]; m4.fromRT(TURN, [Math.sin(-a / 2), 0, Math.sin(roll / 2), Math.sqrt(1 - Math.sin(a / 2) ** 2 - Math.sin(roll / 2) ** 2)], [0, 0, 0]); const M = W.subarray(h, h + 16); M[12] = M[13] = M[14] = 0; m4.mul(TURNED, TURN, M); M.set(TURNED); M[12] = at[0]; M[13] = at[1]; M[14] = at[2]; this.skin(h / 16);
  }
  /** Turn the head towards somebody: gaze = angle to the left of where the body faces, null = straight ahead. */
  look2(dt) {
    const to = this.gaze == null ? this.own.turn || 0 : Math.max(-0.95, Math.min(0.95, this.gaze)); this.head = (this.head || 0) + (to - (this.head || 0)) * Math.min(1, dt * 5); const a = this.head; if (Math.abs(a) < 0.02) return;
    const m = this.m, W = this.world, h = m.bone('Head'), at = [W[h * 16 + 12], W[h * 16 + 13], W[h * 16 + 14]]; if (!m.skull) { const set = m.skull = [h]; for (let b = 0; b < m.nb; b++) if (set.includes(m.parents[b]) && !set.includes(b)) set.push(b); }
    m4.fromRT(TURN, [0, Math.sin(a / 2), 0, Math.cos(a / 2)], [0, 0, 0]); for (const b of m.skull) { const M = W.subarray(b * 16, b * 16 + 16), p = [M[12] - at[0], M[13], M[14] - at[2]]; M[12] = M[13] = M[14] = 0; m4.mul(TURNED, TURN, M); M.set(TURNED); M[12] = at[0] + p[0] * Math.cos(a) + p[2] * Math.sin(a); M[13] = p[1]; M[14] = at[2] - p[0] * Math.sin(a) + p[2] * Math.cos(a); this.skin(b); }
  }
  /** The matrix that moves the skin of one bone, with the size of that part of the body. */
  skin(b) {
    const m = this.m, o = this.bones.subarray(b * 16, b * 16 + 16), W = this.world.subarray(b * 16, b * 16 + 16), k = this.look.fine ? 1 : m.build[b], g = this.girth ? this.girth[b] : ONE;
    if (k === 1 && g[0] === 1 && g[1] === 1) { m4.mul(o, W, m.ibm.subarray(b * 16, b * 16 + 16)); return; }
    TURN.set(W); for (let i = 0; i < 12; i++) TURN[i] *= i > 3 && i < 8 ? k : k * g[i >> 3]; const F = this.front?.[b]; if (F) for (let i = 0; i < 3; i++) TURN[12 + i] += W[i] * F[0] + W[4 + i] * F[1] + W[8 + i] * F[2]; m4.mul(o, TURN, m.ibm.subarray(b * 16, b * 16 + 16));
  }
  /** Feet closer together and, while standing, arms that hang down. */
  relax(dt) {
    const clip = this.cur.clip; this.calm = this.calm ?? (CALM[clip] || 0); this.calm += ((CALM[clip] || 0) - this.calm) * Math.min(1, dt * 5 || 1);
    if (clip === 'sit' || clip === 'sitTalk') return; const c = this.calm, W = this.world, m = this.m, up = UPRIGHT[clip] || 0;
    this.up = this.up ?? up; this.up += (up - this.up) * Math.min(1, dt * 5 || 1); const lift = Math.max(0, Math.min(0.09, m.tall - W[m.pelvis * 16 + 13])) * this.up;
    if (lift > 0.002) for (let b = 1; b < m.nb; b++) { W[b * 16 + 13] += lift; this.skin(b); }
    for (const s of ['r', 'l']) {
      const f = m.legs[s][2] * 16, x = W[f + 12], z = W[f + 14], side = s === 'r' ? -1 : 1;
      this.reach(m.legs[s], [x + (side * 0.095 - x) * (0.35 + 0.65 * c), W[f + 13] - lift, z * (1 - 0.6 * c)], [side * 0.12, 0, 1]);
      if (c > 0.02) { const h = m.arms[s][2] * 16, to = [side * (0.255 + (this.apart?.hands || 0)), m.kind === 'm' ? 0.86 : 0.85, 0.05]; this.reach(m.arms[s], to.map((v, i) => W[h + 12 + i] + (v - W[h + 12 + i]) * c), [side * 0.5, 0, -1]); }
    }
  }
  /** On a bicycle: on the saddle, leaning forward, hands on the bars, feet on the pedals (measures: traffic.js). */
  cycle() {
    const W = this.world, m = this.m, P = m.pelvis * 16, seat = this.ride.seat, dy = (seat || 1.0) - W[P + 13], dz = (seat ? -0.06 : -0.2) - W[P + 14]; for (let b = 0; b < m.nb; b++) { W[b * 16 + 13] += dy; W[b * 16 + 14] += dz; }
    const s = m.bone('spine_01'), o = [W[s * 16 + 12], W[s * 16 + 13], W[s * 16 + 14]], head = m.bone('Head'), kids = new Set([s]); for (let b = 0; b < m.nb; b++) if (kids.has(m.parents[b])) kids.add(b);
    const lean = (set, a, at) => { m4.fromRT(TURN, [Math.sin(a / 2), 0, 0, Math.cos(a / 2)], [0, 0, 0]); for (const b of set) { const M = W.subarray(b * 16, b * 16 + 16), p = [M[12] - at[0], M[13] - at[1], M[14] - at[2]], c = Math.cos(a), e = Math.sin(a); M[12] = M[13] = M[14] = 0; m4.mul(TURNED, TURN, M); M.set(TURNED); M[12] = at[0] + p[0]; M[13] = at[1] + p[1] * c - p[2] * e; M[14] = at[2] + p[1] * e + p[2] * c; } };
    lean(kids, seat ? 0.06 : 0.42, o); const up = new Set([head]); for (let b = 0; b < m.nb; b++) if (up.has(m.parents[b])) up.add(b); lean(up, seat ? -0.02 : -0.34, [W[head * 16 + 12], W[head * 16 + 13], W[head * 16 + 14]]);
    for (let b = 0; b < m.nb; b++) this.skin(b); const a = this.ride.a;
    if (seat) { for (const [k, d] of [['l', 1], ['r', -1]]) { this.reach(m.legs[k], [d * 0.335, seat - 0.7, 0.1], [d * 0.5, 0.2, 1]); this.reach(m.arms[k], [d * 0.09, seat + 0.17, 0.36], [d * 0.7, -1, -0.4]); } return; } // on a pony: legs down at her sides, hands together at the reins
    for (const [k, d] of [['l', 1], ['r', -1]]) { this.reach(m.legs[k], [d * 0.12, 0.3 + Math.cos(a) * 0.16 * d + 0.1, -0.06 + Math.sin(a) * 0.16 * d], [d * 0.15, 0.3, 1]); this.reach(m.arms[k], [d * 0.25, 1.1, 0.31], [d * 0.6, -1, -0.3]); }
  }
  /** An umbrella is only up while it rains. */
  carries(prop) { return prop !== 'umbrella' || (Character.rain && !this.folded); }
  /** After a leg has moved, the foot stays flat as it was and the toes go with it. */
  toes(c, ids) {
    const W = this.world, i = c * 16, t = this.m.bone(ids === this.m.legs.r ? 'ball_r' : 'ball_l'), o = this.foot; W.set(this.sole, i);
    for (let k = 0; k < 3; k++) W[t * 16 + 12 + k] += W[i + 12 + k] - o[k]; this.skin(c); this.skin(t);
  }
  /** Bend an arm or a leg so that its end reaches a place in front of the body. ids = its three bones, pole = where the middle joint points. */
  reach(ids, to, pole) {
    const W = this.world, m = this.m, at = b => [W[b * 16 + 12], W[b * 16 + 13], W[b * 16 + 14]], [a, b, c] = ids, A = at(a), Bp = at(b), Cp = at(c);
    const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], len = v => Math.hypot(v[0], v[1], v[2]) || 1e-6, un = v => { const l = len(v); return [v[0] / l, v[1] / l, v[2] / l]; }, dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k, p[2] + v[2] * k];
    const l1 = len(sub(Bp, A)), l2 = len(sub(Cp, Bp)), D = sub(to, A), d = Math.min(len(D), (l1 + l2) * 0.995), dir = un(D), x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    const side = un(add(pole, dir, -dot(pole, dir))), E = add(add(A, dir, x), side, h), T = add(A, dir, d);
    const turn = (bones, from, dest, places) => { // the shortest turn from one direction to the other
      const u = un(from), v = un(dest), q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0], 1 + dot(u, v)], l = Math.hypot(...q) || 1; m4.fromRT(TURN, q.map(k => k / l), [0, 0, 0]);
      bones.forEach((i, k) => { const M = W.subarray(i * 16, i * 16 + 16); M[12] = M[13] = M[14] = 0; m4.mul(TURNED, TURN, M); M.set(TURNED); M[12] = places[k][0]; M[13] = places[k][1]; M[14] = places[k][2]; });
    };
    this.foot = [W[c * 16 + 12], W[c * 16 + 13], W[c * 16 + 14]]; if (ids === m.legs.r || ids === m.legs.l) this.sole = W.slice(c * 16, c * 16 + 12);
    turn([a], sub(Bp, A), sub(E, A), [A]); turn([b, c], sub(Cp, Bp), sub(T, E), [E, T]);
    for (const i of ids) this.skin(i); if (ids === m.legs.r || ids === m.legs.l) this.toes(c, ids);
  }
  /** lod: false = every detail, true or 1 = without fingers and eyes, 2 = coarse (coarse.js), 3 = very coarse and without small things. */
  draw(r, depth, lod = false) {
    const gl = r.gl, m = this.m, pr = depth ? r.progs.dsk : r.evening?.drawing ? r.progs.skm : r.progs.sk;
    gl.useProgram(pr.p);
    if (depth) gl.uniformMatrix4fv(pr.u.uLightVP, false, r.depthVP); else if (r.peoplePass !== r.pass) { r.setEnv(pr); r.peoplePass = r.pass; }
    gl.uniformMatrix4fv(pr.u.uBones, false, this.bones); gl.uniformMatrix4fv(pr.u.uModel, false, this.model);
    const one = ONES, c = r.cam, q = this.pos, few = depth || lod === 1 || (r.metre || 1e9) / Math.hypot(c[0] - q[0], c[1] - q[1] - 1, c[2] - q[2]) * MID < (Character.mid ?? 2); // few: one cell is at most two points of the picture
    const own = this.own, fo = m.kind === 'm' ? 0 : -0.041; const draw = (name, mode, tex, show) => {
      let p = m.prims[name]; if (!p || (lod === 3 || depth && lod) && SMALL.has(name) || this.inking && FLAT.has(name)) return; if (lod === 3 && p.tiny) p = p.tiny; else if (lod >= 2 && p.far) p = p.far; else if (few && p.mid) p = p.mid; if (pr.u.uFace) { const on = mode < 3 && !this.look.fine; gl.uniform4f(pr.u.uFace, ...(on ? own.face : NOFACE)); gl.uniform4f(pr.u.uMood, on ? own.mood[0] * (m.kind === 'm' ? 1 : 0.7) : 0, name === 'brows' ? own.mood[1] : 0, fo, on ? 1 : 0); gl.uniform4f(pr.u.uEye, ...m.eyeAt, on ? Character.eyes * (own.eye ?? 1) * (m.kind === 'm' ? 1 : 0.72) : 0); gl.uniform2f(pr.u.uMore, on ? this.shut || 0 : 0, on && this.look.wrinkles ? 2 : on && this.look.freckles ? 1 : 0); }
      gl.uniform1fv(pr.u.uShow, show || one);
      if (!depth) { gl.uniform1i(pr.u.uMode, mode); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(pr.u.uTex, 0); }
      gl.bindVertexArray(p.vao); const w = show || one, b = p.type === gl.UNSIGNED_INT ? 4 : 2; if (!p.at) { gl.drawElements(gl.TRIANGLES, p.count, p.type, 0); return; }
      for (let k = 0; k < 11; k++) { if (w[k] < 0.5) continue; const from = p.at[k]; while (k < 10 && w[k + 1] >= 0.5) k++; const n = p.at[k + 1] - from; if (n > 0) gl.drawElements(gl.TRIANGLES, n, p.type, from * b); }
    };
    if (!depth) {
      gl.uniform3fv(pr.u.uSkin, this.skinCol); gl.uniform3fv(pr.u.uHair, this.hairCol); gl.uniform3fv(pr.u.uRegCol, this.regCol);
      gl.uniform1i(pr.u.uPattern, this.pattern); gl.uniform3fv(pr.u.uPatCol, this.patCol); gl.uniform1f(pr.u.uHighlight, this.highlight); gl.uniform1i(pr.u.uCoat, 0); gl.uniform3fv(pr.u.uShirt, this.shirtCol);
    }
    const lo = lod && m.prims.body_lo ? '_lo' : '';
    if (!depth && !lo && !this.look.fine && Character.ink > 0 && !(this.far > 9)) { gl.uniform1f(pr.u.uInk, Character.ink); this.inking = true; this.parts(r, false, pr, draw, lo, own); this.inking = false; gl.uniform1f(pr.u.uInk, 0); }
    this.parts(r, depth, pr, draw, lo, own);
  }
  /** All the things a person is made of, one after the other. */
  parts(r, depth, pr, draw, lo, own) {
    const gl = r.gl, m = this.m; gl.enable(gl.CULL_FACE); if (!depth) gl.uniform3fv(pr.u.uRegCol, this.regCol);
    if (!depth) { gl.uniform1f(pr.u.uFolds, r.folds || 0); gl.uniform3f(pr.u.uCloth, own.cloth[0], own.cloth[1], own.tie); }
    draw('body' + lo, 1, m.tex.skin, lo ? this.showLo : this.show);
    if (!lo && !depth) draw('eyes', 0, m.tex.eye);
    gl.disable(gl.CULL_FACE);
    if (this.look.fine) draw('cloth' + lo, 3, m.tex.skin, this.cshow); // statues keep their smooth shape
    else {
      draw('loose' + lo, 3, m.tex.skin, this.lshow);
      if (this.coat) { if (!depth) gl.uniform1i(pr.u.uCoat, this.coat); draw('jacket' + lo, 3, m.tex.skin, this.tshow); const [, tail, neck] = COAT[this.look.top]; draw(this.ride ? 'tail' : tail, 3, m.tex.skin); if (!lo && neck) draw(neck, 3, m.tex.skin); if (!depth) gl.uniform1i(pr.u.uCoat, 0); } // in the saddle a long coat is pulled up, or the knees come through
      if (!lo) { gl.enable(gl.CULL_FACE); const pr2 = this.look.prop && this.carries(this.look.prop) ? this.look.prop : null, both = this.ride || this.swing > 0 || ['guitar', 'cart', 'phone', 'hurley', 'fiddle', 'bodhran', 'fiddlelow'].includes(pr2); for (const e of ['l', 'r']) { if (this.pocket?.[e]) continue; const fist = both || (e === 'r' && pr2); if (this.glove && !depth) gl.uniform3fv(pr.u.uRegCol, fist ? GLOVE(this.glove) : this.glove); draw((fist ? 'fist_' : 'hand_') + e, this.glove ? 4 : 1, m.tex.skin); } gl.disable(gl.CULL_FACE); }
      for (const [name, cols, still] of this.extras) { if (!this.carries(name)) continue; if (lo && name === 'glasses') continue; if (!depth) gl.uniform3fv(pr.u.uRegCol, cols); if (still) gl.uniformMatrix4fv(pr.u.uBones, false, name === 'pint' && this.glassAt || STILL); draw(name, name === 'wideleg' || name === 'lapels' ? 3 : 4, m.tex.skin); if (still) gl.uniformMatrix4fv(pr.u.uBones, false, this.bones); }
    }
    if (!lo && !depth) draw('brows', 2, m.tex.hair1);
    const hat = this.look.hat && this.look.hat !== 'none' && !this.look.fine, h = hat && this.look.hair === 'buns' ? 'long' : this.look.hair; // buns do not fit under a hat
    if (h === 'silver' || h === 'swept' || NEWHAIR.includes(h) && !hat) { if (!depth) gl.uniform3fv(pr.u.uRegCol, HAIRBAND); draw('hair_' + h, 5, m.tex.hair1); }
    else if (h && h !== 'none') { const q = h === 'ponytail' || h === 'waves' || h === 'topknots' ? 'long' : h === 'curls' ? 'parted' : h; draw('hair_' + q + (hat ? '_hat' : ''), 2, (q === 'long' || q === 'buns') ? m.tex.hair2 : m.tex.hair1); }
    if (this.look.beard === 'full' && !lo) { draw('beard_full', 5, m.tex.hair1); } else if (this.look.beard) draw('hair_beard', 2, m.tex.hair1);
  }
}
