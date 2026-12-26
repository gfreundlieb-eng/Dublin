// Skinned characters built from preprocessed Quaternius assets (CC0)
import { m4, q4 } from './math.js';
import { fetchPacked } from './assets.js';

export const REG = ['HEAD', 'TORSO', 'UARM_P', 'UARM_D', 'LARM', 'HAND', 'HIPS', 'THIGH_P', 'THIGH_D', 'CALF', 'FOOT'];
const R = Object.fromEntries(REG.map((r, i) => [r, i]));
export const TOPS = { tee: ['TORSO', 'UARM_P'], long: ['TORSO', 'UARM_P', 'UARM_D', 'LARM'] };
export const BOTTOMS = { trousers: ['HIPS', 'THIGH_P', 'THIGH_D', 'CALF'], shorts: ['HIPS', 'THIGH_P'] };
export const HAIRS = { m: ['parted', 'buzz', 'long', 'buns', 'buzzf', 'none'], f: ['long', 'buns', 'buzzf', 'parted', 'buzz', 'none'] };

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
    this.prims = {};
    for (const [name, p] of Object.entries(meta.prims)) {
      this.prims[name] = r.skinMesh({ P: view(p.P, Float32Array), N: view(p.N, Int8Array), UV: view(p.UV, Float32Array), R: view(p.R, Uint8Array),
        J: view(p.J, Uint8Array), W: view(p.W, Uint8Array), I: view(p.I, p.i32 ? Uint32Array : Uint16Array) });
    }
    this.nb = meta.bones.length; this.parents = meta.parents;
    this.ibm = view(meta.ibm, Float32Array);
    this.restT = meta.restT; this.restQ = meta.restQ;
    this.clips = {};
    for (const [k, c] of Object.entries(meta.clips)) {
      const q16 = view(c.q, Int16Array); const q = new Float32Array(q16.length); for (let i = 0; i < q.length; i++) q[i] = q16[i] / 32767;
      this.clips[k] = { n: c.n, q, t: view(c.t, Float32Array), dur: c.n / meta.fps };
    }
    this.fps = meta.fps; this.pelvis = meta.bones.indexOf('pelvis');
  }
}

const TMP4 = new Float32Array(4), PEL = [0, 0, 0], ONES = new Float32Array(11).fill(1);
const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

export class Character {
  constructor(model, look) {
    this.m = model; this.look = { ...look };
    this.pos = [0, 0, 0]; this.yaw = 0; this.scale = 1;
    this.a = { clip: 'idle', t: Math.random() * 2 }; this.b = null; this.fade = 0; this.fadeDur = 0.25;
    this.speedMul = 1;
    const nb = model.nb;
    this.local = new Float32Array(nb * 16); this.world = new Float32Array(nb * 16); this.bones = new Float32Array(nb * 16);
    this.qa = new Float32Array(4); this.qb = new Float32Array(4); this.qt = new Float32Array(4);
    this.model = m4.create(); this.highlight = 0;
    this.applyLook();
  }
  applyLook() {
    const L = this.look; const show = new Float32Array(11).fill(1), cshow = new Float32Array(11).fill(0), col = new Float32Array(33);
    const cover = (regs, c) => regs.forEach(r => { show[R[r]] = 0; cshow[R[r]] = 1; col.set(hex(c), R[r] * 3); });
    cover(TOPS[L.top] || TOPS.tee, L.topCol); cover(BOTTOMS[L.bottom] || BOTTOMS.trousers, L.bottomCol); cover(['FOOT'], L.shoeCol);
    this.show = show; this.cshow = cshow; this.regCol = col;
    this.skinCol = hex(L.skin); this.hairCol = hex(L.hairCol); this.patCol = hex(L.patCol || '#ffffff');
    this.pattern = L.pattern | 0;
  }
  // once: clip stops on its last frame (jumps); at: start time in seconds
  play(clip, fade = 0.25, once = false, at = 0) {
    if (this.a.clip === clip && !this.b) return;
    if (this.b && this.b.clip === clip) return;
    if (this.b) { this.a = this.b; }
    this.b = { clip, t: at, once }; this.fade = 0; this.fadeDur = fade;
  }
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
      let t = m.restT[b];
      if (b === m.pelvis) {
        const ta = sa.c.t, i0 = sa.i0 * 3, i1 = sa.i1 * 3;
        for (let k = 0; k < 3; k++) pelT[k] = ta[i0 + k] + (ta[i1 + k] - ta[i0 + k]) * sa.w;
        if (sb) { const tb = sb.c.t, j0 = sb.i0 * 3, j1 = sb.i1 * 3; for (let k = 0; k < 3; k++) { const v = tb[j0 + k] + (tb[j1 + k] - tb[j0 + k]) * sb.w; pelT[k] += (v - pelT[k]) * this.fade; } }
        t = pelT;
      }
      const L = this.local.subarray(b * 16, b * 16 + 16); m4.fromRT(L, tmp, t);
      const W = this.world.subarray(b * 16, b * 16 + 16); const p = m.parents[b];
      if (p < 0) W.set(L); else m4.mul(W, this.world.subarray(p * 16, p * 16 + 16), L);
      m4.mul(this.bones.subarray(b * 16, b * 16 + 16), W, m.ibm.subarray(b * 16, b * 16 + 16));
    }
    m4.yRot(this.model, this.yaw, this.pos[0], this.pos[1], this.pos[2], this.scale);
  }
  draw(r, depth, lod = false) {
    const gl = r.gl, m = this.m, pr = depth ? r.progs.dsk : r.progs.sk;
    gl.useProgram(pr.p);
    if (depth) gl.uniformMatrix4fv(pr.u.uLightVP, false, r.lightVP); else r.setEnv(pr);
    gl.uniformMatrix4fv(pr.u.uBones, false, this.bones); gl.uniformMatrix4fv(pr.u.uModel, false, this.model);
    const one = ONES;
    const draw = (name, mode, tex, show) => {
      const p = m.prims[name]; if (!p) return;
      gl.uniform1fv(pr.u.uShow, show || one);
      if (!depth) { gl.uniform1i(pr.u.uMode, mode); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(pr.u.uTex, 0); }
      gl.bindVertexArray(p.vao); gl.drawElements(gl.TRIANGLES, p.count, p.type, 0);
    };
    if (!depth) {
      gl.uniform3fv(pr.u.uSkin, this.skinCol); gl.uniform3fv(pr.u.uHair, this.hairCol); gl.uniform3fv(pr.u.uRegCol, this.regCol);
      gl.uniform1i(pr.u.uPattern, this.pattern); gl.uniform3fv(pr.u.uPatCol, this.patCol); gl.uniform1f(pr.u.uHighlight, this.highlight);
    }
    gl.enable(gl.CULL_FACE);
    const lo = lod && m.prims.body_lo ? '_lo' : '';
    draw('body' + lo, 1, m.tex.skin, this.show);
    if (!lo && !depth) draw('eyes', 0, m.tex.eye);
    gl.disable(gl.CULL_FACE);
    draw('cloth' + lo, 3, m.tex.skin, this.cshow);
    if (!lo && !depth) draw('brows', 2, m.tex.hair1);
    const h = this.look.hair;
    if (h && h !== 'none') draw('hair_' + h, 2, (h === 'long' || h === 'buns') ? m.tex.hair2 : m.tex.hair1);
    if (this.look.beard) draw('hair_beard', 2, m.tex.hair1);
  }
}
