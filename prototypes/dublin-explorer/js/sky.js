// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// The sky as a photograph with its full range of light (HDRI): one with clouds for the day, one at dusk for the
// evening. It is seen behind the houses, gives the light that comes from all sides its colour in each direction,
// and appears in glass, polished stone and water. Files: assets/skies.bin.json (assets/provenance.yaml).
import { fetchPacked } from './assets.js';

const DAY = { bright: 1.55, tint: [0.96, 1, 1.03] }, DUSK = { bright: 0.42, tint: [1.12, 0.92, 0.86] };

/** For every shader that draws to the screen. uSkySet = how much, turn, brightness, 0; needs uSun. */
export const PHOTO = `
uniform highp sampler2D uSkyPic; uniform vec4 uSkySet; uniform vec3 uSkyTint, uSkyMid;
vec3 skyLight(vec3 d, float blur){ return textureLod(uSkyPic, vec2(atan(d.z, d.x) * 0.1591549 + uSkySet.y, 1.0 - asin(clamp(d.y, 0.004, 1.0)) * 0.63662), blur).rgb; }
// as the screen shows it: bright parts of the photograph are brought back into range
vec3 photoSky(vec3 d, float blur){ vec3 c = skyLight(d, blur) * uSkySet.z * uSkyTint; return pow(1.0 - exp(-c), vec3(0.4545)); }
// the colour of the light from direction n against the light of the whole sky
vec3 skyCast(vec3 n){ if (uSkySet.x <= 0.0) return vec3(1.0); vec3 c = skyLight(normalize(vec3(n.x, abs(n.y) * 0.8 + 0.25, n.z)), 5.0) / uSkyMid; return mix(vec3(1.0), clamp(sqrt(c), 0.72, 1.45), uSkySet.x * 0.8); }`;

/** Owns the two pictures; r is the Renderer. */
export class PhotoSky {
  constructor(r) { this.r = r; this.on = 0; this.now = null; this.pics = []; const gl = r.gl; this.empty = gl.createTexture(); gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, this.empty); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
  /** Reads the file: each point is red, green, blue and a shared exponent, one plane after the other. */
  async load(url) {
    const info = {}, buf = new Uint8Array(await fetchPacked(url, null, info)), { w, h, skies } = info, n = w * h, gl = this.r.gl;
    this.pics = skies.map((s, k) => { let px = new Float32Array(n * 3); const o = k * n * 4; const mid = [0, 0, 0];
      for (let i = 0; i < n; i++) { const e = 2 ** (buf[o + 3 * n + i] - 128) / 255; for (let c = 0; c < 3; c++) px[i * 3 + c] = buf[o + c * n + i] * e; }
      const tex = gl.createTexture(), levels = 8; gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, levels, gl.RGB9_E5, w, h);
      for (let l = 0, a = w, b = h; l < levels; l++) { gl.texSubImage2D(gl.TEXTURE_2D, l, 0, 0, a, b, gl.RGB, gl.FLOAT, px);
        const A = Math.max(1, a >> 1), B = Math.max(1, b >> 1), q = new Float32Array(A * B * 3);
        for (let y = 0; y < B; y++) for (let x = 0; x < A; x++) for (let c = 0; c < 3; c++) { let s = 0; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) s += Math.min(8, px[(Math.min(b - 1, y * 2 + v) * a + Math.min(a - 1, x * 2 + u)) * 3 + c]); q[(y * A + x) * 3 + c] = s / 4; } // the sun itself is left out of the blurred ones
        px = q; a = A; b = B; if (l === 4) for (let i = 0; i < px.length; i++) mid[i % 3] += px[i] / (px.length / 3); }
      for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
      const grey = (mid[0] + mid[1] + mid[2]) / 3; return { tex, sun: s.sun, mid: mid.map(v => v * 0.45 + grey * 0.55), gain: 0.35 / s.mid }; });
  }
  /** Which sky, and how much of it; the picture is turned until its sun stands where the game's sun is. */
  set(on, dusk, sun) { const p = this.pics[dusk ? 1 : 0]; this.on = p ? on : 0; if (!p) return; const m = dusk ? DUSK : DAY; this.now = { p, turn: p.sun - Math.atan2(sun[2], sun[0]) / (2 * Math.PI), bright: m.bright * p.gain, tint: m.tint }; }
  uniforms(u) {
    if (!u.uSkyPic) return; const gl = this.r.gl, s = this.on ? this.now : null; gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, s ? s.p.tex : this.empty); gl.uniform1i(u.uSkyPic, 8);
    gl.uniform4f(u.uSkySet, this.on, s ? s.turn : 0, s ? s.bright : 1, 0); gl.uniform3fv(u.uSkyTint, s ? s.tint : [1, 1, 1]); gl.uniform3fv(u.uSkyMid, s ? s.p.mid : [1, 1, 1]);
  }
}
