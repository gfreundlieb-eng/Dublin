// PROTOTYPE - NOT FOR PRODUCTION
// Question: none; added to a game brought in (evidence/door.md)
// Date: 2026-12-26
// The end of a picture in one go: motion blur (blur.js) and the soft glow with dark edges (glow.js). The finished picture
// is copied once and laid back once. A tablet draws in small tiles, and every extra copy makes it store and load them all.
import { FULL_VS } from './occlusion.js';
import { SMEAR } from './blur.js';
import { SOFT } from './glow.js';

const FS = `#version 300 es
precision highp float; uniform highp sampler2D uPic, uGlow; uniform vec2 uPix; uniform vec3 uSet; uniform vec3 uFocus; uniform float uCrisp; out vec4 o; // uPix: one point of the screen; uSet: glow, dark edges, veil
${SMEAR}
${SOFT}
// depth of field: what is not as far away as uFocus.x gets soft, behind more than in front; lamps far away become round discs. uFocus.y: how wide (share of the height), uFocus.z: metres that stay quite sharp
float circle(float z){ float d = z - uFocus.x; return uFocus.y * smoothstep(0.0, 1.0, max(0.0, abs(d) - uFocus.z) / (d > 0.0 ? z : uFocus.x * 1.2)); }
vec3 lens(vec2 p, vec3 c){ float z = far(p), r = circle(z), all = 1.0; float turn = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 0.35;
  float most = uFocus.y; for (int i = 0; i < 40; i++) { float a = float(i) * 2.39996 + turn, q = sqrt((float(i) + 0.5) / 40.0); vec2 at = p + vec2(cos(a) * uPix.x / uPix.y, sin(a)) * q * most; float zi = far(at), ri = circle(zi); if (zi > z) ri = min(ri, r); float w = smoothstep(q * most - uPix.y * 1.5, q * most + uPix.y * 1.5, ri); vec3 s = texture(uPic, at).rgb; w *= 1.0 + 3.0 * smoothstep(0.7, 1.0, max(s.r, s.g)); c += s * w; all += w; }
  return c / all; }
// a picture with few points is sharpened: edges get clearer, but never brighter or darker than what is around them
vec3 crisp(vec2 p, vec3 c){ vec3 a = texture(uPic, p + vec2(uPix.x, 0.0)).rgb, b = texture(uPic, p - vec2(uPix.x, 0.0)).rgb, d = texture(uPic, p + vec2(0.0, uPix.y)).rgb, e = texture(uPic, p - vec2(0.0, uPix.y)).rgb; vec3 lo = min(c, min(min(a, b), min(d, e))), hi = max(c, max(max(a, b), max(d, e))); return clamp(c + (c - (a + b + d + e) * 0.25) * uCrisp, lo, hi); }
void main(){ vec2 p = gl_FragCoord.xy * uPix, v = (p - 0.5) * vec2(1.05, 0.95); vec3 c = smear(p); if (uCrisp > 0.0) c = crisp(p, c); if (uFocus.y > 0.0) c = lens(p, c); if (uSet.x + uSet.y <= 0.0) { o = vec4(c, 1.0); return; }
  float edge = 1.0 - uSet.y * smoothstep(0.1, 0.62, dot(v, v) * 1.25);
  o = vec4((glow(p) * vec3(1.0, 0.8, 0.72) * uSet.x + vec3(0.05, 0.026, 0.034) * uSet.z + c * (1.0 - 0.05 * uSet.z)) * edge, 1.0); }`;

/** r is the Renderer. */
export class Finish {
  constructor(r) { this.r = r; this.pr = r.prog(FULL_VS, FS); this.pic = null; this.w = this.h = 0; }
  /** smear = drawn with motion blur? (r.smear.aim), set = glow, dark edges, veil of mist; null = no glow; focus = [metres, how soft, metres that stay sharp, projection] or null. */
  draw(w, h, smear, set, focus = null) {
    if (!smear && !set && !focus) return; const r = this.r, gl = r.gl, u = this.pr.u; gl.activeTexture(gl.TEXTURE7);
    if (w !== this.w || h !== this.h) { if (this.pic) gl.deleteTexture(this.pic); this.w = w; this.h = h; this.pic = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.pic); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGB8, w, h);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, this.pic); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h); gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.COLOR, gl.DEPTH, gl.STENCIL]); // what is on the screen is replaced as a whole
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.bindVertexArray(r.emptyVAO);
    if (set) r.bloom.gather(w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.useProgram(this.pr.p);
    gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, this.pic); gl.uniform1i(u.uPic, 7); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, set ? r.bloom.small : r.photo.empty); gl.uniform1i(u.uGlow, 6);
    gl.uniform2f(u.uPix, 1 / w, 1 / h); gl.uniform3fv(u.uSet, set || [0, 0, 0]); gl.uniform1f(u.uCrisp, r.crisp || 0); r.smear.uniforms(u, smear); gl.uniform3fv(u.uFocus, focus ? focus.slice(0, 3) : [0, 0, 0]); if (focus) { const q = focus[3]; gl.uniform4f(u.uProj, q[0], q[5], q[10], q[14]); } gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST);
  }
}
