// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// The last step of a picture: bright windows, lamps and the sky glow softly into what is around them,
// and the edges of the picture get darker. The finished picture is copied, its bright parts are drawn
// a quarter as large, the smaller and smaller copies of that (mipmaps) give the blur, and one triangle
// lays the glow over the picture. Only with Graphics: beautiful.
import { FULL_VS } from './occlusion.js';

const BRIGHT_FS = `#version 300 es
precision highp float; uniform highp sampler2D uPic; uniform vec2 uPix; out vec4 o;
void main(){ vec2 p = gl_FragCoord.xy * 4.0 * uPix; vec3 c = vec3(0.0);
  for (int i = 0; i < 4; i++) c += texture(uPic, p + (vec2(i & 1, i >> 1) * 2.0 - 1.0) * uPix).rgb * 0.25; // four places, each already the middle of four points
  float top = max(c.r, max(c.g, c.b)); o = vec4(c * smoothstep(0.38, 0.95, top), 1.0); }`;
const LAY_FS = `#version 300 es
precision highp float; uniform highp sampler2D uPic; uniform vec2 uPix; uniform vec3 uSet; out vec4 o; // uPix: one point of the screen; uSet: glow, dark edges, veil
vec3 soft(vec2 p, float l){ vec2 e = uPix * 4.0 * exp2(l) * 0.5; return (textureLod(uPic, p + e, l).rgb + textureLod(uPic, p - e, l).rgb + textureLod(uPic, p + vec2(e.x, -e.y), l).rgb + textureLod(uPic, p + vec2(-e.x, e.y), l).rgb) * 0.25; }
void main(){ vec2 p = gl_FragCoord.xy * uPix, v = (p - 0.5) * vec2(1.05, 0.95);
  vec3 g = soft(p, 0.0) * 0.16 + soft(p, 1.0) * 0.2 + soft(p, 2.0) * 0.24 + soft(p, 3.0) * 0.24 + soft(p, 4.0) * 0.3 + soft(p, 5.0) * 0.3;
  float edge = 1.0 - uSet.y * smoothstep(0.1, 0.62, dot(v, v) * 1.25);
  o = vec4((g * vec3(1.0, 0.8, 0.72) * uSet.x + vec3(0.05, 0.026, 0.034) * uSet.z) * edge, edge * (1.0 - 0.05 * uSet.z)); } // what is there times alpha, plus the glow`;

/** r is the Renderer. */
export class Glow {
  constructor(r) { this.r = r; this.w = this.h = 0; this.bright = r.prog(FULL_VS, BRIGHT_FS); this.lay = r.prog(FULL_VS, LAY_FS); this.fb = r.gl.createFramebuffer(); this.pic = this.small = null; }
  resize(w, h) {
    if (w === this.w && h === this.h) return; this.w = w; this.h = h; const gl = this.r.gl, qw = this.qw = Math.max(1, w >> 2), qh = this.qh = Math.max(1, h >> 2);
    const make = (old, format, tw, th, levels) => { if (old) gl.deleteTexture(old); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, levels, format, tw, th);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, levels > 1 ? gl.LINEAR_MIPMAP_NEAREST : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    this.pic = make(this.pic, gl.RGB8, w, h, 1); this.small = make(this.small, gl.RGBA8, qw, qh, Math.min(6, 1 + Math.floor(Math.log2(Math.max(qw, qh)))));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.small, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  /** Lay it over the finished picture. set = glow, dark edges, veil of mist. */
  draw(w, h, set) {
    const gl = this.r.gl; gl.activeTexture(gl.TEXTURE7); this.resize(w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, this.pic); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.bindVertexArray(this.r.emptyVAO);
    const go = pr => { gl.useProgram(pr.p); gl.uniform1i(pr.u.uPic, 7); gl.uniform2f(pr.u.uPix, 1 / w, 1 / h); if (pr.u.uSet) gl.uniform3fv(pr.u.uSet, set); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.qw, this.qh); go(this.bright);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.bindTexture(gl.TEXTURE_2D, this.small); gl.generateMipmap(gl.TEXTURE_2D);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.SRC_ALPHA); go(this.lay); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
  }
}
