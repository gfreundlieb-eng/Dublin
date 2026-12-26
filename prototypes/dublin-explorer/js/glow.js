// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// The last step of a picture: bright windows, lamps and the sky glow softly into what is around them,
// and the edges of the picture get darker. The finished picture is copied, its bright parts are drawn
// a quarter as large, the smaller and smaller copies of that (mipmaps) give the blur; finish.js lays
// the glow over the picture. Only with Graphics: beautiful.
import { FULL_VS } from './occlusion.js';

const BRIGHT_FS = `#version 300 es
precision highp float; uniform highp sampler2D uPic; uniform vec2 uPix; out vec4 o;
void main(){ vec2 p = gl_FragCoord.xy * 4.0 * uPix; vec3 c = vec3(0.0);
  for (int i = 0; i < 4; i++) c += texture(uPic, p + (vec2(i & 1, i >> 1) * 2.0 - 1.0) * uPix).rgb * 0.25; // four places, each already the middle of four points
  float top = max(c.r, max(c.g, c.b)); o = vec4(c * smoothstep(0.38, 0.95, top), 1.0); }`;
/** For the shader of finish.js: glow(place on the screen). */
export const SOFT = `
vec3 soft(vec2 p, float l){ vec2 e = uPix * 4.0 * exp2(l) * 0.5; return (textureLod(uGlow, p + e, l).rgb + textureLod(uGlow, p - e, l).rgb + textureLod(uGlow, p + vec2(e.x, -e.y), l).rgb + textureLod(uGlow, p + vec2(-e.x, e.y), l).rgb) * 0.25; }
vec3 glow(vec2 p){ return soft(p, 0.0) * 0.16 + soft(p, 1.0) * 0.2 + soft(p, 2.0) * 0.24 + soft(p, 3.0) * 0.24 + soft(p, 4.0) * 0.3 + soft(p, 5.0) * 0.3; }`;

/** r is the Renderer. */
export class Glow {
  constructor(r) { this.r = r; this.w = this.h = 0; this.bright = r.prog(FULL_VS, BRIGHT_FS); this.fb = r.gl.createFramebuffer(); this.small = null; }
  resize(w, h) {
    if (w === this.w && h === this.h) return; this.w = w; this.h = h; const gl = this.r.gl, qw = this.qw = Math.max(1, w >> 2), qh = this.qh = Math.max(1, h >> 2);
    if (this.small) gl.deleteTexture(this.small); this.small = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.small); gl.texStorage2D(gl.TEXTURE_2D, Math.min(6, 1 + Math.floor(Math.log2(Math.max(qw, qh)))), gl.RGBA8, qw, qh);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.small, 0);
  }
  /** Collect the bright parts of the finished picture (in texture unit 7) and blur them. */
  gather(w, h) {
    const gl = this.r.gl, pr = this.bright; gl.activeTexture(gl.TEXTURE6); this.resize(w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, this.qw, this.qh);
    gl.useProgram(pr.p); gl.uniform1i(pr.u.uPic, 7); gl.uniform2f(pr.u.uPix, 1 / w, 1 / h); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, this.small); gl.generateMipmap(gl.TEXTURE_2D);
  }
}
